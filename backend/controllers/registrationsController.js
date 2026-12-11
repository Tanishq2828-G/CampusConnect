import { query } from '../config/db.js';
import { createNotification, notifyRoleUsers } from '../utils/notify.js';
import { logAudit } from '../utils/audit.js';

export async function createRegistration(req, res) {
  try {
    const {
      sport_id,
      tournament_id,
      full_name,
      roll_number,
      email,
      mobile,
      department_id,
      year_of_study,
      section,
      gender,
      playing_position,
    } = req.body;

    if (!sport_id) {
      return res.status(400).json({ message: 'Please select a sport.' });
    }

    const [studentRows] = await query('SELECT * FROM students WHERE user_id = ?', [req.user.id]);
    const student = studentRows[0];
    if (!student) {
      return res.status(403).json({ message: 'Only student accounts can submit student sports registrations.' });
    }

    const scopeKey = `${student.id}:${Number(sport_id)}:${tournament_id ? Number(tournament_id) : 'general'}`;

    const [dupRows] = await query('SELECT id FROM sports_registrations WHERE registration_scope_key = ?', [scopeKey]);
    if (dupRows.length > 0) {
      return res.status(409).json({
        message: 'Duplicate registration prevented: You have already registered for this sport/tournament activity.',
      });
    }

    const [spRows] = await query('SELECT name FROM sports WHERE id = ?', [Number(sport_id)]);
    const sportName = spRows[0]?.name || 'University Sport';

    const [result] = await query(
      `INSERT INTO sports_registrations
       (student_id, sport_id, tournament_id, registration_scope_key, full_name, roll_number, email, mobile, department_id, year_of_study, section, gender, playing_position, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        student.id,
        Number(sport_id),
        tournament_id ? Number(tournament_id) : null,
        scopeKey,
        (full_name || req.user.full_name).trim(),
        (roll_number || student.roll_number).toUpperCase(),
        (email || req.user.email).toLowerCase(),
        mobile || req.user.phone || '0000000000',
        department_id ? Number(department_id) : student.department_id,
        Number(year_of_study || student.year_of_study),
        (section || student.section).toUpperCase(),
        gender || student.gender || 'Male',
        playing_position || null,
      ]
    );

    await createNotification({
      userId: req.user.id,
      title: `Registration Submitted: ${sportName}`,
      message: `Your registration for ${sportName} has been received and is awaiting coordinator review.`,
      type: 'info',
      referenceUrl: '/student/my-sports',
    });

    await notifyRoleUsers('coordinator', {
      title: `New Student Registration: ${sportName}`,
      message: `${req.user.full_name} (${student.roll_number}) registered for ${sportName}.`,
      type: 'info',
      referenceUrl: '/coordinator/registrations',
    });

    const [rows] = await query('SELECT * FROM sports_registrations WHERE id = ?', [result.insertId]);
    return res.status(201).json({
      message: `Successfully registered for ${sportName}. Status is pending coordinator approval.`,
      registration: rows[0],
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY' || String(err.message).includes('UNIQUE')) {
      return res.status(409).json({ message: 'Duplicate registration prevented for this sport/tournament.' });
    }
    console.error('[Registrations] createRegistration error:', err);
    return res.status(500).json({ message: 'Failed to submit registration.' });
  }
}

export async function getMyRegistrations(req, res) {
  try {
    const [studentRows] = await query('SELECT id FROM students WHERE user_id = ?', [req.user.id]);
    if (!studentRows[0]) return res.json({ registrations: [] });

    const [registrations] = await query(
      `SELECT sr.*, s.name AS sport_name, s.slug AS sport_slug, s.category AS sport_category,
              t.name AS tournament_name, d.code AS department_code
       FROM sports_registrations sr
       JOIN sports s ON sr.sport_id = s.id
       LEFT JOIN tournaments t ON sr.tournament_id = t.id
       LEFT JOIN departments d ON sr.department_id = d.id
       WHERE sr.student_id = ?
       ORDER BY sr.created_at DESC`,
      [studentRows[0].id]
    );
    return res.json({ registrations });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load your registrations.' });
  }
}

export async function listAllRegistrations(req, res) {
  try {
    const { status, sport_id, department_id } = req.query;
    const conditions = [];
    const params = [];

    if (status) {
      conditions.push('sr.status = ?');
      params.push(status);
    }
    if (sport_id) {
      conditions.push('sr.sport_id = ?');
      params.push(Number(sport_id));
    }
    if (department_id) {
      conditions.push('sr.department_id = ?');
      params.push(Number(department_id));
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [registrations] = await query(
      `SELECT sr.*, s.name AS sport_name, s.slug AS sport_slug,
              t.name AS tournament_name, d.code AS department_code, d.name AS department_name
       FROM sports_registrations sr
       JOIN sports s ON sr.sport_id = s.id
       LEFT JOIN tournaments t ON sr.tournament_id = t.id
       LEFT JOIN departments d ON sr.department_id = d.id
       ${where}
       ORDER BY sr.created_at DESC`,
      params
    );
    return res.json({ registrations });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to list registrations.' });
  }
}

export async function updateRegistrationStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body;
    if (!['pending', 'approved', 'rejected', 'closed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid registration status.' });
    }

    const [regRows] = await query(
      `SELECT sr.*, st.user_id, s.name AS sport_name
       FROM sports_registrations sr
       JOIN students st ON sr.student_id = st.id
       JOIN sports s ON sr.sport_id = s.id
       WHERE sr.id = ?`,
      [id]
    );
    const reg = regRows[0];
    if (!reg) {
      return res.status(404).json({ message: 'Registration not found.' });
    }

    await query(
      'UPDATE sports_registrations SET status = ?, remarks = COALESCE(?, remarks), reviewed_by = ? WHERE id = ?',
      [status, remarks || null, req.user.id, id]
    );

    await createNotification({
      userId: reg.user_id,
      title: `Registration ${status.toUpperCase()}: ${reg.sport_name}`,
      message: `Your registration for ${reg.sport_name} was marked as ${status}.${remarks ? ` Note: ${remarks}` : ''}`,
      type: status === 'approved' ? 'success' : status === 'rejected' ? 'error' : 'info',
      referenceUrl: '/student/my-sports',
    });

    await logAudit({
      userId: req.user.id,
      userRole: req.user.role,
      action: 'REGISTRATION_STATUS_UPDATED',
      entityType: 'sports_registrations',
      entityId: id,
      details: { status, remarks },
      ipAddress: req.ip,
    });

    return res.json({ message: `Registration ${status}.` });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update registration status.' });
  }
}
