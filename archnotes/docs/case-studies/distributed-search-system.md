# Case Study: Distributed Search System

> Design a search backend for a large product/content catalog (think
> e-commerce or document search) supporting full-text search, filtering,
> faceting, and relevance ranking at scale.

## 1. Problem Statement

Design a search system that:

- Indexes 500M documents (e.g., product listings), each ~2 KB of searchable text + structured metadata
- Serves 50,000 queries/sec at peak with P99 latency < 150ms
- Supports full-text search, faceted filtering (category, price range, brand), and relevance ranking
- Handles near-real-time index updates (new/updated listings visible within seconds, not hours)
- Tolerates node failures without search downtime

## 2. Requirements

### Functional
- Full-text search with typo tolerance and relevance ranking
- Faceted navigation (filter by category, price range, attributes) with facet counts
- Autocomplete / query suggestions
- Near-real-time indexing (documents searchable within ~5s of creation/update)
- Pagination and sorting (relevance, price, recency)

### Non-functional
- P99 query latency < 150ms
- 99.95% search availability (index updates can lag slightly during incidents; search must stay up)
- Horizontally scalable index size and query throughput independently
- Index rebuild capability without full downtime

## 3. Capacity Estimate

```
Total documents                = 500,000,000
Avg document size (indexed)    = 2 KB
Raw indexed content            = 500M * 2KB = 1 TB

Inverted index overhead        ≈ 1.5-2x raw content (postings lists, term dictionary)
Estimated index size           ≈ 1.5-2 TB (before replication)
With 2x replication (HA)       ≈ 3-4 TB total cluster storage

Peak queries/sec               = 50,000
Avg query fan-out               = queries hit all shards (scatter-gather), N shards per query
  → per-shard qps = 50,000 * N / N = 50,000 (each shard sees every query)
  → if 20 shards, each shard handles up to 50,000 qps of *shard-local* work
    concurrently — this is why per-shard replica count matters more than
    shard count once shard count is "enough" to fit the index in memory.

Shard sizing target            ≈ 20-50 GB/shard for good cache-hit ratio
  → 3-4 TB / 30 GB/shard ≈ 100-135 primary shards
  → with 2 replicas per shard for HA + read scaling: ~300-400 total shard copies

Indexing throughput needed     = near-real-time updates for a catalog with
                                  ~5% daily churn → 25M updates/day ≈ 290 updates/sec avg,
                                  bursty to 2,000-3,000/sec during bulk catalog imports
```

**Takeaway**: with 500M documents the index must be **sharded** (no single
node holds 1.5-2 TB with acceptable cache-hit latency); query fan-out means
**every shard sees every query**, so P99 latency is bounded by the *slowest
shard's* response — tail latency control (not just average throughput) is
the dominant engineering problem.

## 4. High-Level Architecture

```mermaid
flowchart TB
    subgraph "Write Path"
        Source[(Source of Truth - Product DB)]
        CDC[CDC Stream]
        IndexQueue[(Indexing Queue - Kafka)]
        IndexWorkers[Indexing Workers]
    end

    subgraph "Search Cluster"
        Coordinator[Query Coordinator Nodes]
        Shard1[Shard 1 - Primary + 2 Replicas]
        Shard2[Shard 2 - Primary + 2 Replicas]
        ShardN[Shard N - Primary + 2 Replicas]
    end

    subgraph "Read Path"
        API[Search API]
        Cache[(Query Result Cache - Redis)]
        Client[Client]
    end

    Source --> CDC --> IndexQueue --> IndexWorkers
    IndexWorkers -->|write to primary shard| Shard1 & Shard2 & ShardN
    Shard1 -.replicate.-> Shard1
    Client --> API --> Cache
    API -->|cache miss| Coordinator
    Coordinator -->|scatter| Shard1 & Shard2 & ShardN
    Shard1 & Shard2 & ShardN -->|gather top-K per shard| Coordinator
    Coordinator -->|merge & re-rank| API
```

## 5. Deep Dive

### 5.1 Sharding strategy

Documents are sharded by `hash(document_id) % shardCount` (uniform random
distribution) rather than by a semantically meaningful key like category,
because:

- Category-based sharding creates **hot shards** (popular categories get
  disproportionate query and index load).
- Random hashing spreads both index size and query load evenly, at the cost
  of every query needing to fan out to all shards (scatter-gather) — an
  acceptable trade given facet/relevance queries usually need global
  visibility anyway.

Each shard has a primary (accepts writes) and 2 replicas (serve reads),
using the search engine's built-in replication (e.g., Elasticsearch/OpenSearch
segment replication or Lucene-based equivalents).

### 5.2 Near-real-time indexing

```mermaid
sequenceDiagram
    participant DB as Product DB
    participant CDC as CDC (Debezium)
    participant Q as Kafka
    participant W as Index Worker
    participant Shard as Search Shard

    DB->>CDC: row change (insert/update)
    CDC->>Q: change event
    Q->>W: consume event
    W->>W: transform to search document (denormalize, compute facets)
    W->>Shard: index document (near-real-time refresh)
    Shard-->>Shard: segment becomes searchable within refresh interval (~1s)
```

Refresh interval (how often new segments become searchable) is tuned to
~1 second — frequent enough to feel "real-time" without the write
amplification of refreshing on every single document.

### 5.3 Scatter-gather query execution & tail latency

Because every query touches every shard, **P99 latency is dominated by the
slowest responding shard**, not the average. Mitigations:

| Technique | Effect |
|-----------|--------|
| **Query result caching** (Redis, keyed on normalized query + filters) | Eliminates the scatter-gather entirely for repeat/popular queries — highly effective given typical search query skew (Zipfian distribution) |
| **Replica read routing with adaptive replica selection** | Coordinator tracks per-replica response time and routes to the currently-fastest replica of each shard, avoiding a temporarily slow/GC-paused node |
| **Per-shard timeout with partial results** | If a shard doesn't respond within a bounded timeout, return results from the shards that did, flagged as "partial" — availability over completeness for a search UI |
| **Circuit breaking on query complexity** | Expensive queries (deep pagination, huge facet cardinality) are rejected or degraded before they can create cluster-wide tail latency |

### 5.4 Faceting

Facet counts (e.g., "Electronics (12,450), Home (8,200)...") require
aggregating cardinalities across all shards for the current filter set. This
is computed as part of the same scatter-gather query (each shard returns
its local facet counts; the coordinator sums them), avoiding a separate
round-trip. Facet computation is the most CPU-expensive part of a query on
the shard side, so facet fields are indexed as low-cardinality doc-values
structures optimized for aggregation, not full-text search.

## 6. Trade-offs & Alternatives Considered

| Decision | Chosen | Alternative | Why |
|----------|--------|--------------|-----|
| Sharding key | Random hash of `document_id` | Category-based sharding | Avoids hot shards; global queries (facets, cross-category search) need all shards anyway |
| Index update path | CDC + async queue + NRT indexing | Synchronous dual-write from the app on every product update | Decouples indexing throughput/availability from the primary write path; a search cluster incident can't block product catalog writes |
| Query result caching | Redis cache in front of the coordinator | No caching, rely purely on search engine caching | Search query distributions are highly skewed (Zipfian) — an application-level cache captures huge hit rates for near-zero engineering cost |
| Consistency of search results | Eventually consistent (~1-5s indexing lag) | Synchronous strong consistency | A few seconds of staleness for a newly listed product is an acceptable, well-understood trade for the throughput/decoupling benefits |

## 7. Failure Modes & Mitigations

| Failure | Impact | Mitigation |
|---------|--------|------------|
| Shard primary failure | Brief write unavailability for that shard's documents | Automatic promotion of a replica to primary; reads continue uninterrupted from surviving replicas |
| Slow/GC-paused replica | Tail latency spike for queries routed to it | Adaptive replica selection routes around consistently slow nodes; per-shard timeouts bound worst case |
| Indexing queue backlog (e.g., bulk import) | Search results become stale | Indexing workers autoscale on consumer lag; staleness is surfaced via a monitored SLO, not silently tolerated indefinitely |
| Full cluster query overload | Cascading timeouts | Circuit breakers reject excess load with a fast, cheap error rather than queuing requests until every node degrades |

## 8. Interview Follow-Up Questions

1. How would query latency change if you sharded by category instead of randomly, and when might that trade-off flip in favor of category sharding?
2. How do you handle a "hot" query (a viral search term) that could overwhelm specific shards' caches?
3. How would you support personalized ranking (different results per user) without breaking the shared query-result cache?
4. What's your strategy for a zero-downtime full re-index (e.g., changing the analyzer/tokenizer)?
5. How would autocomplete's latency/architecture differ from full search, and why might it use a separate, smaller index?
