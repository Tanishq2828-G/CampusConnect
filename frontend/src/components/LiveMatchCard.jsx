import React from 'react';
import { Calendar, MapPin, Radio, Clock, Trophy } from 'lucide-react';

function TeamBadge({ name, code, color }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white shadow-sm"
        style={{ backgroundColor: color || '#252F4D' }}
      >
        {(code || name || 'AU').slice(0, 4)}
      </div>
      <span className="text-sm font-bold text-au-navy line-clamp-2">{name}</span>
    </div>
  );
}

function renderSportSpecificDetails(sportSlug, payload = {}) {
  switch (sportSlug) {
    case 'cricket':
      return (
        <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-au-grey p-3 text-xs sm:grid-cols-4">
          <div>
            <span className="text-slate-500">Innings</span>
            <p className="font-bold text-au-navy">{payload.innings || 1}</p>
          </div>
          <div>
            <span className="text-slate-500">Target</span>
            <p className="font-bold text-au-navy">{payload.target || '1st Inn'}</p>
          </div>
          <div>
            <span className="text-slate-500">Req. Runs</span>
            <p className="font-bold text-au-red">{payload.requiredRuns ?? '-'}</p>
          </div>
          <div>
            <span className="text-slate-500">Status</span>
            <p className="font-semibold text-slate-700 truncate">{payload.matchResult || 'In Progress'}</p>
          </div>
        </div>
      );
    case 'basketball':
      return (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-au-grey px-3.5 py-2.5 text-xs">
          <span>Quarter: <strong className="text-au-navy">{payload.quarter || 'Q1'}</strong></span>
          <span>Clock: <strong className="text-au-red">{payload.timer || '10:00'}</strong></span>
          <span className="font-semibold text-slate-700">{payload.status || 'Live'}</span>
        </div>
      );
    case 'football':
      return (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-au-grey px-3.5 py-2.5 text-xs">
          <span>Half: <strong className="text-au-navy">{payload.half || '1st Half'}</strong></span>
          <span>Match Timer: <strong className="text-au-red">{payload.timer || '00:00'}</strong></span>
          <span className="font-semibold text-slate-700">{payload.status || 'Live'}</span>
        </div>
      );
    case 'kabaddi':
      return (
        <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-au-grey p-3 text-xs">
          <div>
            <span className="text-slate-500">Team A (Raid/Tackle)</span>
            <p className="font-bold text-au-navy">{payload.raidA ?? 0}R / {payload.tackleA ?? 0}T</p>
          </div>
          <div>
            <span className="text-slate-500">Team B (Raid/Tackle)</span>
            <p className="font-bold text-au-navy">{payload.raidB ?? 0}R / {payload.tackleB ?? 0}T</p>
          </div>
          <div>
            <span className="text-slate-500">Half</span>
            <p className="font-bold text-au-red">{payload.half || '1st Half'}</p>
          </div>
        </div>
      );
    case 'kho-kho':
      return (
        <div className="mt-3 flex items-center justify-between rounded-xl bg-au-grey px-3.5 py-2.5 text-xs">
          <span>Innings: <strong className="text-au-navy">{payload.innings || '1st Innings'}</strong></span>
          <span className="font-semibold text-slate-700">{payload.status || 'Active'}</span>
        </div>
      );
    case 'carroms':
      return (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-au-grey px-3.5 py-2.5 text-xs">
          <span>Rounds: <strong className="text-au-navy">{payload.rounds || 1}</strong></span>
          <span>Winner: <strong className="text-au-red">{payload.winner || 'TBD'}</strong></span>
        </div>
      );
    case 'chess':
      return (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-au-grey px-3.5 py-2.5 text-xs">
          <span>Status: <strong className="text-au-navy">{payload.status || 'In Progress'}</strong></span>
          <span>Result: <strong className="text-au-red">{payload.result || 'Ongoing'}</strong></span>
        </div>
      );
    case 'table-tennis':
    case 'badminton':
      return (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-au-grey px-3.5 py-2.5 text-xs">
          <span>Game: <strong className="text-au-navy">#{payload.currentGame || 1}</strong></span>
          <span>
            Sets: <strong className="text-au-red">{payload.setsA ?? 0} - {payload.setsB ?? 0}</strong>
          </span>
          {Array.isArray(payload.setHistory) && payload.setHistory.length > 0 && (
            <span className="text-slate-600">({payload.setHistory.join(', ')})</span>
          )}
          {payload.winner && <span className="font-bold text-emerald-700">Winner: {payload.winner}</span>}
        </div>
      );
    default:
      return null;
  }
}

export default function LiveMatchCard({ match }) {
  let payload = {};
  try {
    payload = typeof match.score_payload === 'string' ? JSON.parse(match.score_payload) : match.score_payload || {};
  } catch {
    payload = {};
  }

  const isLive = match.status === 'live';
  const isCompleted = match.status === 'completed';

  return (
    <div className="au-card flex flex-col justify-between p-5 hover:-translate-y-0.5 hover:shadow-card-hover">
      <div>
        {/* Top Meta */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-au-navy px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
              {match.sport_name}
            </span>
            {match.is_demo_data ? (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                DEMO DATA
              </span>
            ) : null}
          </div>

          {isLive ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-au-red">
              <Radio className="h-3.5 w-3.5 live-pulse" />
              LIVE
            </span>
          ) : isCompleted ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              <Trophy className="h-3.5 w-3.5" />
              COMPLETED
            </span>
          ) : (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase text-slate-600">
              {match.status}
            </span>
          )}
        </div>

        <p className="mt-2.5 text-xs font-semibold text-au-red">
          {match.tournament_name || 'Anurag University Fixture'}
        </p>
        <h3 className="mt-0.5 font-heading text-base font-bold text-au-navy">{match.title}</h3>

        {/* Scoreboard */}
        <div className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center justify-between gap-3">
            <TeamBadge name={match.team_a_name} code={match.team_a_code} color={match.team_a_color} />
            <span className="text-right text-lg font-extrabold text-au-navy">
              {match.team_a_score_display || '0'}
            </span>
          </div>
          <div className="border-t border-dashed border-slate-200" />
          <div className="flex items-center justify-between gap-3">
            <TeamBadge name={match.team_b_name} code={match.team_b_code} color={match.team_b_color} />
            <span className="text-right text-lg font-extrabold text-au-red">
              {match.team_b_score_display || '0'}
            </span>
          </div>
        </div>

        {renderSportSpecificDetails(match.sport_slug, payload)}

        {match.status_note && (
          <p className="mt-2.5 text-xs font-semibold text-slate-600">{match.status_note}</p>
        )}
        {match.result_summary && (
          <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
            {match.result_summary}
          </p>
        )}
      </div>

      {/* Venue & Last Updated */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
        <span className="flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-au-red" />
          {match.venue}
        </span>
        <span className="flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5 text-au-navy" />
          {match.match_date} • {match.start_time}
        </span>
        {match.score_updated_at && (
          <span className="flex w-full items-center gap-1 text-[10px] text-slate-400">
            <Clock className="h-3 w-3" />
            Last updated: {new Date(match.score_updated_at).toLocaleString()}
          </span>
        )}
      </div>
    </div>
  );
}
