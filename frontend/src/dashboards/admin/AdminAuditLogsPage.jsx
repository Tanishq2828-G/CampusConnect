import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/audit-logs')
      .then((res) => setLogs(res.data.logs || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-au-navy">Security & Administrative Audit Logs</h2>
        <p className="text-sm text-slate-500">Immutable activity trail for logins, bookings, live score edits, and system changes.</p>
      </div>

      <div className="au-card overflow-x-auto p-5">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-au-grey uppercase text-slate-600">
            <tr>
              <th className="px-3 py-3">Timestamp</th>
              <th className="px-3 py-3">User / Role</th>
              <th className="px-3 py-3">Action</th>
              <th className="px-3 py-3">Entity</th>
              <th className="px-3 py-3">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="px-3 py-2.5 text-slate-500">{new Date(l.created_at).toLocaleString()}</td>
                <td className="px-3 py-2.5">
                  <strong>{l.full_name || 'System'}</strong> ({l.user_role || '-'})
                </td>
                <td className="px-3 py-2.5 font-mono font-bold text-au-red">{l.action}</td>
                <td className="px-3 py-2.5">{l.entity_type} #{l.entity_id}</td>
                <td className="px-3 py-2.5 max-w-xs truncate text-slate-500">{l.details || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
