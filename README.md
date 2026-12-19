# ATM NEXUS

A web-based ATM fraud detection system that monitors transactions, flags risky activity, and gives admins a dashboard to review complaints and risk alerts.

## Features
- User registration and login with JWT authentication
- Transaction monitoring
- Fraud detection and risk scoring
- Complaint submission and tracking
- Admin dashboard with role-based access

## Tech Stack
- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express
- **Database:** MySQL
- **Security:** bcrypt password hashing, JWT tokens, Helmet

## Project Structure
```
ATM-NEXUS/
├── backend/     # Express API (controllers, routes, middleware, services)
├── frontend/    # Web pages
├── css/         # Styles
├── js/          # Client-side scripts
└── *.html       # Main pages
```

## How to Run

1. **Clone the repository**
   ```bash
   git clone https://github.com/shivakumar-rallabanda09/ATM-NEXUS.git
   cd ATM-NEXUS/backend
   ```

2. **Install packages**
   ```bash
   npm install
   ```

3. **Create a `.env` file** inside the `backend` folder:
   ```
   PORT=5001
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=your_mysql_user
   DB_PASSWORD=your_mysql_password
   DB_NAME=your_database_name
   JWT_SECRET=your_long_random_secret
   ```

4. **Set up the MySQL database** and create the required tables (for example `users`, `transactions`, `complaints`).

5. **Start the server**
   ```bash
   node src/server.js
   ```
   The API runs at `http://localhost:5001`.

6. **Open the app** by opening `index.html` in your browser.

## Team
- Shivakumar Rallabanda
- Aveta Abhiram

## Note
Never upload your .env file to GitHub. It contains your database password and secret key.
