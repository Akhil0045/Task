# API Verification Logs

This document provides a detailed log of the API verification steps performed, including the input (request method, URL, headers, and body) and the output (response status and body).

---

## 1. User Registration

**Step**: Create a new user account.

**Input**:
- **Method**: `POST`
- **URL**: `http://localhost:8000/api/v1/auth/register`
- **Headers**: `Content-Type: application/json`
- **Body**:
```json
{
    "name": "Demo User",
    "email": "demo@example.com",
    "password": "Password123!",
    "passwordConfirm": "Password123!"
}
```

**Output**:
- **Status**: `201 Created`
- **Body**:
```json
{
    "success": true,
    "message": "Registration successful",
    "data": {
        "user": {
            "_id": "699b341430b17bea5217538a",
            "name": "Demo User",
            "email": "demo@example.com",
            "role": "user",
            "isActive": true,
            "createdAt": "2026-02-22T16:51:32.413Z",
            "updatedAt": "2026-02-22T16:51:32.413Z"
        },
        "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
}
```

---

## 2. User Login

**Step**: Authenticate the created user and retrieve session tokens.

**Input**:
- **Method**: `POST`
- **URL**: `http://localhost:8000/api/v1/auth/login`
- **Headers**: `Content-Type: application/json`
- **Body**:
```json
{
    "email": "demo@example.com",
    "password": "Password123!"
}
```

**Output**:
- **Status**: `200 OK`
- **Body**:
```json
{
    "success": true,
    "message": "Login successful",
    "data": {
        "user": {
            "_id": "699b341430b17bea5217538a",
            "name": "Demo User",
            "email": "demo@example.com",
            "role": "user",
            "isActive": true,
            "lastLogin": "2026-02-22T16:51:39.902Z",
            "createdAt": "2026-02-22T16:51:32.413Z",
            "updatedAt": "2026-02-22T16:51:39.919Z"
        },
        "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
}
```

---

## 3. Profile Retrieval (/me)

**Step**: Verify that the authenticated user can retrieve their own profile data.

**Input**:
- **Method**: `GET`
- **URL**: `http://localhost:8000/api/v1/auth/me`
- **Headers**: `Authorization: Bearer <accessToken>`

**Output**:
- **Status**: `200 OK`
- **Body**:
```json
{
    "success": true,
    "message": "User profile retrieved",
    "data": {
        "user": {
            "_id": "699b341430b17bea5217538a",
            "name": "Demo User",
            "email": "demo@example.com",
            "role": "user",
            "isActive": true,
            "lastLogin": "2026-02-22T16:51:39.902Z",
            "createdAt": "2026-02-22T16:51:32.413Z",
            "updatedAt": "2026-02-22T16:51:39.919Z"
        }
    }
}
```

---

## 4. Task Creation

**Step**: Create a new task and verify its persistence in the database.

**Input**:
- **Method**: `POST`
- **URL**: `http://localhost:8000/api/v1/tasks`
- **Headers**: 
    - `Authorization: Bearer <accessToken>`
    - `Content-Type: application/json`
- **Body**:
```json
{
    "title": "Final Verification Task",
    "description": "Persists during verification check",
    "priority": "high"
}
```

**Output**:
- **Status**: `201 Created`
- **Body**:
```json
{
    "success": true,
    "message": "Task created successfully",
    "data": {
        "task": {
            "title": "Final Verification Task",
            "description": "Persists during verification check",
            "priority": "high",
            "status": "todo",
            "owner": "699b341430b17bea5217538a",
            "assignedTo": null,
            "tags": [],
            "_id": "699b343330b17bea521753a1",
            "createdAt": "2026-02-22T16:52:03.585Z",
            "updatedAt": "2026-02-22T16:52:03.585Z"
        }
    }
}
```

---

## 5. Task Retrieval

**Step**: List all tasks for the authenticated user and verify the newly created task is present.

**Input**:
- **Method**: `GET`
- **URL**: `http://localhost:8000/api/v1/tasks`
- **Headers**: `Authorization: Bearer <accessToken>`

**Output**:
- **Status**: `200 OK`
- **Body**:
```json
{
    "success": true,
    "message": "Success",
    "data": [
        {
            "_id": "699b343330b17bea521753a1",
            "title": "Final Verification Task",
            "description": "Persists during verification check",
            "status": "todo",
            "priority": "high",
            "owner": {
                "_id": "699b341430b17bea5217538a",
                "name": "Demo User",
                "email": "demo@example.com"
            },
            "assignedTo": null,
            "tags": [],
            "createdAt": "2026-02-22T16:52:03.585Z",
            "updatedAt": "2026-02-22T16:52:03.585Z"
        }
    ],
    "pagination": {
        "total": 1,
        "page": 1,
        "limit": 10,
        "totalPages": 1,
        "hasNextPage": false,
        "hasPrevPage": false
    }
}
```

---

## 6. Task Deletion

**Step**: Remove the created task to clean up the test environment.

**Input**:
- **Method**: `DELETE`
- **URL**: `http://localhost:8000/api/v1/tasks/699b343330b17bea521753a1`
- **Headers**: `Authorization: Bearer <accessToken>`

**Output**:
- **Status**: `200 OK`
- **Body**:
```json
{
    "success": true,
    "message": "Task deleted successfully",
    "data": {}
}
```
