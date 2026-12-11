import { query } from '../config/db.js';
import { logAudit } from '../utils/audit.js';

export async function listSports(req, res) {
  try {
    const { category, includeInactive } = req.query;
    const conditions = [];
    const params = [];

    if (!includeInactive) {
      conditions.push('is_active = 1');
    }
    if (category && ['outdoor', 'indoor'].includes(category)) {
      conditions.push('category = ?');
      params.push(category);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [sports] = await query(`SELECT * FROM sports ${whereClause} ORDER BY category ASC, id ASC`, params);
    return res.json({ sports });
  } catch (err) {
    console.error('[Sports] listSports error:', err);
    return res.status(500).json({ message: 'Failed to list sports.' });
  }
}

export async function getSportBySlug(req, res) {
  try {
    const { slug } = req.params;
    const [sportRows] = await query('SELECT * FROM sports WHERE slug = ?', [slug]);
    const sport = sportRows[0];
    if (!sport) {
      return res.status(404).json({ message: 'Sport not found.' });
    }

    const [matches] = await query(
      `SELECT m.*, s.name AS sport_name, s.slug AS sport_slug, s.category AS sport_category,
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
       WHERE m.sport_id = ?
       ORDER BY m.match_date DESC, m.id DESC`,
      [sport.id]
    );

    const [teams] = await query(
      `SELECT tm.*, d.code AS department_code, d.name AS department_name
       FROM teams tm
       LEFT JOIN departments d ON tm.department_id = d.id
       WHERE tm.sport_id = ?
       ORDER BY tm.name ASC`,
      [sport.id]
    );

    const [players] = await query(
      `SELECT tp.*, tm.name AS team_name
       FROM team_players tp
       JOIN teams tm ON tp.team_id = tm.id
       WHERE tm.sport_id = ?
       ORDER BY tp.is_captain DESC, tp.player_name ASC`,
      [sport.id]
    );

    const [tournaments] = await query(
      `SELECT tr.*, s.name AS sport_name, s.slug AS sport_slug
       FROM tournaments tr
       JOIN sports s ON tr.sport_id = s.id
       WHERE tr.sport_id = ? AND tr.status != 'draft'
       ORDER BY tr.start_date DESC`,
      [sport.id]
    );

    const [facilities] = await query('SELECT * FROM sports_facilities WHERE sport_id = ? ORDER BY id ASC', [sport.id]);

    return res.json({ sport, matches, teams, players, tournaments, facilities });
  } catch (err) {
    console.error('[Sports] getSportBySlug error:', err);
    return res.status(500).json({ message: 'Failed to load sport details.' });
  }
}

export async function createSport(req, res) {
  try {
    const { name, slug, category, description, rules, team_size, min_players, max_players, venue_default } = req.body;
    if (!name || !category || !description || !venue_default) {
      return res.status(400).json({ message: 'Name, category, description, and default venue are required.' });
    }
    const cleanSlug = (slug || name).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
    const [result] = await query(
      `INSERT INTO sports (slug, name, category, description, rules, team_size, min_players, max_players, venue_default, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        cleanSlug,
        name.trim(),
        category,
        description.trim(),
        rules || 'Standard University Athletics & AIU Rules apply.',
        team_size || 'Squad',
        Number(min_players || 1),
        Number(max_players || 15),
        venue_default.trim(),
        `/images/sports/${cleanSlug}.svg`,
      ]
    );
    await logAudit({
      userId: req.user.id,
      userRole: req.user.role,
      action: 'SPORT_CREATED',
      entityType: 'sports',
      entityId: result.insertId,
      details: { name, category },
      ipAddress: req.ip,
    });
    const [rows] = await query('SELECT * FROM sports WHERE id = ?', [result.insertId]);
    return res.status(201).json({ sport: rows[0] });
  } catch (err) {
    console.error('[Sports] createSport error:', err);
    return res.status(500).json({ message: 'Failed to create sport (slug may already exist).' });
  }
}

export async function updateSport(req, res) {
  try {
    const { id } = req.params;
    const { name, category, description, rules, team_size, venue_default, is_active } = req.body;
    await query(
      `UPDATE sports
       SET name = COALESCE(?, name),
           category = COALESCE(?, category),
           description = COALESCE(?, description),
           rules = COALESCE(?, rules),
           team_size = COALESCE(?, team_size),
           venue_default = COALESCE(?, venue_default),
           is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [name || null, category || null, description || null, rules || null, team_size || null, venue_default || null, is_active ?? null, id]
    );
    await logAudit({
      userId: req.user.id,
      userRole: req.user.role,
      action: 'SPORT_UPDATED',
      entityType: 'sports',
      entityId: id,
      ipAddress: req.ip,
    });
    const [rows] = await query('SELECT * FROM sports WHERE id = ?', [id]);
    return res.json({ sport: rows[0] });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update sport.' });
  }
}

export async function listTeams(req, res) {
  try {
    const { sport_id } = req.query;
    const where = sport_id ? 'WHERE t.sport_id = ?' : '';
    const params = sport_id ? [sport_id] : [];
    const [teams] = await query(
      `SELECT t.*, s.name AS sport_name, s.slug AS sport_slug, d.code AS department_code
       FROM teams t
       JOIN sports s ON t.sport_id = s.id
       LEFT JOIN departments d ON t.department_id = d.id
       ${where}
       ORDER BY s.name ASC, t.name ASC`,
      params
    );
    const [players] = await query('SELECT * FROM team_players ORDER BY is_captain DESC, player_name ASC');
    return res.json({ teams, players });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to list teams.' });
  }
}

export async function createTeam(req, res) {
  try {
    const { sport_id, department_id, name, short_code, captain_name, coach_name, logo_color } = req.body;
    if (!sport_id || !name || !short_code) {
      return res.status(400).json({ message: 'Sport, team name, and short code are required.' });
    }
    const [result] = await query(
      `INSERT INTO teams (sport_id, department_id, name, short_code, captain_name, coach_name, logo_color)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [Number(sport_id), department_id ? Number(department_id) : null, name.trim(), short_code.trim().toUpperCase(), captain_name || null, coach_name || null, logo_color || '#252F4D']
    );
    await logAudit({
      userId: req.user.id,
      userRole: req.user.role,
      action: 'TEAM_CREATED',
      entityType: 'teams',
      entityId: result.insertId,
      details: { name, sport_id },
      ipAddress: req.ip,
    });
    const [rows] = await query('SELECT * FROM teams WHERE id = ?', [result.insertId]);
    return res.status(201).json({ team: rows[0] });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create team (team name may already exist for this sport).' });
  }
}

export async function addTeamPlayer(req, res) {
  try {
    const { id } = req.params;
    const { player_name, roll_number, jersey_number, position, is_captain } = req.body;
    if (!player_name) {
      return res.status(400).json({ message: 'Player name is required.' });
    }
    const [result] = await query(
      `INSERT INTO team_players (team_id, player_name, roll_number, jersey_number, position, is_captain)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, player_name.trim(), roll_number?.toUpperCase() || null, jersey_number ? Number(jersey_number) : null, position || null, is_captain ? 1 : 0]
    );
    const [rows] = await query('SELECT * FROM team_players WHERE id = ?', [result.insertId]);
    return res.status(201).json({ player: rows[0] });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to add player to team.' });
  }
}

export async function deleteTeam(req, res) {
  try {
    await query('DELETE FROM teams WHERE id = ?', [req.params.id]);
    return res.json({ message: 'Team deleted.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete team.' });
  }
}
