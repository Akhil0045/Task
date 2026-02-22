# ✅ Task Manager — REST API + React Frontend

A production-ready full-stack app: Express.js backend with JWT auth, Role-Based Access Control, and a React (Vite) frontend.

---

## Prerequisites

- **Node.js 18+** — [download](https://nodejs.org)
- **MongoDB** — [MongoDB Community](https://www.mongodb.com/try/download/community) or [MongoDB Atlas](https://cloud.mongodb.com) (free cloud)

---

## Project Structure

```
project/
├── backend/                     # Express.js REST API
│   ├── src/
│   │   ├── app.js               # Server entry point
│   │   ├── config/database.js
│   │   ├── controllers/         # auth, task, user
│   │   ├── middleware/          # auth guard, error handler, validator
│   │   ├── models/              # User, Task (Mongoose)
│   │   ├── routes/v1/           # versioned API routes
│   │   ├── utils/               # jwt, logger, apiResponse
│   │   └── validators/          # express-validator schemas
│   ├── docs/swagger.yaml        # OpenAPI 3.0 spec
│   ├── package.json
│   └── .env.example
│
├── frontend/                    # React + Vite
│   ├── src/
│   │   ├── App.jsx              # Routes + protected route guard
│   │   ├── context/AuthContext.jsx
│   │   ├── hooks/index.js       # useTasks, useUsers, useTaskStats
│   │   ├── lib/api.js           # Axios + auto token refresh
│   │   ├── components/          # Navbar, TaskModal, UI primitives
│   │   └── pages/               # AuthPage, Dashboard, Tasks, Users
│   ├── vite.config.js
│   └── package.json
│
├── API_DOCUMENTATION.md         # Full docs with cURL + Postman steps
└── README.md
```

---

## Setup — Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/taskmanager
JWT_SECRET=change_this_to_a_long_random_string_32chars_min
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=another_different_random_string_32chars_min
JWT_REFRESH_EXPIRES_IN=30d
CLIENT_URL=http://localhost:3000
```

> Using **MongoDB Atlas**? Replace `MONGO_URI` with your Atlas connection string.

```bash
npm run dev
# API: http://localhost:5000
# Swagger: http://localhost:5000/api-docs
```

---

## Setup — Frontend

```bash
cd frontend
npm install
npm run dev
# Frontend: http://localhost:3000
```

Vite proxies `/api` → `localhost:5000` automatically — no CORS config needed.

---

## Make Yourself an Admin

Register normally via the UI, then in MongoDB shell:

```bash
mongosh
use taskmanager
db.users.updateOne({ email: "your@email.com" }, { $set: { role: "admin" } })
```

Admins unlock: Users page, task stats dashboard, and can manage all tasks.

---

## API Verification

See **[API_DOCUMENTATION.md](./API_DOCUMENTATION.md)** for complete reference with:
- Step-by-step cURL commands to test every endpoint
- Swagger UI walkthrough
- Postman setup guide
- All request/response formats
- Error codes and troubleshooting

Quick check:
```bash
curl http://localhost:5000/health
```

---

## Security Features

| Feature | Implementation |
|---------|---------------|
| Password hashing | bcryptjs, salt rounds = 12 |
| Access token | JWT, 7-day expiry |
| Refresh token | JWT, 30-day, invalidated on logout |
| Auto token refresh | Silent refresh in frontend Axios interceptor |
| NoSQL injection | express-mongo-sanitize |
| Rate limiting | 100 req/15min global; 20/15min on auth routes |
| CORS | Origin whitelist |
| Security headers | helmet |
| Input validation | express-validator on all routes |
| Password field | `select: false` — never in API responses |
| RBAC | Middleware-level, `restrictTo('admin')` |

---

## Scalability Notes

- **Connection pooling** — MongoDB `maxPoolSize: 10`
- **Indexes** — compound indexes on `owner+status`, `owner+createdAt`, full-text on title/description
- **Pagination** — all list endpoints paginated, collection never fully loaded
- **Compression** — gzip on all responses
- **API versioning** — `/api/v1` for zero-downtime future migrations
- **Growth path**: Redis caching → message queues (Bull) → microservices → Kubernetes HPA

---

## npm Scripts

```bash
# Backend
npm run dev     # nodemon hot reload
npm start       # production

# Frontend
npm run dev     # Vite dev server
npm run build   # production build → dist/
npm run preview # preview production build
```
