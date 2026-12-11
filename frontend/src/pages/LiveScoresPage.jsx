import React, { useEffect, useState } from 'react';
import { Radio, AlertTriangle, RefreshCw } from 'lucide-react';
import api from '../services/api';
import getSocket from '../services/socket';
import LiveMatchCard from '../components/LiveMatchCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function LiveScoresPage() {
  const [matches, setMatches] = useState([]);
  const [sports, setSports] = useState([]);
  const [selectedSport, setSelectedSport] = useState('all');
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);

  const fetchLive = async () => {
    try {
      const [mRes, sRes] = await Promise.all([api.get('/matches?status=live'), api.get('/sports')]);
      setMatches(mRes.data.matches || []);
      setSports(sRes.data.sports || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLive();
    const socket = getSocket();
    setConnected(socket.connected);

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    const onScoreUpdated = (updatedMatch) => {
      setMatches((prev) => {
        const exists = prev.some((m) => m.id === updatedMatch.id);
        if (updatedMatch.status !== 'live') {
          return prev.filter((m) => m.id !== updatedMatch.id);
        }
        if (exists) {
          return prev.map((m) => (m.id === updatedMatch.id ? { ...m, ...updatedMatch } : m));
        }
        return [updatedMatch, ...prev];
      });
    };
    const onStatusChanged = () => fetchLive();

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('score:updated', onScoreUpdated);
    socket.on('match:status_changed', onStatusChanged);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('score:updated', onScoreUpdated);
      socket.off('match:status_changed', onStatusChanged);
    };
  }, []);

  const filtered =
    selectedSport === 'all' ? matches : matches.filter((m) => m.sport_slug === selectedSport);

  return (
    <div>
      <section className="bg-au-navy py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-au-red px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
                <Radio className="h-3.5 w-3.5 live-pulse" />
                Socket.IO Real-Time Feed
              </span>
              <h1 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
                Live University Match Scores
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-200">
                Scores update automatically in real time whenever an authorized Anurag University Sports Coordinator posts an update. No page refresh required.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs">
              <span className={`h-2.5 w-2.5 rounded-full ${connected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              <span>{connected ? 'Live Socket Connected' : 'Connecting Socket...'}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-au-grey py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* DEMO DATA Notice */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                <strong>DEMO DATA NOTICE:</strong> All initial match scores are manually managed demonstration data entered by university sports coordinators. No external commercial sports feeds are connected.
              </span>
            </div>
            <button onClick={fetchLive} className="inline-flex items-center gap-1 font-bold text-au-navy hover:underline">
              <RefreshCw className="h-3.5 w-3.5" /> Sync Now
            </button>
          </div>

          {/* Sport Filter Pills */}
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedSport('all')}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                selectedSport === 'all' ? 'bg-au-navy text-white' : 'bg-white text-au-navy hover:bg-slate-100'
              }`}
            >
              All Sports ({matches.length})
            </button>
            {sports.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSport(s.slug)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  selectedSport === s.slug ? 'bg-au-red text-white' : 'bg-white text-au-navy hover:bg-slate-100'
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>

          {loading ? (
            <LoadingSpinner label="Connecting to live scoreboards..." />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No live matches for this filter"
              description="Check Upcoming Matches for scheduled fixtures or switch to All Sports."
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((m) => (
                <LiveMatchCard key={m.id} match={m} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
