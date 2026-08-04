# Decision Matrices

Reusable comparison tables for recurring system design trade-offs. Use these
as a starting point, not gospel — always validate against the specific
requirements at hand (especially consistency and latency budgets).

## Consistency Models

| Model | Guarantee | Latency cost | Use when |
|-------|-----------|---------------|----------|
| Strict serializability | Reads/writes appear instantaneous and globally ordered | Highest | Financial ledgers, inventory counts that must never oversell |
| Sequential consistency | All processes see operations in the same order (not necessarily real-time) | High | Multi-step workflows where order matters more than absolute recency |
| Causal consistency | Causally related operations are seen in order; concurrent ones may reorder | Medium | Collaborative editing, comment threads |
| Read-your-writes | A user always sees their own writes immediately, others may lag | Low-Medium | Social feeds, profile updates |
| Eventual consistency | All replicas converge given enough time, no ordering guarantee | Lowest | Presence, like counts, search index freshness |

## Caching Strategies

| Strategy | How it works | Trade-off |
|----------|----------------|-----------|
| Cache-aside (lazy loading) | App checks cache, on miss reads DB and populates cache | Simple; first request after eviction is slow; risk of stale data if not invalidated on write |
| Write-through | Writes go to cache and DB synchronously | Cache always fresh; adds write latency |
| Write-behind (write-back) | Writes go to cache immediately, DB updated asynchronously | Fast writes; risk of data loss if cache fails before flush |
| Read-through | Cache itself is responsible for loading from DB on miss (transparent to app) | Cleaner app code; couples cache and DB access patterns |

## Data Partitioning (Sharding) Strategies

| Strategy | Description | Trade-off |
|----------|-------------|-----------|
| Hash-based | `shard = hash(key) % N` | Even distribution, but resharding (changing N) requires massive data movement unless consistent hashing is used |
| Range-based | Shard boundaries defined by key ranges | Enables efficient range queries; risk of hot shards if key distribution is skewed (e.g., time-ordered IDs) |
| Directory-based | A lookup service maps keys to shards explicitly | Maximum flexibility (rebalance without a formula change); the directory itself becomes a critical, must-scale component |
| Geography-based | Shard by region/data residency requirement | Natural fit for compliance (GDPR data residency); uneven load across regions |

## Message Queue Selection

| System | Ordering | Delivery guarantee | Best for |
|--------|----------|----------------------|----------|
| Kafka | Per-partition ordering | At-least-once (exactly-once with idempotent producer + transactional consumer) | High-throughput event streaming, log-based architectures, replay needs |
| RabbitMQ | Per-queue (with caveats under multiple consumers) | At-least-once / at-most-once configurable | Complex routing topologies, task queues, lower absolute throughput needs |
| SQS (standard) | Best-effort, not guaranteed | At-least-once | Simple decoupling, AWS-native, don't need strict ordering |
| SQS (FIFO) | Strict per-group ordering | Exactly-once (within limits) | AWS-native with ordering requirements, lower throughput ceiling than standard |
| Pulsar | Per-partition ordering | At-least-once / exactly-once | Multi-tenant queueing needs, geo-replication built in |

## Real-Time Transport Selection

| Transport | Direction | Overhead | Best for |
|-----------|-----------|----------|----------|
| WebSocket | Bidirectional | Persistent connection, moderate memory/conn | Chat, collaborative editing, gaming — needs client→server pushes |
| Server-Sent Events (SSE) | Server → client only | Lower than WebSocket, HTTP/2 friendly | Live feeds, notifications, dashboards — no client push needed |
| Long polling | Server → client (simulated) | Highest (repeated HTTP overhead) | Fallback for environments blocking WebSocket/SSE |
| gRPC streaming | Bidirectional | Efficient (HTTP/2 + protobuf) | Service-to-service real-time needs, not typically browser-facing |

## SQL vs. NoSQL (a sharper framing than "it depends")

| If your workload needs... | Lean toward |
|----------------------------|-------------|
| Multi-row ACID transactions across entities | Relational (Postgres/MySQL) |
| Flexible, evolving schema with high write volume, simple access patterns | Document store (MongoDB) or wide-column (Cassandra) |
| Time-ordered, append-heavy, range-queried by time | Wide-column (Cassandra/ScyllaDB) or time-series DB |
| Complex relationship traversal (friend-of-friend, fraud rings) | Graph database (Neo4j) |
| Sub-millisecond key-value lookups at massive scale | Redis / DynamoDB |
| Full-text search with relevance ranking | Search engine (Elasticsearch/OpenSearch), not a general-purpose DB |

## Load Balancing Algorithms

| Algorithm | Behavior | Best for |
|-----------|----------|----------|
| Round robin | Cycles through servers evenly | Homogeneous servers, uniform request cost |
| Least connections | Routes to server with fewest active connections | Long-lived connections (WebSocket) or variable request duration |
| Weighted round robin | Round robin with per-server capacity weights | Heterogeneous server capacity |
| Consistent hashing | Routes based on a hash of the request key | Cache-affinity needs (route same user/key to same backend) |
| Latency-based | Routes to the historically fastest-responding server | Multi-region setups optimizing for client latency |
