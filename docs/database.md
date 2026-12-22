# Database relationships

One `User` has many `Application` records. Each `Application` belongs to exactly one `User`
through the `userId` foreign key. Deleting a user also deletes their applications.

```mermaid
erDiagram
    User ||--o{ Application : has
    User {
        uuid id PK
        varchar name
        varchar email UK
        text passwordHash
        timestamp createdAt
    }
    Application {
        uuid id PK
        varchar company
        varchar position
        varchar location
        enum status "Interested, Applied, Interview, Accepted, Rejected"
        date deadline "optional"
        varchar notes
        timestamp createdAt
        timestamp updatedAt
        uuid userId FK
    }
```
