# TaskFlow — MERN Team Task & Project Management System

A full-stack web app for small teams to manage projects and tasks on a drag-and-drop Kanban board, with role-based access, a live dashboard, and team member management.

Built on the **MERN stack**: **M**ongoDB, **E**xpress, **R**eact, **N**ode.js.

---

## 1. One-click start

**Windows:** double-click **`start.bat`**
**macOS / Linux:** open a terminal in this folder and run `./start.sh`

The script will:
1. Install backend & frontend dependencies (first run only)
2. Try to start a local MongoDB if one is installed
3. Launch the backend API (port 5000) and frontend (port 5173)
4. Open your browser at the app automatically

**Before your very first run**, make sure MongoDB is reachable — see section 3. The launcher scripts start Node servers; they can't install a database engine for you.

---

## 2. Features

**Authentication & Roles** — JWT-based sign up / sign in, bcrypt-hashed passwords, two roles (Admin / Member)
**Projects** — create, edit, delete (admin); status, deadline, auto-calculated progress bar
**Kanban Board** — drag-and-drop To Do / In Progress / Done columns, priority levels, due dates, overdue highlighting, assignees
**My Tasks** — personal board across all projects
**Dashboard** — live stat tiles, task-status pie chart (Recharts), upcoming tasks, recent activity feed
**Team Management (admin)** — add/remove members, assign roles
**UI** — custom hand-built design system (not a template), fully responsive, toast notifications, modals — everything via AJAX (no page reloads)

---

## 3. Setting up MongoDB (required once)

Pick **one** of these:

### Option A — MongoDB Atlas (recommended, no install, ~5 minutes)
1. Go to [mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register) and create a free account
2. Create a free (M0) cluster
3. Under **Database Access**, create a user with a password
4. Under **Network Access**, allow access from your IP (or `0.0.0.0/0` for simplicity while developing)
5. Click **Connect → Drivers**, copy the connection string — it looks like:
   `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/taskflow`
6. Paste it into `backend/.env` as `MONGO_URI`

### Option B — Local MongoDB
1. Install MongoDB Community Server: [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
2. Start it (Windows installs it as a service named `MongoDB`; macOS/Linux use `brew services start mongodb-community` or `sudo systemctl start mongod`)
3. Leave `backend/.env` as the default: `mongodb://127.0.0.1:27017/taskflow`

---

## 4. Manual setup (if you don't use the start script)

```bash
# Backend
cd backend
cp .env.example .env      # then edit MONGO_URI if needed
npm install
npm run seed               # populates demo users, projects & tasks
npm run dev                 # starts API on http://localhost:5000

# Frontend (in a new terminal)
cd frontend
npm install
npm run dev                 # starts app on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

> The `start.bat` / `start.sh` scripts don't run `npm run seed` automatically (so they never wipe your data on a normal restart). Run `npm run seed` once yourself after setting up MongoDB, the first time.

---

## 5. Demo Login Credentials

*(only available after running `npm run seed` in `backend/`)*

| Role   | Email                    | Password    |
|--------|---------------------------|-------------|
| Admin  | admin@taskflow.test       | Admin@123   |
| Member | priya@taskflow.test       | Member@123  |
| Member | rahul@taskflow.test       | Member@123  |

---

## 6. Tech Stack

| Layer      | Technology                                     |
|------------|--------------------------------------------------|
| Frontend   | React 18, React Router, Axios, Recharts, Vite    |
| Backend    | Node.js, Express                                 |
| Database   | MongoDB with Mongoose (ODM)                      |
| Auth       | JWT (jsonwebtoken) + bcryptjs                    |
| Icons/Fonts| Bootstrap Icons, Google Fonts (Sora + Inter)     |

---

## 7. Folder Structure

```
taskflow-mern/
├── start.bat / start.sh        # one-click launchers
├── backend/
│   ├── models/                 # User, Project, Task, ActivityLog (Mongoose schemas)
│   ├── middleware/auth.js      # JWT verify + admin-role guard
│   ├── routes/                 # auth, projects, tasks, members, dashboard
│   ├── config/db.js            # MongoDB connection
│   ├── seed.js                 # demo data
│   ├── server.js               # Express entry point
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/axios.js         # API client with JWT auto-attach
    │   ├── context/             # Auth + Toast context providers
    │   ├── components/          # Sidebar, Layout, Modal, KanbanBoard, TaskCard, TaskModal
    │   ├── pages/                # Login, Register, Dashboard, Projects, ProjectDetail, MyTasks, Members, Profile
    │   ├── styles/index.css      # full design system
    │   └── App.jsx                # routes
    └── vite.config.js             # dev proxy → backend
```

---

## 8. API Reference

All endpoints are prefixed `/api`. Protected routes require an `Authorization: Bearer <token>` header (handled automatically by the frontend).

| Endpoint                     | Method(s)              | Access        |
|-------------------------------|-------------------------|---------------|
| `/auth/register`, `/auth/login` | POST                  | Public        |
| `/auth/me`                     | GET, PUT               | Logged in     |
| `/projects`                    | GET, POST               | GET: any user · POST: admin |
| `/projects/:id`                | GET, PUT, DELETE        | PUT/DELETE: admin |
| `/tasks`                        | GET, POST               | Any logged-in user |
| `/tasks/:id`                    | PUT, DELETE              | Any logged-in user |
| `/tasks/:id/move`               | PATCH                   | Any logged-in user (used by drag & drop) |
| `/members`                      | GET, POST               | GET: any user · POST: admin |
| `/members/:id`                  | DELETE                  | Admin         |
| `/dashboard`                    | GET                     | Logged in     |

---

## 9. For your PPT / viva — how this maps to a Full Stack Developer internship

| What internship letters usually mention | Where it shows up here                                          |
|-------------------------------------------|--------------------------------------------------------------------|
| Frontend and backend development          | React SPA (frontend) + Express REST API (backend)                 |
| Application architecture                   | Clean MVC-style separation: models / routes / middleware / React components |
| API integration                            | Frontend talks to backend purely through Axios calls to `/api/*` (JWT bearer auth) |
| Database interactions                       | Mongoose schemas + queries across 4 collections, with population (joins) |
| Responsive UI development                   | Sidebar collapses to hamburger menu, grid layouts reflow on mobile |
| Debugging & dev activities                  | Role-based permission checks, form validation, optimistic UI updates on drag & drop |

Suggested screenshots for slides:
1. Login page (split-screen design)
2. Dashboard (stat tiles + pie chart)
3. Projects grid
4. A project's Kanban board (mid-drag looks great in a screenshot)
5. Team Members page (admin view)
6. Mobile view (browser dev tools → device toolbar)

---

## 10. Possible Future Enhancements

- Email notifications on task assignment (e.g. via Nodemailer)
- File attachments / comments on tasks
- Search & filters on Projects/Tasks pages
- Password reset via email
- Real-time updates with Socket.io instead of manual refresh

---

Built as a training/demo project — add CSRF protection, rate limiting and stricter input validation before any real production use.
