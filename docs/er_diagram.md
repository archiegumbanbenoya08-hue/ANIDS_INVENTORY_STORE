# Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o{ STOCK_TRANSACTIONS : processes
    ITEMS ||--o{ STOCK_TRANSACTIONS : records
    
    USERS {
        int id PK
        string name
        string email UK
        string password
        string role
        datetime created_at
    }

    ITEMS {
        int id PK
        string item_name
        string description
        string category
        int quantity
        int min_stock_level
        datetime created_at
        datetime updated_at
    }

    STOCK_TRANSACTIONS {
        int id PK
        int item_id FK
        string transaction_type
        int quantity
        int processed_by FK
        datetime transaction_date
    }
```

## Table Descriptions

### 1. Users
Stores user account information and roles (Admin, Manager, Staff).

### 2. Items
Stores inventory item details, current quantities, and minimum stock thresholds for alerts.

### 3. Stock Transactions
Audit trail for every stock movement (IN/OUT). Linked to the item and the user who performed the action.
- `ON DELETE CASCADE` is applied to `item_id` to ensure logs are cleaned if an item is removed.
