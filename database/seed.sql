-- ============================================================================
-- CampusConnect – Anurag University Sports Management System
-- Demo Seed Data for MySQL 8.0+ (All demo user passwords: Campus@123)
-- Note: All sample matches, scores, and statistics are marked as DEMO DATA.
-- ============================================================================

USE campusconnect_au;

INSERT INTO departments (code, name, hod_name) VALUES
('CSE', 'Computer Science & Engineering', 'Dr. V. Rajesh'),
('ECE', 'Electronics & Communication Engineering', 'Dr. K. Madhavi'),
('IT', 'Information Technology', 'Dr. S. Prakash'),
('EEE', 'Electrical & Electronics Engineering', 'Dr. M. Suresh'),
('MECH', 'Mechanical Engineering', 'Dr. R. Narasimha'),
('CIVIL', 'Civil Engineering', 'Dr. B. Anil Kumar'),
('AIML', 'Artificial Intelligence & Machine Learning', 'Dr. P. Swapna'),
('MBA', 'School of Management', 'Dr. G. Lakshmi');

-- Password for all demo accounts: Campus@123
INSERT INTO users (email, password_hash, full_name, role, phone, department_id) VALUES
('student@anurag.edu.in', '$2a$10$vd4.HKJBRwF87CMwW/r6iu2dfA6JEygg5zlP0vEmNJb3aKYxmw1gm', 'Aarav Sharma', 'student', '9876543210', 1),
('priya.student@anurag.edu.in', '$2a$10$vd4.HKJBRwF87CMwW/r6iu2dfA6JEygg5zlP0vEmNJb3aKYxmw1gm', 'Priya Reddy', 'student', '9876543211', 2),
('rohan.student@anurag.edu.in', '$2a$10$vd4.HKJBRwF87CMwW/r6iu2dfA6JEygg5zlP0vEmNJb3aKYxmw1gm', 'Rohan Verma', 'student', '9876543212', 3),
('sneha.student@anurag.edu.in', '$2a$10$vd4.HKJBRwF87CMwW/r6iu2dfA6JEygg5zlP0vEmNJb3aKYxmw1gm', 'Sneha Kulkarni', 'student', '9876543213', 7),
('faculty@anurag.edu.in', '$2a$10$vd4.HKJBRwF87CMwW/r6iu2dfA6JEygg5zlP0vEmNJb3aKYxmw1gm', 'Dr. Srinivas Rao', 'faculty', '9848011223', 1),
('coordinator@anurag.edu.in', '$2a$10$vd4.HKJBRwF87CMwW/r6iu2dfA6JEygg5zlP0vEmNJb3aKYxmw1gm', 'Coach Kiran Kumar', 'coordinator', '9848022334', 1),
('admin@anurag.edu.in', '$2a$10$vd4.HKJBRwF87CMwW/r6iu2dfA6JEygg5zlP0vEmNJb3aKYxmw1gm', 'Ramesh Babu (Admin)', 'admin', '9848033445', 1),
('director@anurag.edu.in', '$2a$10$vd4.HKJBRwF87CMwW/r6iu2dfA6JEygg5zlP0vEmNJb3aKYxmw1gm', 'Dr. Venkateshwarlu Nair', 'director', '9848044556', 1);

INSERT INTO students (user_id, roll_number, department_id, year_of_study, section, gender) VALUES
(1, '23EG105A01', 1, 3, 'A', 'Male'),
(2, '23EG104B14', 2, 2, 'B', 'Female'),
(3, '24EG106C09', 3, 2, 'C', 'Male'),
(4, '23EG148A22', 7, 3, 'A', 'Female');

INSERT INTO faculty (user_id, employee_id, department_id, designation, specialization) VALUES
(5, 'AUFAC104', 1, 'Associate Professor', 'Faculty Sports Mentor - CSE');

INSERT INTO sports (slug, name, category, description, rules, team_size, min_players, max_players, venue_default, image_url, icon_name) VALUES
('cricket', 'Cricket', 'outdoor', 'Anurag University Cricket Club fields inter-departmental and university-level T20 and 30-over squads at the main Anurag Central Turf Ground.', 'Standard BCCI / AIU T20 collegiate rules apply. 11 playing members + 4 substitutes. Powerplay overs 1-6.', '11 Players + 4 Subs', 11, 15, 'Anurag Central Cricket Ground', '/images/sports/cricket.svg', 'Trophy'),
('basketball', 'Basketball', 'outdoor', 'High-intensity full-court basketball played under floodlights at the Anurag Outdoor Synthetic Basketball Arena.', 'FIBA collegiate regulations: four 10-minute quarters, 24-second shot clock, 5 players on court.', '5 Players + 7 Subs', 5, 12, 'AU Floodlit Basketball Court', '/images/sports/basketball.svg', 'Dribbble'),
('football', 'Football', 'outdoor', 'Anurag University Football League brings together departmental elevens for fast-paced 90-minute championship clashes.', 'AIU / FIFA rules: two halves, 11 players per side, up to 5 substitutions.', '11 Players + 5 Subs', 11, 16, 'Anurag Main Football Field', '/images/sports/football.svg', 'Goal'),
('kabaddi', 'Kabaddi', 'outdoor', 'Traditional strength, agility, and tactical raiding showcase at the Anurag University Pro-Mat Kabaddi Arena.', 'AKFI collegiate rules: two 20-minute halves, 7 players on mat, 30-second raid clock.', '7 Players + 5 Subs', 7, 12, 'AU Kabaddi Mat Court', '/images/sports/kabaddi.svg', 'Shield'),
('kho-kho', 'Kho-Kho', 'outdoor', 'Lightning-fast chasing and dodging heritage sport contested across men and women university divisions.', 'KKFI rules: two innings per match with chasing and defending turns of 9 minutes each.', '9 Players + 3 Subs', 9, 12, 'AU Athletics & Kho-Kho Ground', '/images/sports/kho-kho.svg', 'Zap'),
('carroms', 'Carroms', 'indoor', 'Precision strike-and-pocket indoor board championships held in the Student Activity Center Carroms Lounge.', 'ICF rules: singles and doubles format, 25 points or 8 boards per match.', 'Singles / Doubles (1-2)', 1, 2, 'Student Activity Center - Carroms Lounge', '/images/sports/carroms.svg', 'Disc'),
('chess', 'Chess', 'indoor', 'Classical, Rapid, and Blitz FIDE-style university chess tournaments nurturing strategic minds at Anurag University.', 'FIDE Laws of Chess: Rapid 15+10 increment for inter-department Swiss rounds.', 'Individual / 4-Board Team', 1, 4, 'Student Activity Center - Chess Hall', '/images/sports/chess.svg', 'Crown'),
('table-tennis', 'Table Tennis', 'indoor', 'Fast-reflex rallies on ITTF-approved tables in the air-conditioned Anurag Indoor Sports Complex.', 'ITTF rules: best of 5 games to 11 points, alternate 2-serve rotation.', 'Singles / Doubles (1-2)', 1, 2, 'Indoor Sports Complex - TT Arena', '/images/sports/table-tennis.svg', 'CircleDot'),
('badminton', 'Badminton', 'indoor', 'Cushioned wooden & synthetic BWF-standard courts hosting daily student practice slots and university open championships.', 'BWF rally scoring: best of 3 games to 21 points, non-marking indoor court shoes mandatory.', 'Singles / Doubles (1-2)', 1, 2, 'Indoor Sports Complex - Badminton Courts', '/images/sports/badminton.svg', 'Feather');

INSERT INTO promotional_posters (title, subtitle, tagline, ambassador_name, theme_variant, display_order, is_active, created_by) VALUES
('SPORTS FEST 2026', 'Anurag University Annual Athletic & Sports Extravaganza', 'WHERE CHAMPIONS ARE MADE', 'Vijay Deverakonda', 'navy-red', 1, 1, 7),
('RISE LIKE A CHAMPION', 'Inter-Departmental Athletics & Outdoor Championships', 'Discover. Participate. Compete. Celebrate.', 'Vijay Deverakonda', 'crimson-navy', 2, 1, 7),
('LET THE GAMES BEGIN', 'Indoor Sports Arena • Badminton • Table Tennis • Chess • Carroms', 'Book Your Court. Own The Arena.', 'Vijay Deverakonda', 'gold-navy', 3, 1, 7),
('PLAY. COMPETE. WIN.', 'Anurag Premier League & Floodlit Finals Night', 'Spirit of Excellence at Anurag University', 'Vijay Deverakonda', 'navy-red', 4, 1, 7),
('ANURAG UNIVERSITY SPORTS CHAMPIONSHIP', 'Telangana Collegiate Invitational 2026', 'Uniting Talent, Discipline & Victory', 'Vijay Deverakonda', 'crimson-navy', 5, 1, 7);

-- Note: For full dynamic date-relative matches, slots, facilities, and bookings, run `npm run db:init`.
