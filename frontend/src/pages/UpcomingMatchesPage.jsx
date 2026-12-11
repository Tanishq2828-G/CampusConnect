import React, { useEffect, useState } from 'react';
import { Search, Calendar, MapPin, Filter, Clock } from 'lucide-react';
import api from '../services/api';
import getSocket from '../services/socket';
import LiveMatchCard from '../components/LiveMatchCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function UpcomingMatchesPage() {
  const [matches, setMatches] = useState([]);
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all'); // all, outdoor, indoor
  const [sportFilter, setSportFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // all, upcoming, live, completed

  const loadData = async () => {
    try {
      const [mRes, sRes] = await Promise.all([api.get('/matches'), api.get('/sports')]);
      setMatches(mRes.data.matches || []);
      setSports(sRes.data.sports || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const socket = getSocket();
    socket.on('score:updated', loadData);
    socket.on('match:status_changed', loadData);
    return () => {
      socket.off('score:updated', loadData);
      socket.off('match:status_changed', loadData);
    };
  }, []);

  const filtered = matches.filter((m) => {
    if (categoryFilter !== 'all' && m.sport_category !== categoryFilter) return false;
    if (sportFilter !== 'all' && m.sport_slug !== sportFilter) return false;
    if (statusFilter !== 'all' && m.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = `${m.title} ${m.sport_name} ${m.tournament_name || ''} ${m.team_a_name} ${m.team_b_name} ${m.venue}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div>
      <section className="bg-au-navy py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="rounded-full bg-au-red px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
            University Fixtures & Schedule
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
            Upcoming & Scheduled Matches
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-200">
            Browse all scheduled, live, and completed Anurag University matches across outdoor and indoor sports.
          </p>
        </div>
      </section>

      <section className="bg-au-grey py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Search & Filters */}
          <div className="au-card mb-8 p-5">
            <div className="grid gap-4 md:grid-cols-4">
              <div className="md:col-span-2">
                <label className="au-label">Search Matches / Teams / Venue</label>
                <div className="relative">
                  <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search team, sport, tournament, venue..."
                    className="au-input pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="au-label">Category</label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="au-input"
                >
                  <option value="all">All Categories</option>
                  <option value="outdoor">Outdoor Sports</option>
                  <option value="indoor">Indoor Sports</option>
                </select>
              </div>

              <div>
                <label className="au-label">Sport Name</label>
                <select
                  value={sportFilter}
                  onChange={(e) => setSportFilter(e.target.value)}
                  className="au-input"
                >
                  <option value="all">All 9 Sports</option>
                  {sports.map((s) => (
                    <option key={s.id} value={s.slug}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Status Filter Pills */}
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
              <span className="flex items-center gap-1 text-xs font-bold uppercase text-slate-500">
                <Filter className="h-3.5 w-3.5" /> Status:
              </span>
              {['all', 'upcoming', 'live', 'completed'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3.5 py-1 text-xs font-bold capitalize transition ${
                    statusFilter === st
                      ? 'bg-au-red text-white'
                      : 'bg-au-grey text-au-navy hover:bg-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No matching fixtures"
              description="Try clearing one of your sport or status filters."
              action={
                <button
                  onClick={() => {
                    setSearch('');
                    setCategoryFilter('all');
                    setSportFilter('all');
                    setStatusFilter('all');
                  }}
                  className="au-btn-navy text-xs"
                >
                  Reset Filters
                </button>
              }
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((m) =>
                m.status === 'upcoming' ? (
                  <div key={m.id} className="au-card flex flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-au-navy px-3 py-1 text-[11px] font-bold uppercase text-white">
                          {m.sport_name}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {m.is_demo_data ? (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                              DEMO DATA
                            </span>
                          ) : null}
                          <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-blue-800">
                            UPCOMING
                          </span>
                        </div>
                      </div>
                      <p className="mt-2.5 text-xs font-semibold text-au-red">
                        {m.tournament_name || 'University Friendly / League'}
                      </p>
                      <h3 className="mt-0.5 font-heading text-lg font-bold text-au-navy">{m.title}</h3>

                      <div className="mt-4 rounded-2xl bg-au-grey p-4 text-center">
                        <p className="text-sm font-bold text-au-navy">{m.team_a_name}</p>
                        <p className="my-1 text-xs font-extrabold uppercase text-au-red">VS</p>
                        <p className="text-sm font-bold text-au-navy">{m.team_b_name}</p>
                      </div>
                    </div>

                    <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                      <p className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-au-navy" />
                        <span>
                          {m.match_date} • <strong>{m.start_time}</strong>
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-au-red" />
                        <span>{m.venue}</span>
                      </p>
                      {m.registration_deadline && (
                        <p className="flex items-center gap-2 text-slate-500">
                          <Clock className="h-3.5 w-3.5" />
                          <span>Registration Deadline: {m.registration_deadline}</span>
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <LiveMatchCard key={m.id} match={m} />
                )
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
