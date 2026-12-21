# TaskForge – Project & Issue Management Platform

TaskForge is a MERN-stack web app where developers and small teams manage projects, track tasks and bugs, and see their progress on a live dashboard. It solves a common problem: tasks, bugs and deadlines get scattered across notes and chats, so nobody can see what is done, what is pending and what is overdue.

| | |
|---|---|
| **Live app** | https://taskforge-seven-tau.vercel.app |
| **API** | https://taskforge-api-vaf0.onrender.com/api/health |
| **Demo login** | `demo@taskforge.app` / `12345678##` |

> The API runs on Render's free plan, so the **first request can take 30 to 60 seconds** while the server wakes up.

## Features

- Register and log in with JWT authentication, protected routes, and one shared error format
- Create, edit and delete projects with a description and deadline
- Create tasks and bugs with priority (low, medium, high), status (to do, in progress, completed) and deadline
- Quick-complete a task with one click
- Search by title, filter by status, priority and type, sort by deadline or date, with pagination
- Dashboard with totals, overdue count, overall progress and breakdowns by status and priority (MongoDB aggregation)
- Activity history for every task (created, updated, status changed)
- Users only ever see their own data
- Loading, empty and error states on every page, responsive layout

## Technologies Used

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS, React Router, Axios, Lucide icons |
| Backend | Node.js, Express |
| Database | MongoDB Atlas, Mongoose |
| Auth and security | JWT, bcrypt, Helmet, CORS, rate limiting |
| Validation | Zod |
| Testing | Jest, Supertest |
| Deployment | Vercel (frontend), Render (backend), Atlas (database) |

## Application Architecture

```
React (Vite)  →  Axios  →  Routes  →  Controllers  →  Services  →  Models  →  MongoDB Atlas
```

```
taskforge/
├── server/
│   ├── server.js
│   ├── tests/api.test.js
│   └── src/
│       ├── app.js
│       ├── config/        database connection
│       ├── models/        User, Project, Task, ActivityLog
│       ├── validators/    Zod schemas
│       ├── middleware/    auth, validate, errorHandler, notFound
│       ├── controllers/   HTTP layer only
│       ├── services/      business logic
│       ├── routes/
│       └── utils/
└── client/
    └── src/
        ├── components/    reusable UI (TaskCard, TaskForm, Modal, ...)
        ├── pages/         Login, Register, Dashboard, Projects, ProjectDetails
        ├── context/       AuthContext
        ├── services/      axios instance and error parsing
        └── hooks/         useDebounce
```

**Key design decisions**

- **Service layer:** controllers only handle HTTP, and services hold the business logic, so it is easier to test and reuse.
- **Owner-scoped queries:** every query includes `{ _id, owner }`, so a user can never read or change another user's data. Another user's project returns 404.
- **Central error handler:** Zod, Mongoose, duplicate key, bad ObjectId and JWT errors all become one clean JSON format.
- **Minimal JWT payload:** the token holds only the user id, and the user is loaded from the database on every request, so deleted users are rejected immediately.
- **Activity log written from the service layer**, so history stays correct however a task is changed.

## Setup and Installation

Requirements: Node.js 18+, a MongoDB Atlas cluster (or local MongoDB).

```bash
git clone https://github.com/Yash-solankar/taskforge.git
cd taskforge

# backend
cd server
npm install
cp .env.example .env      # on Windows: copy .env.example .env
# fill in the values in .env

# frontend
cd ../client
npm install
cp .env.example .env      # on Windows: copy .env.example .env
```

**server/.env**
```
PORT=5000
MONGO_URI=<your Atlas connection string ending in /taskforge>
MONGO_URI_TEST=<same cluster, but database name taskforge_test>
JWT_SECRET=<a long random string>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

**client/.env**
```
VITE_API_URL=http://localhost:5000/api/v1
```

## Running the Application

```bash
# terminal 1
cd server
npm run dev        # http://localhost:5000

# terminal 2
cd client
npm run dev        # http://localhost:5173
```

## API Overview

Base URL: `/api/v1`. Responses use `{ success, data }` or `{ success: false, message, errors }`. A Postman collection is in [`docs/TaskForge.postman_collection.json`](docs/TaskForge.postman_collection.json).

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Create an account |
| POST | `/auth/login` | Log in, returns a JWT |
| GET / PUT | `/auth/me` | Current user, update name |
| GET / POST | `/projects` | List own projects, create a project |
| GET / PUT / DELETE | `/projects/:id` | One project (delete also removes its tasks) |
| GET / POST | `/projects/:projectId/tasks` | List with filters (`search`, `status`, `priority`, `type`, `sort`, `page`, `limit`), create |
| GET / PUT / DELETE | `/tasks/:id` | One task |
| PATCH | `/tasks/:id/status` | Change status only |
| GET | `/tasks/:id/activity` | Activity history |
| GET | `/dashboard/stats` | Dashboard statistics |

Status codes used: 200, 201, 400 (validation), 401 (not authenticated), 404, 409 (duplicate), 500.

## Screenshots

| | |
|---|---|
| ![Login](D:\taskforge\screenshot\login.png) | ![Dashboard](D:\taskforge\screenshot\dashboard.png) |
| ![Projects](D:\taskforge\screenshot\projects.png) | ![Tasks](D:\taskforge\screenshot\tasks.png) |

## Testing

13 integration tests (Jest and Supertest) run against a separate test database and cover:

- **Auth:** registration, duplicate email (409), invalid email (400), wrong password (401), missing token (401)
- **Projects:** users only see their own projects, another user's project returns 404, malformed id returns 400, deleting a project deletes its tasks
- **Tasks:** invalid priority (400), filter by status, search by title, `completedAt` and activity log on status change
- **Dashboard:** counts match the data

```bash
cd server
npm test
```
Tests use `MONGO_URI_TEST`, which must point to a **different database** from `MONGO_URI`, because the tests empty their collections. The test file refuses to run otherwise.

## Known Limitations

- No email verification or password reset
- JWT is stored in `localStorage`, so it is exposed if an XSS bug exists. There is no refresh token, so users log in again after 7 days
- Each project belongs to one user. There are no teams, roles or task assignees
- Deleting a project is a 3-step cascade, not a database transaction. The project is deleted last, so after a crash a retry finishes the cleanup
- No real-time updates, and no frontend automated tests
- The free hosting plan sleeps after inactivity, so the first request is slow

## AI Development Experience (Code0)

I built this project with help from an AI assistant, which guided me through the structure and the code, while I set it up, tested it in Postman and the browser, and fixed the errors myself. I used the Code0 extension in VS Code to review my code and explain parts I wanted to understand better. I did not accept everything it said. I checked each answer myself and ignored the wrong ones. For example, Code0 helped me find a bad auto-import in the error handler, pointed me to a better database index for the task list, and reviewed my login security, after which I set a password length limit and added a check for the JWT secret. The full list of my questions and what I changed is in [`CODE0_LOG.md`](CODE0_LOG.md).

### Tasks where I used Code0

1. **Error handler review:** asked which errors could still return 500. Code0 flagged unused imports, and I found that a stray `zod/v4/core` import was replacing Node's `process`. I removed it and confirmed in Postman that broken JSON returns 400.
2. **Authentication security review:** asked about hashing, token expiry, tampered tokens and the JWT payload. I verified tampered-token and deleted-user cases return 401. I applied three changes: password max 72 (bcrypt limit), pinning the HS256 algorithm, and failing at startup if `JWT_SECRET` is missing.
3. **Database indexes:** asked whether the Task indexes fit the main query. I replaced `{ project, status }` with `{ project, status, deadline }`, and I rejected Code0's wrong claim that `owner` meant an assignee.
4. **Search race condition:** asked whether an older response can overwrite a newer one. Code0's AbortController code had bugs (cleanup never returned, wrong cancel check), so I wrote a correct version with `axios.isCancel` and verified cancelled requests in the Network tab.

## Author

**Yash Solankar** · [LinkedIn](https://www.linkedin.com/in/yash-solankar-14596b345/) · [GitHub](https://github.com/Yash-solankar)