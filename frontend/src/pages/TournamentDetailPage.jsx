import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Trophy, Users } from 'lucide-react';
import api from '../services/api';
import LiveMatchCard from '../components/LiveMatchCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function TournamentDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/tournaments/${id}`)
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!data?.tournament) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14">
        <EmptyState title="Tournament not found" action={<Link to="/tournaments" className="au-btn-navy">All Tournaments</Link>} />
      </div>
    );
  }

  const { tournament, matches = [], registrations = [] } = data;

  return (
    <div>
      <section className="bg-au-navy py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link to="/tournaments" className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Tournaments
          </Link>
          <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="rounded-full bg-au-red px-3 py-1 text-xs font-bold uppercase">
                {tournament.sport_name} • {tournament.status}
              </span>
              <h1 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">{tournament.name}</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-200">{tournament.description}</p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-200">
                <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4 text-au-red" /> {tournament.start_date} – {tournament.end_date}</span>
                <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-au-red" /> {tournament.venue}</span>
                <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-red-300" /> {tournament.format}</span>
              </div>
            </div>
            {tournament.status !== 'completed' && (
              <Link
                to={`/student/register-sport?sport=${tournament.sport_slug}&tournamentId=${tournament.id}`}
                className="au-btn-red"
              >
                Join Tournament
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="bg-au-grey py-10">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          {tournament.winner_team_name && (
            <div className="au-card border-emerald-200 bg-emerald-50 p-6">
              <div className="flex items-center gap-3">
                <Trophy className="h-8 w-8 text-emerald-700" />
                <div>
                  <p className="text-xs font-bold uppercase text-emerald-700">Official Tournament Result</p>
                  <h2 className="font-heading text-2xl font-bold text-emerald-950">
                    Champion: {tournament.winner_team_name}
                    {tournament.runner_up_team_name ? ` • Runner-Up: ${tournament.runner_up_team_name}` : ''}
                  </h2>
                  {tournament.result_notes && <p className="mt-1 text-sm text-emerald-800">{tournament.result_notes}</p>}
                </div>
              </div>
            </div>
          )}

          <div>
            <h2 className="font-heading text-2xl font-extrabold text-au-navy">Tournament Fixtures & Scores</h2>
            <div className="mt-4">
              {matches.length === 0 ? (
                <EmptyState title="No fixtures scheduled yet" description="Match schedule will be published by the coordinator." />
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {matches.map((m) => <LiveMatchCard key={m.id} match={m} />)}
                </div>
              )}
            </div>
          </div>

          <div className="au-card p-6">
            <h2 className="font-heading text-xl font-bold text-au-navy">Participating Entries ({registrations.length})</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {registrations.length === 0 ? (
                <p className="text-sm text-slate-500">Entries are open via student sports registration.</p>
              ) : (
                registrations.map((r) => (
                  <div key={r.id} className="rounded-xl bg-au-grey p-3 text-sm">
                    <p className="font-bold text-au-navy">{r.team_name || r.student_name}</p>
                    <p className="text-xs text-slate-500 capitalize">Status: {r.status}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
