# CampusConnect – Project Overview & Academic Investigation

## 1. Introduction
**CampusConnect** is a centralized, responsive full-stack web application built for **Anurag University, Hyderabad, Telangana, India**. It unifies sports discovery, live match scoring, tournament scheduling, student registration, indoor facility slot booking, and university-wide sports analytics into one browser-accessible portal.

> **Important Distinction (Verified Facts vs. Proposed Improvements):**
> Verified public facts used in this project are limited to Anurag University's location (Venkatapur, Ghatkesar, Hyderabad, Telangana) and its public visual identity palette (`#252F4D` Navy Blue, `#C82035` University Red, `#FFFFFF` White, `#F4F4F5` Light Grey). All operational workflow challenges described below represent common manual campus sports administration problems and **proposed system improvements** introduced by CampusConnect—not audited claims about Anurag University's internal processes. All match scores and statistics preloaded in the application are explicitly labeled **DEMO DATA**.

---

## 2. Problems in Traditional Campus Sports Management (Proposed Solutions)
In typical manual or fragmented university sports workflows:
- **Scattered Announcements:** Circulars posted on physical notice boards or informal messaging groups can be missed by students across departments.
- **Paper / Spreadsheet Registrations:** Manual forms require physical queues, risk duplicate entries, and delay roster verification by coordinators and faculty.
- **No Real-Time Score Visibility:** Students and faculty away from the ground cannot follow live inter-departmental match updates.
- **Unstructured Indoor Facility Scheduling:** Badminton courts, Table Tennis tables, Chess rooms, and Carrom lounges managed via paper registers suffer from scheduling conflicts, unclear maintenance closures, and lack of advance slot visibility.
- **Limited Executive Reporting:** Collecting department-wise and sport-wise participation metrics at the end of an academic year is slow without a centralized relational database.

**CampusConnect** resolves these challenges with a three-tier React + Express + MySQL architecture and real-time Socket.IO updates.

---

## 3. Objectives, Initial Scope & Expected Benefits

### Objectives
1. Provide a single official-looking Anurag University portal for all **9 recognized sports** (5 Outdoor: Cricket, Basketball, Football, Kabaddi, Kho-Kho; 4 Indoor: Carroms, Chess, Table Tennis, Badminton).
2. Enable **real-time manual live score broadcasting** from coordinator dashboards using Socket.IO.
3. Deliver **direct indoor facility booking with instant confirmation** and database-level double-booking prevention.
4. Implement **role-based dashboards** for Students, Faculty, Sports Coordinators, Administrators, and the Sports Director.

### Initial Scope
- Public portal with homepage, sport detail pages, live scores, upcoming fixtures, tournaments, announcements, and Brand Ambassador promotional poster showcase.
- Authenticated portals for all 5 roles backed by JWT and bcrypt password hashing.
- Full MySQL relational schema (23 normalized tables) plus a zero-config local relational SQLite fallback for localhost evaluation when MySQL Server is not yet installed.

### Expected Benefits
- Elimination of double-bookings and duplicate sport registrations.
- Instant student access to court/table availability (Green/Red/Grey visual indicators).
- Transparent audit trails and exportable department/directorate participation reports.
