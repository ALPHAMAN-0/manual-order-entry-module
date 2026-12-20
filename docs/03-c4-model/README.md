# C4 model

The [C4 model](https://c4model.com) shows the architecture as maps at different zoom levels. Each
level zooms into one box of the level above.

| Level | Diagram | Shows |
|-------|---------|-------|
| 1 | [System Context](01-system-context.md) | Order Desk as one box, and who uses it |
| 2 | [Container](02-container.md) | The parts that run or store data |
| 3 | [Component](03-component.md) | The main parts inside the Web App and the API Server |
| 4 | [Code](04-code.md) | The database entities |
| + | [Deployment](05-deployment.md) | Where the containers run |

A "container" in C4 is anything that runs or stores data on its own. It is not a Docker container.

## Legend

```mermaid
flowchart LR
    p(["<b>Person</b>"])
    s["<b>Software system</b><br/>this one"]
    c["<b>Container</b>"]
    k["<b>Component</b>"]
    d[("<b>Data store</b>")]
    classDef c4person fill:#08427b,stroke:#052e56,color:#ffffff
    classDef c4system fill:#1168bd,stroke:#0b4884,color:#ffffff
    classDef c4container fill:#438dd5,stroke:#2e6295,color:#ffffff
    classDef c4component fill:#85bbf0,stroke:#5d82a8,color:#000000
    classDef c4external fill:#999999,stroke:#6b6b6b,color:#ffffff
    class p c4person
    class s c4system
    class c,d c4container
    class k c4component
```

## Notation rules

1. Every element shows its name, type, technology and one-line responsibility.
2. Every arrow points one way and says what it does and how.
3. Every diagram names its level and scope.
4. A diagram has at most about 15 to 20 elements.
5. Names are the same in every diagram and page.
6. Diagrams show only what exists in the code.
