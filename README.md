# NexusCRM — Enterprise Sales CRM Platform

<div align="center">

![NexusCRM Banner](https://img.shields.io/badge/NexusCRM-Enterprise%20CRM-6366F1?style=for-the-badge&logo=node.js&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

**A full-stack Enterprise Sales CRM Platform with 3D WebGL animations, Kanban pipeline, role-based authentication, and real-time analytics dashboard.**

*Developed by **Kumar Subodh***

[Live Demo](#) · [Report Bug](#) · [Features](#-features) · [Installation](#-installation)

</div>

---

## 📌 Table of Contents

- [About The Project](#-about-the-project)
- [Live Preview](#-live-preview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Installation & Setup](#-installation--setup)
- [API Endpoints](#-api-endpoints)
- [Screenshots](#-screenshots)
- [Author](#-author)

---

## 🚀 About The Project

**NexusCRM** is a production-ready Customer Relationship Management (CRM) web application designed for B2B sales teams. Built entirely from scratch, it enables sales teams to manage leads, track deals across pipeline stages, assign tasks, and monitor revenue performance — all through a premium dark-themed UI.

The platform supports two distinct user roles — **Admin** and **Sales Rep** — with JWT-based authentication and bcrypt password hashing. A standout feature is the **3D animated Giant Ferris Wheel** on the landing page, built using Three.js WebGL — it spins faster as you scroll, complete with glowing gondolas, LED rim lights, and particle effects.

> 💡 This project was built to demonstrate full-stack development skills including REST API design, relational database architecture, role-based access control, and advanced 3D frontend graphics.

---

## 🖥️ Live Preview

| Page | Description |
|------|-------------|
| `/` | Landing page with 3D scroll-animated Ferris Wheel |
| `/login` | Login & Register with glassmorphism design |
| `/dashboard` | Analytics dashboard — charts, KPIs, activity feed |
| `/contacts` | Contact management with CRUD, search, filters |
| `/deals` | Kanban deal pipeline with stage management |
| `/tasks` | Task tracker with priorities and due dates |
| `/admin` | Admin portal — users, all deals, leaderboard |

---

## ✨ Features

### 🎡 3D Ferris Wheel (Three.js WebGL)
- Giant rotating 3D Ferris Wheel built with Three.js
- Scroll-linked animation — faster scroll = faster spin
- Glowing gondolas, LED rim lights, support structure
- Dynamic particle system with indigo, emerald & amber particles
- Mouse parallax — wheel responds to cursor movement
- Real-time lighting with pulsing point lights

### 🔐 Authentication & Authorization
- JWT (JSON Web Token) based authentication
- bcryptjs password hashing (salt rounds: 10)
- Role-based access control — Admin vs Sales Rep
- Protected routes with middleware guards
- 7-day token expiry with automatic redirect

### 💼 Kanban Deal Pipeline
- Visual deal board across 6 stages
- Prospecting → Qualification → Proposal → Negotiation → Closed Won → Closed Lost
- One-click stage movement with automatic probability update
- Deal value, priority, close date, and contact linkage
- Pipeline total value calculated per stage

### 👥 Contact Management
- Full CRUD — Create, Read, Update, Delete
- Search by name, email, company, title
- Filter by status and priority
- Activity timeline per contact
- Notes system with timestamps
- Lead source tracking (LinkedIn, Referral, Website, Conference, Cold Email)

### 📊 Analytics Dashboard
- Revenue bar chart by stage
- Win rate donut chart (won vs lost)
- Stage breakdown with deal count and value
- Top 5 deals by value
- Real-time activity feed
- KPI cards — Pipeline value, Revenue closed, Win rate, Total deals

### ✅ Task Management
- Task types — Call, Email, Meeting, Follow-up, General
- Priority levels — High, Medium, Low
- Status — Pending, In Progress, Completed
- Due date tracking with overdue detection
- One-click mark as complete

### 👑 Admin Portal
- Company-wide overview dashboard
- Top performers leaderboard with revenue ranking
- User management — view and remove sales reps
- All deals view across all users
- All contacts view across all users
- Recent activity feed across the entire team

### 🎨 UI / Design System
- Deep Space dark theme — `#06090F` background
- Electric Indigo (`#6366F1`) primary color
- Emerald Green (`#10B981`) success/positive
- Custom CSS design system — 600+ lines
- Reusable component library — cards, badges, modals, toasts, tables
- Fully responsive — desktop, tablet, mobile
- Smooth animations and micro-interactions

---

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|-----------|---------|
| **Node.js** | JavaScript runtime environment |
| **Express.js** | Web framework & REST API |
| **SQLite3** | Relational database |
| **JWT (jsonwebtoken)** | Authentication tokens |
| **bcryptjs** | Password hashing |
| **CORS** | Cross-origin resource sharing |
| **dotenv** | Environment variable management |

### Frontend
| Technology | Purpose |
|-----------|---------|
| **HTML5** | Page structure & semantics |
| **CSS3** | Custom design system & animations |
| **Vanilla JavaScript** | DOM manipulation & API calls |
| **Three.js (r128)** | 3D WebGL Ferris Wheel scene |
| **Fetch API** | HTTP requests to backend |

### Database Schema
| Table | Description |
|-------|------------|
| `users` | Sales reps and admin accounts |
| `contacts` | CRM contacts / leads |
| `deals` | Sales deals with stage tracking |
| `tasks` | Tasks linked to contacts/deals |
| `activities` | Auto-logged activity timeline |
| `notes` | Manual notes per contact/deal |
| `targets` | Monthly revenue targets per rep |

---

## 📁 Project Structure

```
nexuscrm/
│
├── server.js                   # Express server entry point
├── package.json                # Dependencies & scripts
├── .env.example                # Environment variables template
├── README.md                   # Project documentation
│
├── database/
│   ├── db.js                   # SQLite connection & query helpers
│   └── init.js                 # Schema creation & seed data
│
├── middleware/
│   └── auth.js                 # JWT verification & admin guard
│
├── routes/
│   ├── auth.js                 # POST /login, /register, GET /me
│   ├── contacts.js             # Full CRUD + stats + notes
│   ├── deals.js                # Full CRUD + Kanban pipeline
│   ├── tasks.js                # Task management
│   └── admin.js                # Admin-only endpoints
│
└── public/
    ├── index.html              # Landing page — 3D Ferris Wheel
    ├── login.html              # Authentication page
    ├── dashboard.html          # Analytics dashboard
    ├── contacts.html           # Contact management
    ├── deals.html              # Kanban pipeline board
    ├── tasks.html              # Task tracker
    ├── admin.html              # Admin portal
    │
    ├── css/
    │   └── style.css           # Full custom design system
    │
    └── js/
        └── ferriswheel.js      # Three.js 3D scene (Ferris Wheel)
```

---

## ⚙️ Installation & Setup

### Prerequisites
Make sure you have the following installed:
- [Node.js](https://nodejs.org/) (v14 or higher)
- npm (comes with Node.js)

Check your versions:
```bash
node -v
npm -v
```

---

### Step 1 — Clone or Extract the Project

If you have the ZIP file:
1. Right-click the ZIP → **Extract All**
2. Extract to any folder e.g. `C:\nexuscrm`

---

### Step 2 — Open in VS Code

Right-click the `nexuscrm` folder → **Open with Code**

Or in VS Code: `File` → `Open Folder` → select `nexuscrm`

---

### Step 3 — Open Terminal

In VS Code press:
```
Ctrl + `
```

---

### Step 4 — Install Dependencies

```bash
npm install
```

This installs: express, sqlite3, jsonwebtoken, bcryptjs, cors, dotenv

---

### Step 5 — Initialize Database

```bash
node database/init.js
```

Expected output:
```
✅ NexusCRM Database Ready!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
👑 Admin  : admin@nexuscrm.io
🔑 Pass   : Admin@NexusCRM2024
👤 Sales  : priya@nexuscrm.io
🔑 Pass   : Sales@123
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

### Step 6 — Start the Server

```bash
node server.js
```

Expected output:
```
🚀 ═══════════════════════════════════════
   NEXUSCRM  →  http://localhost:3000
   👑 admin@nexuscrm.io  /  Admin@NexusCRM2024
   👤 priya@nexuscrm.io  /  Sales@123
🚀 ═══════════════════════════════════════
```

---

### Step 7 — Open in Browser

```
http://localhost:3000
```

---

### 🔑 Login Credentials

| Role | Email | Password |
|------|-------|----------|
| 👑 Admin | `admin@nexuscrm.io` | `Admin@NexusCRM2024` |
| 👤 Sales Rep | `priya@nexuscrm.io` | `Sales@123` |
| 👤 Sales Rep | `rahul@nexuscrm.io` | `Sales@123` |
| 👤 Sales Rep | `sneha@nexuscrm.io` | `Sales@123` |

---

### Troubleshooting

| Problem | Fix |
|---------|-----|
| `Cannot find package.json` | Make sure terminal is inside the `nexuscrm` folder. Run `cd nexuscrm` |
| `Port 3000 already in use` | Run `set PORT=4000 && node server.js` (Windows) |
| `Database error` | Delete `database/nexuscrm.db` and run `node database/init.js` again |
| `npm install fails` | Install Node.js from [nodejs.org](https://nodejs.org) (LTS version) |

---

## 📡 API Endpoints

### Auth Routes — `/api/auth`
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register` | Register new user | ❌ |
| POST | `/login` | Login & get token | ❌ |
| GET | `/me` | Get current user profile | ✅ |
| PUT | `/me` | Update profile | ✅ |

### Contact Routes — `/api/contacts`
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get all contacts | ✅ |
| GET | `/stats` | Contact statistics | ✅ |
| GET | `/:id` | Get contact + deals + notes | ✅ |
| POST | `/` | Create contact | ✅ |
| PUT | `/:id` | Update contact | ✅ |
| DELETE | `/:id` | Delete contact | ✅ |
| POST | `/:id/notes` | Add note to contact | ✅ |

### Deal Routes — `/api/deals`
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get all deals | ✅ |
| GET | `/pipeline` | Kanban pipeline data | ✅ |
| GET | `/analytics` | Revenue analytics | ✅ |
| POST | `/` | Create deal | ✅ |
| PUT | `/:id` | Update deal | ✅ |
| PATCH | `/:id/stage` | Move deal to new stage | ✅ |
| DELETE | `/:id` | Delete deal | ✅ |

### Task Routes — `/api/tasks`
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get all tasks | ✅ |
| POST | `/` | Create task | ✅ |
| PATCH | `/:id/status` | Update task status | ✅ |
| DELETE | `/:id` | Delete task | ✅ |

### Admin Routes — `/api/admin` *(Admin only)*
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/stats` | Company-wide stats | 👑 |
| GET | `/users` | All users | 👑 |
| GET | `/contacts` | All contacts | 👑 |
| GET | `/deals` | All deals | 👑 |
| DELETE | `/users/:id` | Remove user | 👑 |

---

## 🌱 Seed Data Included

The database comes pre-loaded with realistic Indian enterprise data:

- **15 Contacts** — Executives from Tata, Infosys, Wipro, HDFC, Paytm, Flipkart, Swiggy, Zomato, Razorpay, Nykaa etc.
- **15 Deals** — Ranging from ₹9.5L to ₹89L across all pipeline stages
- **8 Tasks** — Calls, emails, meetings, and follow-ups
- **6 Activity logs** — Pre-populated timeline entries
- **4 Users** — 1 Admin + 3 Sales Reps

---

## 🔮 Future Enhancements

- [ ] Email integration (send emails directly from CRM)
- [ ] Real-time notifications with WebSocket
- [ ] File attachments on contacts and deals
- [ ] Calendar view for tasks and meetings
- [ ] CSV export for contacts and deals
- [ ] Custom pipeline stages
- [ ] Deal forecasting with AI
- [ ] Mobile app (React Native)

---

## 👨‍💻 Author

**Kumar Subodh**

> *"Built this project to demonstrate full-stack development capabilities — from REST API design and database architecture to 3D WebGL graphics and responsive UI design."*

[![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)](#)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](#)
[![Portfolio](https://img.shields.io/badge/Portfolio-6366F1?style=for-the-badge&logo=google-chrome&logoColor=white)](#)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<div align="center">

**⭐ If you found this project helpful, please give it a star! ⭐**

Made with ❤️ by **Kumar Subodh**

</div>