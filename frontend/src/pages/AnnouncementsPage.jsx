import React, { useEffect, useState } from 'react';
import { Megaphone, Pin, Calendar } from 'lucide-react';
import api from '../services/api';
import getSocket from '../services/socket';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data } = await api.get('/announcements');
      setAnnouncements(data.announcements || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const socket = getSocket();
    socket.on('announcement:new', load);
    return () => socket.off('announcement:new', load);
  }, []);

  const categories = ['all', ...Array.from(new Set(announcements.map((a) => a.category)))];
  const filtered =
    category === 'all' ? announcements : announcements.filter((a) => a.category === category);

  return (
    <div>
      <section className="bg-au-navy py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="rounded-full bg-au-red px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
            Official Notice Board
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
            Sports Announcements & Circulars
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-200">
            Centralized updates from Anurag University Sports Coordinators and Administration.
          </p>
        </div>
      </section>

      <section className="bg-au-grey py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold capitalize transition ${
                  category === c ? 'bg-au-red text-white' : 'bg-white text-au-navy hover:bg-slate-100'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : filtered.length === 0 ? (
            <EmptyState title="No announcements" description="No circulars posted in this category yet." />
          ) : (
            <div className="space-y-4">
              {filtered.map((a) => (
                <article key={a.id} className="au-card p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-au-red">
                        <Megaphone className="h-3.5 w-3.5" />
                        {a.category}
                      </span>
                      <span className="rounded-full bg-au-grey px-3 py-1 text-xs font-semibold capitalize text-au-navy">
                        Audience: {a.target_audience}
                      </span>
                      {a.is_pinned ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                          <Pin className="h-3 w-3" /> Pinned
                        </span>
                      ) : null}
                    </div>
                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(a.published_at).toLocaleString()}
                    </span>
                  </div>
                  <h2 className="mt-3 font-heading text-xl font-bold text-au-navy">{a.title}</h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                    {a.description}
                  </p>
                  {a.image_url && (
                    <img
                      src={a.image_url}
                      alt={a.title}
                      className="mt-4 max-h-72 rounded-2xl object-cover"
                    />
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
