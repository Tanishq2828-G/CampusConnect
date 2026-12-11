# CampusConnect – Database Design (MySQL 8.0+)

## 1. Overview
The database schema (`database/schema.sql`) defines **23 normalized relational tables** using `InnoDB` with `utf8mb4` encoding, explicit foreign keys, unique constraints, indexes, and `created_at` / `updated_at` timestamps.

## 2. Core Table Groups
- **Academic & Identity:** `departments`, `users`, `students`, `faculty`
- **Sports & Teams:** `sports` (9 official sports), `teams`, `team_players`
- **Tournaments & Live Scoring:** `tournaments`, `tournament_registrations`, `matches`, `match_scores` (stores sport-specific JSON `score_payload`), `match_events`
- **Student Participation:** `sports_registrations` (with `registration_scope_key` UNIQUE index preventing duplicate registrations)
- **Indoor Facility Booking:** `sports_facilities`, `facility_slots`, `facility_bookings`, `facility_closures`
- **Communication & Governance:** `announcements`, `notifications`, `player_statistics`, `promotional_posters`, `system_settings`, `audit_logs`

## 3. Double-Booking Prevention Mechanism
To guarantee two students can never book the same indoor court/table at the same date and time even under concurrent requests:
1. Bookings execute inside a database transaction (`withTransaction` using `BEGIN` + `SELECT ... FOR UPDATE` in MySQL, or `BEGIN IMMEDIATE` in local SQLite fallback).
2. `facility_bookings` includes a nullable `UNIQUE` column `active_lock_key` set to `"{facility_id}:{booking_date}:{start_time}"` when `status = 'confirmed'`.
3. If two concurrent requests pass application checks simultaneously, the database `UNIQUE` constraint on `active_lock_key` rejects the second insert with a duplicate-key error (`409 Conflict`).
4. When a booking is cancelled, `active_lock_key` is set to `NULL` (relational databases allow multiple `NULL` values in a `UNIQUE` index), immediately reopening that slot for other students.
