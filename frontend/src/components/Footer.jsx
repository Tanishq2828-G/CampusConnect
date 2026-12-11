import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Trophy, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-au-navy text-slate-200">
      {/* Top red accent bar */}
      <div className="h-1.5 w-full bg-au-red" />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* University Identity */}
          <div>
            <div className="inline-flex items-center gap-3 rounded-2xl bg-white px-3.5 py-2">
              <img src="/images/anurag-logo.svg" alt="Anurag University" className="h-9 w-auto" />
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              Official centralized sports management, live scoring, tournament scheduling, and indoor facility booking portal for Anurag University.
            </p>
            <p className="mt-3 text-xs font-bold uppercase tracking-wider text-red-300">
              Where Champions Are Made
            </p>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="font-heading text-base font-bold text-white">Quick Links</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/outdoor-sports" className="hover:text-white">Outdoor Sports</Link></li>
              <li><Link to="/indoor-sports" className="hover:text-white">Indoor Sports & Booking</Link></li>
              <li><Link to="/live-scores" className="hover:text-white">Live Match Scores</Link></li>
              <li><Link to="/upcoming-matches" className="hover:text-white">Upcoming Matches</Link></li>
              <li><Link to="/tournaments" className="hover:text-white">Tournaments</Link></li>
              <li><Link to="/announcements" className="hover:text-white">Sports Announcements</Link></li>
            </ul>
          </div>

          {/* Recognized Sports */}
          <div>
            <h4 className="font-heading text-base font-bold text-white">University Sports</h4>
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <Link to="/sports/cricket" className="hover:text-white">Cricket</Link>
              <Link to="/sports/carroms" className="hover:text-white">Carroms</Link>
              <Link to="/sports/basketball" className="hover:text-white">Basketball</Link>
              <Link to="/sports/chess" className="hover:text-white">Chess</Link>
              <Link to="/sports/football" className="hover:text-white">Football</Link>
              <Link to="/sports/table-tennis" className="hover:text-white">Table Tennis</Link>
              <Link to="/sports/kabaddi" className="hover:text-white">Kabaddi</Link>
              <Link to="/sports/badminton" className="hover:text-white">Badminton</Link>
              <Link to="/sports/kho-kho" className="hover:text-white">Kho-Kho</Link>
            </div>
          </div>

          {/* University Sports Directorate Contact */}
          <div>
            <h4 className="font-heading text-base font-bold text-white">Directorate of Sports</h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-au-red" />
                <span>Anurag University, Venkatapur, Ghatkesar Rd, Hyderabad, Telangana 500088</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-au-red" />
                <span>+91 84999 00000 (Sports Complex Desk)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-au-red" />
                <span>sports.campusconnect@anurag.edu.in</span>
              </li>
              <li className="flex items-center gap-2.5 text-xs text-slate-400">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>Localhost Academic Portal • Demo Data Marked</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-slate-400 sm:flex-row">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-au-red" />
            <span>© {new Date().getFullYear()} CampusConnect – Anurag University Sports Management System. All Rights Reserved.</span>
          </div>
          <span>Discover. Participate. Compete. Celebrate.</span>
        </div>
      </div>
    </footer>
  );
}
