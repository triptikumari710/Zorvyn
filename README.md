# Finance Dashboard — MERN Stack

A full-stack finance dashboard built with the MERN stack. Supports role-based access control, financial record management, and analytics.

---

## Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS, Recharts  |
| Backend    | Node.js, Express.js                     |
| Database   | MongoDB, Mongoose                       |
| Auth       | JWT (jsonwebtoken), bcryptjs            |
| Validation | express-validator                       |
| Other      | express-rate-limit, axios               |

---

## Project Structure

```
finance-dashboard/
├── server/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── models/
│   │   ├── User.js                # User schema (role, password hash, isActive)
│   │   └── FinancialRecord.js     # Record schema (soft delete, createdBy)
│   ├── middleware/
│   │   ├── auth.js                # JWT authenticate + RBAC authorize
│   │   └── validate.js            # express-validator error handler
│   ├── controllers/
│   │   ├── authController.js      # register, login, me
│   │   ├── userController.js      # listUsers, getUser, updateUser, deleteUser
│   │   ├── recordController.js    # CRUD for financial records
│   │   └── dashboardController.js # summary, categories, trends, recent
│   ├── services/
│   │   └── dashboardService.js    # MongoDB aggregation pipelines
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── records.js
│   │   └── dashboard.js
│   └── index.js                   # Express app entry point
├── client/
│   ├── src/
│   │   ├── api/                   # Axios API call functions
│   │   ├── context/
│   │   │   └── AuthContext.jsx    # JWT + user state management
│   │   ├── components/
│   │   │   ├── Navbar.jsx         # Top nav with role badge + logout
│   │   │   ├── ProtectedRoute.jsx # Route guard by role
│   │   │   ├── RecordModal.jsx    # Create/Edit record modal
│   │   │   └── StatCard.jsx       # Summary stat card
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx       # Registration with role selector
│   │   │   ├── Dashboard.jsx      # Charts + summary (analyst, admin)
│   │   │   ├── Records.jsx        # Records table with filters
│   │   │   └── Users.jsx          # User management (admin only)
│   │   ├── App.jsx                # Routes + role-based protection
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js             # Proxy /api → localhost:5000
│   └── tailwind.config.js
├── .env.example
└── package.json
```

---

## Setup

### 1. Clone and install backend dependencies

```bash
cd finance-dashboard
cp .env.example .env
npm install
```

### 2. Configure environment variables

Edit `.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/finance_dashboard
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
```

### 3. Install frontend dependencies

```bash
cd client
npm install
```

### 4. Run both servers

```bash
# Terminal 1 — backend (port 5000)
cd finance-dashboard
npm run dev

# Terminal 2 — frontend (port 3000)
cd finance-dashboard/client
npm run dev
```

Open `http://localhost:3000`

---

## Features Implemented

### 1. User and Role Management
- Register with a chosen role (viewer, analyst, admin)
- Login with JWT authentication
- Admin can list, update role/status, and delete users
- Inactive users are blocked from logging in even with a valid token

### 2. Financial Records CRUD
- Create, read, update, and delete financial records
- Each record stores: amount, type, category, date, notes, createdBy
- Soft delete — records are flagged `isDeleted: true`, never removed from DB
- Mongoose pre-query hook auto-excludes soft-deleted records on all finds

### 3. Record Filtering
- Filter by type (income / expense)
- Filter by category (partial, case-insensitive match)
- Filter by date range (startDate, endDate)
- Search within notes field
- Fully paginated results

### 4. Dashboard Summary APIs
- Total income, total expenses, net balance
- Category-wise totals (grouped by category + type)
- Monthly trends for last N months (default 12, max 24)
- Recent activity feed (default 10, max 50)
- All powered by MongoDB aggregation pipelines in `dashboardService.js`

### 5. Role-Based Access Control
- `authenticate` middleware verifies JWT on every protected route
- `authorize(...roles)` factory middleware gates routes by role
- Frontend mirrors RBAC: edit/delete buttons hidden for non-admins, `/users` route blocked via `ProtectedRoute`

| Action                        | viewer | analyst | admin |
|-------------------------------|--------|---------|-------|
| View financial records        | ✅     | ✅      | ✅    |
| Access dashboard analytics    | ❌     | ✅      | ✅    |
| Create / update / delete records | ❌  | ❌      | ✅    |
| Manage users                  | ❌     | ❌      | ✅    |

### 6. Input Validation and Error Handling
- `express-validator` chains on all routes (email format, amount min, enum checks, MongoId params)
- Returns `422` with field-level error array on invalid input
- Consistent HTTP status codes: `201` create, `404` not found, `409` conflict, `401/403` auth, `500` server error

### 7. Data Persistence
- MongoDB via Mongoose with typed schemas and validators
- Passwords hashed with bcryptjs (salt rounds: 12)
- JWT tokens expire in 7 days (configurable via `JWT_EXPIRES_IN`)

---

## API Reference

### Auth

| Method | Endpoint           | Auth | Description                    |
|--------|--------------------|------|--------------------------------|
| POST   | /api/auth/register | No   | Register with name, email, password, role |
| POST   | /api/auth/login    | No   | Login, receive JWT             |
| GET    | /api/auth/me       | Yes  | Get current user profile       |

### Users (admin only)

| Method | Endpoint        | Description                          |
|--------|-----------------|--------------------------------------|
| GET    | /api/users      | List users — query: page, limit, role, isActive |
| GET    | /api/users/:id  | Get a single user                    |
| PATCH  | /api/users/:id  | Update role or isActive status       |
| DELETE | /api/users/:id  | Permanently delete a user            |

### Financial Records

| Method | Endpoint          | Roles              | Description                  |
|--------|-------------------|--------------------|------------------------------|
| GET    | /api/records      | viewer, analyst, admin | List with filters + pagination |
| GET    | /api/records/:id  | viewer, analyst, admin | Get single record            |
| POST   | /api/records      | admin              | Create a record              |
| PUT    | /api/records/:id  | admin              | Update a record              |
| DELETE | /api/records/:id  | admin              | Soft-delete a record         |

Query params for `GET /api/records`: `type`, `category`, `startDate`, `endDate`, `search`, `page`, `limit`

### Dashboard (analyst + admin)

| Method | Endpoint                  | Description                              |
|--------|---------------------------|------------------------------------------|
| GET    | /api/dashboard/summary    | Total income, expenses, net balance      |
| GET    | /api/dashboard/categories | Totals grouped by category and type      |
| GET    | /api/dashboard/trends     | Monthly income/expense — query: `months` |
| GET    | /api/dashboard/recent     | Latest records — query: `limit`          |

---

## Example Requests

**Register**
```json
POST /api/auth/register
{
  "name": "Alice",
  "email": "alice@example.com",
  "password": "secret123",
  "role": "admin"
}
→ 201 { "token": "...", "user": { "id": "...", "role": "admin" } }
```

**Create Record**
```json
POST /api/records
Authorization: Bearer <token>
{
  "amount": 15000,
  "type": "income",
  "category": "Salary",
  "date": "2026-04-01",
  "notes": "April salary"
}
→ 201 { "_id": "...", "amount": 15000, "type": "income", ... }
```

**Dashboard Summary**
```json
GET /api/dashboard/summary?startDate=2026-01-01&endDate=2026-04-30
Authorization: Bearer <token>

→ 200 { "totalIncome": 50000, "totalExpenses": 23000, "netBalance": 27000 }
```

---

## Assumptions & Tradeoffs

- **Role chosen at signup** — users pick their own role during registration. Admins can change roles later via the Users page.
- **Soft delete** — records are flagged `isDeleted: true` rather than removed, preserving audit history.
- **Viewer cannot access dashboard** — analytics are restricted to analyst/admin since aggregated data is considered sensitive.
- **No refresh tokens** — only access tokens are issued for simplicity. Add a refresh token flow for production.
- **Rate limiting** — applied globally at 100 req/15min. Tighten auth endpoints separately in production.
- **No CORS config** — add the `cors` package if the frontend is hosted on a different origin.
- **Currency** — all amounts displayed in Indian Rupees (₹) using `en-IN` locale formatting.
