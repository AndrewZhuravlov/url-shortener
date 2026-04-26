# Ideal System Design (Production Target)

This document describes a target architecture that extends the current API with:

- Kubernetes horizontal scaling when CPU usage is above 75%
- API Gateway with load balancing
- Redis read-through caching for low-latency reads

## 1) High-level architecture

```mermaid
flowchart LR
  Client[Client Apps]
  GW[API Gateway]
  Ingress[K8s Ingress / L7 LB]
  SVC[Links API Service]
  REDIS[(Redis Cache)]
  DB[(PostgreSQL)]
  OBS[Observability: Logs/Metrics/Traces]

  Client --> GW
  GW --> Ingress
  Ingress --> SVC
  SVC <--> REDIS
  SVC <--> DB
  SVC --> OBS
```

## 2) Kubernetes deployment and autoscaling

```mermaid
graph TD;
  HPA["HPA target CPU above 75"] ;
  DEP["Deployment links-api"] ;
  P1["Pod 1"] ;
  P2["Pod 2"] ;
  PN["Pod N"] ;

  HPA --> DEP ;
  DEP --> P1 ;
  DEP --> P2 ;
  DEP --> PN ;
```

### Suggested HPA policy

- `minReplicas`: 2
- `maxReplicas`: 20
- Scale out when average CPU utilization exceeds `75%`
- Cooldown windows to avoid scaling thrash

## 3) API Gateway responsibilities

- TLS termination
- Request routing and load balancing to the K8s service
- Rate limiting / request quotas
- Auth policy enforcement (optional centralized JWT checks)
- Request/response logging and correlation ID propagation
- Canary routing for safe rollout

### Rate limiting and throttling policy

- Apply layered controls:
  - Edge/Gateway global rate limits (per IP, per route group)
  - App-level auth throttling (per IP + per account/email key)
- Suggested defaults:
  - `POST /auth/login`: 5 requests/minute per IP+email, with temporary cooldown on repeated failures
  - `POST /auth/register`: 3 requests/minute per IP
  - `GET /links/:code`: higher public read limit with abuse detection and bot heuristics
- Enforce response semantics:
  - return `429 Too Many Requests` with `Retry-After`
  - emit structured events for blocked requests and failed auth bursts
- Back limits with Redis counters for distributed consistency across horizontally scaled pods.

## 4) Redis read-through cache strategy

Use read-through for read-heavy endpoints (`GET /links`, `GET /links/:code`):

```mermaid
sequenceDiagram
  participant C as Client
  participant A as API
  participant R as Redis
  participant D as PostgreSQL

  C->>A: GET /links?search=...
  A->>R: GET cache-key
  alt cache hit
    R-->>A: cached payload
    A-->>C: 200 low-latency response
  else cache miss
    A->>D: query DB
    D-->>A: result
    A->>R: SETEX cache-key ttl result
    A-->>C: 200 response
  end
```

### Cache key model

- User list: `links:list:{userId}:{offset}:{limit}:{search}`
- Redirect: `links:code:{code}`

### Invalidation rules

- On `POST /links`, invalidate related list keys for that user (`links:list:{userId}:*`)
- Optionally prime `links:code:{code}` immediately
- Use short TTLs (for example 30-120 seconds) for list caches to simplify consistency

## 5) Data and indexing strategy

- Keep unique index on short `code`
- Keep `(user_id, created_at)` for user-scoped sorted listing
- Keep trigram indexes for `ILIKE '%...%'` search on `code` and `original_url`

## 6) Reliability and operations

- Health probes: `/` for liveness and readiness
- Zero-downtime rollout: rolling update with readiness gates
- Pod disruption budget to keep minimum healthy replicas
- Centralized logs with request IDs (already aligned with `nestjs-pino`)
- SLO examples:
  - p95 latency < 150 ms for cached reads
  - p99 error rate < 0.5%

## 7) Security baseline

- Secrets from secret manager (not plain env files in production)
- Network policies restricting DB/Redis access
- WAF/rate limits at gateway
- JWT secret rotation policy

## 8) Incremental rollout plan

1. Introduce API Gateway + Ingress in front of current service.
2. Deploy Redis and enable read-through for `GET /links/:code`.
3. Extend cache to `GET /links` with keying and invalidation.
4. Enable HPA (CPU > 75%), then tune min/max replicas under load tests.
