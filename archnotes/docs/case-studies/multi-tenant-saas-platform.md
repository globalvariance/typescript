# Case Study: Multi-Tenant SaaS Platform

> Design the tenancy model, data isolation, and scaling strategy for a
> B2B SaaS product (think a project-management or CRM tool) serving
> thousands of customer organizations ("tenants") of wildly varying size.

## 1. Problem Statement

Design the multi-tenancy architecture for a SaaS platform with:

- 10,000 tenant organizations, ranging from 2-person startups to 5,000-employee enterprises
- The largest 1% of tenants ("whales") generate ~40% of total load (classic power-law distribution)
- Strict data isolation requirement: **tenant A must never see tenant B's data**, even under application bugs
- Per-tenant customization (custom fields, workflows, branding)
- Enterprise tenants require dedicated infrastructure options (compliance, noisy-neighbor avoidance) at extra cost

## 2. Requirements

### Functional
- Tenant-scoped CRUD APIs for the core domain objects
- Per-tenant custom fields/schema extensions without a schema migration per tenant
- Tenant-level admin console (user management, billing, audit log)
- Cross-tenant analytics for internal use (product usage metrics), without violating isolation for tenant-facing features

### Non-functional
- **Isolation**: a query bug in one code path must not be able to leak cross-tenant data — isolation should be enforced at the lowest feasible layer, not just in application logic
- Noisy-neighbor protection: one tenant's traffic spike must not degrade another tenant's latency
- Elastic cost model: infrastructure cost should scale with actual tenant usage, not a fixed per-tenant overhead that penalizes small tenants
- Support tenant-level data residency requirements (EU tenant data stays in EU)

## 3. Capacity Estimate

```
Total tenants                  = 10,000
Power-law distribution         = top 100 tenants (1%) ≈ 40% of load
                                  next 900 tenants (9%) ≈ 35% of load
                                  remaining 9,000 (90%) ≈ 25% of load

Avg requests/sec (platform)    = 8,000 rps at peak
  → top 100 tenants            ≈ 3,200 rps combined  (~32 rps/tenant avg, but skewed further within this group)
  → remaining 9,900 tenants    ≈ 4,800 rps combined  (<1 rps/tenant avg)

Data per small tenant           ≈ 50 MB
Data per large/enterprise tenant ≈ 500 GB - 5 TB
Total platform data             ≈ 9,000 * 50MB + 1,000 * 1.5TB avg ≈ 450 GB + 1.5 PB ≈ ~1.5 PB

Implication: a single shared database sized for the average tenant would
either starve the largest tenants of resources or be wildly over-provisioned
for the smallest ones — this is the central tension the tenancy model must resolve.
```

## 4. Tenancy Models: Decision Matrix

| Model | Isolation | Cost efficiency (small tenants) | Noisy-neighbor risk | Operational complexity | Best for |
|-------|-----------|----------------------------------|----------------------|--------------------------|----------|
| **Pooled (shared schema, `tenant_id` column)** | Weakest (relies on query discipline / RLS) | Best | Highest | Lowest | Small tenants, early-stage product |
| **Pooled with Row-Level Security (RLS)** | Strong (DB-enforced) | Best | High | Low | Default tier for most tenants (chosen) |
| **Schema-per-tenant** | Strong | Medium (per-schema overhead) | Medium | Medium (migrations run N times) | Mid-size tenants needing schema customization |
| **Database-per-tenant** | Strongest | Worst at small scale | Lowest | Highest (N databases to operate) | Enterprise/compliance tenants (chosen for top tier) |

**Decision: a hybrid, tiered model.** The default tier uses a pooled
database with **Postgres Row-Level Security** enforcing tenant isolation at
the database layer (not just application `WHERE tenant_id = ?` clauses,
which one missed clause away from a data leak). Enterprise tenants — who pay
for it and need compliance guarantees — get **dedicated database-per-tenant**
provisioning, isolating them from multi-tenant noisy-neighbor risk entirely.

## 5. High-Level Architecture

```mermaid
flowchart TB
    subgraph "Routing Layer"
        Gateway[API Gateway]
        TenantResolver[Tenant Resolver - subdomain/JWT claim to tenant_id + tier]
    end

    subgraph "Pooled Tier (default, ~9,900 tenants)"
        PooledAPI[Application Service]
        PooledDB[(Pooled Postgres - RLS enforced, sharded by tenant_id hash)]
    end

    subgraph "Dedicated Tier (enterprise, ~100 tenants)"
        DedicatedAPI[Application Service - same codebase]
        DedicatedDB1[(Tenant DB - Enterprise Co A)]
        DedicatedDB2[(Tenant DB - Enterprise Co B)]
    end

    subgraph "Cross-Cutting"
        Analytics[(Analytics Warehouse - anonymized/aggregated)]
        AuditLog[(Per-Tenant Audit Log - append-only)]
    end

    Gateway --> TenantResolver
    TenantResolver -->|pooled tenant| PooledAPI --> PooledDB
    TenantResolver -->|enterprise tenant| DedicatedAPI --> DedicatedDB1 & DedicatedDB2
    PooledDB & DedicatedDB1 & DedicatedDB2 -.CDC.-> Analytics
    PooledAPI & DedicatedAPI --> AuditLog
```

## 6. Deep Dive

### 6.1 Database-enforced isolation (Row-Level Security)

Application-layer tenant filtering (`WHERE tenant_id = :currentTenant`) is
**necessary but not sufficient** — a single missed clause in a new endpoint,
a raw SQL debugging query, or a background job iterating "all rows" is a
data breach waiting to happen. Postgres RLS makes isolation a database-level
invariant:

```sql
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON projects
    USING (tenant_id = current_setting('app.current_tenant_id')::uuid);
```

The application sets `app.current_tenant_id` once per connection/transaction
(derived from the authenticated request's JWT claim, never from user input),
and **every** query — including ones a future engineer forgets to
tenant-scope — is transparently filtered by Postgres itself. This converts
an entire class of "engineer forgot a WHERE clause" bugs from a data breach
into a silently-empty result set, which is dramatically safer.

### 6.2 Sharding the pooled tier

Even within the pooled tier, 9,900 tenants won't fit comfortably (or safely,
from a blast-radius perspective) on one database. Tenants are sharded across
N pooled database instances by `hash(tenant_id) % N`, with a **tenant
routing table** (small, highly-cached) mapping `tenant_id -> shard`. This:

- Bounds the blast radius of a single shard's outage to a fraction of tenants
- Allows moving an individual tenant to a different shard (e.g., for
  rebalancing or promoting them toward dedicated tier) via a scoped
  data-migration job, not a platform-wide operation

### 6.3 Noisy-neighbor mitigation in the pooled tier

Even with RLS providing data isolation, **resource** isolation needs
separate handling:

- Per-tenant rate limiting at the API gateway (token bucket keyed by `tenant_id`)
- Database-level statement timeouts and connection pool quotas per tenant
  tier, preventing one tenant's expensive report query from starving the pool
- Background/batch jobs (exports, bulk imports) run on a separate worker
  pool from interactive request traffic, so a large tenant's nightly export
  never competes with another tenant's live API calls

### 6.4 Per-tenant customization without per-tenant schema migrations

Custom fields are stored via a **JSONB "extension" column** validated
against a per-tenant, versioned JSON Schema stored in metadata — not by
`ALTER TABLE` per tenant (which doesn't scale to thousands of tenants and
makes schema migrations an operational nightmare). Core, universally-shared
fields remain first-class typed columns for query performance; tenant-custom
fields trade some query flexibility for schema elasticity.

### 6.5 Data residency

The tenant routing table includes a `region` attribute; EU tenants are
provisioned onto EU-region shards (pooled) or EU-region dedicated databases
from tenant creation. Cross-region tenant migration (e.g., a customer
relocating HQ) is a deliberate, audited operation — not something the
system supports as a live, transparent move.

## 7. Trade-offs & Alternatives Considered

| Decision | Chosen | Alternative | Why |
|----------|--------|--------------|-----|
| Default isolation | Pooled + Postgres RLS | Pooled with application-only filtering | RLS converts a class of catastrophic bugs (cross-tenant leak) into safe failures (empty result), at low implementation cost |
| Enterprise isolation | Database-per-tenant | Schema-per-tenant | Enterprise contracts often require literal infrastructure isolation for compliance (SOC2/HIPAA attestations naming specific instances); schema-per-tenant doesn't satisfy that bar |
| Custom fields | JSONB extension column + JSON Schema validation | Dynamic `ALTER TABLE` per tenant | Avoids thousands of divergent schemas; keeps migrations and query planning tractable |
| Cross-tenant analytics | Async CDC into a separate warehouse | Direct analytical queries against production DBs | Isolates analytical workload from transactional latency SLOs; anonymization/aggregation happens outside the tenant-isolated boundary by design |

## 8. Failure Modes & Mitigations

| Failure | Impact | Mitigation |
|---------|--------|------------|
| Pooled shard outage | Subset of tenants (not all) affected | Shard-level blast radius containment; automated failover to a replica |
| One tenant's expensive query saturates a shared connection pool | Latency degradation for co-located tenants | Per-tenant connection quotas + statement timeouts enforced at the pool level |
| Engineer writes an unscoped query in a new feature | Would normally leak data cross-tenant | RLS makes the query return zero rows instead of another tenant's rows |
| Enterprise tenant's dedicated DB fails | Only that tenant affected | Isolated blast radius is the explicit point of the dedicated tier; standard single-tenant DB HA (replica failover) applies |

## 9. Interview Follow-Up Questions

1. Why is Row-Level Security preferable to "just being careful" with application-level `WHERE` clauses, given RLS adds a layer most engineers aren't familiar with?
2. How would you migrate a tenant from the pooled tier to the dedicated tier with zero downtime?
3. How do you prevent the tenant routing table itself from becoming a single point of failure or a cross-tenant data leak vector?
4. How would per-tenant custom workflows/automations change the architecture (e.g., tenant-defined triggers running arbitrary logic)?
5. How would you support a tenant that wants to self-host (on-prem or in their own cloud account) while still receiving product updates?
