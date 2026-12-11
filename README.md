# CampusConnect – Anurag University Sports Management System

A complete, responsive, three-tier full-stack web application built for **Anurag University, Hyderabad, Telangana, India**, following Anurag University's visual identity (`#252F4D` Navy Blue, `#C82035` University Red, `#FFFFFF` White, `#F4F4F5` Light Grey).

> **Localhost-Only Academic & Operational Portal:** Runs completely on your local machine (`http://localhost:5173` Frontend, `http://localhost:5000` Backend). No cloud hosting or cloud database is used.
>
> **Demo Data Notice:** All sample matches, scores, and player statistics pre-seeded into the database are labeled **DEMO DATA** and managed manually by authorized Sports Coordinators.

---

## Key Features
- **9 Official Sports:**
  - **Outdoor (5):** Cricket, Basketball, Football, Kabaddi, Kho-Kho
  - **Indoor (4):** Carroms, Chess, Table Tennis, Badminton
- **Real-Time Live Score Management (Socket.IO):** Sport-specific scoreboards for all 9 sports pushed live from the Coordinator Dashboard to connected student browsers with zero page refresh.
- **Instant Indoor Facility Booking & Double-Booking Prevention:** Green (Available) / Red (Booked) / Grey (Blocked/Maintenance) slot matrix with instant confirmation, unique Booking IDs (`CC-BK-...`), cancellation policy enforcement, coordinator-defined operating hours, and database transaction + `UNIQUE` constraint locking.
- **5 Role-Based Dashboards:** Student, Faculty, Sports Coordinator, Administrator, and Sports Director (with Recharts analytics).
- **Student Registration & Duplicate Prevention:** Complete sports/tournament registration with coordinator approval workflow.
- **Announcements, Real-Time Notifications & Brand Ambassador Posters:** Includes 5 customizable Vijay Deverakonda Sports Fest promotional poster templates with admin upload support.

---

## Prerequisites
1. **Node.js (v20.x or v22.x LTS recommended)** and `npm`: Verify with `node -v` and `npm -v`.
2. **MySQL Server 8.0+** (Primary Database): Install MySQL Community Server locally (or via XAMPP/WAMP/MySQL Installer) listening on `localhost:3306`.
   - *Local Alternative if MySQL is not yet installed:* If MySQL is unreachable on `localhost:3306` and `DB_FALLBACK_SQLITE=true` in `backend/.env`, CampusConnect automatically activates a local relational SQLite database file (`database/campusconnect_local.sqlite` via Node's built-in `node:sqlite`) with full foreign keys, unique constraints, and transactional locking so you can run and test the entire stack immediately. Once MySQL is installed and running, re-run `npm run db:init` to populate MySQL (`campusconnect_au`).

---

## Local Setup & Installation

### 1. Install All Dependencies
From the `CampusConnect/` root folder:
```bash
npm run install:all
```

### 2. Configure MySQL & Environment Variables
1. Start your local MySQL Server (`localhost:3306`).
2. Copy `backend/.env.example` to `backend/.env` (a working `backend/.env` is already pre-configured for local development) and update your MySQL credentials if needed:
```env
PORT=5000
FRONTEND_URL=http://localhost:5173
DB_CLIENT=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=campusconnect_au
DB_FALLBACK_SQLITE=true
JWT_SECRET=your_long_local_secret
```
3. *(Optional manual MySQL import)* You can also import `database/schema.sql` and `database/seed.sql` directly via MySQL Workbench or CLI, or simply run the automated initializer below.

### 3. Initialize & Seed the Database
```bash
npm run db:init
```
This creates the `campusconnect_au` schema (23 normalized tables) and seeds all 9 sports, teams, tournaments, demo matches, indoor facilities, dynamic time slots, announcements, promotional posters, and demo accounts.

### 4. Start Frontend & Backend Together
```bash
npm run dev
```
Or run them in two separate terminals:
- Backend API + Socket.IO: `npm run dev:backend` → **http://localhost:5000**
- Frontend Vite React App: `npm run dev:frontend` → **http://localhost:5173**

Open **http://localhost:5173** in your browser.

---

## Demo Login Credentials
All demo accounts use the password: **`Campus@123`**

| Role | Email | Dashboard Route |
| :--- | :--- | :--- |
| **Student** | `student@anurag.edu.in` | `/student/dashboard` |
| **Student 2** | `priya.student@anurag.edu.in` | `/student/dashboard` |
| **Faculty** | `faculty@anurag.edu.in` | `/faculty/dashboard` |
| **Sports Coordinator** | `coordinator@anurag.edu.in` | `/coordinator/dashboard` |
| **Administrator** | `admin@anurag.edu.in` | `/admin/dashboard` |
| **Sports Director** | `director@anurag.edu.in` | `/director/dashboard` |

*(You can also click any role card on `/login` to auto-fill credentials.)*

---

## Testing
Run the automated backend integration & concurrency test suite (validates auth, RBAC, duplicate registration prevention, live score Socket.IO broadcast, facility blocking, instant booking, concurrent double-booking prevention, and cancellation):
```bash
npm run test:backend
```

---

## Project Folder Structure
- `frontend/` – React 18, Vite, Tailwind CSS, React Router, Lucide Icons, Recharts, Socket.IO Client
- `backend/` – Node.js, Express, REST APIs, Socket.IO Server, JWT/bcrypt Auth, Multer Uploads
- `database/` – MySQL `schema.sql`, `seed.sql`, `migrations/`, and `init-db.js`
- `documentation/` – Academic investigation, requirements, architecture, and database design docs

---

## Troubleshooting
- **Port 5000 or 5173 already in use:** Stop existing Node processes or change `PORT` in `backend/.env`.
- **MySQL Access Denied:** Update `DB_USER` and `DB_PASSWORD` in `backend/.env` to match your local MySQL root user, then run `npm run db:init`.
- **Reset Demo Data:** Re-run `npm run db:init` at any time to restore clean demo data.
