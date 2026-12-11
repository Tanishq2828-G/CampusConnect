import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Users, Building2, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function SportsCategoryPage({ category }) {
  const [sports, setSports] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get(`/sports?category=${category}`),
      category === 'indoor' ? api.get('/facilities') : Promise.resolve({ data: { facilities: [] } }),
    ])
      .then(([spRes, facRes]) => {
        setSports(spRes.data.sports || []);
        setFacilities(facRes.data.facilities || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [category]);

  const isIndoor = category === 'indoor';

  return (
    <div>
      {/* Navy Hero Banner */}
      <section className="bg-au-navy py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="rounded-full bg-au-red px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
            Anurag University Athletics
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
            {isIndoor ? 'Indoor Sports & Instant Facility Booking' : 'Outdoor Sports'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-200">
            {isIndoor
              ? 'Explore Anurag University’s four recognized indoor sports — Carroms, Chess, Table Tennis, and Badminton — and reserve courts or tables with instant confirmation.'
              : 'Explore Anurag University’s five premier outdoor sports — Cricket, Basketball, Football, Kabaddi, and Kho-Kho — with team rosters, rules, fixtures, and student registration.'}
          </p>
        </div>
      </section>

      <section className="bg-au-grey py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {sports.map((sport) => (
                <div key={sport.id} className="au-card flex flex-col overflow-hidden hover:-translate-y-1 hover:shadow-card-hover">
                  <div className="h-44 overflow-hidden bg-au-navy">
                    <img
                      src={sport.image_url || `/images/sports/${sport.slug}.svg`}
                      alt={sport.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-au-navy/10 px-3 py-1 text-[11px] font-bold uppercase text-au-navy">
                          {sport.category}
                        </span>
                        <span className="flex items-center gap-1 text-xs font-semibold text-slate-500">
                          <Users className="h-3.5 w-3.5" />
                          {sport.team_size}
                        </span>
                      </div>
                      <h2 className="mt-3 font-heading text-2xl font-bold text-au-navy">{sport.name}</h2>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">{sport.description}</p>
                      <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-au-red" />
                        {sport.venue_default}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2.5 border-t border-slate-100 pt-4">
                      <Link to={`/sports/${sport.slug}`} className="au-btn-navy flex-1 text-xs">
                        Explore {sport.name}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      {isIndoor && (
                        <Link
                          to={`/student/book-facility?sport=${sport.slug}`}
                          className="au-btn-red text-xs"
                        >
                          Book Court
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Indoor Facilities Quick Directory */}
          {isIndoor && facilities.length > 0 && (
            <div className="mt-14">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-heading text-2xl font-extrabold text-au-navy">
                    Bookable Indoor Facilities
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Green slots indicate immediate availability with zero approval wait.
                  </p>
                </div>
                <Link to="/student/book-facility" className="au-btn-red text-xs">
                  <Building2 className="h-4 w-4" />
                  Open Instant Booking Console
                </Link>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {facilities.map((f) => (
                  <div key={f.id} className="au-card p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase text-au-red">{f.sport_name}</span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" /> {f.status}
                      </span>
                    </div>
                    <h3 className="mt-2 font-heading text-lg font-bold text-au-navy">{f.name}</h3>
                    <p className="mt-1 text-xs text-slate-500">{f.location}</p>
                    <p className="mt-3 text-xs text-slate-700">
                      Operating Hours: <strong>{f.opening_time} – {f.closing_time}</strong> ({f.slot_duration_minutes} min/slot)
                    </p>
                    <Link
                      to={`/student/book-facility?facilityId=${f.id}`}
                      className="au-btn-outline mt-4 w-full text-xs"
                    >
                      View & Book Time Slots
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
