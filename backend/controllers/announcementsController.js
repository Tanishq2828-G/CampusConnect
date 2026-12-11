import { query } from '../config/db.js';
import { emitAnnouncement } from '../sockets/index.js';
import { createNotification } from '../utils/notify.js';
import { logAudit } from '../utils/audit.js';

export async function listAnnouncements(req, res) {
  try {
    const { audience } = req.query;
    const where = audience && audience !== 'all' ? "WHERE target_audience IN ('all', ?)" : '';
    const params = audience && audience !== 'all' ? [audience] : [];
    const [announcements] = await query(
      `SELECT a.*, u.full_name AS author_name
       FROM announcements a
       LEFT JOIN users u ON a.published_by = u.id
       ${where}
       ORDER BY a.is_pinned DESC, a.published_at DESC`,
      params
    );
    return res.json({ announcements });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load announcements.' });
  }
}

export async function createAnnouncement(req, res) {
  try {
    const { title, description, category = 'General', target_audience = 'all', is_pinned = false } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'Announcement title and description are required.' });
    }
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : req.body.image_url || null;

    const [result] = await query(
      `INSERT INTO announcements (title, description, category, target_audience, image_url, is_pinned, published_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title.trim(), description.trim(), category, target_audience, imageUrl, is_pinned ? 1 : 0, req.user.id]
    );

    const [rows] = await query('SELECT * FROM announcements WHERE id = ?', [result.insertId]);
    const announcement = rows[0];
    emitAnnouncement(announcement);

    // Notify target audience
    let userSql = 'SELECT id FROM users WHERE is_active = 1';
    const userParams = [];
    if (target_audience === 'students') {
      userSql += " AND role = 'student'";
    } else if (target_audience === 'faculty') {
      userSql += " AND role = 'faculty'";
    } else if (target_audience === 'coordinators') {
      userSql += " AND role = 'coordinator'";
    }
    const [targetUsers] = await query(userSql, userParams);
    for (const u of targetUsers) {
      await createNotification({
        userId: u.id,
        title: `Announcement: ${title.trim()}`,
        message: description.trim().slice(0, 140),
        type: 'announcement',
        referenceUrl: '/announcements',
      });
    }

    await logAudit({
      userId: req.user.id,
      userRole: req.user.role,
      action: 'ANNOUNCEMENT_PUBLISHED',
      entityType: 'announcements',
      entityId: result.insertId,
      details: { title, category, target_audience },
      ipAddress: req.ip,
    });

    return res.status(201).json({ announcement });
  } catch (err) {
    console.error('[Announcements] createAnnouncement error:', err);
    return res.status(500).json({ message: 'Failed to publish announcement.' });
  }
}

export async function deleteAnnouncement(req, res) {
  try {
    await query('DELETE FROM announcements WHERE id = ?', [req.params.id]);
    return res.json({ message: 'Announcement deleted.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete announcement.' });
  }
}
