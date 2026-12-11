import { query } from '../config/db.js';

export async function getDirectorAnalytics(_req, res) {
  try {
    const [departmentParticipation] = await query(
      `SELECT d.code AS department, d.name AS department_name,
              COUNT(sr.id) AS registrations
       FROM departments d
       LEFT JOIN sports_registrations sr ON d.id = sr.department_id
       GROUP BY d.id, d.code, d.name
       ORDER BY registrations DESC, d.code ASC`
    );

    const [sportParticipation] = await query(
      `SELECT sp.name AS sport, sp.category,
              COUNT(sr.id) AS registrations
       FROM sports sp
       LEFT JOIN sports_registrations sr ON sp.id = sr.sport_id
       GROUP BY sp.id, sp.name, sp.category
       ORDER BY registrations DESC, sp.name ASC`
    );

    const [facilityUtilization] = await query(
      `SELECT f.name AS facility, s.name AS sport_name,
              COUNT(fb.id) AS total_bookings,
              SUM(CASE WHEN fb.status = 'confirmed' THEN 1 ELSE 0 END) AS confirmed_bookings,
              SUM(CASE WHEN fb.status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_bookings
       FROM sports_facilities f
       JOIN sports s ON f.sport_id = s.id
       LEFT JOIN facility_bookings fb ON f.id = fb.facility_id
       GROUP BY f.id, f.name, s.name
       ORDER BY total_bookings DESC`
    );

    const [matchStats] = await query(
      `SELECT status, COUNT(*) AS count FROM matches GROUP BY status`
    );

    const [tournamentStats] = await query(
      `SELECT status, COUNT(*) AS count FROM tournaments GROUP BY status`
    );

    const [achievements] = await query(
      `SELECT ps.*, st.roll_number, u.full_name, d.code AS department_code, sp.name AS sport_name
       FROM player_statistics ps
       JOIN students st ON ps.student_id = st.id
       JOIN users u ON st.user_id = u.id
       LEFT JOIN departments d ON st.department_id = d.id
       JOIN sports sp ON ps.sport_id = sp.id
       ORDER BY ps.wins DESC, ps.points_scored DESC`
    );

    return res.json({
      departmentParticipation,
      sportParticipation,
      facilityUtilization,
      matchStats,
      tournamentStats,
      achievements,
    });
  } catch (err) {
    console.error('[Analytics] getDirectorAnalytics error:', err);
    return res.status(500).json({ message: 'Failed to load director analytics.' });
  }
}

export async function getFacultyAnalytics(req, res) {
  try {
    const deptId = req.user.department_id;
    const [departmentRegistrations] = await query(
      `SELECT sr.*, s.name AS sport_name, t.name AS tournament_name, d.code AS department_code
       FROM sports_registrations sr
       JOIN sports s ON sr.sport_id = s.id
       LEFT JOIN tournaments t ON sr.tournament_id = t.id
       LEFT JOIN departments d ON sr.department_id = d.id
       ${deptId ? 'WHERE sr.department_id = ?' : ''}
       ORDER BY sr.created_at DESC`,
      deptId ? [deptId] : []
    );

    const [departmentTeams] = await query(
      `SELECT tm.*, s.name AS sport_name, d.code AS department_code
       FROM teams tm
       JOIN sports s ON tm.sport_id = s.id
       LEFT JOIN departments d ON tm.department_id = d.id
       ${deptId ? 'WHERE tm.department_id = ?' : ''}
       ORDER BY tm.name ASC`,
      deptId ? [deptId] : []
    );

    const [upcomingMatches] = await query(
      `SELECT m.*, s.name AS sport_name, ta.name AS team_a_name, tb.name AS team_b_name
       FROM matches m
       JOIN sports s ON m.sport_id = s.id
       JOIN teams ta ON m.team_a_id = ta.id
       JOIN teams tb ON m.team_b_id = tb.id
       WHERE m.status IN ('upcoming', 'live')
       ORDER BY m.match_date ASC`
    );

    const [announcements] = await query('SELECT * FROM announcements ORDER BY published_at DESC LIMIT 10');

    return res.json({
      departmentRegistrations,
      departmentTeams,
      upcomingMatches,
      announcements,
    });
  } catch (err) {
    console.error('[Analytics] getFacultyAnalytics error:', err);
    return res.status(500).json({ message: 'Failed to load faculty dashboard data.' });
  }
}
