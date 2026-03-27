# Responsive E-Commerce Web Application

A full-stack e-commerce web application with a state-persistent shopping cart built using React, Vanilla CSS, Node.js, Express, and MySQL.

## Features
- **Frontend**: Mobile-first responsive UI built with React + Vite and completely styled leveraging native Vanilla CSS.
- **Backend API**: RESTful API utilizing Node.js and Express.
- **Database**: Normalized MySQL schema optimized for data integrity.
- **Authentication**: JWT-based login, registration, and role-based permissions (Customer vs. Admin).
- **Cart Syncing**: 
  - Guest carts stored in `localStorage`.
  - Authenticated user carts synced and stored in the database.
- **Admin Dashboard**: Create and remove products directly from the UI.

## File Structure Overview
```
e_commerce/
│
├── backend/
│   ├── config/ and db/ (MySQL Schema & Connection logic)
│   ├── controllers/ (Auth, Product, Cart, Order Logic)
│   ├── middleware/ (JWT Validation)
│   ├── routes/ (API Endpoints)
│   ├── server.js (Entry Point)
│   └── .env (Environment variables)
│
└── frontend/
    ├── src/
    │   ├── api/ (Axios configurations)
    │   ├── components/ (Navbar, Loaders, etc)
    │   ├── context/ (Auth and Cart State Management)
    │   ├── pages/ (Home, Admin, Checkout, etc)
    │   ├── App.jsx
    │   ├── index.css (Global Vanilla CSS Stylesheet)
    │   └── main.jsx
    └── vite.config.js
```

## Setup Instructions

### Prerequisites
- Node.js installed
- MySQL installed and running on port `3306`.

### 1. Database Configuration
1. Ensure your MySQL server is running.
2. Open `backend/.env` and update the DB credentials to match your local MySQL configuration:
   ```env
   DB_USER=root
   DB_PASSWORD=your_actual_mysql_password
   DB_NAME=ecommerce
   DB_PORT=3306
   ```

### 2. Backend Initialization
Open a terminal and navigate to the backend folder:
```bash
cd backend
npm install
# Run the initialization script to automatically create the database, table schema, and seed categories
node db/init.js
# Start the backend server
npm run dev
```
The backend API should now be running on `http://localhost:5000`.

### 3. Frontend Initialization
In a new terminal:
```bash
cd frontend
# Install dependencies
npm install
# Start the development server
npm run dev
```
The React app will likely start on `http://localhost:5173`. Open it in your browser.
