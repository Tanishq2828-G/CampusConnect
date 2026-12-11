import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function CoordinatorReportsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics/director')
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const downloadCsv = (filename, headers, rows) => {
    const csv = [headers.join(','), ...rows.map((r) => r.map((v) => `"${v ?? ''}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-au-navy">Operational Sports Reports</h2>
          <p className="text-sm text-slate-500">Downloadable summaries for registrations, facility utilization, and participation.</p>
        </div>
        <button
          onClick={() =>
            downloadCsv(
              'au-facility-utilization.csv',
              ['Facility', 'Sport', 'Total Bookings', 'Confirmed', 'Cancelled'],
              (data?.facilityUtilization || []).map((f) => [f.facility, f.sport_name, f.total_bookings, f.confirmed_bookings, f.cancelled_bookings])
            )
          }
          className="au-btn-navy text-xs"
        >
          <Download className="h-4 w-4" /> Export Facility CSV
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="au-card p-6">
          <h3 className="font-heading text-lg font-bold text-au-navy">Sport-wise Registration Counts</h3>
          <div className="mt-4 space-y-2.5 text-sm">
            {(data?.sportParticipation || []).map((s) => (
              <div key={s.sport} className="flex items-center justify-between rounded-xl bg-au-grey px-4 py-2.5">
                <span className="font-semibold text-au-navy">{s.sport} ({s.category})</span>
                <span className="font-extrabold text-au-red">{s.registrations}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="au-card p-6">
          <h3 className="font-heading text-lg font-bold text-au-navy">Indoor Facility Utilization</h3>
          <div className="mt-4 space-y-2.5 text-sm">
            {(data?.facilityUtilization || []).map((f) => (
              <div key={f.facility} className="flex items-center justify-between rounded-xl bg-au-grey px-4 py-2.5">
                <div>
                  <p className="font-semibold text-au-navy">{f.facility}</p>
                  <p className="text-xs text-slate-500">{f.sport_name}</p>
                </div>
                <span className="font-extrabold text-au-navy">{f.confirmed_bookings || 0} confirmed</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
