import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function FacultyActivitiesPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics/faculty')
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-bold text-au-navy">Department Sports Activities & Teams</h2>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="au-card p-6">
          <h3 className="font-heading text-lg font-bold text-au-navy">Department Teams</h3>
          <div className="mt-4 space-y-3">
            {(data?.departmentTeams || []).map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded-xl bg-au-grey p-3.5 text-sm">
                <div>
                  <p className="font-bold text-au-navy">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.sport_name} • Captain: {t.captain_name || 'TBD'}</p>
                </div>
                <span className="rounded-full bg-au-navy px-2.5 py-0.5 text-xs font-bold text-white">{t.short_code}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="au-card p-6">
          <h3 className="font-heading text-lg font-bold text-au-navy">Upcoming & Live Fixtures</h3>
          <div className="mt-4 space-y-3">
            {(data?.upcomingMatches || []).map((m) => (
              <div key={m.id} className="rounded-xl bg-au-grey p-3.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-au-red">{m.sport_name}</span>
                  <span className="text-xs font-bold uppercase text-au-navy">{m.status}</span>
                </div>
                <p className="mt-1 font-bold text-au-navy">{m.team_a_name} vs {m.team_b_name}</p>
                <p className="text-xs text-slate-500">{m.match_date} • {m.start_time} • {m.venue}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
