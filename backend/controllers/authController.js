import bcrypt from 'bcryptjs';
import { query, withTransaction } from '../config/db.js';
import { signToken } from '../middleware/auth.js';
import { logAudit } from '../utils/audit.js';
import { createNotification } from '../utils/notify.js';

async function loadRoleProfile(user) {
  if (!user) return null;
  if (user.role === 'student') {
    const [rows] = await query(
      `SELECT s.*, d.code AS department_code, d.name AS department_name
       FROM students s
       LEFT JOIN departments d ON s.department_id = d.id
       WHERE s.user_id = ?`,
      [user.id]
    );
    return rows[0] || null;
  }
  if (user.role === 'faculty') {
    const [rows] = await query(
      `SELECT f.*, d.code AS department_code, d.name AS department_name
       FROM faculty f
       LEFT JOIN departments d ON f.department_id = d.id
       WHERE f.user_id = ?`,
      [user.id]
    );
    return rows[0] || null;
  }
  return null;
}

export async function registerStudent(req, res) {
  try {
    const {
      full_name,
      roll_number,
      email,
      phone,
      department_id,
      year_of_study,
      section,
      gender,
      password,
    } = req.body;

    if (!full_name || !roll_number || !email || !password) {
      return res.status(400).json({ message: 'Full name, roll number, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const [settingRows] = await query(
      "SELECT setting_value FROM system_settings WHERE setting_key = 'allow_student_registration'"
    );
    if (settingRows[0]?.setting_value === 'false') {
      return res.status(403).json({ message: 'Student self-registration is currently disabled by administrator.' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanRoll = String(roll_number).trim().toUpperCase();

    const [existingEmail] = await query('SELECT id FROM users WHERE email = ?', [cleanEmail]);
    if (existingEmail.length > 0) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const [existingRoll] = await query('SELECT id FROM students WHERE roll_number = ?', [cleanRoll]);
    if (existingRoll.length > 0) {
      return res.status(409).json({ message: 'This University Student ID / Roll Number is already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const created = await withTransaction(async (tx) => {
      const [uRes] = await tx.query(
        `INSERT INTO users (email, password_hash, full_name, role, phone, department_id, is_active)
         VALUES (?, ?, ?, 'student', ?, ?, 1)`,
        [cleanEmail, passwordHash, full_name.trim(), phone || null, department_id || null]
      );
      const userId = uRes.insertId;

      await tx.query(
        `INSERT INTO students (user_id, roll_number, department_id, year_of_study, section, gender)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, cleanRoll, department_id || null, Number(year_of_study || 1), (section || 'A').toUpperCase(), gender || 'Male']
      );
      return userId;
    });

    const [uRows] = await query(
      `SELECT u.id, u.email, u.full_name, u.role, u.phone, u.department_id, u.avatar_url, u.is_active,
              d.code AS department_code, d.name AS department_name
       FROM users u LEFT JOIN departments d ON u.department_id = d.id WHERE u.id = ?`,
      [created]
    );
    const user = uRows[0];
    const profile = await loadRoleProfile(user);
    const token = signToken(user);

    await createNotification({
      userId: user.id,
      title: 'Welcome to CampusConnect!',
      message: 'Your Anurag University student sports account is active. You can now register for sports and book indoor facilities.',
      type: 'success',
      referenceUrl: '/student/dashboard',
    });

    await logAudit({
      userId: user.id,
      userRole: 'student',
      action: 'STUDENT_REGISTERED',
      entityType: 'users',
      entityId: user.id,
      details: { roll_number: cleanRoll, email: cleanEmail },
      ipAddress: req.ip,
    });

    return res.status(201).json({ token, user, profile });
  } catch (err) {
    console.error('[Auth] registerStudent error:', err);
    return res.status(500).json({ message: 'Failed to register student account.' });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const [rows] = await query(
      `SELECT u.*, d.code AS department_code, d.name AS department_name
       FROM users u
       LEFT JOIN departments d ON u.department_id = d.id
       WHERE u.email = ?`,
      [cleanEmail]
    );

    const record = rows[0];
    if (!record) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    if (!record.is_active) {
      return res.status(403).json({ message: 'This account has been deactivated. Contact Administrator.' });
    }

    const valid = await bcrypt.compare(password, record.password_hash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const { password_hash: _removed, ...user } = record;
    const profile = await loadRoleProfile(user);
    const token = signToken(user);

    await logAudit({
      userId: user.id,
      userRole: user.role,
      action: 'USER_LOGIN',
      entityType: 'users',
      entityId: user.id,
      ipAddress: req.ip,
    });

    return res.json({ token, user, profile });
  } catch (err) {
    console.error('[Auth] login error:', err);
    return res.status(500).json({ message: 'Login failed due to server error.' });
  }
}

export async function getMe(req, res) {
  try {
    const profile = await loadRoleProfile(req.user);
    return res.json({ user: req.user, profile });
  } catch (err) {
    console.error('[Auth] getMe error:', err);
    return res.status(500).json({ message: 'Failed to load profile.' });
  }
}

export async function updateProfile(req, res) {
  try {
    const { full_name, phone, year_of_study, section } = req.body;
    await query('UPDATE users SET full_name = COALESCE(?, full_name), phone = COALESCE(?, phone) WHERE id = ?', [
      full_name?.trim() || null,
      phone?.trim() || null,
      req.user.id,
    ]);

    if (req.user.role === 'student' && (year_of_study || section)) {
      await query(
        'UPDATE students SET year_of_study = COALESCE(?, year_of_study), section = COALESCE(?, section) WHERE user_id = ?',
        [year_of_study ? Number(year_of_study) : null, section ? section.toUpperCase() : null, req.user.id]
      );
    }

    const [rows] = await query(
      `SELECT u.id, u.email, u.full_name, u.role, u.phone, u.department_id, u.avatar_url, u.is_active,
              d.code AS department_code, d.name AS department_name
       FROM users u LEFT JOIN departments d ON u.department_id = d.id WHERE u.id = ?`,
      [req.user.id]
    );
    const profile = await loadRoleProfile(rows[0]);
    return res.json({ message: 'Profile updated successfully.', user: rows[0], profile });
  } catch (err) {
    console.error('[Auth] updateProfile error:', err);
    return res.status(500).json({ message: 'Failed to update profile.' });
  }
}

export async function logout(req, res) {
  return res.json({ message: 'Logged out successfully.' });
}
