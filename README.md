# Smart Grocery Web Application 🛒

Smart Grocery Web is a full-stack e-commerce project tailored for a grocery store. It provides a seamless shopping experience for users while offering a comprehensive administrative dashboard for store managers to handle products, users, wishlists, and reviews.

## 🌟 Key Features

### For Users
* **Authentication:** Secure Signup and Login functionality.
* **Product Browsing:** View a wide variety of grocery items with categories and details.
* **Wishlist Management:** Add or remove favorite products to a personal wishlist.
* **Reviews & Ratings:** Leave reviews and share feedback on purchased products.

### For Admins
* **Admin Dashboard:** Centralized panel to manage the entire store.
* **User Management:** View registered users and manage their access.
* **Product Management:** Add, edit, or remove products from the inventory.
* **Feedback Monitoring:** View and manage user reviews across the platform.

## 🛠️ Tech Stack

* **Frontend:** React.js, Vite, Tailwind CSS, React Router DOM, Recharts, Lucide React
* **Backend:** Node.js, Express.js
* **Database:** PostgreSQL
* **Authentication:** JSON Web Tokens (JWT) & bcrypt

---

## 🚀 Getting Started

Follow these steps to set up the project locally on your machine.

### Prerequisites
Make sure you have the following installed:
* [Node.js](https://nodejs.org/) (v16.0 or higher recommended)
* [PostgreSQL](https://www.postgresql.org/)

### 1. Database Setup
1. Open your PostgreSQL terminal (psql) or PgAdmin.
2. Create a new database named `SMART_GROCERY_STORE`:
   ```sql
   CREATE DATABASE "SMART_GROCERY_STORE";
   ```
3. Run the SQL scripts provided in `grocery-backend/database.sql` to create the required tables for users, products, wishlists, and reviews. 

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd grocery-backend
   ```
2. Install necessary dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `grocery-backend` directory and add your environment variables:
   ```env
   PORT=5000
   DB_USER=postgres
   DB_PASSWORD=your_postgres_password
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=SMART_GROCERY_STORE
   JWT_SECRET=your_jwt_secret_key
   ```
4. Start the backend server:
   ```bash
   node server.js
   # Or use nodemon for development:
   # npm run dev
   ```
   *The server will run on `http://localhost:5000`.*

### 3. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd grocery-frontend
   ```
2. Install necessary dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend will run on `http://localhost:5173` (or the port specified by Vite).*

## 💡 Important Notes for Developers
* **Routing:** All protected admin routes require a valid JWT token. Ensure you're logged in as an admin to access the dashboard.
* **Environment Variables:** Never commit the `.env` file to version control. It is already included in the `.gitignore` file.
