import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Plus, Calendar } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

export default function StudentSportsPage() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/registrations/mine')
      .then((res) => setRegistrations(res.data.registrations || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-au-navy">My Registered Sports & History</h2>
          <p className="text-sm text-slate-500">Track approval status and tournament participation across university sports.</p>
        </div>
        <Link to="/student/register-sport" className="au-btn-red text-xs">
          <Plus className="h-4 w-4" /> Register for a Sport
        </Link>
      </div>

      {registrations.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No sports registrations yet"
          description="Register for Cricket, Basketball, Football, Kabaddi, Kho-Kho, or Indoor Sports."
          action={<Link to="/student/register-sport" className="au-btn-navy text-xs">Register Now</Link>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {registrations.map((r) => (
            <div key={r.id} className="au-card p-5">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-au-navy px-3 py-1 text-[11px] font-bold uppercase text-white">
                  {r.sport_name}
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase ${
                    r.status === 'approved'
                      ? 'bg-emerald-100 text-emerald-800'
                      : r.status === 'rejected'
                      ? 'bg-red-100 text-au-red'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {r.status}
                </span>
              </div>
              <h3 className="mt-3 font-heading text-lg font-bold text-au-navy">
                {r.tournament_name || 'General University Sports Club'}
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Position / Category: <strong>{r.playing_position || 'General'}</strong>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Roll No: {r.roll_number} • Dept: {r.department_code} • Year {r.year_of_study} Sec {r.section}
              </p>
              {r.remarks && (
                <p className="mt-3 rounded-xl bg-au-grey p-2.5 text-xs text-slate-700">
                  Coordinator Note: {r.remarks}
                </p>
              )}
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Submitted: {new Date(r.created_at).toLocaleDateString()}
                </span>
                <Link to={`/sports/${r.sport_slug}`} className="font-bold text-au-red hover:underline">
                  View Sport Page →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
