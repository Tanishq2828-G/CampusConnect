import { query } from '../config/db.js';

export async function listMyNotifications(req, res) {
  try {
    const [notifications] = await query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
      [req.user.id]
    );
    return res.json({ notifications });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch notifications.' });
  }
}

export async function markNotificationRead(req, res) {
  try {
    await query('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    return res.json({ message: 'Notification marked as read.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update notification.' });
  }
}

export async function markAllNotificationsRead(req, res) {
  try {
    await query('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [req.user.id]);
    return res.json({ message: 'All notifications marked as read.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to mark notifications read.' });
  }
}
