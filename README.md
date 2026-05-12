# ANIDS Inventory Store System

A comprehensive, professional-grade inventory management system with role-based access control, stock tracking, and reporting capabilities.

## Features
- **Role-Based Access Control**: Admin, Manager, and Staff roles with specific permissions.
- **Inventory Management**: Full CRUD operations for items (Admin/Manager).
- **Stock Tracking**: Record IN/OUT transactions and monitor stock levels.
- **Automated Alerts**: Color-coded badges for In Stock, Low Stock, and Out of Stock.
- **Reporting**: Generate Daily, Low Stock, and Transaction reports in PDF and Excel formats.
- **Dashboard**: Real-time summary of inventory metrics.

## Technical Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript, Axios, jsPDF, SheetJS.
- **Backend**: Node.js, Express.js, JWT, bcryptjs.
- **Database**: MySQL.

## Installation
1. Clone the repository.
2. Install dependencies: `npm install`.
3. Configure `.env` file with your database credentials.
4. Initialize the database using `database/schema.sql`.
5. Start the server: `npm start`.

## Directory Structure
- `/client`: Frontend assets (HTML, CSS, JS).
- `/server`: Backend logic (Controllers, Models, Routes, Middleware).
- `/database`: SQL schema and initialization scripts.
- `/docs`: Technical documentation and ER diagrams.
