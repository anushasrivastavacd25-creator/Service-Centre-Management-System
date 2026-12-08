# ER diagram (Mermaid)

Render at https://mermaid.live and screenshot for the report. Field names are exactly those of the FDS field list (DB.pdf).
Every table has its own primary key (id), so names can repeat. Records point at customers and technicians by id (customerId, technicianId); vehicles are identified by their unique vehicleNumber. The name fields stay in the tables because the spec lists them; the server copies them from the id.

```mermaid
erDiagram
    CUSTOMERS  ||--o{ VEHICLES   : "customerId"
    CUSTOMERS  ||--o{ BOOKINGS   : "customerId"
    VEHICLES   ||--o{ BOOKINGS   : "vehicleNumber"
    CUSTOMERS  ||--o{ JOB_CARDS  : "customerId"
    VEHICLES   ||--o{ JOB_CARDS  : "vehicleNumber"
    TECHNICIANS |o--o{ JOB_CARDS : "technicianId"

    CUSTOMERS {
        bigint id PK
        string customerName "not unique"
        string phone "10 digits; name+phone unique"
        string email
        string address
        string status "ACTIVE | INACTIVE"
    }
    VEHICLES {
        bigint id PK
        string vehicleNumber UK
        bigint customerId FK
        string customerName
        string make
        string model
        int year
        string status
    }
    BOOKINGS {
        bigint id PK
        bigint customerId FK
        string customerName
        string vehicleNumber FK
        string serviceType
        date bookingDate
        string status "PENDING | CONFIRMED | COMPLETED | CANCELLED"
        string notes
    }
    TECHNICIANS {
        bigint id PK
        string name "not unique"
        string specialization
        string phone
        string availability "AVAILABLE | BUSY | ON_LEAVE"
        string status "ACTIVE | INACTIVE"
    }
    USERS {
        bigint id PK
        string username UK
        string passwordHash
        string fullName
        string role
    }
    JOB_CARDS {
        bigint id PK
        string jobCardNumber UK
        bigint customerId FK
        string customerName
        string vehicleNumber FK
        bigint technicianId FK "nullable"
        string technicianName
        string status "OPEN | IN_PROGRESS | COMPLETED"
        decimal estimatedCost
        string issueDescription
        datetime createdAt
    }
```

`DASHBOARD` is not a table: `GET /api/dashboard` computes the counts and the 5 most recent job cards.
