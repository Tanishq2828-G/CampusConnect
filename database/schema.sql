-- ============================================================================
-- CampusConnect – Anurag University Sports Management System
-- MySQL 8.0+ Database Schema
-- ============================================================================

CREATE DATABASE IF NOT EXISTS campusconnect_au
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE campusconnect_au;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS system_settings;
DROP TABLE IF EXISTS promotional_posters;
DROP TABLE IF EXISTS player_statistics;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS announcements;
DROP TABLE IF EXISTS facility_closures;
DROP TABLE IF EXISTS facility_bookings;
DROP TABLE IF EXISTS facility_slots;
DROP TABLE IF EXISTS sports_facilities;
DROP TABLE IF EXISTS sports_registrations;
DROP TABLE IF EXISTS match_events;
DROP TABLE IF EXISTS match_scores;
DROP TABLE IF EXISTS matches;
DROP TABLE IF EXISTS tournament_registrations;
DROP TABLE IF EXISTS tournaments;
DROP TABLE IF EXISTS team_players;
DROP TABLE IF EXISTS teams;
DROP TABLE IF EXISTS sports;
DROP TABLE IF EXISTS faculty;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS departments;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. Departments
CREATE TABLE departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  hod_name VARCHAR(120) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Users (All 5 Roles)
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(140) NOT NULL,
  role ENUM('student', 'faculty', 'coordinator', 'admin', 'director') NOT NULL DEFAULT 'student',
  phone VARCHAR(25) NULL,
  department_id INT NULL,
  avatar_url VARCHAR(255) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role),
  INDEX idx_users_department (department_id),
  CONSTRAINT fk_users_department FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 3. Students
CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  roll_number VARCHAR(40) NOT NULL UNIQUE,
  department_id INT NULL,
  year_of_study TINYINT NOT NULL DEFAULT 1,
  section VARCHAR(10) NOT NULL DEFAULT 'A',
  gender ENUM('Male', 'Female', 'Other') NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_students_department (department_id),
  CONSTRAINT fk_students_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_students_department FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 4. Faculty
CREATE TABLE faculty (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  employee_id VARCHAR(40) NOT NULL UNIQUE,
  department_id INT NULL,
  designation VARCHAR(100) NOT NULL DEFAULT 'Assistant Professor',
  specialization VARCHAR(120) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_faculty_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_faculty_department FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 5. Sports (5 Outdoor + 4 Indoor)
CREATE TABLE sports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(60) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  category ENUM('outdoor', 'indoor') NOT NULL,
  description TEXT NOT NULL,
  rules TEXT NOT NULL,
  team_size VARCHAR(60) NOT NULL,
  min_players INT NOT NULL DEFAULT 1,
  max_players INT NOT NULL DEFAULT 15,
  venue_default VARCHAR(150) NOT NULL,
  image_url VARCHAR(255) NULL,
  icon_name VARCHAR(60) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_sports_category (category)
) ENGINE=InnoDB;

-- 6. Teams
CREATE TABLE teams (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sport_id INT NOT NULL,
  department_id INT NULL,
  name VARCHAR(120) NOT NULL,
  short_code VARCHAR(15) NOT NULL,
  captain_name VARCHAR(120) NULL,
  coach_name VARCHAR(120) NULL,
  logo_color VARCHAR(20) NOT NULL DEFAULT '#252F4D',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_team_sport_name (sport_id, name),
  INDEX idx_teams_sport (sport_id),
  CONSTRAINT fk_teams_sport FOREIGN KEY (sport_id) REFERENCES sports(id) ON DELETE CASCADE,
  CONSTRAINT fk_teams_department FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 7. Team Players
CREATE TABLE team_players (
  id INT AUTO_INCREMENT PRIMARY KEY,
  team_id INT NOT NULL,
  student_id INT NULL,
  player_name VARCHAR(120) NOT NULL,
  roll_number VARCHAR(40) NULL,
  jersey_number INT NULL,
  position VARCHAR(80) NULL,
  is_captain TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_team_players_team (team_id),
  CONSTRAINT fk_team_players_team FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  CONSTRAINT fk_team_players_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 8. Tournaments
CREATE TABLE tournaments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sport_id INT NOT NULL,
  name VARCHAR(180) NOT NULL,
  season VARCHAR(40) NOT NULL DEFAULT '2026',
  description TEXT NULL,
  format VARCHAR(80) NOT NULL DEFAULT 'Knockout & League',
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  registration_deadline DATE NULL,
  venue VARCHAR(160) NOT NULL,
  max_teams INT NOT NULL DEFAULT 16,
  status ENUM('draft', 'published', 'ongoing', 'completed', 'cancelled') NOT NULL DEFAULT 'published',
  winner_team_id INT NULL,
  runner_up_team_id INT NULL,
  result_notes TEXT NULL,
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_tournaments_sport (sport_id),
  INDEX idx_tournaments_status (status),
  CONSTRAINT fk_tournaments_sport FOREIGN KEY (sport_id) REFERENCES sports(id) ON DELETE CASCADE,
  CONSTRAINT fk_tournaments_winner FOREIGN KEY (winner_team_id) REFERENCES teams(id) ON DELETE SET NULL,
  CONSTRAINT fk_tournaments_runner_up FOREIGN KEY (runner_up_team_id) REFERENCES teams(id) ON DELETE SET NULL,
  CONSTRAINT fk_tournaments_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 9. Tournament Registrations (Teams/Individuals entering tournaments)
CREATE TABLE tournament_registrations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tournament_id INT NOT NULL,
  team_id INT NULL,
  student_id INT NULL,
  registration_type ENUM('team', 'individual') NOT NULL DEFAULT 'team',
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  notes TEXT NULL,
  reviewed_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_tourn_reg_tournament (tournament_id),
  CONSTRAINT fk_tourn_reg_tournament FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE,
  CONSTRAINT fk_tourn_reg_team FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE,
  CONSTRAINT fk_tourn_reg_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_tourn_reg_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 10. Matches
CREATE TABLE matches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tournament_id INT NULL,
  sport_id INT NOT NULL,
  team_a_id INT NOT NULL,
  team_b_id INT NOT NULL,
  title VARCHAR(180) NOT NULL,
  match_date DATE NOT NULL,
  start_time VARCHAR(20) NOT NULL,
  venue VARCHAR(160) NOT NULL,
  registration_deadline DATE NULL,
  status ENUM('upcoming', 'live', 'completed', 'postponed', 'cancelled') NOT NULL DEFAULT 'upcoming',
  winner_team_id INT NULL,
  result_summary VARCHAR(255) NULL,
  is_demo_data TINYINT(1) NOT NULL DEFAULT 1,
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_matches_sport (sport_id),
  INDEX idx_matches_status (status),
  INDEX idx_matches_date (match_date),
  CONSTRAINT fk_matches_tournament FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE SET NULL,
  CONSTRAINT fk_matches_sport FOREIGN KEY (sport_id) REFERENCES sports(id) ON DELETE CASCADE,
  CONSTRAINT fk_matches_team_a FOREIGN KEY (team_a_id) REFERENCES teams(id) ON DELETE CASCADE,
  CONSTRAINT fk_matches_team_b FOREIGN KEY (team_b_id) REFERENCES teams(id) ON DELETE CASCADE,
  CONSTRAINT fk_matches_winner FOREIGN KEY (winner_team_id) REFERENCES teams(id) ON DELETE SET NULL,
  CONSTRAINT fk_matches_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 11. Match Scores (Sport-specific JSON payload + formatted summary)
CREATE TABLE match_scores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  match_id INT NOT NULL UNIQUE,
  sport_slug VARCHAR(60) NOT NULL,
  team_a_score_display VARCHAR(120) NOT NULL DEFAULT '0',
  team_b_score_display VARCHAR(120) NOT NULL DEFAULT '0',
  score_payload TEXT NOT NULL,
  status_note VARCHAR(255) NULL,
  updated_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_match_scores_match FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE,
  CONSTRAINT fk_match_scores_updater FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 12. Match Events (Live timeline / commentary)
CREATE TABLE match_events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  match_id INT NOT NULL,
  event_type VARCHAR(60) NOT NULL,
  team_id INT NULL,
  player_name VARCHAR(120) NULL,
  time_marker VARCHAR(40) NULL,
  description VARCHAR(255) NOT NULL,
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_match_events_match (match_id),
  CONSTRAINT fk_match_events_match FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE,
  CONSTRAINT fk_match_events_team FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE SET NULL,
  CONSTRAINT fk_match_events_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 13. Student Sports Registrations
CREATE TABLE sports_registrations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  sport_id INT NOT NULL,
  tournament_id INT NULL,
  registration_scope_key VARCHAR(120) NOT NULL UNIQUE,
  full_name VARCHAR(140) NOT NULL,
  roll_number VARCHAR(40) NOT NULL,
  email VARCHAR(160) NOT NULL,
  mobile VARCHAR(25) NOT NULL,
  department_id INT NULL,
  year_of_study TINYINT NOT NULL,
  section VARCHAR(10) NOT NULL,
  gender ENUM('Male', 'Female', 'Other') NULL,
  playing_position VARCHAR(80) NULL,
  status ENUM('pending', 'approved', 'rejected', 'closed') NOT NULL DEFAULT 'pending',
  remarks VARCHAR(255) NULL,
  reviewed_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_sports_reg_student (student_id),
  INDEX idx_sports_reg_sport (sport_id),
  INDEX idx_sports_reg_status (status),
  CONSTRAINT fk_sports_reg_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_sports_reg_sport FOREIGN KEY (sport_id) REFERENCES sports(id) ON DELETE CASCADE,
  CONSTRAINT fk_sports_reg_tournament FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE SET NULL,
  CONSTRAINT fk_sports_reg_dept FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
  CONSTRAINT fk_sports_reg_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 14. Indoor Sports Facilities
CREATE TABLE sports_facilities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sport_id INT NOT NULL,
  name VARCHAR(140) NOT NULL,
  facility_code VARCHAR(40) NOT NULL UNIQUE,
  location VARCHAR(160) NOT NULL,
  description TEXT NULL,
  opening_time VARCHAR(10) NOT NULL DEFAULT '06:00',
  closing_time VARCHAR(10) NOT NULL DEFAULT '20:00',
  slot_duration_minutes INT NOT NULL DEFAULT 60,
  max_bookings_per_student_per_day INT NOT NULL DEFAULT 2,
  cancellation_cutoff_minutes INT NOT NULL DEFAULT 30,
  status ENUM('active', 'maintenance', 'closed') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_facilities_sport (sport_id),
  CONSTRAINT fk_facilities_sport FOREIGN KEY (sport_id) REFERENCES sports(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 15. Facility Time Slots
CREATE TABLE facility_slots (
  id INT AUTO_INCREMENT PRIMARY KEY,
  facility_id INT NOT NULL,
  start_time VARCHAR(10) NOT NULL,
  end_time VARCHAR(10) NOT NULL,
  label VARCHAR(40) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_facility_slot_time (facility_id, start_time, end_time),
  CONSTRAINT fk_facility_slots_facility FOREIGN KEY (facility_id) REFERENCES sports_facilities(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 16. Facility Bookings (with active_lock_key UNIQUE concurrency guard)
CREATE TABLE facility_bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_code VARCHAR(40) NOT NULL UNIQUE,
  facility_id INT NOT NULL,
  slot_id INT NULL,
  student_id INT NOT NULL,
  booking_date DATE NOT NULL,
  start_time VARCHAR(10) NOT NULL,
  end_time VARCHAR(10) NOT NULL,
  status ENUM('confirmed', 'cancelled', 'completed', 'blocked') NOT NULL DEFAULT 'confirmed',
  active_lock_key VARCHAR(120) NULL UNIQUE,
  cancellation_reason VARCHAR(255) NULL,
  cancelled_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_bookings_facility_date (facility_id, booking_date),
  INDEX idx_bookings_student (student_id),
  CONSTRAINT fk_bookings_facility FOREIGN KEY (facility_id) REFERENCES sports_facilities(id) ON DELETE CASCADE,
  CONSTRAINT fk_bookings_slot FOREIGN KEY (slot_id) REFERENCES facility_slots(id) ON DELETE SET NULL,
  CONSTRAINT fk_bookings_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 17. Facility Closures & Blocked Slots
CREATE TABLE facility_closures (
  id INT AUTO_INCREMENT PRIMARY KEY,
  facility_id INT NOT NULL,
  closure_date DATE NOT NULL,
  start_time VARCHAR(10) NULL,
  end_time VARCHAR(10) NULL,
  closure_type ENUM('blocked', 'maintenance', 'holiday') NOT NULL DEFAULT 'blocked',
  reason VARCHAR(255) NOT NULL,
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_closures_facility_date (facility_id, closure_date),
  CONSTRAINT fk_closures_facility FOREIGN KEY (facility_id) REFERENCES sports_facilities(id) ON DELETE CASCADE,
  CONSTRAINT fk_closures_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 18. Announcements
CREATE TABLE announcements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT 'General',
  target_audience ENUM('all', 'students', 'faculty', 'coordinators') NOT NULL DEFAULT 'all',
  image_url VARCHAR(255) NULL,
  is_pinned TINYINT(1) NOT NULL DEFAULT 0,
  published_by INT NULL,
  published_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_announcements_category (category),
  CONSTRAINT fk_announcements_publisher FOREIGN KEY (published_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 19. Notifications
CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(60) NOT NULL DEFAULT 'info',
  reference_url VARCHAR(255) NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_notifications_user (user_id, is_read),
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 20. Player Statistics & Achievements
CREATE TABLE player_statistics (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  sport_id INT NOT NULL,
  matches_played INT NOT NULL DEFAULT 0,
  wins INT NOT NULL DEFAULT 0,
  points_scored INT NOT NULL DEFAULT 0,
  achievements VARCHAR(255) NULL,
  season VARCHAR(40) NOT NULL DEFAULT '2026',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_player_stat_season (student_id, sport_id, season),
  CONSTRAINT fk_player_stats_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_player_stats_sport FOREIGN KEY (sport_id) REFERENCES sports(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 21. Promotional Posters (Brand Ambassador & Sports Fest)
CREATE TABLE promotional_posters (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  subtitle VARCHAR(200) NULL,
  tagline VARCHAR(200) NULL,
  ambassador_name VARCHAR(120) NULL DEFAULT 'Vijay Deverakonda',
  image_url VARCHAR(255) NULL,
  theme_variant VARCHAR(40) NOT NULL DEFAULT 'navy-red',
  display_order INT NOT NULL DEFAULT 1,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_posters_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 22. System Settings
CREATE TABLE system_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(100) NOT NULL UNIQUE,
  setting_value VARCHAR(255) NOT NULL,
  description VARCHAR(255) NULL,
  updated_by INT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_settings_updater FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 23. Audit Logs
CREATE TABLE audit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  user_role VARCHAR(40) NULL,
  action VARCHAR(120) NOT NULL,
  entity_type VARCHAR(80) NOT NULL,
  entity_id VARCHAR(60) NULL,
  details TEXT NULL,
  ip_address VARCHAR(60) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_user (user_id),
  INDEX idx_audit_entity (entity_type),
  CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;
