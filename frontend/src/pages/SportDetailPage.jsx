import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Users,
  ShieldCheck,
  Calendar,
  Trophy,
  Building2,
  ClipboardCheck,
  ArrowLeft,
} from 'lucide-react';
import api from '../services/api';
import getSocket from '../services/socket';
import LiveMatchCard from '../components/LiveMatchCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function SportDetailPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSport = async () => {
    try {
      const res = await api.get(`/sports/${slug}`);
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    loadSport();
    const socket = getSocket();
    const onScoreUpdate = (updated) => {
      if (updated.sport_slug === slug) {
        loadSport();
      }
    };
    socket.on('score:updated', onScoreUpdate);
    return () => socket.off('score:updated', onScoreUpdate);
  }, [slug]);

  if (loading) return <LoadingSpinner label="Loading sport details..." />;
  if (!data?.sport) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState
          title="Sport not found"
          description="The requested sport could not be located."
          action={<Link to="/" className="au-btn-navy">Back to Home</Link>}
        />
      </div>
    );
  }

  const { sport, matches = [], teams = [], players = [], tournaments = [], facilities = [] } = data;
  const liveMatches = matches.filter((m) => m.status === 'live');
  const upcomingMatches = matches.filter((m) => m.status === 'upcoming');
  const completedMatches = matches.filter((m) => m.status === 'completed');

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-au-navy py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            to={sport.category === 'indoor' ? '/indoor-sports' : '/outdoor-sports'}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to {sport.category === 'indoor' ? 'Indoor Sports' : 'Outdoor Sports'}
          </Link>

          <div className="mt-5 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="rounded-full bg-au-red px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
                {sport.category} Sport
              </span>
              <h1 className="mt-3 font-heading text-4xl font-extrabold sm:text-5xl">{sport.name}</h1>
              <p className="mt-3 text-base leading-relaxed text-slate-200">{sport.description}</p>
              <div className="mt-5 flex flex-wrap gap-4 text-xs font-medium text-slate-200">
                <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5">
                  <MapPin className="h-3.5 w-3.5 text-au-red" />
                  {sport.venue_default}
                </span>
                <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5">
                  <Users className="h-3.5 w-3.5 text-red-300" />
                  {sport.team_size}
                </span>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link to={`/student/register-sport?sport=${sport.slug}`} className="au-btn-red">
                  <ClipboardCheck className="h-4 w-4" />
                  Register for {sport.name}
                </Link>
                {sport.category === 'indoor' && (
                  <Link
                    to={`/student/book-facility?sport=${sport.slug}`}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-au-navy hover:bg-slate-100"
                  >
                    <Building2 className="h-4 w-4 text-au-red" />
                    Book Indoor Slot
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-white/15 shadow-2xl">
                <img
                  src={sport.image_url || `/images/sports/${sport.slug}.svg`}
                  alt={sport.name}
                  className="h-60 w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="bg-au-grey py-12">
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
          {/* Rules & Facilities */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="au-card p-6 lg:col-span-7">
              <h2 className="flex items-center gap-2 font-heading text-2xl font-bold text-au-navy">
                <ShieldCheck className="h-5 w-5 text-au-red" />
                Rules & Basic Information
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{sport.rules}</p>
              <div className="mt-5 grid grid-cols-2 gap-4 rounded-2xl bg-au-grey p-4 text-xs sm:grid-cols-3">
                <div>
                  <span className="text-slate-500">Min Players</span>
                  <p className="font-bold text-au-navy">{sport.min_players}</p>
                </div>
                <div>
                  <span className="text-slate-500">Max Squad</span>
                  <p className="font-bold text-au-navy">{sport.max_players}</p>
                </div>
                <div>
                  <span className="text-slate-500">Primary Venue</span>
                  <p className="font-bold text-au-navy">{sport.venue_default}</p>
                </div>
              </div>
            </div>

            <div className="au-card p-6 lg:col-span-5">
              <h2 className="flex items-center gap-2 font-heading text-2xl font-bold text-au-navy">
                <Trophy className="h-5 w-5 text-au-red" />
                Active Tournaments
              </h2>
              {tournaments.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">No active tournaments right now for {sport.name}.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {tournaments.map((t) => (
                    <Link
                      key={t.id}
                      to={`/tournaments/${t.id}`}
                      className="block rounded-xl border border-slate-200 p-3.5 transition hover:border-au-navy hover:bg-au-grey"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-au-navy">{t.name}</span>
                        <span className="rounded-full bg-au-red/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-au-red">
                          {t.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {t.start_date} to {t.end_date} • {t.venue}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
              {facilities.length > 0 && (
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="text-xs font-bold uppercase text-au-navy">Bookable Courts / Tables</p>
                  <div className="mt-2 space-y-2">
                    {facilities.map((f) => (
                      <div key={f.id} className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700">{f.name}</span>
                        <Link to={`/student/book-facility?facilityId=${f.id}`} className="font-bold text-au-red hover:underline">
                          Book ({f.opening_time}-{f.closing_time})
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Live Matches */}
          <div>
            <h2 className="font-heading text-2xl font-extrabold text-au-navy">Live Matches</h2>
            <div className="mt-4">
              {liveMatches.length === 0 ? (
                <EmptyState title="No live matches" description={`No ${sport.name} matches are currently live.`} />
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {liveMatches.map((m) => <LiveMatchCard key={m.id} match={m} />)}
                </div>
              )}
            </div>
          </div>

          {/* Upcoming & Previous Results */}
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <h2 className="font-heading text-2xl font-extrabold text-au-navy">Upcoming Matches</h2>
              <div className="mt-4 space-y-3">
                {upcomingMatches.length === 0 ? (
                  <EmptyState title="No upcoming fixtures" description="Check back soon for new schedules." />
                ) : (
                  upcomingMatches.map((m) => (
                    <div key={m.id} className="au-card p-4">
                      <p className="font-heading font-bold text-au-navy">
                        {m.team_a_name} vs {m.team_b_name}
                      </p>
                      <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                        <Calendar className="h-3.5 w-3.5" /> {m.match_date} • {m.start_time} • {m.venue}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div>
              <h2 className="font-heading text-2xl font-extrabold text-au-navy">Previous Match Results</h2>
              <div className="mt-4 space-y-3">
                {completedMatches.length === 0 ? (
                  <EmptyState title="No completed matches yet" description="Results appear here once fixtures conclude." />
                ) : (
                  completedMatches.map((m) => <LiveMatchCard key={m.id} match={m} />)
                )}
              </div>
            </div>
          </div>

          {/* Teams & Players */}
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="au-card p-6">
              <h2 className="font-heading text-2xl font-bold text-au-navy">University Teams</h2>
              <div className="mt-4 space-y-3">
                {teams.length === 0 ? (
                  <p className="text-sm text-slate-500">No teams registered yet.</p>
                ) : (
                  teams.map((t) => (
                    <div key={t.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-10 w-10 items-center justify-center rounded-xl text-xs font-extrabold text-white"
                          style={{ backgroundColor: t.logo_color || '#252F4D' }}
                        >
                          {t.short_code}
                        </div>
                        <div>
                          <p className="font-bold text-sm text-au-navy">{t.name}</p>
                          <p className="text-xs text-slate-500">
                            Captain: {t.captain_name || 'TBD'} • Coach: {t.coach_name || 'AU Sports'}
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-au-grey px-2.5 py-1 text-xs font-bold text-au-navy">
                        {t.department_code || 'AU'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="au-card p-6">
              <h2 className="font-heading text-2xl font-bold text-au-navy">Squad Players</h2>
              <div className="mt-4 space-y-2.5">
                {players.length === 0 ? (
                  <p className="text-sm text-slate-500">Player roster will populate as teams finalize squads.</p>
                ) : (
                  players.map((p) => (
                    <div key={p.id} className="flex items-center justify-between rounded-xl bg-au-grey px-4 py-2.5 text-sm">
                      <div>
                        <span className="font-bold text-au-navy">{p.player_name}</span>
                        {p.is_captain ? (
                          <span className="ml-2 rounded-full bg-au-red px-2 py-0.5 text-[10px] font-bold text-white">
                            CAPTAIN
                          </span>
                        ) : null}
                        <p className="text-xs text-slate-500">{p.team_name} • {p.position || 'Player'}</p>
                      </div>
                      <span className="text-xs font-bold text-au-navy">#{p.jersey_number || '-'}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
