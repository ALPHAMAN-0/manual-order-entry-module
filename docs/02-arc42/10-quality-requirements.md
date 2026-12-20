# 10. Quality Requirements

The quality goals from [§1](01-introduction-and-goals.md) as scenarios that can be tested.

## Quality tree

```mermaid
flowchart LR
    q["Quality"]
    q --> rel["Reliability"]
    q --> sec["Security"]
    q --> use["Usability"]
    q --> mnt["Maintainability"]
    rel --> s1["QS-1"]
    rel --> s2["QS-2"]
    sec --> s3["QS-3"]
    sec --> s4["QS-4"]
    use --> s5["QS-5"]
    use --> s6["QS-6"]
    mnt --> s7["QS-7"]
```

## Quality scenarios

| ID | Quality | Scenario | Measure | Related requirement |
|----|---------|----------|---------|---------------------|
| QS-1 | Reliability | 8 orders for one unit each arrive at once, with 5 in stock | 5 are saved, 3 get 409, stock is 0 | NFR-02 ([RTM](../05-rtm/README.md#non-functional-requirements)) |
| QS-2 | Reliability | One line of an order exceeds the stock | No order is saved and no stock changes | NFR-02 ([RTM](../05-rtm/README.md#non-functional-requirements)) |
| QS-3 | Security | A request has missing, wrong or oversized values | 400 with a message for each field | NFR-03 ([RTM](../05-rtm/README.md#non-functional-requirements)) |
| QS-4 | Security | Search text contains SQL or wildcard characters | It is treated as plain text | NFR-04 ([RTM](../05-rtm/README.md#non-functional-requirements)) |
| QS-5 | Usability | An admin opens a page on a 375 pixel wide phone | No sideways scrolling | NFR-06 ([RTM](../05-rtm/README.md#non-functional-requirements)) |
| QS-6 | Usability | Loading the products fails | A message and a "Try again" button that works | NFR-07 ([RTM](../05-rtm/README.md#non-functional-requirements)) |
| QS-7 | Maintainability | A developer runs the coverage command | At least 80% for the shared rules, services and routes | NFR-05 ([RTM](../05-rtm/README.md#non-functional-requirements)) |

Response times: target not defined.

**Evidence:** `tests/integration/orders.test.ts`, `tests/integration/customers.test.ts`, `e2e/orders.spec.ts`, `vitest.config.ts`
