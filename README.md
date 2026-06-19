# Job Application Tracker Pro — Backend API

A production-style REST API built with Node.js, Express, MongoDB Atlas, and JWT authentication.

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB Atlas + Mongoose
- **Auth:** JWT + bcryptjs
- **Validation:** express-validator
- **Logging:** morgan

---

## Folder Structure

```
server/
├── config/
│   └── db.js                    # MongoDB connection
├── controllers/
│   ├── auth.controller.js       # Register, Login
│   ├── user.controller.js       # Profile CRUD
│   └── application.controller.js# Application CRUD + Stats
├── middleware/
│   ├── auth.middleware.js       # JWT protect middleware
│   ├── error.middleware.js      # Global error handler
│   └── validate.middleware.js   # express-validator rules
├── models/
│   ├── User.model.js
│   └── Application.model.js
├── routes/
│   ├── auth.routes.js
│   ├── user.routes.js
│   └── application.routes.js
├── utils/
│   └── generateToken.js
├── .env.example
├── .gitignore
├── package.json
└── server.js
```

---

## Local Setup

### 1. Clone and install
```bash
git clone <your-repo-url>
cd server
npm install
```

### 2. Configure environment variables
```bash
cp .env.example .env
```
Edit `.env` with your values:
```
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/jobtracker
JWT_SECRET=<run: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))">
JWT_EXPIRES_IN=7d
PORT=5000
CLIENT_URL=http://localhost:5173
```

### 3. Run the server
```bash
# Development (auto-restarts on file changes)
npm run dev

# Production
npm start
```

Server runs at: `http://localhost:5000`

---

## API Endpoints

### Base URL (local): `http://localhost:5000/api`

All protected routes require the header:
```
Authorization: Bearer <your_jwt_token>
```

---

### Auth — Public

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Login, returns JWT token |

**POST /auth/register**
```json
Request:
{
  "name": "Arjun Sharma",
  "email": "arjun@example.com",
  "password": "password123"
}

Response 201:
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "_id": "...",
    "name": "Arjun Sharma",
    "email": "arjun@example.com",
    "token": "eyJhbGci..."
  }
}
```

**POST /auth/login**
```json
Request:
{
  "email": "arjun@example.com",
  "password": "password123"
}

Response 200:
{
  "success": true,
  "message": "Login successful",
  "data": {
    "_id": "...",
    "name": "Arjun Sharma",
    "email": "arjun@example.com",
    "token": "eyJhbGci..."
  }
}
```

---

### Users — Protected

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/users/profile` | Get current user's profile |
| PUT | `/users/profile` | Update name, phone, college, bio |

**PUT /users/profile**
```json
Request:
{
  "name": "Arjun Sharma",
  "phone": "9876543210",
  "college": "IIT Bombay",
  "bio": "Final year CS student"
}
```

---

### Applications — Protected

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/applications` | Get all applications (paginated) |
| POST | `/applications` | Create a new application |
| GET | `/applications/stats` | Dashboard stats |
| GET | `/applications/:id` | Get single application |
| PUT | `/applications/:id` | Update application |
| DELETE | `/applications/:id` | Delete application |

**GET /applications — Query Params**

| Param | Type | Example | Description |
|-------|------|---------|-------------|
| `search` | string | `?search=google` | Search company or position |
| `status` | string | `?status=Interview` | Filter by status |
| `jobType` | string | `?jobType=Internship` | Filter by job type |
| `sort` | string | `?sort=oldest` | `newest` (default) or `oldest` |
| `page` | number | `?page=2` | Page number (default: 1) |
| `limit` | number | `?limit=5` | Results per page (default: 10) |

**GET /applications Response:**
```json
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "total": 24,
    "page": 1,
    "limit": 10,
    "totalPages": 3
  }
}
```

**POST /applications**
```json
Request:
{
  "companyName": "Google",
  "jobPosition": "SWE Intern",
  "location": "Bangalore",
  "jobType": "Internship",
  "status": "Applied",
  "appliedDate": "2024-06-01",
  "interviewDate": null,
  "notes": "Applied via campus portal"
}
```

**GET /applications/stats Response:**
```json
{
  "success": true,
  "data": {
    "total": 24,
    "byStatus": {
      "Applied": 10,
      "OA": 3,
      "Interview": 5,
      "Rejected": 4,
      "Accepted": 2
    },
    "upcomingInterviews": [
      {
        "_id": "...",
        "companyName": "Google",
        "jobPosition": "SWE Intern",
        "interviewDate": "2024-07-15T10:00:00.000Z",
        "location": "Bangalore"
      }
    ],
    "monthly": [
      { "month": "Jan", "year": 2024, "count": 4 },
      { "month": "Feb", "year": 2024, "count": 6 }
    ]
  }
}
```

---

## Valid Enum Values

**status:** `Applied` | `OA` | `Interview` | `Rejected` | `Accepted`

**jobType:** `Internship` | `Full-Time` | `Part-Time` | `Remote` | `Contract`

---

## Error Response Format

All errors follow this shape:
```json
{
  "success": false,
  "message": "Descriptive error message here"
}
```

Common HTTP status codes used:
- `400` Bad Request (validation error, duplicate email)
- `401` Unauthorized (missing/invalid/expired token)
- `404` Not Found
- `500` Internal Server Error

---

## Testing with Postman

1. Import the base URL `http://localhost:5000/api`
2. Register → copy the `token` from the response
3. In Postman, set **Authorization → Bearer Token** → paste the token
4. All `/applications` and `/users` endpoints will now work

**Suggested test flow:**
1. `POST /auth/register` — create account
2. `POST /auth/login` — get token
3. `POST /applications` — add 3–4 applications with different statuses
4. `GET /applications?status=Applied` — test filtering
5. `GET /applications?search=google` — test search
6. `GET /applications/stats` — check dashboard data
7. `PUT /applications/:id` — update a status to Interview + add interviewDate
8. `GET /applications/stats` — verify upcoming interviews appear
9. `DELETE /applications/:id` — delete one

---

## Deployment on Render

1. Push your code to GitHub (make sure `.env` is in `.gitignore`)
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo
4. Set:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment:** Add all variables from `.env.example` under Environment tab
5. Set `CLIENT_URL` to your Vercel frontend URL (for CORS)
6. Deploy — Render gives you a public URL like `https://your-app.onrender.com`

### MongoDB Atlas Setup
1. Go to [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a free M0 cluster
3. Create a database user (username + password)
4. Under Network Access → Add IP → `0.0.0.0/0` (allow all — required for Render)
5. Get your connection string and paste it as `MONGO_URI`

---


