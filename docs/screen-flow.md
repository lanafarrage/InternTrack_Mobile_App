# Screen flow

```mermaid
flowchart TD
    Start([App opens]) --> R{Saved login?}
    R -->|no| W[Welcome]
    R -->|yes| D
    W -->|Log in| L[Log in]
    W -->|Create account| S[Sign up]
    L <-->|switch| S
    L -->|POST /auth/login| D
    S -->|POST /auth/register| D
    subgraph Protected [Only when logged in]
        D[Dashboard tab] <--> A[Applications tab<br/>search and filter]
        D -->|tap a recent item| X[Application details]
        A -->|tap a card| X
        D -->|Add| F[Add / Edit form]
        A -->|Add| F
        X -->|Edit| F
        F -->|Save| Back[Previous screen]
        X -->|Delete and confirm| A
    end
    Protected -->|Log out, or token expired| W
```
