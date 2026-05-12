# ANIDS Inventory Store API Specification

## Authentication
- `POST /api/auth/login`: Authenticate user and return JWT token.

## Items Management
- `GET /api/items`: Get all inventory items.
- `GET /api/items/:id`: Get a single item by ID.
- `POST /api/items`: Create a new item (Admin/Manager only).
- `PUT /api/items/:id`: Update an item (Admin/Manager only).
- `DELETE /api/items/:id`: Delete an item (Admin only).

## Stock Transactions
- `POST /api/stock/in`: Record stock incoming transaction.
- `POST /api/stock/out`: Record stock outgoing transaction.
- `GET /api/stock/history`: Get transaction history.
- `GET /api/stock/summary`: Get dashboard summary statistics.

## Roles
- **Admin**: Full access to all features.
- **Manager**: Access to inventory, stock, and reports. Cannot delete items or manage users.
- **Staff**: Access to view inventory and record stock transactions.
