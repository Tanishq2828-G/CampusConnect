import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dotenv = require(path.resolve(__dirname, '../backend/node_modules/dotenv'));
dotenv.config({ path: path.resolve(__dirname, '../backend/.env') });

const bcrypt = require(path.resolve(__dirname, '../backend/node_modules/bcryptjs'));
const mysql = require(path.resolve(__dirname, '../backend/node_modules/mysql2/promise'));

const SQLITE_PATH = path.resolve(__dirname, 'campusconnect_local.sqlite');

function todayOffset(days = 0) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function generateTimeSlots(openingTime, closingTime, durationMinutes) {
  const [openH, openM] = openingTime.split(':').map(Number);
  const [closeH, closeM] = closingTime.split(':').map(Number);
  let cursor = openH * 60 + openM;
  const endLimit = closeH * 60 + closeM;
  const slots = [];

  while (cursor + durationMinutes <= endLimit) {
    const startH = String(Math.floor(cursor / 60)).padStart(2, '0');
    const startM = String(cursor % 60).padStart(2, '0');
    const next = cursor + durationMinutes;
    const endH = String(Math.floor(next / 60)).padStart(2, '0');
    const endM = String(next % 60).padStart(2, '0');
    const start = `${startH}:${startM}`;
    const end = `${endH}:${endM}`;
    slots.push({ start_time: start, end_time: end, label: `${start} - ${end}` });
    cursor = next;
  }
  return slots;
}

const SQLITE_SCHEMA = `
PRAGMA foreign_keys = OFF;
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
PRAGMA foreign_keys = ON;

CREATE TABLE departments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  hod_name TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK(role IN ('student','faculty','coordinator','admin','director')),
  phone TEXT,
  department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  avatar_url TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  roll_number TEXT NOT NULL UNIQUE,
  department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  year_of_study INTEGER NOT NULL DEFAULT 1,
  section TEXT NOT NULL DEFAULT 'A',
  gender TEXT CHECK(gender IN ('Male','Female','Other')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE faculty (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  employee_id TEXT NOT NULL UNIQUE,
  department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  designation TEXT NOT NULL DEFAULT 'Assistant Professor',
  specialization TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK(category IN ('outdoor','indoor')),
  description TEXT NOT NULL,
  rules TEXT NOT NULL,
  team_size TEXT NOT NULL,
  min_players INTEGER NOT NULL DEFAULT 1,
  max_players INTEGER NOT NULL DEFAULT 15,
  venue_default TEXT NOT NULL,
  image_url TEXT,
  icon_name TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE teams (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sport_id INTEGER NOT NULL REFERENCES sports(id) ON DELETE CASCADE,
  department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  short_code TEXT NOT NULL,
  captain_name TEXT,
  coach_name TEXT,
  logo_color TEXT NOT NULL DEFAULT '#252F4D',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(sport_id, name)
);

CREATE TABLE team_players (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  student_id INTEGER REFERENCES students(id) ON DELETE SET NULL,
  player_name TEXT NOT NULL,
  roll_number TEXT,
  jersey_number INTEGER,
  position TEXT,
  is_captain INTEGER NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tournaments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sport_id INTEGER NOT NULL REFERENCES sports(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  season TEXT NOT NULL DEFAULT '2026',
  description TEXT,
  format TEXT NOT NULL DEFAULT 'Knockout & League',
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  registration_deadline TEXT,
  venue TEXT NOT NULL,
  max_teams INTEGER NOT NULL DEFAULT 16,
  status TEXT NOT NULL DEFAULT 'published' CHECK(status IN ('draft','published','ongoing','completed','cancelled')),
  winner_team_id INTEGER REFERENCES teams(id) ON DELETE SET NULL,
  runner_up_team_id INTEGER REFERENCES teams(id) ON DELETE SET NULL,
  result_notes TEXT,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tournament_registrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tournament_id INTEGER NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  team_id INTEGER REFERENCES teams(id) ON DELETE CASCADE,
  student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
  registration_type TEXT NOT NULL DEFAULT 'team' CHECK(registration_type IN ('team','individual')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
  notes TEXT,
  reviewed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE matches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tournament_id INTEGER REFERENCES tournaments(id) ON DELETE SET NULL,
  sport_id INTEGER NOT NULL REFERENCES sports(id) ON DELETE CASCADE,
  team_a_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  team_b_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  match_date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  venue TEXT NOT NULL,
  registration_deadline TEXT,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK(status IN ('upcoming','live','completed','postponed','cancelled')),
  winner_team_id INTEGER REFERENCES teams(id) ON DELETE SET NULL,
  result_summary TEXT,
  is_demo_data INTEGER NOT NULL DEFAULT 1,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE match_scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  match_id INTEGER NOT NULL UNIQUE REFERENCES matches(id) ON DELETE CASCADE,
  sport_slug TEXT NOT NULL,
  team_a_score_display TEXT NOT NULL DEFAULT '0',
  team_b_score_display TEXT NOT NULL DEFAULT '0',
  score_payload TEXT NOT NULL,
  status_note TEXT,
  updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE match_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  match_id INTEGER NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  team_id INTEGER REFERENCES teams(id) ON DELETE SET NULL,
  player_name TEXT,
  time_marker TEXT,
  description TEXT NOT NULL,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sports_registrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  sport_id INTEGER NOT NULL REFERENCES sports(id) ON DELETE CASCADE,
  tournament_id INTEGER REFERENCES tournaments(id) ON DELETE SET NULL,
  registration_scope_key TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  roll_number TEXT NOT NULL,
  email TEXT NOT NULL,
  mobile TEXT NOT NULL,
  department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  year_of_study INTEGER NOT NULL,
  section TEXT NOT NULL,
  gender TEXT CHECK(gender IN ('Male','Female','Other')),
  playing_position TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','closed')),
  remarks TEXT,
  reviewed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sports_facilities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sport_id INTEGER NOT NULL REFERENCES sports(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  facility_code TEXT NOT NULL UNIQUE,
  location TEXT NOT NULL,
  description TEXT,
  opening_time TEXT NOT NULL DEFAULT '06:00',
  closing_time TEXT NOT NULL DEFAULT '20:00',
  slot_duration_minutes INTEGER NOT NULL DEFAULT 60,
  max_bookings_per_student_per_day INTEGER NOT NULL DEFAULT 2,
  cancellation_cutoff_minutes INTEGER NOT NULL DEFAULT 30,
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','maintenance','closed')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE facility_slots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  facility_id INTEGER NOT NULL REFERENCES sports_facilities(id) ON DELETE CASCADE,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  label TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(facility_id, start_time, end_time)
);

CREATE TABLE facility_bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_code TEXT NOT NULL UNIQUE,
  facility_id INTEGER NOT NULL REFERENCES sports_facilities(id) ON DELETE CASCADE,
  slot_id INTEGER REFERENCES facility_slots(id) ON DELETE SET NULL,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  booking_date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK(status IN ('confirmed','cancelled','completed','blocked')),
  active_lock_key TEXT UNIQUE,
  cancellation_reason TEXT,
  cancelled_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE facility_closures (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  facility_id INTEGER NOT NULL REFERENCES sports_facilities(id) ON DELETE CASCADE,
  closure_date TEXT NOT NULL,
  start_time TEXT,
  end_time TEXT,
  closure_type TEXT NOT NULL DEFAULT 'blocked' CHECK(closure_type IN ('blocked','maintenance','holiday')),
  reason TEXT NOT NULL,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'General',
  target_audience TEXT NOT NULL DEFAULT 'all' CHECK(target_audience IN ('all','students','faculty','coordinators')),
  image_url TEXT,
  is_pinned INTEGER NOT NULL DEFAULT 0,
  published_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  published_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  reference_url TEXT,
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE player_statistics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  sport_id INTEGER NOT NULL REFERENCES sports(id) ON DELETE CASCADE,
  matches_played INTEGER NOT NULL DEFAULT 0,
  wins INTEGER NOT NULL DEFAULT 0,
  points_scored INTEGER NOT NULL DEFAULT 0,
  achievements TEXT,
  season TEXT NOT NULL DEFAULT '2026',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(student_id, sport_id, season)
);

CREATE TABLE promotional_posters (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  subtitle TEXT,
  tagline TEXT,
  ambassador_name TEXT DEFAULT 'Vijay Deverakonda',
  image_url TEXT,
  theme_variant TEXT NOT NULL DEFAULT 'navy-red',
  display_order INTEGER NOT NULL DEFAULT 1,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE system_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  setting_key TEXT NOT NULL UNIQUE,
  setting_value TEXT NOT NULL,
  description TEXT,
  updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  user_role TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details TEXT,
  ip_address TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`;

async function seedDatabase(execQuery) {
  const passwordHash = await bcrypt.hash('Campus@123', 10);

  // 1. Departments
  const departments = [
    ['CSE', 'Computer Science & Engineering', 'Dr. V. Rajesh'],
    ['ECE', 'Electronics & Communication Engineering', 'Dr. K. Madhavi'],
    ['IT', 'Information Technology', 'Dr. S. Prakash'],
    ['EEE', 'Electrical & Electronics Engineering', 'Dr. M. Suresh'],
    ['MECH', 'Mechanical Engineering', 'Dr. R. Narasimha'],
    ['CIVIL', 'Civil Engineering', 'Dr. B. Anil Kumar'],
    ['AIML', 'Artificial Intelligence & Machine Learning', 'Dr. P. Swapna'],
    ['MBA', 'School of Management', 'Dr. G. Lakshmi'],
  ];
  for (const [code, name, hod] of departments) {
    await execQuery('INSERT INTO departments (code, name, hod_name) VALUES (?, ?, ?)', [code, name, hod]);
  }

  // 2. Users (All 5 roles)
  const users = [
    ['student@anurag.edu.in', passwordHash, 'Aarav Sharma', 'student', '9876543210', 1],
    ['priya.student@anurag.edu.in', passwordHash, 'Priya Reddy', 'student', '9876543211', 2],
    ['rohan.student@anurag.edu.in', passwordHash, 'Rohan Verma', 'student', '9876543212', 3],
    ['sneha.student@anurag.edu.in', passwordHash, 'Sneha Kulkarni', 'student', '9876543213', 7],
    ['faculty@anurag.edu.in', passwordHash, 'Dr. Srinivas Rao', 'faculty', '9848011223', 1],
    ['coordinator@anurag.edu.in', passwordHash, 'Coach Kiran Kumar', 'coordinator', '9848022334', 1],
    ['admin@anurag.edu.in', passwordHash, 'Ramesh Babu (Admin)', 'admin', '9848033445', 1],
    ['director@anurag.edu.in', passwordHash, 'Dr. Venkateshwarlu Nair', 'director', '9848044556', 1],
  ];
  for (const u of users) {
    await execQuery(
      'INSERT INTO users (email, password_hash, full_name, role, phone, department_id) VALUES (?, ?, ?, ?, ?, ?)',
      u
    );
  }

  // 3. Students & Faculty
  const students = [
    [1, '23EG105A01', 1, 3, 'A', 'Male'],
    [2, '23EG104B14', 2, 2, 'B', 'Female'],
    [3, '24EG106C09', 3, 2, 'C', 'Male'],
    [4, '23EG148A22', 7, 3, 'A', 'Female'],
  ];
  for (const s of students) {
    await execQuery(
      'INSERT INTO students (user_id, roll_number, department_id, year_of_study, section, gender) VALUES (?, ?, ?, ?, ?, ?)',
      s
    );
  }

  await execQuery(
    'INSERT INTO faculty (user_id, employee_id, department_id, designation, specialization) VALUES (?, ?, ?, ?, ?)',
    [5, 'AUFAC104', 1, 'Associate Professor', 'Faculty Sports Mentor - CSE']
  );

  // 4. Exact 9 Sports (5 Outdoor, 4 Indoor)
  const sports = [
    [
      'cricket',
      'Cricket',
      'outdoor',
      'Anurag University Cricket Club fields inter-departmental and university-level T20 and 30-over squads at the main Anurag Central Turf Ground.',
      'Standard BCCI / AIU T20 collegiate rules apply. 11 playing members + 4 substitutes. Powerplay overs 1-6. White-ball attire mandatory for evening league fixtures.',
      '11 Players + 4 Subs',
      11,
      15,
      'Anurag Central Cricket Ground',
      '/images/sports/cricket.svg',
      'Trophy',
    ],
    [
      'basketball',
      'Basketball',
      'outdoor',
      'High-intensity full-court basketball played under floodlights at the Anurag Outdoor Synthetic Basketball Arena.',
      'FIBA collegiate regulations: four 10-minute quarters, 24-second shot clock, 5 players on court per team, maximum 12 squad members.',
      '5 Players + 7 Subs',
      5,
      12,
      'AU Floodlit Basketball Court',
      '/images/sports/basketball.svg',
      'Dribbble',
    ],
    [
      'football',
      'Football',
      'outdoor',
      'Anurag University Football League brings together departmental elevens for fast-paced 90-minute championship clashes.',
      'AIU / FIFA rules: two 45-minute halves (35-minute halves for league stage), 11 players per side, up to 5 rolling or tactical substitutions.',
      '11 Players + 5 Subs',
      11,
      16,
      'Anurag Main Football Field',
      '/images/sports/football.svg',
      'Goal',
    ],
    [
      'kabaddi',
      'Kabaddi',
      'outdoor',
      'Traditional strength, agility, and tactical raiding showcase at the Anurag University Pro-Mat Kabaddi Arena.',
      'AKFI collegiate rules: two 20-minute halves, 7 players on mat, 30-second raid clock, bonus & super-tackle points applicable.',
      '7 Players + 5 Subs',
      7,
      12,
      'AU Kabaddi Mat Court',
      '/images/sports/kabaddi.svg',
      'Shield',
    ],
    [
      'kho-kho',
      'Kho-Kho',
      'outdoor',
      'Lightning-fast chasing and dodging heritage sport contested across men and women university divisions.',
      'KKFI rules: two innings per match with chasing and defending turns of 9 minutes each, 9 active players on field.',
      '9 Players + 3 Subs',
      9,
      12,
      'AU Athletics & Kho-Kho Ground',
      '/images/sports/kho-kho.svg',
      'Zap',
    ],
    [
      'carroms',
      'Carroms',
      'indoor',
      'Precision strike-and-pocket indoor board championships held in the Student Activity Center Carroms Lounge.',
      'ICF rules: singles and doubles format, 25 points or 8 boards per match, Queen cover rules strictly enforced.',
      'Singles / Doubles (1-2)',
      1,
      2,
      'Student Activity Center - Carroms Lounge',
      '/images/sports/carroms.svg',
      'Disc',
    ],
    [
      'chess',
      'Chess',
      'indoor',
      'Classical, Rapid, and Blitz FIDE-style university chess tournaments nurturing strategic minds at Anurag University.',
      'FIDE Laws of Chess: Rapid 15+10 increment for inter-department Swiss rounds; touch-move and digital clock rules apply.',
      'Individual / 4-Board Team',
      1,
      4,
      'Student Activity Center - Chess Hall',
      '/images/sports/chess.svg',
      'Crown',
    ],
    [
      'table-tennis',
      'Table Tennis',
      'indoor',
      'Fast-reflex rallies on ITTF-approved tables in the air-conditioned Anurag Indoor Sports Complex.',
      'ITTF rules: best of 5 games to 11 points, alternate 2-serve rotation, 2-point lead required at deuce.',
      'Singles / Doubles (1-2)',
      1,
      2,
      'Indoor Sports Complex - TT Arena',
      '/images/sports/table-tennis.svg',
      'CircleDot',
    ],
    [
      'badminton',
      'Badminton',
      'indoor',
      'Cushioned wooden & synthetic BWF-standard courts hosting daily student practice slots and university open championships.',
      'BWF rally scoring: best of 3 games to 21 points, 11-point interval, non-marking indoor court shoes mandatory.',
      'Singles / Doubles (1-2)',
      1,
      2,
      'Indoor Sports Complex - Badminton Courts',
      '/images/sports/badminton.svg',
      'Feather',
    ],
  ];

  for (const sp of sports) {
    await execQuery(
      `INSERT INTO sports (slug, name, category, description, rules, team_size, min_players, max_players, venue_default, image_url, icon_name)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      sp
    );
  }

  // 5. Teams
  const teams = [
    [1, 1, 'CSE Strikers XI', 'CSE-XI', 'Aarav Sharma', 'Coach Kiran', '#252F4D'],
    [1, 2, 'ECE Mavericks XI', 'ECE-XI', 'Karthik Rao', 'Coach Suresh', '#C82035'],
    [2, 1, 'Anurag Eagles', 'AU-EGL', 'Siddharth M', 'Coach Ramesh', '#252F4D'],
    [2, 3, 'IT Thunderbolts', 'IT-THN', 'Rohan Verma', 'Coach Ramesh', '#C82035'],
    [3, 1, 'AU Titans FC', 'TITANS', 'Vikram Aditya', 'Coach Kiran', '#252F4D'],
    [3, 5, 'MECH United FC', 'MECH-FC', 'Harsha Vardhan', 'Coach Prasad', '#C82035'],
    [4, 4, 'EEE Chargers', 'EEE-CHG', 'Naveen Goud', 'Coach Balaji', '#252F4D'],
    [4, 6, 'CIVIL Warriors', 'CIV-WAR', 'Teja Sai', 'Coach Balaji', '#C82035'],
    [5, 2, 'ECE Cheetahs', 'ECE-CHT', 'Priya Reddy', 'Coach Suma', '#252F4D'],
    [5, 7, 'AIML Falcons', 'AIML-FL', 'Sneha Kulkarni', 'Coach Suma', '#C82035'],
    [6, 1, 'Aarav / Rahul (CSE)', 'CAR-CSE', 'Aarav Sharma', 'Coach Kiran', '#252F4D'],
    [6, 2, 'Priya / Divya (ECE)', 'CAR-ECE', 'Priya Reddy', 'Coach Kiran', '#C82035'],
    [7, 3, 'Rohan Verma (IT)', 'CHS-IT', 'Rohan Verma', 'Coach Anand', '#252F4D'],
    [7, 7, 'Sneha Kulkarni (AIML)', 'CHS-AI', 'Sneha Kulkarni', 'Coach Anand', '#C82035'],
    [8, 1, 'AU Smashers (CSE)', 'TT-CSE', 'Aarav Sharma', 'Coach Deepika', '#252F4D'],
    [8, 2, 'ECE Spinners', 'TT-ECE', 'Priya Reddy', 'Coach Deepika', '#C82035'],
    [9, 1, 'AU Shuttle Aces', 'BAD-CSE', 'Aarav Sharma', 'Coach Gopichand V', '#252F4D'],
    [9, 3, 'IT Net Flyers', 'BAD-IT', 'Rohan Verma', 'Coach Gopichand V', '#C82035'],
  ];

  for (const t of teams) {
    await execQuery(
      `INSERT INTO teams (sport_id, department_id, name, short_code, captain_name, coach_name, logo_color)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      t
    );
  }

  // Team players
  const teamPlayers = [
    [1, 1, 'Aarav Sharma', '23EG105A01', 18, 'All-Rounder (C)', 1],
    [1, null, 'Varun Tej', '23EG105A12', 7, 'Opening Batsman', 0],
    [1, null, 'Nikhil Sai', '23EG105A19', 45, 'Fast Bowler', 0],
    [2, null, 'Karthik Rao', '23EG104B02', 10, 'Wicketkeeper (C)', 1],
    [3, null, 'Siddharth M', '23EG105A31', 23, 'Point Guard (C)', 1],
    [4, 3, 'Rohan Verma', '24EG106C09', 11, 'Shooting Guard (C)', 1],
    [9, 2, 'Priya Reddy', '23EG104B14', 9, 'Chaser (C)', 1],
    [10, 4, 'Sneha Kulkarni', '23EG148A22', 14, 'Dodger (C)', 1],
  ];
  for (const tp of teamPlayers) {
    await execQuery(
      `INSERT INTO team_players (team_id, student_id, player_name, roll_number, jersey_number, position, is_captain)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      tp
    );
  }

  // 6. Tournaments
  const tournaments = [
    [1, 'Anurag Premier Cricket League 2026', '2026', 'Flagship inter-departmental T20 cricket tournament of Anurag University.', 'League + Knockout', todayOffset(-2), todayOffset(10), todayOffset(3), 'Anurag Central Cricket Ground', 8, 'ongoing', null, null, null, 6],
    [2, 'AU Inter-Department Basketball Cup 2026', '2026', 'Floodlit 5v5 basketball championship.', 'Knockout', todayOffset(-1), todayOffset(7), todayOffset(2), 'AU Floodlit Basketball Court', 8, 'ongoing', null, null, null, 6],
    [3, 'AU Football Champions Trophy 2026', '2026', 'Annual inter-school football tournament.', 'Group + Semi + Final', todayOffset(0), todayOffset(14), todayOffset(5), 'Anurag Main Football Field', 12, 'published', null, null, null, 6],
    [4, 'AU Pro Kabaddi Clash 2026', '2026', 'High-energy mat kabaddi championship.', 'Knockout', todayOffset(-5), todayOffset(4), todayOffset(1), 'AU Kabaddi Mat Court', 8, 'ongoing', null, null, null, 6],
    [9, 'AU Shuttle & Smash Badminton Open 2026', '2026', 'University-wide singles & doubles badminton open.', 'Knockout', todayOffset(-3), todayOffset(6), todayOffset(2), 'Indoor Sports Complex - Badminton Courts', 32, 'ongoing', null, null, null, 6],
    [7, 'AU Chess Grandmaster Arena 2026', '2026', '7-Round Swiss Rapid Chess Open.', 'Swiss 7 Rounds', todayOffset(-10), todayOffset(-4), todayOffset(-12), 'Student Activity Center - Chess Hall', 64, 'completed', 13, 14, 'Rohan Verma (IT) clinched 6.5/7 points.', 6],
  ];

  for (const tr of tournaments) {
    await execQuery(
      `INSERT INTO tournaments (sport_id, name, season, description, format, start_date, end_date, registration_deadline, venue, max_teams, status, winner_team_id, runner_up_team_id, result_notes, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      tr
    );
  }

  // 7. Matches (Live, Upcoming, Completed - clearly marked DEMO DATA)
  const matches = [
    [1, 1, 1, 2, 'APCL 2026 Semi-Final 1 (DEMO DATA)', todayOffset(0), '14:30', 'Anurag Central Cricket Ground', todayOffset(-1), 'live', null, null, 1, 6],
    [2, 2, 3, 4, 'AU Basketball Cup Quarter-Final (DEMO DATA)', todayOffset(0), '16:00', 'AU Floodlit Basketball Court', todayOffset(-1), 'live', null, null, 1, 6],
    [3, 3, 5, 6, 'AU Football Opening Clash (DEMO DATA)', todayOffset(0), '17:00', 'Anurag Main Football Field', todayOffset(-1), 'live', null, null, 1, 6],
    [4, 4, 7, 8, 'AU Pro Kabaddi Qualifier (DEMO DATA)', todayOffset(0), '15:30', 'AU Kabaddi Mat Court', todayOffset(-1), 'live', null, null, 1, 6],
    [5, 9, 17, 18, 'Badminton Men Singles Semi-Final (DEMO DATA)', todayOffset(0), '15:00', 'Indoor Sports Complex - Court 1', todayOffset(-1), 'live', null, null, 1, 6],
    [1, 1, 2, 1, 'APCL 2026 Group B Match (DEMO DATA)', todayOffset(2), '09:30', 'Anurag Central Cricket Ground', todayOffset(1), 'upcoming', null, null, 1, 6],
    [3, 3, 6, 5, 'AU Football League Fixture 4 (DEMO DATA)', todayOffset(3), '16:30', 'Anurag Main Football Field', todayOffset(2), 'upcoming', null, null, 1, 6],
    [null, 5, 9, 10, 'Women Kho-Kho Exhibition Match (DEMO DATA)', todayOffset(4), '10:00', 'AU Athletics & Kho-Kho Ground', todayOffset(3), 'upcoming', null, null, 1, 6],
    [null, 8, 15, 16, 'Table Tennis Inter-Dept Challenge (DEMO DATA)', todayOffset(5), '14:00', 'Indoor Sports Complex - TT Arena', todayOffset(4), 'upcoming', null, null, 1, 6],
    [6, 7, 13, 14, 'AU Chess Grandmaster Final (DEMO DATA)', todayOffset(-4), '11:00', 'Student Activity Center - Chess Hall', todayOffset(-6), 'completed', 13, 'Rohan Verma won by Checkmate in 34 moves (DEMO DATA)', 1, 6],
    [null, 6, 11, 12, 'Carroms Inter-Dept Invitational (DEMO DATA)', todayOffset(-2), '13:30', 'Student Activity Center - Carroms Lounge', todayOffset(-3), 'completed', 11, 'CSE won 25 - 18 in Round 6 (DEMO DATA)', 1, 6],
  ];

  for (const m of matches) {
    await execQuery(
      `INSERT INTO matches (tournament_id, sport_id, team_a_id, team_b_id, title, match_date, start_time, venue, registration_deadline, status, winner_team_id, result_summary, is_demo_data, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      m
    );
  }

  // 8. Match Scores (Sport-specific structured payloads)
  const scores = [
    [
      1,
      'cricket',
      '154/4 (17.2 ov)',
      '162/6 (20.0 ov)',
      JSON.stringify({
        runsA: 154,
        wicketsA: 4,
        oversA: '17.2',
        innings: 2,
        runsB: 162,
        wicketsB: 6,
        oversB: '20.0',
        target: 163,
        requiredRuns: 9,
        ballsRemaining: 16,
        battingTeam: 'CSE Strikers XI',
        matchResult: 'CSE Strikers XI need 9 runs in 16 balls (DEMO DATA)',
      }),
      '2nd Innings • Target 163 • DEMO DATA',
    ],
    [
      2,
      'basketball',
      '64',
      '58',
      JSON.stringify({
        pointsA: 64,
        pointsB: 58,
        quarter: 'Q4',
        timer: '03:42',
        status: 'Live - 4th Quarter',
      }),
      'Q4 • 03:42 remaining • DEMO DATA',
    ],
    [
      3,
      'football',
      '2',
      '1',
      JSON.stringify({
        goalsA: 2,
        goalsB: 1,
        timer: '68:15',
        half: '2nd Half',
        status: 'Live - 2nd Half',
      }),
      '2nd Half • 68\' • DEMO DATA',
    ],
    [
      4,
      'kabaddi',
      '28',
      '24',
      JSON.stringify({
        raidA: 18,
        tackleA: 8,
        bonusA: 2,
        totalA: 28,
        raidB: 14,
        tackleB: 9,
        bonusB: 1,
        totalB: 24,
        half: '2nd Half',
        status: 'Live - 2nd Half',
      }),
      '2nd Half • Raid 18/Tackle 8 vs Raid 14/Tackle 9 • DEMO DATA',
    ],
    [
      5,
      'badminton',
      '1 Set (18-15)',
      '1 Set (15-18)',
      JSON.stringify({
        setsA: 1,
        setsB: 1,
        currentGame: 3,
        gameScoreA: 18,
        gameScoreB: 15,
        setHistory: ['21-17', '16-21', '18-15*'],
        winner: '',
      }),
      'Decider Game 3 • 18 - 15 • DEMO DATA',
    ],
    [
      10,
      'chess',
      '1',
      '0',
      JSON.stringify({
        playerA: 'Rohan Verma (IT)',
        playerB: 'Sneha Kulkarni (AIML)',
        status: 'Completed',
        result: '1 - 0 (Checkmate in 34 moves)',
      }),
      'Completed • White Won • DEMO DATA',
    ],
    [
      11,
      'carroms',
      '25',
      '18',
      JSON.stringify({
        playerA: 'Aarav / Rahul (CSE)',
        playerB: 'Priya / Divya (ECE)',
        scoreA: 25,
        scoreB: 18,
        rounds: 6,
        winner: 'Aarav / Rahul (CSE)',
      }),
      'Completed • Round 6 • DEMO DATA',
    ],
  ];

  for (const sc of scores) {
    await execQuery(
      `INSERT INTO match_scores (match_id, sport_slug, team_a_score_display, team_b_score_display, score_payload, status_note, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, 6)`,
      sc
    );
  }

  // Match Events
  const events = [
    [1, 'SIX', 1, 'Aarav Sharma', '17.1 ov', 'Massive six over long-on! 9 runs needed off 17 balls (DEMO DATA)', 6],
    [2, 'THREE_POINTER', 3, 'Siddharth M', 'Q4 04:10', 'Deep three-pointer puts Eagles up by 6 (DEMO DATA)', 6],
    [3, 'GOAL', 5, 'Vikram Aditya', '64\'', 'Header from corner kick finds the top corner (DEMO DATA)', 6],
    [4, 'SUPER_RAID', 7, 'Naveen Goud', '2H 12:30', '3-point super raid turns the tide for EEE Chargers (DEMO DATA)', 6],
  ];
  for (const ev of events) {
    await execQuery(
      `INSERT INTO match_events (match_id, event_type, team_id, player_name, time_marker, description, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ev
    );
  }

  // 9. Indoor Sports Facilities (Varied operating hours & durations)
  const facilities = [
    [9, 'Badminton Court 1 (BWF Cushioned)', 'BAD-C1', 'Indoor Sports Complex - Ground Floor', 'Tournament-grade cushioned synthetic badminton court with LED anti-glare lighting.', '06:00', '20:00', 60, 2, 30, 'active'],
    [9, 'Badminton Court 2 (Practice Arena)', 'BAD-C2', 'Indoor Sports Complex - Ground Floor', 'Standard wooden-sprung badminton court for student recreation and team practice.', '07:00', '21:00', 60, 2, 30, 'active'],
    [8, 'Table Tennis Arena - Table 1', 'TT-T1', 'Indoor Sports Complex - First Floor', 'ITTF-approved Stiga competition table inside air-conditioned TT hall.', '06:00', '19:30', 45, 2, 30, 'active'],
    [8, 'Table Tennis Arena - Table 2', 'TT-T2', 'Indoor Sports Complex - First Floor', 'Practice & doubles training table with robotic ball-feed option.', '08:00', '20:00', 45, 2, 30, 'active'],
    [7, 'Chess Hall - Board Zone A', 'CHS-A1', 'Student Activity Center - Room 204', 'Quiet tournament chess room equipped with DGT digital chess clocks and Staunton sets.', '09:00', '18:00', 60, 2, 15, 'active'],
    [6, 'Carroms Lounge - Championship Board 1', 'CAR-B1', 'Student Activity Center - Room 108', 'Rosewood championship carrom boards with tournament strikers and boric powder.', '09:00', '19:00', 60, 2, 15, 'active'],
  ];

  for (let i = 0; i < facilities.length; i++) {
    const f = facilities[i];
    await execQuery(
      `INSERT INTO sports_facilities (sport_id, name, facility_code, location, description, opening_time, closing_time, slot_duration_minutes, max_bookings_per_student_per_day, cancellation_cutoff_minutes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      f
    );
    const facilityId = i + 1;
    const slots = generateTimeSlots(f[5], f[6], f[7]);
    for (const sl of slots) {
      await execQuery(
        'INSERT INTO facility_slots (facility_id, start_time, end_time, label, is_active) VALUES (?, ?, ?, ?, 1)',
        [facilityId, sl.start_time, sl.end_time, sl.label]
      );
    }
  }

  // Sample Facility Bookings & Closure
  const todayStr = todayOffset(0);
  const tomorrowStr = todayOffset(1);
  const yesterdayStr = todayOffset(-1);

  await execQuery(
    `INSERT INTO facility_bookings (booking_code, facility_id, slot_id, student_id, booking_date, start_time, end_time, status, active_lock_key)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ['CC-BK-1001', 1, 2, 1, todayStr, '07:00', '08:00', 'confirmed', `1:${todayStr}:07:00`]
  );
  await execQuery(
    `INSERT INTO facility_bookings (booking_code, facility_id, slot_id, student_id, booking_date, start_time, end_time, status, active_lock_key)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ['CC-BK-1002', 3, 29, 2, todayStr, '06:45', '07:30', 'confirmed', `3:${todayStr}:06:45`]
  );
  await execQuery(
    `INSERT INTO facility_bookings (booking_code, facility_id, slot_id, student_id, booking_date, start_time, end_time, status, active_lock_key)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ['CC-BK-1003', 1, 1, 1, yesterdayStr, '06:00', '07:00', 'completed', null]
  );
  await execQuery(
    `INSERT INTO facility_bookings (booking_code, facility_id, slot_id, student_id, booking_date, start_time, end_time, status, active_lock_key, cancellation_reason)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ['CC-BK-1004', 5, 58, 1, tomorrowStr, '10:00', '11:00', 'cancelled', null, 'Schedule conflict with CSE lab']
  );

  // Sample Closure: Badminton Court 2 blocked for court waxing tomorrow 14:00 - 17:00
  await execQuery(
    `INSERT INTO facility_closures (facility_id, closure_date, start_time, end_time, closure_type, reason, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [2, tomorrowStr, '14:00', '17:00', 'maintenance', 'Scheduled wooden floor polishing & net calibration', 6]
  );

  // 10. Student Sports Registrations
  const regs = [
    [1, 1, 1, '1:1:1', 'Aarav Sharma', '23EG105A01', 'student@anurag.edu.in', '9876543210', 1, 3, 'A', 'Male', 'All-Rounder', 'approved', 'Selected for CSE Strikers XI', 6],
    [1, 9, 5, '1:9:5', 'Aarav Sharma', '23EG105A01', 'student@anurag.edu.in', '9876543210', 1, 3, 'A', 'Male', 'Men Singles', 'approved', 'Confirmed entry', 6],
    [2, 5, null, '2:5:general', 'Priya Reddy', '23EG104B14', 'priya.student@anurag.edu.in', '9876543211', 2, 2, 'B', 'Female', 'Active Chaser', 'approved', 'Department Captain', 6],
    [3, 2, 2, '3:2:2', 'Rohan Verma', '24EG106C09', 'rohan.student@anurag.edu.in', '9876543212', 3, 2, 'C', 'Male', 'Shooting Guard', 'pending', 'Awaiting physical verification', null],
    [4, 7, null, '4:7:general', 'Sneha Kulkarni', '23EG148A22', 'sneha.student@anurag.edu.in', '9876543213', 7, 3, 'A', 'Female', 'Board 1', 'approved', 'University Chess Squad', 6],
  ];
  for (const r of regs) {
    await execQuery(
      `INSERT INTO sports_registrations (student_id, sport_id, tournament_id, registration_scope_key, full_name, roll_number, email, mobile, department_id, year_of_study, section, gender, playing_position, status, remarks, reviewed_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      r
    );
  }

  // 11. Announcements
  const announcements = [
    [
      'Anurag Premier Cricket League 2026 – Knockout Schedule Released',
      'All qualified departmental cricket teams are requested to report 45 minutes prior to their scheduled fixture at the Anurag Central Cricket Ground with university ID cards.',
      'Tournament',
      'all',
      1,
      6,
    ],
    [
      'Badminton Court 2 Scheduled Maintenance Notice',
      `Badminton Court 2 will undergo wooden surface polishing tomorrow (${tomorrowStr}) between 14:00 and 17:00. Badminton Court 1 remains open for instant bookings.`,
      'Facility Maintenance',
      'students',
      1,
      6,
    ],
    [
      'AU Football Champions Trophy 2026 – Registrations Open',
      'Inter-departmental football squad entries are open till next week. Students can register individually or through their department sports representatives.',
      'Registration',
      'all',
      0,
      6,
    ],
    [
      'Indoor Sports Complex Extended Evening Hours',
      'Students can now book Badminton, Table Tennis, Chess, and Carroms slots online with instant confirmation via CampusConnect.',
      'Facility Update',
      'students',
      0,
      7,
    ],
  ];
  for (const a of announcements) {
    await execQuery(
      `INSERT INTO announcements (title, description, category, target_audience, is_pinned, published_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      a
    );
  }

  // 12. Notifications
  const notifications = [
    [1, 'Cricket Registration Approved', 'Your registration for Anurag Premier Cricket League 2026 has been approved by Coach Kiran Kumar.', 'success', '/student/my-sports', 0],
    [1, 'Indoor Booking Confirmed', 'Badminton Court 1 booked for today 07:00 - 08:00 (Booking ID: CC-BK-1001).', 'booking', '/student/my-bookings', 0],
    [2, 'Table Tennis Slot Reminder', 'Your Table Tennis Arena - Table 1 booking (CC-BK-1002) is scheduled today at 06:45.', 'info', '/student/my-bookings', 0],
    [3, 'Basketball Registration Under Review', 'Your AU Inter-Department Basketball Cup registration is pending coordinator verification.', 'info', '/student/my-sports', 0],
  ];
  for (const n of notifications) {
    await execQuery(
      'INSERT INTO notifications (user_id, title, message, type, reference_url, is_read) VALUES (?, ?, ?, ?, ?, ?)',
      n
    );
  }

  // 13. Player Statistics & Achievements
  const stats = [
    [1, 1, 14, 10, 428, 'Best All-Rounder – Inter-Engineering T20 2025 (DEMO)'],
    [1, 9, 9, 7, 189, 'Quarter-Finalist – Telangana Collegiate Badminton (DEMO)'],
    [2, 5, 11, 8, 94, 'Best Chaser Award – AU Annual Sports Meet (DEMO)'],
    [3, 7, 18, 15, 165, 'Champion – AU Chess Grandmaster Arena 2026 (DEMO)'],
    [4, 7, 16, 12, 140, 'Runner-Up – AU Chess Grandmaster Arena 2026 (DEMO)'],
  ];
  for (const st of stats) {
    await execQuery(
      'INSERT INTO player_statistics (student_id, sport_id, matches_played, wins, points_scored, achievements) VALUES (?, ?, ?, ?, ?, ?)',
      st
    );
  }

  // 14. Promotional Posters (Brand Ambassador: Vijay Deverakonda)
  const posters = [
    [
      'SPORTS FEST 2026',
      'Anurag University Annual Athletic & Sports Extravaganza',
      'WHERE CHAMPIONS ARE MADE',
      'Vijay Deverakonda',
      null,
      'navy-red',
      1,
      1,
      7,
    ],
    [
      'RISE LIKE A CHAMPION',
      'Inter-Departmental Athletics & Outdoor Championships',
      'Discover. Participate. Compete. Celebrate.',
      'Vijay Deverakonda',
      null,
      'crimson-navy',
      2,
      1,
      7,
    ],
    [
      'LET THE GAMES BEGIN',
      'Indoor Sports Arena • Badminton • Table Tennis • Chess • Carroms',
      'Book Your Court. Own The Arena.',
      'Vijay Deverakonda',
      null,
      'gold-navy',
      3,
      1,
      7,
    ],
    [
      'PLAY. COMPETE. WIN.',
      'Anurag Premier League & Floodlit Finals Night',
      'Spirit of Excellence at Anurag University',
      'Vijay Deverakonda',
      null,
      'navy-red',
      4,
      1,
      7,
    ],
    [
      'ANURAG UNIVERSITY SPORTS CHAMPIONSHIP',
      'Telangana Collegiate Invitational 2026',
      'Uniting Talent, Discipline & Victory',
      'Vijay Deverakonda',
      null,
      'crimson-navy',
      5,
      1,
      7,
    ],
  ];
  for (const p of posters) {
    await execQuery(
      `INSERT INTO promotional_posters (title, subtitle, tagline, ambassador_name, image_url, theme_variant, display_order, is_active, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      p
    );
  }

  // 15. System Settings
  const settings = [
    ['booking_advance_days', '14', 'Maximum days in advance a student can book an indoor sports slot'],
    ['default_cancellation_cutoff_minutes', '30', 'Minutes before slot start when student self-cancellation closes'],
    ['allow_student_registration', 'true', 'Enable or disable new student account registrations'],
    ['university_name', 'Anurag University', 'Official university display name'],
    ['demo_data_banner', 'true', 'Display DEMO DATA indicator on sample matches and scores'],
  ];
  for (const s of settings) {
    await execQuery(
      'INSERT INTO system_settings (setting_key, setting_value, description, updated_by) VALUES (?, ?, ?, 7)',
      s
    );
  }

  // 16. Audit Logs
  await execQuery(
    'INSERT INTO audit_logs (user_id, user_role, action, entity_type, entity_id, details, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [7, 'admin', 'SYSTEM_INITIALIZED', 'system', '1', 'Initialized CampusConnect database with demo data', '127.0.0.1']
  );
  await execQuery(
    'INSERT INTO audit_logs (user_id, user_role, action, entity_type, entity_id, details, ip_address) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [6, 'coordinator', 'FACILITY_CLOSURE_CREATED', 'facility_closures', '1', 'Scheduled maintenance block on Badminton Court 2', '127.0.0.1']
  );

  return passwordHash;
}

async function run() {
  const dbClient = (process.env.DB_CLIENT || 'mysql').toLowerCase();
  const fallbackSqlite = String(process.env.DB_FALLBACK_SQLITE || 'true').toLowerCase() === 'true';

  if (dbClient === 'mysql') {
    try {
      const conn = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        multipleStatements: true,
      });
      const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
      await conn.query(schemaSql);
      await conn.query(`USE \`${process.env.DB_NAME || 'campusconnect_au'}\``);
      await seedDatabase((sql, params) => conn.query(sql, params));
      await conn.end();
      console.log('✅ MySQL database campusconnect_au initialized and seeded successfully.');
      return;
    } catch (err) {
      if (!fallbackSqlite) {
        console.error('❌ MySQL initialization failed:', err.message);
        process.exit(1);
      }
      console.warn(`⚠️ MySQL not reachable (${err.code || err.message}). Initializing local SQLite fallback database...`);
    }
  }

  const { DatabaseSync } = await import('node:sqlite');
  if (fs.existsSync(SQLITE_PATH)) {
    fs.unlinkSync(SQLITE_PATH);
  }
  const db = new DatabaseSync(SQLITE_PATH);
  db.exec(SQLITE_SCHEMA);
  const execQuery = async (sql, params = []) => {
    const stmt = db.prepare(sql);
    const normalized = params.map((v) => (v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v));
    stmt.run(...normalized);
  };
  await seedDatabase(execQuery);
  db.close();
  console.log(`✅ Local relational SQLite fallback initialized and seeded at ${SQLITE_PATH}`);
}

run().catch((err) => {
  console.error('❌ Database initialization error:', err);
  process.exit(1);
});
