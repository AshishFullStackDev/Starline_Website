import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Medal, RefreshCw, ShieldCheck } from 'lucide-react';
import { fetchCatalog, fetchLeaderboard } from '../api/quizApi';
import { fetchFirestoreLeaderboard } from '../services/firestoreQuizStore';
import {
  LeaderboardEntry,
  LeaderboardPeriod,
  QuizCategoryMeta,
  VenueMeta
} from '../types';

const PERIODS: Array<{ id: LeaderboardPeriod; label: string }> = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'all-time', label: 'All-Time' },
];

export function LeaderboardPage() {
  const [period, setPeriod] = useState<LeaderboardPeriod>('all-time');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [venueFilter, setVenueFilter] = useState<string>('all');
  const [schoolFilter, setSchoolFilter] = useState<string>('all');
  const [classFilter, setClassFilter] = useState<string>('all');

  const [categories, setCategories] = useState<QuizCategoryMeta[]>([]);
  const [venues, setVenues] = useState<VenueMeta[]>([]);
  const [schools, setSchools] = useState<string[]>([]);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCatalog()
      .then((res) => {
        setCategories(res.categories || []);
        setVenues(res.venues || []);
      })
      .catch(() => {});
  }, []);

  const loadData = useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([
      fetchLeaderboard({
        period,
        category: categoryFilter,
        venueId: venueFilter,
        school: schoolFilter,
        classLevel: classFilter
      }),
      period === 'all-time'
        ? fetchFirestoreLeaderboard(100).catch(() => [] as LeaderboardEntry[])
        : Promise.resolve([] as LeaderboardEntry[])
    ])
      .then(([res, fsRows]) => {
        const merged = new Map<string, LeaderboardEntry>();
        for (const row of res.entries || []) {
          merged.set(row.uid, row);
        }
        for (const row of fsRows) {
          if (categoryFilter !== 'all' && row.category !== categoryFilter) continue;
          if (venueFilter !== 'all' && row.venueId !== venueFilter) continue;
          if (classFilter !== 'all' && String(row.selectedClass) !== classFilter) continue;
          if (schoolFilter !== 'all' && String(row.schoolName || '').toLowerCase() !== schoolFilter.toLowerCase()) continue;
          const prev = merged.get(row.uid);
          if (!prev || row.totalPoints > prev.totalPoints) {
            merged.set(row.uid, row);
          }
        }
        const combined = Array.from(merged.values())
          .sort((a, b) => (b.points - a.points) || (b.bestScore - a.bestScore))
          .slice(0, 100)
          .map((row, idx) => ({ ...row, rank: idx + 1 }));
        setEntries(combined);

        const allSchools = new Set<string>(Array.isArray(res.schools) ? res.schools : []);
        for (const row of fsRows) {
          if (row.schoolName) allSchools.add(row.schoolName);
        }
        setSchools(Array.from(allSchools).sort());
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load leaderboard'))
      .finally(() => setLoading(false));
  }, [period, categoryFilter, venueFilter, schoolFilter, classFilter]);

  useEffect(() => {
    document.title = 'Leaderboard | Quiz Arena – Starline Adventures';
    loadData();
  }, [loadData]);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="rounded-3xl bg-[#1A1A1A] text-white p-6 sm:p-8 border border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#FFEBD6] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#E8771F]" />
            Server-Verified Rankings
          </div>
          <h1 className="font-display text-3xl font-extrabold mt-1">
            Quiz Arena Leaderboard
          </h1>
          <p className="text-sm text-neutral-300 mt-1">
            Filter rankings across timeframes, all 6 gaming arenas, partner venues, schools, and classes.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh Board
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4 space-y-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Leaderboard Timeframes">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={period === p.id}
              onClick={() => setPeriod(p.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                period === p.id
                  ? 'bg-[#E8771F] border-[#E8771F] text-white'
                  : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:border-[#E8771F]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-neutral-100 dark:border-neutral-800">
          <div>
            <label htmlFor="lb-cat" className="block text-[11px] font-bold text-neutral-500 uppercase mb-1">
              Arena
            </label>
            <select
              id="lb-cat"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-semibold text-[#1A1A1A] dark:text-white"
            >
              <option value="all">All Arenas</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="lb-venue" className="block text-[11px] font-bold text-neutral-500 uppercase mb-1">
              Partner Venue
            </label>
            <select
              id="lb-venue"
              value={venueFilter}
              onChange={(e) => setVenueFilter(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-semibold text-[#1A1A1A] dark:text-white"
            >
              <option value="all">All Venues</option>
              {venues.map((v) => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="lb-school" className="block text-[11px] font-bold text-neutral-500 uppercase mb-1">
              School
            </label>
            <select
              id="lb-school"
              value={schoolFilter}
              onChange={(e) => setSchoolFilter(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-semibold text-[#1A1A1A] dark:text-white"
            >
              <option value="all">All Schools</option>
              {schools.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="lb-class" className="block text-[11px] font-bold text-neutral-500 uppercase mb-1">
              Class (Education)
            </label>
            <select
              id="lb-class"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-semibold text-[#1A1A1A] dark:text-white"
            >
              <option value="all">All Classes</option>
              {[5, 6, 7, 8, 9, 10].map((cls) => (
                <option key={cls} value={String(cls)}>Class {cls}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 p-4 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Rankings Table */}
      <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 rounded-xl bg-neutral-100 dark:bg-neutral-800 animate-pulse" />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <Trophy className="w-10 h-10 text-[#E8771F] mx-auto" />
            <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
              No Ranked Scores Yet for This Filter
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-md mx-auto">
              Be the first verified challenger on this board! Complete any quiz to post your official score.
            </p>
            <div className="pt-2">
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E8771F] text-white font-semibold text-sm"
              >
                Explore Arenas
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 bg-neutral-50 dark:bg-neutral-900/40">
                  <th className="py-3.5 px-5">Rank</th>
                  <th className="py-3.5 px-5">Player</th>
                  <th className="py-3.5 px-5">School / Class</th>
                  <th className="py-3.5 px-5">Quizzes</th>
                  <th className="py-3.5 px-5">Best Single Score</th>
                  <th className="py-3.5 px-5 text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800 text-sm">
                {entries.map((entry) => (
                  <tr key={entry.uid} className="hover:bg-neutral-50/80 dark:hover:bg-neutral-800/30 transition-colors">
                    <td className="py-3.5 px-5 font-mono font-bold tabular-nums">
                      {entry.rank <= 3 ? (
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${
                            entry.rank === 1
                              ? 'bg-[#E8771F] text-white'
                              : entry.rank === 2
                              ? 'bg-neutral-200 dark:bg-neutral-700 text-[#1A1A1A] dark:text-white'
                              : 'bg-[#FFEBD6] text-[#1A1A1A]'
                          }`}
                        >
                          <Medal className="w-3.5 h-3.5" />
                          #{entry.rank}
                        </span>
                      ) : (
                        <span className="text-neutral-500 dark:text-neutral-400">#{entry.rank}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 font-semibold text-[#1A1A1A] dark:text-white">
                      {entry.displayName}
                    </td>
                    <td className="py-3.5 px-5 text-neutral-600 dark:text-neutral-300">
                      {entry.schoolName ? `${entry.schoolName} · ` : ''}Class {entry.selectedClass}
                    </td>
                    <td className="py-3.5 px-5 font-mono text-neutral-600 dark:text-neutral-300 tabular-nums">
                      {entry.quizzesCompleted}
                    </td>
                    <td className="py-3.5 px-5 font-mono text-neutral-600 dark:text-neutral-300 tabular-nums">
                      {entry.bestScore}
                    </td>
                    <td className="py-3.5 px-5 font-mono font-bold text-[#E8771F] text-right tabular-nums">
                      {entry.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
