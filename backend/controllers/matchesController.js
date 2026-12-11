import { query, withTransaction } from '../config/db.js';
import { emitScoreUpdate, emitMatchStatusChanged } from '../sockets/index.js';
import { logAudit } from '../utils/audit.js';

const MATCH_SELECT = `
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

function formatDisplaysForSport(sportSlug, p = {}) {
  switch (sportSlug) {
    case 'cricket':
      return {
        a: `${p.runsA ?? 0}/${p.wicketsA ?? 0} (${p.oversA || '0.0'} ov)`,
        b: `${p.runsB ?? 0}/${p.wicketsB ?? 0} (${p.oversB || '0.0'} ov)`,
        note: `Innings ${p.innings || 1}${p.target ? ` • Target ${p.target}` : ''}${p.requiredRuns ? ` • Need ${p.requiredRuns}` : ''}`,
      };
    case 'basketball':
      return {
        a: String(p.pointsA ?? 0),
        b: String(p.pointsB ?? 0),
        note: `${p.quarter || 'Q1'} • ${p.timer || '10:00'} • ${p.status || 'Live'}`,
      };
    case 'football':
      return {
        a: String(p.goalsA ?? 0),
        b: String(p.goalsB ?? 0),
        note: `${p.half || '1st Half'} • ${p.timer || '00:00'} • ${p.status || 'Live'}`,
      };
    case 'kabaddi':
      return {
        a: String(p.totalA ?? Number(p.raidA || 0) + Number(p.tackleA || 0)),
        b: String(p.totalB ?? Number(p.raidB || 0) + Number(p.tackleB || 0)),
        note: `${p.half || '1st Half'} • Raid ${p.raidA || 0}/Tackle ${p.tackleA || 0} vs Raid ${p.raidB || 0}/Tackle ${p.tackleB || 0}`,
      };
    case 'kho-kho':
      return {
        a: String(p.pointsA ?? 0),
        b: String(p.pointsB ?? 0),
        note: `${p.innings || '1st Innings'} • ${p.status || 'Active'}`,
      };
    case 'carroms':
      return {
        a: String(p.scoreA ?? 0),
        b: String(p.scoreB ?? 0),
        note: `Round ${p.rounds || 1}${p.winner ? ` • Winner: ${p.winner}` : ''}`,
      };
    case 'chess':
      return {
        a: p.scoreA ?? '-',
        b: p.scoreB ?? '-',
        note: `${p.status || 'In Progress'}${p.result ? ` • ${p.result}` : ''}`,
      };
    case 'table-tennis':
    case 'badminton':
      return {
        a: `${p.setsA ?? 0} Sets (${p.gameScoreA ?? 0})`,
        b: `${p.setsB ?? 0} Sets (${p.gameScoreB ?? 0})`,
        note: `Game ${p.currentGame || 1}${p.winner ? ` • Winner: ${p.winner}` : ''}`,
      };
    default:
      return { a: '0', b: '0', note: '' };
  }
}

export async function listMatches(req, res) {
  try {
    const { status, sport_slug, category, tournament_id } = req.query;
    const conditions = [];
    const params = [];

    if (status) {
      conditions.push('m.status = ?');
      params.push(status);
    }
    if (sport_slug) {
      conditions.push('s.slug = ?');
      params.push(sport_slug);
    }
    if (category) {
      conditions.push('s.category = ?');
      params.push(category);
    }
    if (tournament_id) {
      conditions.push('m.tournament_id = ?');
      params.push(Number(tournament_id));
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [matches] = await query(`${MATCH_SELECT} ${whereClause} ORDER BY m.match_date DESC, m.id DESC`, params);
    return res.json({ matches });
  } catch (err) {
    console.error('[Matches] listMatches error:', err);
    return res.status(500).json({ message: 'Failed to list matches.' });
  }
}

export async function getMatchById(req, res) {
  try {
    const [rows] = await query(`${MATCH_SELECT} WHERE m.id = ?`, [req.params.id]);
    if (!rows[0]) {
      return res.status(404).json({ message: 'Match not found.' });
    }
    const [events] = await query(
      `SELECT me.*, t.name AS team_name
       FROM match_events me
       LEFT JOIN teams t ON me.team_id = t.id
       WHERE me.match_id = ?
       ORDER BY me.id DESC`,
      [req.params.id]
    );
    return res.json({ match: rows[0], events });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load match.' });
  }
}

export async function createMatch(req, res) {
  try {
    const {
      tournament_id,
      sport_id,
      team_a_id,
      team_b_id,
      title,
      match_date,
      start_time,
      venue,
      registration_deadline,
      status,
      is_demo_data,
    } = req.body;

    if (!sport_id || !team_a_id || !team_b_id || !title || !match_date || !start_time || !venue) {
      return res.status(400).json({ message: 'Sport, both teams, title, date, time, and venue are required.' });
    }
    if (Number(team_a_id) === Number(team_b_id)) {
      return res.status(400).json({ message: 'Team A and Team B must be different teams.' });
    }

    const [spRows] = await query('SELECT slug FROM sports WHERE id = ?', [Number(sport_id)]);
    if (!spRows[0]) {
      return res.status(404).json({ message: 'Selected sport not found.' });
    }
    const sportSlug = spRows[0].slug;

    const matchId = await withTransaction(async (tx) => {
      const [mRes] = await tx.query(
        `INSERT INTO matches (tournament_id, sport_id, team_a_id, team_b_id, title, match_date, start_time, venue, registration_deadline, status, is_demo_data, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          tournament_id ? Number(tournament_id) : null,
          Number(sport_id),
          Number(team_a_id),
          Number(team_b_id),
          title.trim(),
          match_date,
          start_time,
          venue.trim(),
          registration_deadline || null,
          status || 'upcoming',
          is_demo_data === false ? 0 : 1,
          req.user.id,
        ]
      );
      const id = mRes.insertId;
      await tx.query(
        `INSERT INTO match_scores (match_id, sport_slug, team_a_score_display, team_b_score_display, score_payload, status_note, updated_by)
         VALUES (?, ?, '0', '0', '{}', 'Scheduled', ?)`,
        [id, sportSlug, req.user.id]
      );
      return id;
    });

    const [rows] = await query(`${MATCH_SELECT} WHERE m.id = ?`, [matchId]);
    emitMatchStatusChanged(rows[0]);

    await logAudit({
      userId: req.user.id,
      userRole: req.user.role,
      action: 'MATCH_CREATED',
      entityType: 'matches',
      entityId: matchId,
      details: { title, status: status || 'upcoming' },
      ipAddress: req.ip,
    });

    return res.status(201).json({ match: rows[0] });
  } catch (err) {
    console.error('[Matches] createMatch error:', err);
    return res.status(500).json({ message: 'Failed to create match.' });
  }
}

export async function updateMatch(req, res) {
  try {
    const { id } = req.params;
    const { title, match_date, start_time, venue, status, winner_team_id, result_summary } = req.body;

    await query(
      `UPDATE matches
       SET title = COALESCE(?, title),
           match_date = COALESCE(?, match_date),
           start_time = COALESCE(?, start_time),
           venue = COALESCE(?, venue),
           status = COALESCE(?, status),
           winner_team_id = ?,
           result_summary = COALESCE(?, result_summary)
       WHERE id = ?`,
      [
        title || null,
        match_date || null,
        start_time || null,
        venue || null,
        status || null,
        winner_team_id ? Number(winner_team_id) : null,
        result_summary || null,
        id,
      ]
    );

    const [rows] = await query(`${MATCH_SELECT} WHERE m.id = ?`, [id]);
    if (rows[0]) {
      emitMatchStatusChanged(rows[0]);
      emitScoreUpdate(rows[0]);
    }
    return res.json({ match: rows[0] });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update match.' });
  }
}

export async function updateLiveScore(req, res) {
  try {
    const { id } = req.params;
    const {
      score_payload = {},
      team_a_score_display,
      team_b_score_display,
      status_note,
      match_status,
      result_summary,
      winner_team_id,
      event_note,
    } = req.body;

    const [existingRows] = await query(
      `SELECT m.id, m.status, s.slug AS sport_slug
       FROM matches m JOIN sports s ON m.sport_id = s.id WHERE m.id = ?`,
      [id]
    );
    const existing = existingRows[0];
    if (!existing) {
      return res.status(404).json({ message: 'Match not found.' });
    }

    const formatted = formatDisplaysForSport(existing.sport_slug, score_payload);
    const displayA = team_a_score_display ?? formatted.a;
    const displayB = team_b_score_display ?? formatted.b;
    const note = status_note ?? formatted.note;

    await withTransaction(async (tx) => {
      const [scoreRows] = await tx.query('SELECT id FROM match_scores WHERE match_id = ?', [id]);
      if (scoreRows.length > 0) {
        await tx.query(
          `UPDATE match_scores
           SET team_a_score_display = ?,
               team_b_score_display = ?,
               score_payload = ?,
               status_note = ?,
               updated_by = ?,
               updated_at = CURRENT_TIMESTAMP
           WHERE match_id = ?`,
          [displayA, displayB, JSON.stringify(score_payload), note, req.user.id, id]
        );
      } else {
        await tx.query(
          `INSERT INTO match_scores (match_id, sport_slug, team_a_score_display, team_b_score_display, score_payload, status_note, updated_by)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [id, existing.sport_slug, displayA, displayB, JSON.stringify(score_payload), note, req.user.id]
        );
      }

      if (match_status || result_summary !== undefined || winner_team_id !== undefined) {
        await tx.query(
          `UPDATE matches
           SET status = COALESCE(?, status),
               result_summary = COALESCE(?, result_summary),
               winner_team_id = COALESCE(?, winner_team_id)
           WHERE id = ?`,
          [match_status || null, result_summary || null, winner_team_id ? Number(winner_team_id) : null, id]
        );
      }

      if (event_note && event_note.trim()) {
        await tx.query(
          `INSERT INTO match_events (match_id, event_type, description, created_by)
           VALUES (?, 'SCORE_UPDATE', ?, ?)`,
          [id, event_note.trim(), req.user.id]
        );
      }
    });

    const [updatedRows] = await query(`${MATCH_SELECT} WHERE m.id = ?`, [id]);
    const updatedMatch = updatedRows[0];

    // Real-time Socket.IO push to all connected viewers
    emitScoreUpdate(updatedMatch);
    if (match_status && match_status !== existing.status) {
      emitMatchStatusChanged(updatedMatch);
    }

    await logAudit({
      userId: req.user.id,
      userRole: req.user.role,
      action: 'LIVE_SCORE_UPDATED',
      entityType: 'matches',
      entityId: id,
      details: { displayA, displayB, status: updatedMatch.status },
      ipAddress: req.ip,
    });

    return res.json({ message: 'Live score updated & broadcast via Socket.IO.', match: updatedMatch });
  } catch (err) {
    console.error('[Matches] updateLiveScore error:', err);
    return res.status(500).json({ message: 'Failed to update live score.' });
  }
}

export async function deleteMatch(req, res) {
  try {
    await query('DELETE FROM matches WHERE id = ?', [req.params.id]);
    emitMatchStatusChanged({ id: Number(req.params.id), deleted: true });
    return res.json({ message: 'Match deleted.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete match.' });
  }
}
