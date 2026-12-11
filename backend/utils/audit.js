import { query } from '../config/db.js';

export async function logAudit({ userId = null, userRole = null, action, entityType, entityId = null, details = null, ipAddress = null }) {
  try {
    await query(
      `INSERT INTO audit_logs (user_id, user_role, action, entity_type, entity_id, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        userRole,
        action,
        entityType,
        entityId !== null && entityId !== undefined ? String(entityId) : null,
        typeof details === 'string' ? details : details ? JSON.stringify(details) : null,
        ipAddress,
      ]
    );
  } catch (err) {
    console.error('[AuditLog] Failed to record audit log:', err.message);
  }
}
