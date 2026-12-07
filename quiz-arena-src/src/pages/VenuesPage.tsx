import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, QrCode, Search } from 'lucide-react';
import { fetchVenues } from '../api/quizApi';
import { VenueMeta, VenueType } from '../types';

export function VenuesPage() {
  const [venues, setVenues] = useState<VenueMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<'all' | VenueType>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    document.title = 'Partner Venues & QR Play | Quiz Arena – Starline Adventures';
    fetchVenues()
      .then((res) => setVenues(res.venues || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return venues.filter((v) => {
      if (typeFilter !== 'all' && v.type !== typeFilter) return false;
      if (q && !v.name.toLowerCase().includes(q) && !v.location.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [venues, typeFilter, query]);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <section className="rounded-3xl bg-[#1A1A1A] text-white p-6 sm:p-10 border border-neutral-800">
        <div className="text-xs font-bold uppercase tracking-wider text-[#FFEBD6] flex items-center gap-1.5">
          <QrCode className="w-4 h-4 text-[#E8771F]" />
          Starline Partner Network
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold mt-2">
          Resorts, Agro Farms, Adventure Parks &amp; Schools
        </h1>
        <p className="text-sm sm:text-base text-neutral-300 mt-2 max-w-2xl">
          Every partner location gets a dedicated branded portal with scannable QR table/trail cards, guest quick-play, and local venue leaderboards.
        </p>
      </section>

      <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['all', 'All Venues'],
              ['resort', 'Resorts & Hotels'],
              ['agro-tourism', 'Agro Farms'],
              ['adventure-park', 'Adventure Parks'],
              ['school', 'Schools']
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setTypeFilter(val)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                typeFilter === val
                  ? 'bg-[#E8771F] border-[#E8771F] text-white'
                  : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:border-[#E8771F]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search venue or city..."
            className="pl-9 pr-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] text-xs text-[#1A1A1A] dark:text-white w-full sm:w-60"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-52 rounded-2xl bg-neutral-100 dark:bg-neutral-800 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((v) => (
            <Link
              key={v.id}
              to={`/venue/${v.slug}`}
              className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 hover:border-[#E8771F] p-6 transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <img
                  src={v.logoUrl}
                  alt={v.name}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-2xl object-cover border border-neutral-200 dark:border-neutral-700 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#E8771F]">
                    {v.type.replace('-', ' ')}
                  </div>
                  <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white mt-0.5">
                    {v.name}
                  </h2>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400 flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#E8771F]" />
                    {v.location}
                  </div>
                </div>
              </div>

              <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                {v.welcomeMessage}
              </p>

              <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs font-bold">
                <span className="text-neutral-500 dark:text-neutral-400">
                  {v.linkedCategories.length} Linked Arenas
                </span>
                <span className="text-[#E8771F] inline-flex items-center gap-1">
                  Open Venue Portal &amp; QR <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
