# CampusConnect – User Needs, Facilities & Information Model

## 1. Stakeholder Roles & Individual Needs

| Role | Primary Needs in CampusConnect |
| :--- | :--- |
| **Student** | Discover sports & rules; register without duplicates; view live scores & schedules; reserve indoor courts/tables with instant confirmation; view booking IDs, history, and notifications. |
| **Faculty** | Monitor department student participation; view department teams & upcoming matches; access announcements and exportable participation reports. |
| **Sports Coordinator** | Manage sports, teams, players, tournaments, and match fixtures; push live scores via Socket.IO; approve/reject student registrations; configure indoor facility hours & maintenance blocks; publish announcements. |
| **Administrator** | Manage user accounts and 5-role assignments; configure system settings; upload Brand Ambassador / event posters; inspect audit logs. |
| **Sports Director** | Review university-wide analytics: department-wise participation, sport-wise trends, tournament/match statistics, indoor facility utilization, and student roll of honour. |

---

## 2. Facilities Required by Users
- **Students:** Browser access on smartphone, tablet, or laptop; instant indoor slot availability viewer; self-service registration and booking cancellation within policy cutoff.
- **Faculty:** Department-filtered participation tables and CSV report export.
- **Activity Coordinators:** Real-time score controller tailored to each sport's scoring rules (overs/wickets for Cricket, quarters/timer for Basketball, halves/goals for Football, raid/tackle points for Kabaddi, sets/games for Badminton & Table Tennis, rounds for Carroms, results for Chess), plus dynamic facility operating-hour and closure controls.

---

## 3. Information Maintained for Sports & Registrations
- **Sports Catalog:** Slug, name, category (`outdoor`/`indoor`), rules, min/max squad size, default venue.
- **Teams & Players:** Department affiliation, captain, coach, jersey numbers, playing positions.
- **Tournaments & Matches:** Season, format, start/end dates, registration deadlines, venues, status (`upcoming`/`live`/`completed`), structured JSON `score_payload`, and live event commentary.
- **Student Registrations:** Full name, University Roll Number, email, mobile, department, year, section, gender, sport, optional tournament, playing position, and unique `registration_scope_key` preventing duplicates.
- **Indoor Facilities & Bookings:** Facility opening/closing hours, slot duration, daily student limits, cancellation cutoff minutes, maintenance/holiday closures, unique `booking_code`, and `active_lock_key` concurrency constraint.
