import bcrypt from 'bcryptjs';
import { query, withTransaction } from '../config/db.js';
import { logAudit } from '../utils/audit.js';

export async function getAdminOverview(_req, res) {
  try {
    const [[students]] = await query("SELECT COUNT(*) AS cnt FROM users WHERE role = 'student'");
    const [[faculty]] = await query("SELECT COUNT(*) AS cnt FROM users WHERE role = 'faculty'");
    const [[sports]] = await query('SELECT COUNT(*) AS cnt FROM sports WHERE is_active = 1');
    const [[tournaments]] = await query('SELECT COUNT(*) AS cnt FROM tournaments');
    const [[matches]] = await query('SELECT COUNT(*) AS cnt FROM matches');
    const [[bookings]] = await query('SELECT COUNT(*) AS cnt FROM facility_bookings');
    const [[activeUsers]] = await query('SELECT COUNT(*) AS cnt FROM users WHERE is_active = 1');
    const [[pendingRegs]] = await query("SELECT COUNT(*) AS cnt FROM sports_registrations WHERE status = 'pending'");

    return res.json({
      stats: {
        totalStudents: Number(students.cnt),
        totalFaculty: Number(faculty.cnt),
        totalSports: Number(sports.cnt),
        totalTournaments: Number(tournaments.cnt),
        totalMatches: Number(matches.cnt),
        totalBookings: Number(bookings.cnt),
        activeUsers: Number(activeUsers.cnt),
        pendingRegistrations: Number(pendingRegs.cnt),
      },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load admin overview.' });
  }
}

export async function listUsers(_req, res) {
  try {
    const [users] = await query(
      `SELECT u.id, u.email, u.full_name, u.role, u.phone, u.department_id, u.is_active, u.created_at,
              d.code AS department_code, d.name AS department_name,
              s.roll_number, f.employee_id
       FROM users u
       LEFT JOIN departments d ON u.department_id = d.id
       LEFT JOIN students s ON u.id = s.user_id
       LEFT JOIN faculty f ON u.id = f.user_id
       ORDER BY u.id DESC`
    );
    return res.json({ users });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to list users.' });
  }
}

export async function createUser(req, res) {
  try {
    const { email, password, full_name, role, phone, department_id, roll_number, employee_id } = req.body;
    if (!email || !password || !full_name || !role) {
      return res.status(400).json({ message: 'Email, password, full name, and role are required.' });
    }
    const cleanEmail = email.trim().toLowerCase();
    const [dup] = await query('SELECT id FROM users WHERE email = ?', [cleanEmail]);
    if (dup.length > 0) {
      return res.status(409).json({ message: 'Email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userId = await withTransaction(async (tx) => {
      const [uRes] = await tx.query(
        'INSERT INTO users (email, password_hash, full_name, role, phone, department_id, is_active) VALUES (?, ?, ?, ?, ?, ?, 1)',
        [cleanEmail, passwordHash, full_name.trim(), role, phone || null, department_id ? Number(department_id) : null]
      );
      const id = uRes.insertId;
      if (role === 'student') {
        await tx.query(
          'INSERT INTO students (user_id, roll_number, department_id, year_of_study, section) VALUES (?, ?, ?, 1, "A")',
          [id, (roll_number || `AU${id}STU`).toUpperCase(), department_id ? Number(department_id) : 1]
        );
      } else if (role === 'faculty') {
        await tx.query(
          'INSERT INTO faculty (user_id, employee_id, department_id) VALUES (?, ?, ?)',
          [id, (employee_id || `AUFAC${id}`).toUpperCase(), department_id ? Number(department_id) : 1]
        );
      }
      return id;
    });

    await logAudit({
      userId: req.user.id,
      userRole: req.user.role,
      action: 'USER_CREATED_BY_ADMIN',
      entityType: 'users',
      entityId: userId,
      details: { email: cleanEmail, role },
      ipAddress: req.ip,
    });

    return res.status(201).json({ message: 'User created successfully.', id: userId });
  } catch (err) {
    console.error('[Admin] createUser error:', err);
    return res.status(500).json({ message: 'Failed to create user.' });
  }
}

export async function updateUserRoleOrStatus(req, res) {
  try {
    const { id } = req.params;
    const { role, is_active } = req.body;
    await query(
      'UPDATE users SET role = COALESCE(?, role), is_active = COALESCE(?, is_active) WHERE id = ?',
      [role || null, is_active !== undefined ? (is_active ? 1 : 0) : null, id]
    );
    await logAudit({
      userId: req.user.id,
      userRole: req.user.role,
      action: 'USER_ROLE_OR_STATUS_UPDATED',
      entityType: 'users',
      entityId: id,
      details: { role, is_active },
      ipAddress: req.ip,
    });
    return res.json({ message: 'User updated successfully.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update user.' });
  }
}

export async function listAuditLogs(_req, res) {
  try {
    const [logs] = await query(
      `SELECT al.*, u.full_name, u.email
       FROM audit_logs al
       LEFT JOIN users u ON al.user_id = u.id
       ORDER BY al.id DESC LIMIT 120`
    );
    return res.json({ logs });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load audit logs.' });
  }
}

export async function listSettings(_req, res) {
  try {
    const [settings] = await query('SELECT * FROM system_settings ORDER BY id ASC');
    return res.json({ settings });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load settings.' });
  }
}

export async function updateSetting(req, res) {
  try {
    const { setting_key, setting_value } = req.body;
    if (!setting_key) return res.status(400).json({ message: 'setting_key is required.' });
    await query(
      'UPDATE system_settings SET setting_value = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE setting_key = ?',
      [String(setting_value), req.user.id, setting_key]
    );
    await logAudit({
      userId: req.user.id,
      userRole: req.user.role,
      action: 'SYSTEM_SETTING_UPDATED',
      entityType: 'system_settings',
      entityId: setting_key,
      details: { setting_value },
      ipAddress: req.ip,
    });
    return res.json({ message: 'Setting updated.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update setting.' });
  }
}

export async function listAllPosters(_req, res) {
  try {
    const [posters] = await query('SELECT * FROM promotional_posters ORDER BY display_order ASC, id DESC');
    return res.json({ posters });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to list posters.' });
  }
}

export async function createPoster(req, res) {
  try {
    const { title, subtitle, tagline, ambassador_name = 'Vijay Deverakonda', theme_variant = 'navy-red', display_order = 1 } = req.body;
    if (!title) return res.status(400).json({ message: 'Poster title is required.' });
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : req.body.image_url || null;

    const [result] = await query(
      `INSERT INTO promotional_posters (title, subtitle, tagline, ambassador_name, image_url, theme_variant, display_order, is_active, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`,
      [title.trim(), subtitle || null, tagline || null, ambassador_name, imageUrl, theme_variant, Number(display_order), req.user.id]
    );
    await logAudit({
      userId: req.user.id,
      userRole: req.user.role,
      action: 'POSTER_CREATED',
      entityType: 'promotional_posters',
      entityId: result.insertId,
      details: { title },
      ipAddress: req.ip,
    });
    const [rows] = await query('SELECT * FROM promotional_posters WHERE id = ?', [result.insertId]);
    return res.status(201).json({ poster: rows[0] });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create promotional poster.' });
  }
}

export async function deletePoster(req, res) {
  try {
    await query('DELETE FROM promotional_posters WHERE id = ?', [req.params.id]);
    return res.json({ message: 'Poster removed.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to remove poster.' });
  }
}
