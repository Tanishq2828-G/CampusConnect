import { query } from '../config/db.js';
import { emitNotificationToUser } from '../sockets/index.js';

export async function createNotification({ userId, title, message, type = 'info', referenceUrl = null }) {
  try {
    const [result] = await query(
      `INSERT INTO notifications (user_id, title, message, type, reference_url, is_read)
       VALUES (?, ?, ?, ?, ?, 0)`,
      [userId, title, message, type, referenceUrl]
    );
    const notif = {
      id: result.insertId,
      user_id: userId,
      title,
      message,
      type,
      reference_url: referenceUrl,
      is_read: 0,
      created_at: new Date().toISOString(),
    };
    emitNotificationToUser(userId, notif);
    return notif;
  } catch (err) {
    console.error('[Notify] Failed to create notification:', err.message);
    return null;
  }
}

export async function notifyRoleUsers(role, { title, message, type = 'info', referenceUrl = null }) {
  try {
    const [users] = await query('SELECT id FROM users WHERE role = ? AND is_active = 1', [role]);
    for (const u of users) {
      await createNotification({ userId: u.id, title, message, type, referenceUrl });
    }
  } catch (err) {
    console.error('[Notify] Failed to notify role users:', err.message);
  }
}
