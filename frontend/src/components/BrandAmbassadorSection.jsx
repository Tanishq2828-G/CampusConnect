import React from 'react';
import { Sparkles, Award, Star } from 'lucide-react';

export default function BrandAmbassadorSection({ posters = [] }) {
  const displayPosters = posters.length
    ? posters
    : [
        {
          id: 1,
          title: 'SPORTS FEST 2026',
          subtitle: 'Anurag University Annual Athletic & Sports Extravaganza',
          tagline: 'WHERE CHAMPIONS ARE MADE',
          ambassador_name: 'Vijay Deverakonda',
          theme_variant: 'navy-red',
        },
        {
          id: 2,
          title: 'RISE LIKE A CHAMPION',
          subtitle: 'Inter-Departmental Athletics & Outdoor Championships',
          tagline: 'Discover. Participate. Compete. Celebrate.',
          ambassador_name: 'Vijay Deverakonda',
          theme_variant: 'crimson-navy',
        },
        {
          id: 3,
          title: 'LET THE GAMES BEGIN',
          subtitle: 'Indoor Sports Arena • Badminton • Table Tennis • Chess • Carroms',
          tagline: 'Book Your Court. Own The Arena.',
          ambassador_name: 'Vijay Deverakonda',
          theme_variant: 'gold-navy',
        },
        {
          id: 4,
          title: 'PLAY. COMPETE. WIN.',
          subtitle: 'Anurag Premier League & Floodlit Finals Night',
          tagline: 'Spirit of Excellence at Anurag University',
          ambassador_name: 'Vijay Deverakonda',
          theme_variant: 'navy-red',
        },
        {
          id: 5,
          title: 'ANURAG UNIVERSITY SPORTS CHAMPIONSHIP',
          subtitle: 'Telangana Collegiate Invitational 2026',
          tagline: 'Uniting Talent, Discipline & Victory',
          ambassador_name: 'Vijay Deverakonda',
          theme_variant: 'crimson-navy',
        },
      ];

  return (
    <section className="bg-au-grey py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-au-red/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-au-red">
              <Star className="h-3.5 w-3.5 fill-au-red" />
              Official Brand Ambassador Showcase
            </span>
            <h2 className="mt-3 font-heading text-3xl font-extrabold text-au-navy sm:text-4xl">
              Anurag University Sports Fest 2026
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Promotional sports campaign posters featuring University Brand Ambassador{' '}
              <strong className="text-au-navy">Vijay Deverakonda</strong>. Administrators can upload university-approved photography or customize poster templates from the Admin Dashboard.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600 shadow-xs">
            <span className="font-bold text-au-navy">Template Mode:</span> Replaceable Approved Ambassador Asset Slot
          </div>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayPosters.map((poster, index) => {
            const isCrimson = poster.theme_variant === 'crimson-navy';
            return (
              <div
                key={poster.id || index}
                className={`group relative overflow-hidden rounded-3xl p-6 text-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover ${
                  isCrimson
                    ? 'bg-gradient-to-br from-au-red-dark via-au-navy to-au-navy-dark'
                    : 'bg-gradient-to-br from-au-navy-dark via-au-navy to-[#33192A]'
                }`}
              >
                {/* Decorative rings */}
                <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-au-red/25 blur-xl" />
                <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-white/10 blur-lg" />

                <div className="relative z-10 flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
                        Anurag University
                      </span>
                      <span className="rounded-full bg-au-red px-2.5 py-0.5 text-[10px] font-bold">
                        POSTER #{index + 1}
                      </span>
                    </div>

                    {/* Replaceable Ambassador Visual Placeholder */}
                    <div className="mt-4 overflow-hidden rounded-2xl border border-white/20 bg-white/5">
                      {poster.image_url ? (
                        <img
                          src={poster.image_url}
                          alt={`${poster.title} - ${poster.ambassador_name}`}
                          className="h-44 w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-44 flex-col items-center justify-center bg-gradient-to-t from-black/40 to-transparent px-4 text-center">
                          <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-au-red bg-au-navy/80 text-white shadow-lg">
                            <Award className="h-7 w-7 text-red-300" />
                          </div>
                          <p className="mt-2.5 text-xs font-bold uppercase tracking-wider text-red-200">
                            Brand Ambassador
                          </p>
                          <p className="font-heading text-lg font-extrabold text-white">
                            {poster.ambassador_name || 'Vijay Deverakonda'}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-300">
                            University-Approved Photograph Placeholder (Upload via Admin)
                          </p>
                        </div>
                      )}
                    </div>

                    <h3 className="mt-5 font-heading text-2xl font-extrabold tracking-tight text-white">
                      {poster.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                      {poster.subtitle}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4">
                    <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-red-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      {poster.tagline || 'WHERE CHAMPIONS ARE MADE'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
