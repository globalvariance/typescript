# Case Study: Payments Ledger System

> Design a double-entry ledger and payment processing pipeline for a
> marketplace platform (think Stripe Connect / Shopify Payments), handling
> money movement between buyers, sellers, and the platform.

## 1. Problem Statement

Design a system that:

- Records every money movement as an immutable, auditable double-entry transaction
- Processes 5,000 payments/sec at peak (flash-sale traffic)
- Guarantees **no double-spend, no lost money, no silent duplication** even under retries, network partitions, or process crashes
- Supports multi-currency, holds/captures, refunds, and payouts to sellers
- Produces regulator-ready audit trails and reconciles against external payment processors (card networks, bank rails)

## 2. Requirements

### Functional
- Create a payment intent, authorize, capture, refund (full/partial)
- Move funds between platform accounts (buyer → escrow → seller → platform fee)
- Seller payout batching (daily settlement)
- Full transaction history per account, queryable by date range
- Reconciliation against processor settlement reports

### Non-functional
- **Correctness over latency**: strict serializability for balance-affecting operations
- Idempotency for all mutating operations (client retries must never double-charge)
- Durability: zero tolerance for lost transaction records
- Auditability: every balance change traceable to an immutable journal entry
- P99 API latency < 400ms for authorize/capture (excludes async settlement)

## 3. Capacity Estimate

```
Peak payments/sec                = 5,000
Avg journal entries per payment  = 4  (debit buyer, credit escrow, debit escrow, credit seller)
Peak journal writes/sec          = 20,000

Avg journal entry size           = 300 bytes
Daily payment volume (avg 1,500/s over 24h) ≈ 130M payments/day
Daily journal entries            ≈ 520M entries/day
Daily journal storage            ≈ 520M * 300B ≈ 156 GB/day
Annual storage (undeleted, append-only) ≈ 57 TB/year (before replication/compression)

Idempotency key cache             = keyed by (merchant_id, idempotency_key), TTL 24h
                                     ≈ 130M keys/day * ~100 bytes ≈ 13 GB/day in a fast KV store
```

**Takeaway**: this is a **correctness-bound**, not throughput-bound, system
at these numbers — 20K writes/sec is well within a single well-tuned
relational database's capability. The hard problems are transactional
integrity, idempotency, and auditability, not raw scale.

## 4. High-Level Architecture

```mermaid
flowchart TB
    Client[Client / Merchant API caller]
    API[Payments API - stateless]
    Idem[(Idempotency Key Store - Redis/DynamoDB)]
    Ledger[(Ledger DB - single-writer, strict serializable Postgres)]
    Outbox[(Transactional Outbox Table)]
    CDC[CDC / Debezium]
    Kafka[(Event Bus)]
    Processor[External Payment Processor - card network / bank rail]
    Recon[Reconciliation Service]
    Payout[Payout Batch Service]

    Client -->|Idempotency-Key header| API
    API -->|check-and-set| Idem
    API -->|BEGIN...COMMIT| Ledger
    API -->|same txn| Outbox
    Ledger --> Outbox
    Outbox --> CDC --> Kafka
    Kafka --> Recon
    Kafka --> Payout
    API <-->|authorize/capture| Processor
    Recon -->|settlement report diff| Ledger
    Payout -->|payout initiated| Processor
```

## 5. Deep Dive

### 5.1 Double-entry ledger model

Every economic event is recorded as a **balanced journal entry**: the sum of
debits equals the sum of credits, enforced at the database layer, not just
in application code.

```mermaid
erDiagram
    ACCOUNT ||--o{ JOURNAL_LINE : has
    JOURNAL_ENTRY ||--|{ JOURNAL_LINE : contains
    ACCOUNT {
        uuid id PK
        string owner_type "buyer|seller|platform|escrow"
        string currency
    }
    JOURNAL_ENTRY {
        uuid id PK
        uuid idempotency_key UK
        timestamp created_at
        string entry_type "authorize|capture|refund|payout"
    }
    JOURNAL_LINE {
        uuid id PK
        uuid journal_entry_id FK
        uuid account_id FK
        bigint amount_minor_units
        string direction "debit|credit"
    }
```

A database-level **CHECK constraint / trigger** enforces
`SUM(debit lines) = SUM(credit lines)` per `journal_entry_id`, so a bug that
would silently create or destroy money is rejected at write time, not
caught days later in reconciliation.

Account **balances are never stored as a mutable column** — they are always
derived as `SUM(journal_line.amount)` for that account (optionally
materialized into a cache/read-model for fast reads, but the journal is the
single source of truth). This makes the system append-only and trivially
auditable: replaying the journal from time zero always reproduces the
current balance.

### 5.2 Idempotency

Every mutating request carries a client-generated `Idempotency-Key`. The API
layer performs an atomic **check-and-set** against the idempotency store
*inside the same database transaction* as the journal write:

1. `INSERT ... ON CONFLICT (idempotency_key) DO NOTHING` into an
   `idempotency_keys` table with a `UNIQUE` constraint.
2. If the insert is a no-op (key already existed), return the previously
   stored response instead of re-executing the side effect.
3. If the insert succeeds, proceed with the journal entry in the same
   transaction — so a crash between the two is impossible; they commit or
   abort together.

This closes the classic double-charge race: two concurrent retries of the
same logical request can never both succeed in creating a journal entry.

### 5.3 Consistency model: why strict serializability

Balance-affecting writes use `SERIALIZABLE` isolation (Postgres) scoped to a
single-writer-per-account-set pattern: a journal entry only ever touches a
small, known set of accounts (buyer, escrow, seller, platform), and those
rows are locked (`SELECT ... FOR UPDATE`) in a **consistent global order**
(e.g., sorted by `account_id`) to prevent deadlocks between concurrent
transactions touching overlapping account sets.

Eventual consistency is explicitly rejected here: a ledger that briefly
shows an incorrect balance is not an acceptable trade-off, unlike, say, a
"like count" or presence indicator. This is the single most important
modeling decision in the whole system — get this right and most other
decisions (queueing, read models) are conventional distributed-systems
engineering.

### 5.4 Reconciliation

External processors (card networks, bank rails) are the ultimate source of
truth for whether money actually moved. A daily **reconciliation service**
compares the platform's journal entries against the processor's settlement
report:

- Matched entries: no action.
- Processor has a transaction the ledger doesn't: alert (missed webhook,
  bug) — never silently auto-correct the ledger.
- Ledger has a transaction the processor doesn't: alert (potential
  fraud/bug) and quarantine affected payout batches until resolved.

## 6. Trade-offs & Alternatives Considered

| Decision | Chosen | Alternative | Why |
|----------|--------|--------------|-----|
| Ledger DB | Single-writer Postgres (vertically scaled + read replicas) | Horizontally sharded ledger | Strict serializability across shards requires distributed transactions (2PC/Spanner-style), adding operational complexity not justified until well past 20K writes/sec; vertical scaling + read replicas covers this for years |
| Balance storage | Derived from journal (event-sourced) | Mutable balance column with compensating transactions | Derived balances make the system inherently auditable and eliminate an entire class of "balance drifted from history" bugs |
| Event propagation | Transactional outbox + CDC | Dual-write to DB and Kafka directly | Dual-write risks writing to one but not the other on a crash; the outbox pattern guarantees exactly the journal-committed events are eventually published |
| Isolation level | SERIALIZABLE with explicit lock ordering | Optimistic concurrency (retry on conflict) | Financial correctness favors pessimistic locking's predictability over optimistic retry storms under contention (e.g., a viral flash sale hitting one popular seller's account) |

## 7. Failure Modes & Mitigations

| Failure | Impact | Mitigation |
|---------|--------|------------|
| Duplicate request due to client retry | Would double-charge without idempotency | Idempotency key check-and-set in the same transaction as the journal write |
| Process crash mid-transaction | Partial journal entry | Database transaction atomicity — either the full balanced entry commits or none of it does |
| Outbox → Kafka publish lag | Downstream (payout, notifications) sees delayed events | CDC captures the outbox table continuously; lag is monitored, not silently ignored, and payout batching windows account for worst-case lag |
| Processor webhook lost | Ledger and processor diverge | Daily reconciliation catches and alerts; webhooks are also polled/re-fetched on a schedule as a backstop, not relied on exclusively |
| Deadlock between concurrent transactions touching overlapping accounts | Transaction abort | Consistent lock ordering (sort account IDs before locking) eliminates the classic deadlock cycle; aborted transactions retry with backoff |

## 8. Interview Follow-Up Questions

1. Why is "strict serializability" the right consistency model here when most large-scale systems relax consistency for availability?
2. How would you shard the ledger if a single Postgres instance genuinely became the bottleneck, without breaking cross-account transaction atomicity?
3. Walk through what happens if the reconciliation service finds a mismatch — what's the incident response?
4. How do you handle multi-currency transactions where an FX conversion is part of the journal entry?
5. How would you support "instant payouts" (sub-second) without weakening the correctness guarantees above?
