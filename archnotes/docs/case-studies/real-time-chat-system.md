# Case Study: Real-Time Chat System

> Design a chat system supporting 1-on-1 and group conversations, presence,
> typing indicators, and message delivery guarantees at WhatsApp/Slack scale.

## 1. Problem Statement

Design the backend for a chat product with:

- 50M daily active users (DAU), 20% concurrently connected at peak (~10M concurrent connections)
- 1-on-1 and group conversations (groups up to 500 members)
- Message delivery with at-least-once semantics and client-side dedup
- Online/offline/"last seen" presence
- Typing indicators (best-effort, no durability required)
- Message history retrievable on new device login (last 30 days hot, older archived)

## 2. Requirements

### Functional
- Send/receive text messages in 1:1 and group conversations
- Delivery receipts (sent → delivered → read)
- Presence (online/away/offline + last-seen timestamp)
- Typing indicators
- Multi-device sync (same account, phone + web + desktop)
- Message history pagination

### Non-functional
- P99 message delivery latency < 250ms for online recipients
- At-least-once delivery, exactly-once *rendering* via client-side idempotency keys
- 99.95% availability
- Horizontally scalable connection layer (10M+ concurrent WebSocket connections)
- Presence updates are best-effort (eventual consistency acceptable, seconds-level staleness)

## 3. Capacity Estimate

```
DAU                          = 50,000,000
Peak concurrent connections  = 10,000,000  (20% of DAU)
Avg messages/user/day        = 40
Total messages/day           = 50M * 40 = 2,000,000,000 (2B)
Avg messages/sec             = 2B / 86,400 ≈ 23,150 msg/s
Peak messages/sec (3x avg)   ≈ 70,000 msg/s

Avg message size             = 150 bytes (text + metadata)
Daily message storage        = 2B * 150B ≈ 300 GB/day
30-day hot storage           ≈ 9 TB (before replication factor)
With 3x replication          ≈ 27 TB hot storage

WebSocket connection memory  ≈ 20 KB/connection (buffers + session state)
10M concurrent connections   ≈ 200 GB across the connection-gateway fleet
  → at 8 GB usable/instance  ≈ 25-30 gateway instances minimum (before headroom)
```

**Takeaway**: the binding constraint isn't message throughput (70K msg/s is
comfortably within a single well-partitioned Kafka cluster's capability) —
it's **concurrent connection count**, which drives the connection-gateway
tier's horizontal scale and the need for a presence/routing layer that scales
independently of message storage.

## 4. High-Level Architecture

```mermaid
flowchart TB
    subgraph Clients
        C1[Mobile Client]
        C2[Web Client]
        C3[Desktop Client]
    end

    subgraph "Connection Layer"
        LB[L4 Load Balancer]
        GW1[Gateway Node 1]
        GW2[Gateway Node 2]
        GWN[Gateway Node N]
    end

    subgraph "Routing & Presence"
        Presence[(Presence Store - Redis Cluster)]
        Router[Message Router Service]
    end

    subgraph "Durability"
        Kafka[(Kafka - message log, partitioned by conversation_id)]
        MsgDB[(Message Store - Cassandra/ScyllaDB)]
    end

    subgraph "Sync & Fan-out"
        FanoutWorker[Fan-out Workers]
        PushNotif[Push Notification Service - APNs/FCM]
    end

    C1 & C2 & C3 -->|WebSocket| LB
    LB --> GW1 & GW2 & GWN
    GW1 & GW2 & GWN <-->|conn registry| Presence
    GW1 & GW2 & GWN --> Router
    Router --> Kafka
    Kafka --> FanoutWorker
    Kafka --> MsgDB
    FanoutWorker -->|recipient online?| Presence
    FanoutWorker -->|deliver via gateway| GW1 & GW2 & GWN
    FanoutWorker -->|recipient offline| PushNotif
```

## 5. Deep Dive

### 5.1 Connection routing: who owns which WebSocket?

Each gateway node holds an in-memory map of `userId -> connection`. When a
message needs delivery, the fan-out worker must find *which gateway node*
holds the recipient's live connection. Two viable approaches:

| Approach | How it works | Trade-off |
|----------|---------------|-----------|
| **Presence registry (chosen)** | Redis Cluster stores `userId -> gatewayNodeId` with a short TTL, refreshed by heartbeat | Extra hop per delivery, but decouples gateway scaling from routing logic and survives gateway restarts cleanly |
| Consistent hashing of userId to gateway | Client connects to the gateway node computed by `hash(userId) % N` | No registry lookup needed, but rebalancing on scale-up/down forces mass reconnects |

We chose the presence registry because gateway fleets in practice autoscale
frequently (daily traffic curve), and forcing 10M reconnects on every scaling
event is an unacceptable thundering herd.

### 5.2 Delivery guarantees & ordering

- **At-least-once** delivery: the message router writes to Kafka
  (partitioned by `conversation_id` for per-conversation ordering) *before*
  acknowledging the sender, so a crash between "sent" and "durably queued"
  is not possible.
- Clients attach a **client-generated message UUID**; the message store's
  primary key is `(conversation_id, message_uuid)`, making retried writes
  idempotent and enabling exactly-once *rendering* on the client even though
  the transport is at-least-once.
- Per-conversation ordering is preserved by Kafka partition assignment
  (`partition = hash(conversation_id) % partitionCount`), so a single
  conversation's messages are always processed by the same consumer in order.

### 5.3 Group fan-out at scale

For a 500-member group, a single message requires up to 500 deliveries. Two
strategies:

| Strategy | Description | When to use |
|----------|-------------|-------------|
| **Fan-out on write (chosen for groups ≤ 500)** | Fan-out worker writes a delivery record per online recipient immediately | Simple, low read latency; fine at this group size ceiling |
| Fan-out on read | Recipients pull unread messages for a conversation on-demand | Better for very large "broadcast" channels (10K+ members) where write fan-out would be prohibitively expensive |

Given the stated 500-member cap, fan-out-on-write keeps read paths simple;
a "channels" feature with much larger membership would need fan-out-on-read
or a hybrid (fan-out to online users, pull for the rest) — worth flagging as
an explicit scope boundary in an interview.

### 5.4 Presence

Presence is intentionally **not** routed through the durable message log —
it's high-frequency, low-value-per-update, and staleness of a few seconds is
acceptable. Each gateway heartbeats the connection's liveness into Redis
with a 30s TTL; "last seen" is written to a slower-path store (e.g. the same
Redis key's last-write timestamp, or a periodic batch flush to Postgres) on
disconnect.

## 6. Trade-offs & Alternatives Considered

| Decision | Chosen | Alternative | Why |
|----------|--------|--------------|-----|
| Message store | Cassandra/ScyllaDB (wide-column) | PostgreSQL | Chat history is append-heavy, read-by-conversation-and-time-range — a natural fit for a wide-column store partitioned by `conversation_id` with `message_timestamp` as clustering key; avoids Postgres write amplification at this scale |
| Transport | WebSocket | Long polling / SSE | Bidirectional (typing indicators, read receipts flow both ways); SSE is one-way, long polling wastes connections at this concurrency |
| Durable queue | Kafka | Direct DB write + polling | Decouples ingestion rate from fan-out/storage rate; replay capability for recovering from fan-out worker outages |
| Presence store | Redis Cluster | Zookeeper / etcd | Presence is high-write, TTL-based, latency-sensitive — Redis's data model and speed fit better than a consensus store designed for low-write-rate config data |

## 7. Failure Modes & Mitigations

| Failure | Impact | Mitigation |
|---------|--------|------------|
| Gateway node crash | Connected clients disconnect | Clients auto-reconnect with exponential backoff; presence registry TTL expires stale entries within 30s so fan-out doesn't route to a dead node |
| Kafka partition leader failure | Brief write unavailability for affected conversations | Kafka's built-in leader election (ISR); producer retries with idempotent producer config |
| Fan-out worker lag | Delayed delivery, growing consumer lag | Autoscale fan-out workers on consumer lag metric; lag alerting at a defined SLO threshold |
| Redis presence cluster partition | Stale/incorrect online status | Presence is explicitly best-effort/eventually-consistent by requirement — degrade gracefully to "assume offline, push-notify" rather than block delivery |

## 8. Interview Follow-Up Questions

1. How would you support end-to-end encryption without breaking server-side search/fan-out?
2. How does read-receipt fan-out change if a group has 10,000 members instead of 500?
3. How would you implement "edit message" and "delete for everyone" given the append-only message log?
4. What changes if you need multi-region active-active with users in both regions in the same conversation?
5. How would you rate-limit a single user to prevent message-spam abuse without adding perceptible latency to legitimate senders?
