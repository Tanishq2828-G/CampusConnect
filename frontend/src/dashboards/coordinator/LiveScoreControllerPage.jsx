import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Radio, Send } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import LiveMatchCard from '../../components/LiveMatchCard';

function getDefaultPayload(slug) {
  switch (slug) {
    case 'cricket':
      return { runsA: 0, wicketsA: 0, oversA: '0.0', innings: 1, runsB: 0, wicketsB: 0, oversB: '0.0', target: '', requiredRuns: '', matchResult: '' };
    case 'basketball':
      return { pointsA: 0, pointsB: 0, quarter: 'Q1', timer: '10:00', status: 'Live' };
    case 'football':
      return { goalsA: 0, goalsB: 0, timer: '00:00', half: '1st Half', status: 'Live' };
    case 'kabaddi':
      return { raidA: 0, tackleA: 0, totalA: 0, raidB: 0, tackleB: 0, totalB: 0, half: '1st Half', status: 'Live' };
    case 'kho-kho':
      return { pointsA: 0, pointsB: 0, innings: '1st Innings', status: 'Live' };
    case 'carroms':
      return { scoreA: 0, scoreB: 0, rounds: 1, winner: '' };
    case 'chess':
      return { scoreA: '-', scoreB: '-', status: 'In Progress', result: '' };
    case 'table-tennis':
    case 'badminton':
      return { setsA: 0, setsB: 0, currentGame: 1, gameScoreA: 0, gameScoreB: 0, setHistory: [], winner: '' };
    default:
      return {};
  }
}

export default function LiveScoreControllerPage() {
  const [searchParams] = useSearchParams();
  const [matches, setMatches] = useState([]);
  const [selectedId, setSelectedId] = useState(searchParams.get('matchId') || '');
  const [payload, setPayload] = useState({});
  const [matchStatus, setMatchStatus] = useState('live');
  const [resultSummary, setResultSummary] = useState('');
  const [eventNote, setEventNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const loadMatches = async () => {
    try {
      const { data } = await api.get('/matches');
      const list = data.matches || [];
      setMatches(list);
      if (!selectedId && list[0]) {
        const liveFirst = list.find((m) => m.status === 'live') || list[0];
        selectMatch(liveFirst);
      } else if (selectedId) {
        const current = list.find((m) => String(m.id) === String(selectedId));
        if (current) selectMatch(current);
      }
    } finally {
      setLoading(false);
    }
  };

  const selectMatch = (m) => {
    setSelectedId(String(m.id));
    setMatchStatus(m.status);
    setResultSummary(m.result_summary || '');
    let parsed = getDefaultPayload(m.sport_slug);
    try {
      const raw = typeof m.score_payload === 'string' ? JSON.parse(m.score_payload) : m.score_payload;
      if (raw && Object.keys(raw).length > 0) parsed = { ...parsed, ...raw };
    } catch {
      // use defaults
    }
    setPayload(parsed);
  };

  useEffect(() => {
    loadMatches();
  }, []);

  const currentMatch = matches.find((m) => String(m.id) === String(selectedId));

  const updateField = (key, value) => {
    setPayload((prev) => {
      const next = { ...prev, [key]: value };
      if (currentMatch?.sport_slug === 'kabaddi') {
        next.totalA = Number(next.raidA || 0) + Number(next.tackleA || 0);
        next.totalB = Number(next.raidB || 0) + Number(next.tackleB || 0);
      }
      return next;
    });
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!currentMatch) return;
    setSaving(true);
    try {
      const { data } = await api.put(`/matches/${currentMatch.id}/score`, {
        score_payload: payload,
        match_status: matchStatus,
        result_summary: resultSummary || null,
        event_note: eventNote,
      });
      toast.success('Live score updated & pushed to all viewers via Socket.IO!');
      setEventNote('');
      setMatches((prev) => prev.map((m) => (m.id === data.match.id ? data.match : m)));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to broadcast score.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-au-navy p-6 text-white shadow-card">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-au-red px-3 py-1 text-[11px] font-bold uppercase">
          <Radio className="h-3.5 w-3.5 live-pulse" /> Real-Time Socket.IO Score Controller
        </span>
        <h2 className="mt-2 font-heading text-2xl font-extrabold">Manual Coordinator Live Scoreboard</h2>
        <p className="mt-1 text-xs text-slate-200">
          Updates pushed here appear immediately on Student Dashboards, Live Scores page, and Sport Detail pages without refreshing.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Control Panel */}
        <form onSubmit={handleBroadcast} className="au-card space-y-5 p-6 lg:col-span-7">
          <div>
            <label className="au-label">Select Match to Control</label>
            <select
              value={selectedId}
              onChange={(e) => {
                const m = matches.find((item) => String(item.id) === e.target.value);
                if (m) selectMatch(m);
              }}
              className="au-input"
            >
              {matches.map((m) => (
                <option key={m.id} value={m.id}>
                  [{m.status.toUpperCase()}] {m.sport_name}: {m.team_a_name} vs {m.team_b_name} ({m.title})
                </option>
              ))}
            </select>
          </div>

          {currentMatch && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="au-label">Match Status</label>
                  <select value={matchStatus} onChange={(e) => setMatchStatus(e.target.value)} className="au-input">
                    <option value="upcoming">Upcoming</option>
                    <option value="live">Live</option>
                    <option value="completed">Completed</option>
                    <option value="postponed">Postponed</option>
                  </select>
                </div>
                <div>
                  <label className="au-label">Commentary / Event Note (Optional)</label>
                  <input
                    value={eventNote}
                    onChange={(e) => setEventNote(e.target.value)}
                    placeholder="e.g. Six over mid-wicket!"
                    className="au-input"
                  />
                </div>
              </div>

              {/* Sport-Specific Inputs */}
              {currentMatch.sport_slug === 'cricket' && (
                <div className="grid gap-3 rounded-2xl bg-au-grey p-4 sm:grid-cols-3">
                  <div>
                    <label className="au-label">{currentMatch.team_a_code} Runs</label>
                    <input type="number" value={payload.runsA ?? 0} onChange={(e) => updateField('runsA', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">{currentMatch.team_a_code} Wickets</label>
                    <input type="number" max={10} value={payload.wicketsA ?? 0} onChange={(e) => updateField('wicketsA', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">{currentMatch.team_a_code} Overs</label>
                    <input value={payload.oversA ?? '0.0'} onChange={(e) => updateField('oversA', e.target.value)} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">{currentMatch.team_b_code} Runs</label>
                    <input type="number" value={payload.runsB ?? 0} onChange={(e) => updateField('runsB', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">{currentMatch.team_b_code} Wickets</label>
                    <input type="number" max={10} value={payload.wicketsB ?? 0} onChange={(e) => updateField('wicketsB', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">{currentMatch.team_b_code} Overs</label>
                    <input value={payload.oversB ?? '0.0'} onChange={(e) => updateField('oversB', e.target.value)} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">Innings</label>
                    <input type="number" min={1} max={2} value={payload.innings ?? 1} onChange={(e) => updateField('innings', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">Target</label>
                    <input type="number" value={payload.target ?? ''} onChange={(e) => updateField('target', e.target.value ? Number(e.target.value) : '')} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">Required Runs</label>
                    <input type="number" value={payload.requiredRuns ?? ''} onChange={(e) => updateField('requiredRuns', e.target.value ? Number(e.target.value) : '')} className="au-input" />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="au-label">Cricket Status / Result Line</label>
                    <input value={payload.matchResult ?? ''} onChange={(e) => updateField('matchResult', e.target.value)} className="au-input" />
                  </div>
                </div>
              )}

              {currentMatch.sport_slug === 'basketball' && (
                <div className="grid gap-3 rounded-2xl bg-au-grey p-4 sm:grid-cols-2">
                  <div>
                    <label className="au-label">{currentMatch.team_a_name} Points</label>
                    <input type="number" value={payload.pointsA ?? 0} onChange={(e) => updateField('pointsA', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">{currentMatch.team_b_name} Points</label>
                    <input type="number" value={payload.pointsB ?? 0} onChange={(e) => updateField('pointsB', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">Quarter</label>
                    <select value={payload.quarter ?? 'Q1'} onChange={(e) => updateField('quarter', e.target.value)} className="au-input">
                      <option value="Q1">Q1</option>
                      <option value="Q2">Q2</option>
                      <option value="Q3">Q3</option>
                      <option value="Q4">Q4</option>
                      <option value="OT">OT</option>
                    </select>
                  </div>
                  <div>
                    <label className="au-label">Match Timer</label>
                    <input value={payload.timer ?? '10:00'} onChange={(e) => updateField('timer', e.target.value)} className="au-input" />
                  </div>
                </div>
              )}

              {currentMatch.sport_slug === 'football' && (
                <div className="grid gap-3 rounded-2xl bg-au-grey p-4 sm:grid-cols-2">
                  <div>
                    <label className="au-label">{currentMatch.team_a_name} Goals</label>
                    <input type="number" value={payload.goalsA ?? 0} onChange={(e) => updateField('goalsA', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">{currentMatch.team_b_name} Goals</label>
                    <input type="number" value={payload.goalsB ?? 0} onChange={(e) => updateField('goalsB', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">Half</label>
                    <select value={payload.half ?? '1st Half'} onChange={(e) => updateField('half', e.target.value)} className="au-input">
                      <option value="1st Half">1st Half</option>
                      <option value="Half-Time">Half-Time</option>
                      <option value="2nd Half">2nd Half</option>
                      <option value="Full-Time">Full-Time</option>
                    </select>
                  </div>
                  <div>
                    <label className="au-label">Match Timer</label>
                    <input value={payload.timer ?? '00:00'} onChange={(e) => updateField('timer', e.target.value)} className="au-input" />
                  </div>
                </div>
              )}

              {currentMatch.sport_slug === 'kabaddi' && (
                <div className="grid gap-3 rounded-2xl bg-au-grey p-4 sm:grid-cols-3">
                  <div>
                    <label className="au-label">{currentMatch.team_a_code} Raid Pts</label>
                    <input type="number" value={payload.raidA ?? 0} onChange={(e) => updateField('raidA', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">{currentMatch.team_a_code} Tackle Pts</label>
                    <input type="number" value={payload.tackleA ?? 0} onChange={(e) => updateField('tackleA', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">{currentMatch.team_a_code} Total</label>
                    <input type="number" value={payload.totalA ?? 0} onChange={(e) => updateField('totalA', Number(e.target.value))} className="au-input font-bold" />
                  </div>
                  <div>
                    <label className="au-label">{currentMatch.team_b_code} Raid Pts</label>
                    <input type="number" value={payload.raidB ?? 0} onChange={(e) => updateField('raidB', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">{currentMatch.team_b_code} Tackle Pts</label>
                    <input type="number" value={payload.tackleB ?? 0} onChange={(e) => updateField('tackleB', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">{currentMatch.team_b_code} Total</label>
                    <input type="number" value={payload.totalB ?? 0} onChange={(e) => updateField('totalB', Number(e.target.value))} className="au-input font-bold" />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="au-label">Half</label>
                    <select value={payload.half ?? '1st Half'} onChange={(e) => updateField('half', e.target.value)} className="au-input">
                      <option value="1st Half">1st Half</option>
                      <option value="2nd Half">2nd Half</option>
                      <option value="Full-Time">Full-Time</option>
                    </select>
                  </div>
                </div>
              )}

              {currentMatch.sport_slug === 'kho-kho' && (
                <div className="grid gap-3 rounded-2xl bg-au-grey p-4 sm:grid-cols-3">
                  <div>
                    <label className="au-label">{currentMatch.team_a_name} Pts</label>
                    <input type="number" value={payload.pointsA ?? 0} onChange={(e) => updateField('pointsA', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">{currentMatch.team_b_name} Pts</label>
                    <input type="number" value={payload.pointsB ?? 0} onChange={(e) => updateField('pointsB', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">Innings</label>
                    <select value={payload.innings ?? '1st Innings'} onChange={(e) => updateField('innings', e.target.value)} className="au-input">
                      <option value="1st Innings">1st Innings</option>
                      <option value="2nd Innings">2nd Innings</option>
                    </select>
                  </div>
                </div>
              )}

              {currentMatch.sport_slug === 'carroms' && (
                <div className="grid gap-3 rounded-2xl bg-au-grey p-4 sm:grid-cols-2">
                  <div>
                    <label className="au-label">{currentMatch.team_a_name} Score</label>
                    <input type="number" value={payload.scoreA ?? 0} onChange={(e) => updateField('scoreA', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">{currentMatch.team_b_name} Score</label>
                    <input type="number" value={payload.scoreB ?? 0} onChange={(e) => updateField('scoreB', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">Current Round</label>
                    <input type="number" value={payload.rounds ?? 1} onChange={(e) => updateField('rounds', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">Winner (if finished)</label>
                    <input value={payload.winner ?? ''} onChange={(e) => updateField('winner', e.target.value)} className="au-input" />
                  </div>
                </div>
              )}

              {currentMatch.sport_slug === 'chess' && (
                <div className="grid gap-3 rounded-2xl bg-au-grey p-4 sm:grid-cols-2">
                  <div>
                    <label className="au-label">White Score (1 / 0.5 / 0)</label>
                    <input value={payload.scoreA ?? '-'} onChange={(e) => updateField('scoreA', e.target.value)} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">Black Score (1 / 0.5 / 0)</label>
                    <input value={payload.scoreB ?? '-'} onChange={(e) => updateField('scoreB', e.target.value)} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">Match Status</label>
                    <input value={payload.status ?? 'In Progress'} onChange={(e) => updateField('status', e.target.value)} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">Result Summary</label>
                    <input value={payload.result ?? ''} onChange={(e) => updateField('result', e.target.value)} className="au-input" />
                  </div>
                </div>
              )}

              {(currentMatch.sport_slug === 'badminton' || currentMatch.sport_slug === 'table-tennis') && (
                <div className="grid gap-3 rounded-2xl bg-au-grey p-4 sm:grid-cols-3">
                  <div>
                    <label className="au-label">{currentMatch.team_a_code} Sets Won</label>
                    <input type="number" value={payload.setsA ?? 0} onChange={(e) => updateField('setsA', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">{currentMatch.team_b_code} Sets Won</label>
                    <input type="number" value={payload.setsB ?? 0} onChange={(e) => updateField('setsB', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">Current Game #</label>
                    <input type="number" value={payload.currentGame ?? 1} onChange={(e) => updateField('currentGame', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">{currentMatch.team_a_code} Game Score</label>
                    <input type="number" value={payload.gameScoreA ?? 0} onChange={(e) => updateField('gameScoreA', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">{currentMatch.team_b_code} Game Score</label>
                    <input type="number" value={payload.gameScoreB ?? 0} onChange={(e) => updateField('gameScoreB', Number(e.target.value))} className="au-input" />
                  </div>
                  <div>
                    <label className="au-label">Match Winner</label>
                    <input value={payload.winner ?? ''} onChange={(e) => updateField('winner', e.target.value)} className="au-input" />
                  </div>
                </div>
              )}

              <div>
                <label className="au-label">Final Match Result Summary (Optional)</label>
                <input
                  value={resultSummary}
                  onChange={(e) => setResultSummary(e.target.value)}
                  placeholder="e.g. CSE Strikers XI won by 6 wickets (DEMO DATA)"
                  className="au-input"
                />
              </div>

              <button type="submit" disabled={saving} className="au-btn-red w-full py-3">
                <Send className="h-4 w-4" />
                {saving ? 'Broadcasting Update...' : 'Update & Broadcast Score Live'}
              </button>
            </>
          )}
        </form>

        {/* Live Preview */}
        <div className="space-y-3 lg:col-span-5">
          <h3 className="font-heading text-lg font-bold text-au-navy">Live Student View Preview</h3>
          {currentMatch && <LiveMatchCard match={currentMatch} />}
        </div>
      </div>
    </div>
  );
}
