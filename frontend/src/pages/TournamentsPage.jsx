import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Calendar, MapPin, Users, ArrowRight } from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function TournamentsPage() {
  const [tournaments, setTournaments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/tournaments')
      .then((res) => setTournaments(res.data.tournaments || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered =
    statusFilter === 'all' ? tournaments : tournaments.filter((t) => t.status === statusFilter);

  return (
    <div>
      <section className="bg-au-navy py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="rounded-full bg-au-red px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
            Championships & Cups
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
            University Tournaments
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-200">
            Official inter-departmental and collegiate tournaments published by Anurag University Sports Coordinators.
          </p>
        </div>
      </section>

      <section className="bg-au-grey py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap gap-2">
            {['all', 'published', 'ongoing', 'completed'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold capitalize transition ${
                  statusFilter === st ? 'bg-au-red text-white' : 'bg-white text-au-navy hover:bg-slate-100'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : filtered.length === 0 ? (
            <EmptyState title="No tournaments found" description="No tournaments match this status filter." />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((t) => (
                <div key={t.id} className="au-card flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-au-navy px-3 py-1 text-[11px] font-bold uppercase text-white">
                        {t.sport_name}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          t.status === 'ongoing'
                            ? 'bg-red-100 text-au-red'
                            : t.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>
                    <h2 className="mt-3 font-heading text-xl font-bold text-au-navy">{t.name}</h2>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{t.description}</p>

                    <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                      <p className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-au-navy" />
                        {t.start_date} to {t.end_date}
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-au-red" />
                        {t.venue}
                      </p>
                      <p className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 text-au-navy" />
                        Format: {t.format} • Max {t.max_teams} Teams
                      </p>
                    </div>

                    {t.winner_team_name && (
                      <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">
                        <span className="flex items-center gap-1 font-bold">
                          <Trophy className="h-3.5 w-3.5 text-emerald-700" />
                          Winner: {t.winner_team_name}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
                    <Link to={`/tournaments/${t.id}`} className="au-btn-navy flex-1 text-xs">
                      Tournament Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    {t.status !== 'completed' && t.status !== 'cancelled' && (
                      <Link
                        to={`/student/register-sport?sport=${t.sport_slug}&tournamentId=${t.id}`}
                        className="au-btn-red text-xs"
                      >
                        Register
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
