import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Radio,
  Calendar,
  MapPin,
  Trophy,
  Building2,
  Megaphone,
  Medal,
  CheckCircle2,
  Users,
} from 'lucide-react';
import api from '../services/api';
import getSocket from '../services/socket';
import LiveMatchCard from '../components/LiveMatchCard';
import BrandAmbassadorSection from '../components/BrandAmbassadorSection';
import LoadingSpinner from '../components/LoadingSpinner';

export default function HomePage() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchOverview = async () => {
    try {
      const { data } = await api.get('/public/overview');
      setOverview(data);
    } catch (err) {
      console.error('Failed to load homepage overview:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
    const socket = getSocket();
    const onScoreUpdate = (updatedMatch) => {
      setOverview((prev) => {
        if (!prev) return prev;
        const replaceMatch = (list) =>
          list.map((m) => (m.id === updatedMatch.id ? { ...m, ...updatedMatch } : m));
        return {
          ...prev,
          liveMatches: replaceMatch(prev.liveMatches || []),
          upcomingMatches: replaceMatch(prev.upcomingMatches || []),
        };
      });
    };
    socket.on('score:updated', onScoreUpdate);
    socket.on('match:status_changed', fetchOverview);
    return () => {
      socket.off('score:updated', onScoreUpdate);
      socket.off('match:status_changed', fetchOverview);
    };
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading Anurag University Sports Portal..." />;
  }

  const outdoorSports = (overview?.sports || []).filter((s) => s.category === 'outdoor');
  const indoorSports = (overview?.sports || []).filter((s) => s.category === 'indoor');
  const liveMatches = overview?.liveMatches || [];
  const upcomingMatches = overview?.upcomingMatches || [];
  const announcements = overview?.announcements || [];
  const facilities = overview?.facilities || [];
  const achievements = overview?.achievements || [];
  const posters = overview?.posters || [];

  return (
    <div>
      {/* 2. HERO BANNER */}
      <section className="relative overflow-hidden bg-au-navy text-white">
        <div className="pointer-events-none absolute inset-0 opacity-20">
          <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-au-red blur-3xl" />
          <div className="absolute -bottom-24 left-10 h-80 w-80 rounded-full bg-blue-400/30 blur-3xl" />
        </div>

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20 lg:px-8">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-red-200">
              <Trophy className="h-3.5 w-3.5 text-au-red" />
              Anurag University • Hyderabad
            </span>
            <h1 className="mt-5 font-heading text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              WHERE CHAMPIONS ARE MADE
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Experience the spirit of sports at Anurag University.{' '}
              <span className="font-semibold text-white">
                Discover. Participate. Compete. Celebrate.
              </span>
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <a href="#outdoor-sports" className="au-btn-red px-6 py-3 text-sm">
                Explore Sports
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to="/live-scores"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white hover:text-au-navy"
              >
                <Radio className="h-4 w-4 text-au-red live-pulse" />
                Watch Live Scores
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-au-navy shadow-md transition hover:bg-slate-100"
              >
                Register Now
              </Link>
            </div>
          </div>

          {/* Right Stats Panel */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
              <p className="text-xs font-bold uppercase tracking-widest text-red-300">
                CampusConnect Live Overview
              </p>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-au-navy-dark/70 p-4">
                  <p className="text-3xl font-extrabold text-white">9</p>
                  <p className="mt-1 text-xs text-slate-300">Official University Sports</p>
                </div>
                <div className="rounded-2xl bg-au-navy-dark/70 p-4">
                  <p className="text-3xl font-extrabold text-red-400">{liveMatches.length}</p>
                  <p className="mt-1 text-xs text-slate-300">Live Matches (Demo)</p>
                </div>
                <div className="rounded-2xl bg-au-navy-dark/70 p-4">
                  <p className="text-3xl font-extrabold text-white">{facilities.length}</p>
                  <p className="mt-1 text-xs text-slate-300">Bookable Indoor Courts</p>
                </div>
                <div className="rounded-2xl bg-au-navy-dark/70 p-4">
                  <p className="text-3xl font-extrabold text-emerald-400">Instant</p>
                  <p className="mt-1 text-xs text-slate-300">Indoor Slot Confirmation</p>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-au-navy">
                <div>
                  <p className="text-xs font-bold text-au-red">INDOOR SPORTS COMPLEX</p>
                  <p className="text-sm font-bold">Badminton, TT, Chess & Carroms</p>
                </div>
                <Link to="/indoor-sports" className="au-btn-navy py-1.5 text-xs">
                  Book Slot
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. LIVE MATCH HIGHLIGHTS */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-au-red">
                <Radio className="h-3.5 w-3.5 live-pulse" />
                Real-Time Scoreboard • DEMO DATA
              </span>
              <h2 className="mt-2 font-heading text-3xl font-extrabold text-au-navy">
                Live Match Highlights
              </h2>
            </div>
            <Link to="/live-scores" className="au-btn-outline text-xs">
              View All Live Scores
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {liveMatches.slice(0, 3).map((m) => (
              <LiveMatchCard key={m.id} match={m} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. OUTDOOR SPORTS SECTION */}
      <section id="outdoor-sports" className="bg-au-grey py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-au-red">
                Category A • 5 University Sports
              </span>
              <h2 className="mt-1 font-heading text-3xl font-extrabold text-au-navy">
                Outdoor Sports
              </h2>
            </div>
            <Link to="/outdoor-sports" className="au-btn-navy text-xs">
              Explore Outdoor Sports
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {outdoorSports.map((sport) => (
              <Link
                key={sport.id}
                to={`/sports/${sport.slug}`}
                className="au-card group overflow-hidden hover:-translate-y-1 hover:shadow-card-hover"
              >
                <div className="h-36 overflow-hidden bg-au-navy">
                  <img
                    src={sport.image_url || `/images/sports/${sport.slug}.svg`}
                    alt={sport.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-au-red">
                    Outdoor
                  </span>
                  <h3 className="mt-1 font-heading text-lg font-bold text-au-navy group-hover:text-au-red">
                    {sport.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2">{sport.venue_default}</p>
                  <div className="mt-3 flex items-center text-xs font-bold text-au-navy">
                    View Details <ArrowRight className="ml-1 h-3.5 w-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. INDOOR SPORTS SECTION */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-au-red">
                Category B • Instant Court & Table Booking
              </span>
              <h2 className="mt-1 font-heading text-3xl font-extrabold text-au-navy">
                Indoor Sports
              </h2>
            </div>
            <Link to="/indoor-sports" className="au-btn-red text-xs">
              Book Indoor Facilities
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {indoorSports.map((sport) => (
              <Link
                key={sport.id}
                to={`/sports/${sport.slug}`}
                className="au-card group overflow-hidden hover:-translate-y-1 hover:shadow-card-hover"
              >
                <div className="h-40 overflow-hidden bg-au-navy">
                  <img
                    src={sport.image_url || `/images/sports/${sport.slug}.svg`}
                    alt={sport.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
                      Instant Booking
                    </span>
                    <span className="text-xs font-semibold text-slate-400">{sport.team_size}</span>
                  </div>
                  <h3 className="mt-2 font-heading text-xl font-bold text-au-navy group-hover:text-au-red">
                    {sport.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2">{sport.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. UPCOMING MATCHES & 7. ANNOUNCEMENTS */}
      <section className="bg-au-grey py-14">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Upcoming Matches */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-2xl font-extrabold text-au-navy">
                Upcoming Matches
              </h2>
              <Link to="/upcoming-matches" className="text-xs font-bold text-au-red hover:underline">
                Full Schedule →
              </Link>
            </div>
            <div className="mt-5 space-y-4">
              {upcomingMatches.slice(0, 4).map((m) => (
                <div key={m.id} className="au-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-au-navy px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                        {m.sport_name}
                      </span>
                      {m.is_demo_data ? (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          DEMO DATA
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1.5 font-heading text-base font-bold text-au-navy">
                      {m.team_a_name} <span className="text-au-red">vs</span> {m.team_b_name}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-au-navy" /> {m.match_date} • {m.start_time}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-au-red" /> {m.venue}
                      </span>
                    </p>
                  </div>
                  <Link to="/upcoming-matches" className="au-btn-outline shrink-0 px-4 py-1.5 text-xs">
                    Match Info
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* Sports Announcements */}
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-2xl font-extrabold text-au-navy">
                Sports Announcements
              </h2>
              <Link to="/announcements" className="text-xs font-bold text-au-red hover:underline">
                All Notices →
              </Link>
            </div>
            <div className="mt-5 space-y-4">
              {announcements.slice(0, 4).map((a) => (
                <div key={a.id} className="au-card p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-au-red">
                      <Megaphone className="h-3 w-3" />
                      {a.category}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {new Date(a.published_at).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="mt-2 font-heading text-sm font-bold text-au-navy">{a.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 line-clamp-2">
                    {a.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. INDOOR FACILITY AVAILABILITY */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-au-red">
                Direct Student Access • Instant Confirmation
              </span>
              <h2 className="mt-1 font-heading text-3xl font-extrabold text-au-navy">
                Indoor Facility Availability
              </h2>
            </div>
            <Link to="/student/book-facility" className="au-btn-red text-xs">
              <Building2 className="h-4 w-4" />
              Book Indoor Slot Now
            </Link>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {facilities.map((f) => (
              <div key={f.id} className="au-card p-5">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-au-navy/10 px-3 py-1 text-xs font-bold text-au-navy">
                    {f.sport_name}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                      f.status === 'active'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {f.status}
                  </span>
                </div>
                <h3 className="mt-3 font-heading text-lg font-bold text-au-navy">{f.name}</h3>
                <p className="mt-1 text-xs text-slate-500">{f.location}</p>
                <div className="mt-4 flex items-center justify-between rounded-xl bg-au-grey px-3.5 py-2.5 text-xs">
                  <span>
                    Hours: <strong>{f.opening_time} – {f.closing_time}</strong>
                  </span>
                  <span className="font-bold text-au-red">{f.slot_duration_minutes}m slots</span>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {f.available_today_count ?? 'Slots'} available today
                  </span>
                  <Link to="/indoor-sports" className="font-bold text-au-navy hover:text-au-red">
                    Check Slots →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. UNIVERSITY SPORTS ACHIEVEMENTS */}
      <section className="bg-au-navy py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-red-300">
                Roll of Honour • Demo Achievements
              </span>
              <h2 className="mt-1 font-heading text-3xl font-extrabold text-white">
                University Sports Achievements
              </h2>
            </div>
            <Link to="/tournaments" className="au-btn-red text-xs">
              <Medal className="h-4 w-4" />
              View Tournaments
            </Link>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {achievements.slice(0, 4).map((ach, idx) => (
              <div key={idx} className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-xs">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-au-red px-2.5 py-0.5 text-[10px] font-bold uppercase">
                    {ach.sport_name}
                  </span>
                  <Users className="h-4 w-4 text-red-200" />
                </div>
                <h3 className="mt-3 font-heading text-lg font-bold text-white">{ach.full_name}</h3>
                <p className="text-xs text-slate-300">{ach.department_code} • {ach.roll_number}</p>
                <p className="mt-3 rounded-xl bg-au-navy-dark/70 p-3 text-xs font-medium text-red-200">
                  {ach.achievements}
                </p>
                <div className="mt-3 flex justify-between text-xs text-slate-300">
                  <span>Matches: <strong>{ach.matches_played}</strong></span>
                  <span>Wins: <strong className="text-emerald-300">{ach.wins}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. PROMOTIONAL SPORTS EVENT POSTERS (BRAND AMBASSADOR) */}
      <BrandAmbassadorSection posters={posters} />
    </div>
  );
}
