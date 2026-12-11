# CampusConnect – System Architecture & Security Design

## 1. Three-Tier Web Architecture
CampusConnect follows a clean **Three-Tier Architecture**:

```
┌───────────────────────────────────────────────────────────┐
│ 1. PRESENTATION LAYER (React 18 + Vite + Tailwind CSS)    │
│    Runs in Desktop, Laptop, Tablet & Mobile Browsers      │
│    • Public Portal, Role Dashboards, Socket.IO Client     │
└───────────────────────────┬───────────────────────────────┘
                            │ HTTP / REST JSON & WebSockets (Socket.IO)
┌───────────────────────────▼───────────────────────────────┐
│ 2. APPLICATION LAYER (Node.js + Express.js + Socket.IO)   │
│    Runs on localhost:5000                                 │
│    • JWT Auth, RBAC Middleware, Transactional Booking     │
│    • Parameterized SQL Queries, Audit Logging             │
└───────────────────────────┬───────────────────────────────┘
                            │ TCP Pool (mysql2/promise) / Local Fallback
┌───────────────────────────▼───────────────────────────────┐
│ 3. DATABASE LAYER (MySQL 8.0+ / Local Relational Fallback)│
│    • 23 Normalized Tables, Foreign Keys, UNIQUE Locks     │
└───────────────────────────────────────────────────────────┘
```

### Comparison: Two-Tier vs. Multi-Tier (Three-Tier) Architecture
| Dimension | Two-Tier Architecture | Three-Tier Architecture (CampusConnect) |
| :--- | :--- | :--- |
| **Structure** | Client communicates directly with the database server. | Presentation (React) → Application (Express API) → Database (MySQL). |
| **Security** | Database credentials & raw SQL exposed near client; hard to enforce RBAC. | DB credentials remain strictly on backend `.env`; JWT & RBAC enforced before any query. |
| **Concurrency & Integrity** | Business rules duplicated across clients; risk of double-booking. | Centralized transactional booking (`SELECT ... FOR UPDATE` + `UNIQUE` key) in Application + DB layers. |
| **Cross-Device Access** | Often requires thick client drivers or OS-specific installation. | Pure browser access via standard HTTP/HTTPS across Desktop, Android, and iOS. |

---

## 2. Browser-Based Access & Request-Response Flow
Users require **no separate native app installation**. Any modern browser (Chrome, Edge, Safari, Firefox) on Desktop, Laptop, Tablet, Android, or iPhone loads the responsive React SPA served by Vite (`http://localhost:5173`):
1. **Standard Requests:** User actions trigger Axios REST requests to `/api/*` (proxied to `http://localhost:5000`). Express validates inputs, checks JWT & role permissions, runs parameterized SQL queries, and returns JSON.
2. **Real-Time Delivery:** When a coordinator updates a match score (`PUT /api/matches/:id/score`) or publishes an announcement, the Express server persists the update in MySQL and emits `score:updated` / `notification:new` over **Socket.IO**, updating all connected browsers automatically without page reloads.

---

## 3. Security & HTTPS/TLS Readiness
- **Local Development vs. Production HTTPS/TLS:** Local development runs over `http://localhost:5173` and `http://localhost:5000` for zero-certificate setup. In a production university deployment, a reverse proxy (such as Nginx or Apache) terminates **TLS 1.2/1.3 (HTTPS)** in front of the Express & Vite servers so all login credentials, JWT tokens, and student data are encrypted in transit against eavesdropping and tampering.
- **Password Security:** Passwords are never stored in plaintext or returned in API responses; `bcryptjs` salted hashing is used.
- **SQL Injection Prevention:** All database operations use parameterized `?` placeholders.
- **Role-Based Access Control (RBAC):** Server-side `authenticate` and `authorizeRoles(...)` middleware verify active database status and role permissions on every protected endpoint.
- **Audit Logging:** Critical actions (registrations, role changes, bookings, cancellations, score updates, facility blocks) are recorded in `audit_logs`.
