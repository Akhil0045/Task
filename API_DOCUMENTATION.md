# Task Manager API — Complete Documentation

## Base URL
```
http://localhost:5000/api/v1
```

---

## How to Verify the API

### Option 1 — Swagger UI (Easiest)
Open in browser: **http://localhost:5000/api-docs**

1. Click `POST /auth/login` → **Try it out** → fill credentials → Execute
2. Copy the `accessToken` from the response
3. Click **Authorize** (🔒 top right) → paste `Bearer <your_token>` → Authorize
4. Now all protected endpoints work directly in Swagger

---

### Option 2 — cURL (Terminal)

#### Step 1: Register a user
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "Password123",
    "passwordConfirm": "Password123"
  }'
```

**Expected response:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": { "_id": "...", "name": "Jane Doe", "email": "jane@example.com", "role": "user" },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Step 2: Save token in a variable
```bash
TOKEN="paste_your_accessToken_here"
```

#### Step 3: Create a task
```bash
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Build REST API",
    "description": "Complete the task manager project",
    "priority": "high",
    "status": "in_progress",
    "tags": ["work", "coding"]
  }'
```

#### Step 4: Get all tasks
```bash
curl http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer $TOKEN"
```

#### Step 5: Filter tasks
```bash
# By status
curl "http://localhost:5000/api/v1/tasks?status=in_progress" \
  -H "Authorization: Bearer $TOKEN"

# By priority + paginate
curl "http://localhost:5000/api/v1/tasks?priority=high&page=1&limit=5" \
  -H "Authorization: Bearer $TOKEN"

# Search
curl "http://localhost:5000/api/v1/tasks?search=API" \
  -H "Authorization: Bearer $TOKEN"
```

#### Step 6: Update a task
```bash
curl -X PATCH http://localhost:5000/api/v1/tasks/<TASK_ID> \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "status": "done", "priority": "low" }'
```

#### Step 7: Delete a task
```bash
curl -X DELETE http://localhost:5000/api/v1/tasks/<TASK_ID> \
  -H "Authorization: Bearer $TOKEN"
```

---

### Option 3 — Postman

1. Create a new Collection: **Task Manager API**
2. Add a Collection Variable: `base_url = http://localhost:5000/api/v1`
3. Use the requests below. After login, set `accessToken` as a Collection Variable.
4. In all protected requests, add Header: `Authorization: Bearer {{accessToken}}`

**Quick import:** You can import the cURL commands above directly in Postman via `File → Import → Raw text`.

---

## Authentication Flow

```
1. Register / Login  →  Get accessToken (7 days) + refreshToken (30 days)
2. Send accessToken in every protected request header:
     Authorization: Bearer <accessToken>
3. When accessToken expires (401):
     POST /auth/refresh with { refreshToken }  →  get new tokens
4. Logout:
     POST /auth/logout  →  refreshToken is invalidated server-side
```

---

## Endpoints Reference

### AUTH

#### `POST /auth/register`
Register a new user account.

**Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "Password123",
  "passwordConfirm": "Password123"
}
```

**Validation rules:**
- `name` — required, 2–50 chars
- `email` — valid email format, must be unique
- `password` — min 8 chars, at least 1 uppercase letter and 1 number
- `passwordConfirm` — must match password

**Response `201`:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": { "_id": "...", "name": "Jane Doe", "email": "jane@example.com", "role": "user", "isActive": true },
    "accessToken": "<jwt>",
    "refreshToken": "<jwt>"
  }
}
```

**Errors:**
- `400` — Validation failed (e.g. weak password, missing fields)
- `409` — Email already in use

---

#### `POST /auth/login`
Login with existing credentials.

**Body:**
```json
{
  "email": "jane@example.com",
  "password": "Password123"
}
```

**Response `200`:** Same structure as register (includes both tokens).

**Errors:**
- `400` — Missing fields
- `401` — Invalid email or password
- `401` — Account deactivated

---

#### `GET /auth/me` 🔒
Get your own profile. Requires valid accessToken.

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "user": { "_id": "...", "name": "Jane Doe", "email": "...", "role": "user", ... }
  }
}
```

---

#### `POST /auth/logout` 🔒
Invalidates the refreshToken server-side.

**Response `200`:**
```json
{ "success": true, "message": "Logged out successfully", "data": {} }
```

---

#### `POST /auth/refresh`
Exchange a refreshToken for new tokens (no auth header needed).

**Body:**
```json
{ "refreshToken": "<your_refresh_token>" }
```

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "accessToken": "<new_jwt>",
    "refreshToken": "<new_jwt>"
  }
}
```

**Errors:**
- `400` — refreshToken missing
- `401` — Invalid or expired refreshToken

---

### TASKS

> All task routes require: `Authorization: Bearer <accessToken>`
> Users see only their own tasks. Admins see all tasks.

---

#### `GET /tasks`
Get tasks with optional filters and pagination.

**Query parameters:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `status` | `todo \| in_progress \| done` | — | Filter by status |
| `priority` | `low \| medium \| high` | — | Filter by priority |
| `search` | string | — | Full-text search in title & description |
| `page` | integer | `1` | Page number |
| `limit` | integer | `10` | Items per page (max 100) |
| `sortBy` | string | `createdAt` | Field to sort by |
| `order` | `asc \| desc` | `desc` | Sort order |

**Response `200`:**
```json
{
  "success": true,
  "message": "Success",
  "data": [
    {
      "_id": "...",
      "title": "Build REST API",
      "description": "...",
      "status": "in_progress",
      "priority": "high",
      "dueDate": "2025-12-31T00:00:00.000Z",
      "tags": ["work", "coding"],
      "owner": { "_id": "...", "name": "Jane Doe", "email": "..." },
      "isOverdue": false,
      "createdAt": "...",
      "updatedAt": "..."
    }
  ],
  "pagination": {
    "total": 42,
    "page": 1,
    "limit": 10,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

---

#### `POST /tasks`
Create a new task.

**Body:**
```json
{
  "title": "Deploy to production",
  "description": "Push v1.0 release",
  "status": "todo",
  "priority": "high",
  "dueDate": "2025-12-01",
  "tags": ["devops", "release"]
}
```

**Validation rules:**
- `title` — required, 3–100 chars
- `description` — optional, max 500 chars
- `status` — optional, enum: `todo | in_progress | done`
- `priority` — optional, enum: `low | medium | high`
- `dueDate` — optional, must be a future date (ISO 8601)
- `tags` — optional array, max 10 items

**Response `201`:**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": { "task": { ... } }
}
```

---

#### `GET /tasks/:id`
Get a single task by ID.

**Errors:**
- `403` — You don't own this task (non-admin)
- `404` — Task not found

---

#### `PATCH /tasks/:id`
Update a task. Only the owner or an admin can update.

**Body** (all fields optional):
```json
{
  "title": "Updated title",
  "status": "done",
  "priority": "medium",
  "description": "Updated description",
  "dueDate": "2026-01-01",
  "tags": ["updated"]
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": { "task": { ... } }
}
```

**Errors:**
- `400` — Validation error
- `403` — Not the owner (non-admin)
- `404` — Task not found

---

#### `DELETE /tasks/:id`
Delete a task. Only the owner or admin can delete.

**Response `200`:**
```json
{ "success": true, "message": "Task deleted successfully", "data": {} }
```

---

#### `GET /tasks/stats` 🔐 Admin only
Get aggregate task statistics.

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "total": 150,
    "overdue": 12,
    "byStatus": [
      { "_id": "done", "count": 80 },
      { "_id": "in_progress", "count": 40 },
      { "_id": "todo", "count": 30 }
    ],
    "byPriority": [
      { "_id": "high", "count": 50 },
      { "_id": "medium", "count": 70 },
      { "_id": "low", "count": 30 }
    ]
  }
}
```

---

### USERS (Admin only)

> All user management routes require: `Authorization: Bearer <admin_accessToken>`
> Returns `403 Forbidden` if called by a non-admin user.

---

#### `GET /users`
Get all users with optional filters.

**Query parameters:**

| Param | Type | Description |
|-------|------|-------------|
| `page` | integer | Page number |
| `limit` | integer | Items per page |
| `role` | `user \| admin` | Filter by role |
| `search` | string | Search by name or email |

**Response `200`:** Paginated users list (passwords never included).

---

#### `GET /users/:id`
Get a user by their MongoDB ObjectId.

---

#### `PATCH /users/:id/role`
Change a user's role between `user` and `admin`.

**Body:**
```json
{ "role": "admin" }
```

**Response `200`:** Updated user object.

---

#### `PATCH /users/:id/toggle-active`
Activate or deactivate a user account. Deactivated users cannot log in.

**Response `200`:** Updated user with new `isActive` value.

---

#### `DELETE /users/:id`
Permanently delete a user account.

**Response `200`:**
```json
{ "success": true, "message": "User deleted successfully", "data": {} }
```

---

#### `PATCH /users/me` 🔒
Update your own profile (name only — use separate flows for password changes).

**Body:**
```json
{ "name": "New Name" }
```

---

## Error Response Format

All errors return a consistent structure:

```json
{
  "success": false,
  "message": "Human-readable error description"
}
```

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| `200` | OK — Request succeeded |
| `201` | Created — Resource created |
| `400` | Bad Request — Validation failed, invalid input |
| `401` | Unauthorized — Missing, invalid, or expired JWT |
| `403` | Forbidden — Valid JWT but insufficient permissions |
| `404` | Not Found — Resource doesn't exist |
| `409` | Conflict — Duplicate (e.g. email already registered) |
| `429` | Too Many Requests — Rate limit exceeded |
| `500` | Internal Server Error — Unexpected server error |

---

## Common Mistakes & How to Fix

| Problem | Cause | Fix |
|---------|-------|-----|
| `401 No token provided` | Missing Authorization header | Add `Authorization: Bearer <token>` |
| `401 Invalid token` | Token is malformed or wrong secret | Re-login to get a fresh token |
| `401 Token expired` | accessToken is older than 7 days | Call `POST /auth/refresh` |
| `403 Permission denied` | Calling admin route as a regular user | Use an admin account |
| `400 Validation error` | Missing required fields or wrong format | Check the validation rules above |
| `409 Email already exists` | Registering with a used email | Use a different email or login instead |
| `404 Task not found` | Wrong task ID or task was deleted | Check the ID in your request URL |
| `429 Too many requests` | Sent > 100 requests in 15 minutes | Wait and retry |

---

## Request & Response Headers

**Request headers for all protected routes:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

**Standard response headers:**
```
Content-Type: application/json; charset=utf-8
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 94
X-RateLimit-Reset: 1735689600
```

---

## Test Credentials (after seeding)

To create an admin manually, register normally then update the role field in MongoDB:

```bash
# In MongoDB shell
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

Or use the toggle-role endpoint if you already have an admin account.

---

## Health Check (No auth needed)

```bash
curl http://localhost:5000/health
```

```json
{
  "success": true,
  "message": "API is healthy",
  "timestamp": "2025-12-01T12:00:00.000Z",
  "environment": "development"
}
```
