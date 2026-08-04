# Capacity Planning Worksheet

A reusable framework for the "back-of-envelope math" phase of any system
design interview or real design doc. Fill this in *before* drawing boxes and
arrows — the numbers should drive the architecture, not justify it after the fact.

## 1. Traffic Estimates

| Metric | Formula | Your numbers |
|--------|---------|--------------|
| Daily Active Users (DAU) | given/estimated | |
| Actions per user per day | given/estimated | |
| Total daily actions | `DAU × actions/user/day` | |
| Average requests/sec | `Total daily actions / 86,400` | |
| Peak requests/sec | `Average × peak factor (typically 2-5x)` | |
| Read:Write ratio | given/estimated | |

> **Common peak factors**: consumer social apps 3-5x average (evening peak);
> B2B SaaS 2-3x (business hours peak); flash-sale/ticketing events 10-50x+
> (needs explicit surge handling, not just "peak factor").

## 2. Storage Estimates

| Metric | Formula | Your numbers |
|--------|---------|--------------|
| Average object size | given/estimated | |
| Objects created per day | given/estimated | |
| Daily storage growth | `objects/day × avg size` | |
| Retention period | given/requirement | |
| Total storage (single copy) | `daily growth × retention days` | |
| Total storage (replicated) | `single copy × replication factor` | |

> **Common replication factors**: 3x for quorum-based systems (Cassandra,
> etcd-style); 2x for primary+standby relational setups; object storage
> providers typically handle this transparently (11 nines durability claims
> already assume their internal replication).

## 3. Memory / Cache Estimates

| Metric | Formula | Your numbers |
|--------|---------|--------------|
| Working set (hot data) | typically 20% of data serves 80% of traffic (Pareto) | |
| Cache hit ratio target | given/assumed (often 90-95% for read-heavy systems) | |
| Cache memory needed | `working set size × safety factor (1.3-1.5x)` | |

## 4. Bandwidth Estimates

| Metric | Formula | Your numbers |
|--------|---------|--------------|
| Average request/response size | given/estimated | |
| Peak requests/sec (from §1) | from above | |
| Peak bandwidth (ingress) | `peak rps × avg request size` | |
| Peak bandwidth (egress) | `peak rps × avg response size` | |

## 5. Server/Instance Estimates

| Metric | Formula | Your numbers |
|--------|---------|--------------|
| Requests handled per instance/sec | benchmark or estimate (varies wildly by workload — get a real number, don't guess) | |
| Instances needed (peak) | `peak rps / per-instance capacity` | |
| Instances needed (with N+2 redundancy) | `peak instances + 2` (survive 2 simultaneous failures) | |

## 6. Useful Reference Numbers (order-of-magnitude, not gospel)

| Operation | Typical latency |
|-----------|------------------|
| L1 cache reference | ~1 ns |
| Main memory reference | ~100 ns |
| SSD random read | ~100 µs |
| Round trip within same datacenter | ~500 µs |
| Round trip cross-region (e.g., US ↔ EU) | ~100-150 ms |
| Read 1 MB sequentially from SSD | ~1 ms |
| Read 1 MB sequentially from network | ~10 ms |

> Source style: adapted from the widely-cited "Latency Numbers Every
> Programmer Should Know" — treat as order-of-magnitude intuition, always
> verify against your actual infrastructure before committing to an SLO.

## 7. Worked Example Template

```
Given: 10M DAU, 15 actions/user/day, avg payload 2 KB, 30-day retention, 3x replication

Total daily actions   = 10,000,000 × 15 = 150,000,000
Avg requests/sec      = 150,000,000 / 86,400 ≈ 1,736 rps
Peak requests/sec     = 1,736 × 4 ≈ 6,944 rps

Daily storage growth  = 150,000,000 × 2 KB ≈ 300 GB/day
30-day storage        = 300 GB × 30 = 9 TB
With 3x replication   = 27 TB

If one instance handles ~500 rps:
Peak instances needed = 6,944 / 500 ≈ 14 instances
With N+2 redundancy   = 16 instances minimum
```

## 8. Red Flags to Watch For

- **Skipping peak factor entirely** — average load estimates alone
  systematically under-provision for real traffic patterns.
- **Ignoring power-law/Zipfian distributions** — a handful of hot keys,
  tenants, or shards often dominate load; "average per shard" math hides
  this and leads to hot-partition surprises.
- **Confusing storage of "single copy" vs. "replicated"** — always state
  which one a number represents.
- **No stated peak-to-average ratio assumption** — always write down *why*
  you picked 3x vs. 10x; it's the single most consequential guess in the
  whole exercise.
