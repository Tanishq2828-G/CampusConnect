import { query, getDbMode } from '../config/db.js';

export async function getPublicOverview(_req, res) {
  try {
    const todayStr = new Date().toISOString().slice(0, 10);

    const [sports] = await query('SELECT * FROM sports WHERE is_active = 1 ORDER BY category ASC, id ASC');

    const matchSelect = `
      SELECT m.*, s.name AS sport_name, s.slug AS sport_slug, s.category AS sport_category,
             t.name AS tournament_name,
             ta.name AS team_a_name, ta.short_code AS team_a_code, ta.logo_color AS team_a_color,
             tb.name AS team_b_name, tb.short_code AS team_b_code, tb.logo_color AS team_b_color,
             ms.team_a_score_display, ms.team_b_score_display, ms.score_payload, ms.status_note, ms.updated_at AS score_updated_at
      FROM matches m
      JOIN sports s ON m.sport_id = s.id
      LEFT JOIN tournaments t ON m.tournament_id = t.id
      JOIN teams ta ON m.team_a_id = ta.id
      JOIN teams tb ON m.team_b_id = tb.id
      LEFT JOIN match_scores ms ON m.id = ms.match_id
    `;

    const [liveMatches] = await query(`${matchSelect} WHERE m.status = 'live' ORDER BY m.id ASC`);
    const [upcomingMatches] = await query(`${matchSelect} WHERE m.status = 'upcoming' ORDER BY m.match_date ASC, m.start_time ASC LIMIT 6`);
    const [announcements] = await query('SELECT * FROM announcements ORDER BY is_pinned DESC, published_at DESC LIMIT 6');
    const [posters] = await query('SELECT * FROM promotional_posters WHERE is_active = 1 ORDER BY display_order ASC');

    const [facilities] = await query(
      `SELECT f.*, s.name AS sport_name, s.slug AS sport_slug
       FROM sports_facilities f
       JOIN sports s ON f.sport_id = s.id
       ORDER BY f.id ASC`
    );

    for (const fac of facilities) {
      const [slots] = await query('SELECT COUNT(*) AS total FROM facility_slots WHERE facility_id = ? AND is_active = 1', [fac.id]);
      const [booked] = await query(
        "SELECT COUNT(*) AS cnt FROM facility_bookings WHERE facility_id = ? AND booking_date = ? AND status = 'confirmed'",
        [fac.id, todayStr]
      );
      const total = Number(slots[0]?.total || 0);
      const used = Number(booked[0]?.cnt || 0);
      fac.available_today_count = fac.status === 'active' ? Math.max(0, total - used) : 0;
    }

    const [achievements] = await query(
      `SELECT ps.*, st.roll_number, u.full_name, d.code AS department_code, sp.name AS sport_name
       FROM player_statistics ps
       JOIN students st ON ps.student_id = st.id
       JOIN users u ON st.user_id = u.id
       LEFT JOIN departments d ON st.department_id = d.id
       JOIN sports sp ON ps.sport_id = sp.id
       ORDER BY ps.wins DESC, ps.points_scored DESC LIMIT 8`
    );

    return res.json({
      dbMode: getDbMode(),
      sports,
      liveMatches,
      upcomingMatches,
      announcements,
      facilities,
      achievements,
      posters,
    });
  } catch (err) {
    console.error('[Public] getPublicOverview error:', err);
    return res.status(500).json({ message: 'Failed to load public overview.' });
  }
}

export async function getDepartments(_req, res) {
  try {
    const [departments] = await query('SELECT * FROM departments ORDER BY code ASC');
    return res.json({ departments });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load departments.' });
  }
}

export async function getPosters(_req, res) {
  try {
    const [posters] = await query('SELECT * FROM promotional_posters WHERE is_active = 1 ORDER BY display_order ASC');
    return res.json({ posters });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load posters.' });
  }
}
