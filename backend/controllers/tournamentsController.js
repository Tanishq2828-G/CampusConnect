import { query } from '../config/db.js';
import { logAudit } from '../utils/audit.js';

export async function listTournaments(req, res) {
  try {
    const { includeDraft } = req.query;
    const where = includeDraft ? '' : "WHERE tr.status != 'draft'";
    const [tournaments] = await query(
      `SELECT tr.*, s.name AS sport_name, s.slug AS sport_slug, s.category AS sport_category,
              wt.name AS winner_team_name, rt.name AS runner_up_team_name
       FROM tournaments tr
       JOIN sports s ON tr.sport_id = s.id
       LEFT JOIN teams wt ON tr.winner_team_id = wt.id
       LEFT JOIN teams rt ON tr.runner_up_team_id = rt.id
       ${where}
       ORDER BY tr.start_date DESC, tr.id DESC`
    );
    return res.json({ tournaments });
  } catch (err) {
    console.error('[Tournaments] listTournaments error:', err);
    return res.status(500).json({ message: 'Failed to list tournaments.' });
  }
}

export async function getTournamentById(req, res) {
  try {
    const { id } = req.params;
    const [rows] = await query(
      `SELECT tr.*, s.name AS sport_name, s.slug AS sport_slug,
              wt.name AS winner_team_name, rt.name AS runner_up_team_name
       FROM tournaments tr
       JOIN sports s ON tr.sport_id = s.id
       LEFT JOIN teams wt ON tr.winner_team_id = wt.id
       LEFT JOIN teams rt ON tr.runner_up_team_id = rt.id
       WHERE tr.id = ?`,
      [id]
    );
    const tournament = rows[0];
    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found.' });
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
       WHERE m.tournament_id = ?
       ORDER BY m.match_date ASC, m.start_time ASC`,
      [id]
    );

    const [registrations] = await query(
      `SELECT sr.id, sr.full_name AS student_name, sr.roll_number, sr.status, sr.playing_position,
              NULL AS team_name
       FROM sports_registrations sr
       WHERE sr.tournament_id = ?
       ORDER BY sr.created_at DESC`,
      [id]
    );

    return res.json({ tournament, matches, registrations });
  } catch (err) {
    console.error('[Tournaments] getTournamentById error:', err);
    return res.status(500).json({ message: 'Failed to load tournament details.' });
  }
}

export async function createTournament(req, res) {
  try {
    const {
      sport_id,
      name,
      season,
      description,
      format,
      start_date,
      end_date,
      registration_deadline,
      venue,
      max_teams,
      status,
    } = req.body;

    if (!sport_id || !name || !start_date || !end_date || !venue) {
      return res.status(400).json({ message: 'Sport, name, start date, end date, and venue are required.' });
    }

    const [result] = await query(
      `INSERT INTO tournaments (sport_id, name, season, description, format, start_date, end_date, registration_deadline, venue, max_teams, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(sport_id),
        name.trim(),
        season || '2026',
        description || null,
        format || 'Knockout & League',
        start_date,
        end_date,
        registration_deadline || null,
        venue.trim(),
        Number(max_teams || 16),
        status || 'published',
        req.user.id,
      ]
    );

    await logAudit({
      userId: req.user.id,
      userRole: req.user.role,
      action: 'TOURNAMENT_CREATED',
      entityType: 'tournaments',
      entityId: result.insertId,
      details: { name, sport_id },
      ipAddress: req.ip,
    });

    const [rows] = await query('SELECT * FROM tournaments WHERE id = ?', [result.insertId]);
    return res.status(201).json({ tournament: rows[0] });
  } catch (err) {
    console.error('[Tournaments] createTournament error:', err);
    return res.status(500).json({ message: 'Failed to create tournament.' });
  }
}

export async function updateTournament(req, res) {
  try {
    const { id } = req.params;
    const {
      sport_id,
      name,
      season,
      description,
      format,
      start_date,
      end_date,
      registration_deadline,
      venue,
      max_teams,
      status,
      winner_team_id,
      runner_up_team_id,
      result_notes,
    } = req.body;

    await query(
      `UPDATE tournaments
       SET sport_id = COALESCE(?, sport_id),
           name = COALESCE(?, name),
           season = COALESCE(?, season),
           description = COALESCE(?, description),
           format = COALESCE(?, format),
           start_date = COALESCE(?, start_date),
           end_date = COALESCE(?, end_date),
           registration_deadline = COALESCE(?, registration_deadline),
           venue = COALESCE(?, venue),
           max_teams = COALESCE(?, max_teams),
           status = COALESCE(?, status),
           winner_team_id = ?,
           runner_up_team_id = ?,
           result_notes = COALESCE(?, result_notes)
       WHERE id = ?`,
      [
        sport_id ? Number(sport_id) : null,
        name || null,
        season || null,
        description || null,
        format || null,
        start_date || null,
        end_date || null,
        registration_deadline || null,
        venue || null,
        max_teams ? Number(max_teams) : null,
        status || null,
        winner_team_id ? Number(winner_team_id) : null,
        runner_up_team_id ? Number(runner_up_team_id) : null,
        result_notes || null,
        id,
      ]
    );

    await logAudit({
      userId: req.user.id,
      userRole: req.user.role,
      action: 'TOURNAMENT_UPDATED',
      entityType: 'tournaments',
      entityId: id,
      details: { status, winner_team_id },
      ipAddress: req.ip,
    });

    const [rows] = await query('SELECT * FROM tournaments WHERE id = ?', [id]);
    return res.json({ tournament: rows[0] });
  } catch (err) {
    console.error('[Tournaments] updateTournament error:', err);
    return res.status(500).json({ message: 'Failed to update tournament.' });
  }
}

export async function deleteTournament(req, res) {
  try {
    await query('DELETE FROM tournaments WHERE id = ?', [req.params.id]);
    await logAudit({
      userId: req.user.id,
      userRole: req.user.role,
      action: 'TOURNAMENT_DELETED',
      entityType: 'tournaments',
      entityId: req.params.id,
      ipAddress: req.ip,
    });
    return res.json({ message: 'Tournament deleted.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete tournament.' });
  }
}
