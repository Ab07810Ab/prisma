# TaskFlow — Full-Stack Task Manager

A full-stack Task Manager with JWT authentication built using:

**Backend:** TypeScript · Express · Prisma · MySQL · JWT · bcryptjs  
**Frontend:** React · TypeScript · React Router · Axios · React Hot Toast

---

## 📁 Project Structure

```
task-manager/
├── task-manager-api/               ← Express Backend
│   ├── prisma/
│   │   └── schema.prisma           ← DB schema (User, Task, enums)
│   ├── src/
│   │   ├── index.ts                ← App entry point
│   │   ├── types/index.ts          ← TypeScript interfaces
│   │   ├── lib/
│   │   │   ├── prisma.ts           ← Prisma singleton
│   │   │   └── jwt.ts              ← signToken / verifyToken
│   │   ├── middleware/
│   │   │   └── auth.ts             ← JWT guard middleware
│   │   └── routes/
│   │       ├── auth.ts             ← /register /login /me
│   │       └── tasks.ts            ← Full CRUD, user-scoped
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
└── task-manager-frontend/          ← React Frontend
    ├── public/index.html
    ├── src/
    │   ├── App.tsx                 ← Router + protected routes
    │   ├── index.tsx               ← Entry point
    │   ├── index.css               ← Global styles (dark theme)
    │   ├── types/index.ts          ← Shared TS types
    │   ├── lib/api.ts              ← Axios + token interceptor
    │   ├── hooks/
    │   │   ├── useAuth.tsx         ← Auth context + hook
    │   │   └── useTasks.ts         ← CRUD hook
    │   ├── components/
    │   │   ├── Navbar.tsx
    │   │   ├── TaskCard.tsx
    │   │   ├── TaskForm.tsx        ← Create/Edit modal
    │   │   ├── StatsBar.tsx
    │   │   └── FilterBar.tsx
    │   └── pages/
    │       ├── LoginPage.tsx
    │       ├── RegisterPage.tsx
    │       └── DashboardPage.tsx   ← Kanban board
    ├── package.json
    └── tsconfig.json
```

---

## ⚙️ Setup — Step by Step

### Prerequisites
- Node.js 18+
- MySQL 8+ running locally
- npm or yarn

---

### Step 1 — Create MySQL Database

```bash
mysql -u root -p
```

```sql
CREATE DATABASE task_manager_db;
EXIT;
```

---

### Step 2 — Backend Setup

```bash
cd task-manager-api

# Install dependencies
npm install

# Copy environment file
cp .env.example .env
```

Edit `.env` with your details:

```env
DATABASE_URL="mysql://root:YOUR_PASSWORD@localhost:3306/task_manager_db"
JWT_SECRET="replace_with_a_long_random_secret_string"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
CLIENT_URL="http://localhost:3000"
```

```bash
# Generate Prisma client
npx prisma generate

# Push schema to MySQL (creates tables)
npx prisma db push

# Start dev server
npm run dev
```

Backend runs at → **http://localhost:5000**

---

### Step 3 — Frontend Setup

```bash
cd task-manager-frontend

# Install dependencies
npm install

# Start React app
npm start
```

Frontend runs at → **http://localhost:3000**

---

## 🔌 API Reference

### Auth Endpoints (no token required)

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | `{ name, email, password }` | Register |
| POST | `/api/auth/login` | `{ email, password }` | Login, returns token |
| GET | `/api/auth/me` | — | Current user (token in header) |

### Task Endpoints (Bearer token required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List all your tasks |
| GET | `/api/tasks?status=TO_DO` | Filter by status |
| GET | `/api/tasks?priority=HIGH` | Filter by priority |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Get one task |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

#### Task body fields

```json
{
  "title": "string (required)",
  "description": "string (optional)",
  "status": "TO_DO | IN_PROGRESS | DONE",
  "priority": "LOW | MEDIUM | HIGH",
  "dueDate": "2025-12-31 (optional, ISO date string)"
}
```

---

## 🧪 Test with cURL

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane","email":"jane@test.com","password":"secret123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@test.com","password":"secret123"}'

# Create task (replace TOKEN)
curl -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"My first task","priority":"HIGH","status":"TO_DO"}'

# List tasks
curl http://localhost:5000/api/tasks \
  -H "Authorization: Bearer TOKEN"

# Update status
curl -X PATCH http://localhost:5000/api/tasks/1 \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"IN_PROGRESS"}'

# Delete
curl -X DELETE http://localhost:5000/api/tasks/1 \
  -H "Authorization: Bearer TOKEN"
```

---

## ✅ Assignment Checklist

| Requirement | Status |
|-------------|--------|
| TypeScript throughout | ✅ |
| Express HTTP framework | ✅ |
| Prisma ORM | ✅ |
| MySQL database (real, no in-memory) | ✅ |
| JWT auth tokens | ✅ |
| bcryptjs password hashing | ✅ |
| User registration + login | ✅ |
| Tasks scoped per user (ownership enforced) | ✅ |
| Task CRUD (create/read/update/delete) | ✅ |
| Status field (TO_DO, IN_PROGRESS, DONE) | ✅ |
| Priority field (LOW, MEDIUM, HIGH) | ✅ |
| Filter by status and priority | ✅ |
| Middleware protects all task routes | ✅ |
| User A cannot access User B's tasks (403) | ✅ |
| Schema defined in Prisma with enums | ✅ |
| Error handling (400, 401, 403, 404, 500) | ✅ |
| Routes / middleware / DB in separate files | ✅ |
| React frontend with full UI | ✅ |

---

## 🛠 Useful Commands

```bash
# View DB in browser UI
npx prisma studio

# Re-push schema after changes
npx prisma db push

# Build backend for production
npm run build && npm start
```
