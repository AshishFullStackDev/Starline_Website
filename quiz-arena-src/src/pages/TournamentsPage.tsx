import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, ChevronDown, ChevronUp, Play, Trophy, Users } from 'lucide-react';
import { fetchTournaments, startQuiz } from '../api/quizApi';
import { TournamentMeta } from '../types';
import { useAuth } from '../context/AuthContext';
import { useSound } from '../context/SoundContext';

export function TournamentsPage() {
  const navigate = useNavigate();
  const { user, getIdToken } = useAuth();
  const { playClick } = useSound();

  const [tournaments, setTournaments] = useState<TournamentMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [guestName, setGuestName] = useState('');
  const [enteringId, setEnteringId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Tournaments & Competitions | Quiz Arena – Starline Adventures';
    fetchTournaments()
      .then((res) => setTournaments(res.tournaments || []))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load tournaments'))
      .finally(() => setLoading(false));
  }, []);

  const handleEnterTournament = async (t: TournamentMeta) => {
    playClick();
    setError(null);
    setEnteringId(t.id);
    try {
      const token = user ? await getIdToken() : null;
      const session = await startQuiz(
        {
          category: t.category,
          mode: 'tournament',
          tournamentId: t.id,
          venueId: t.venueId || undefined,
          count: t.questionCount,
          guestName: guestName.trim() || undefined
        },
        token
      );
      try {
        sessionStorage.setItem('starline_active_quiz', JSON.stringify(session));
      } catch {}
      navigate('/play', { state: { session } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to enter tournament.');
    } finally {
      setEnteringId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <section className="rounded-3xl bg-[#1A1A1A] text-white p-6 sm:p-10 border border-neutral-800">
        <div className="text-xs font-bold uppercase tracking-wider text-[#FFEBD6] flex items-center gap-1.5">
          <Trophy className="w-4 h-4 text-[#E8771F]" />
          Organized Championships
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold mt-2">
          Starline Quiz Arena Tournaments
        </h1>
        <p className="text-sm sm:text-base text-neutral-300 mt-2 max-w-2xl">
          Compete in curated school, agro-tourism, resort family, and coastal adventure championships ranked by verified accuracy and completion speed.
        </p>

        {!user && (
          <div className="mt-5 max-w-sm">
            <label htmlFor="trn-guest-name" className="block text-xs font-bold text-[#FFEBD6] mb-1">
              Competitor Name (Guest or Signed In)
            </label>
            <input
              id="trn-guest-name"
              type="text"
              maxLength={32}
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="e.g., Rohan Kulkarni"
              className="w-full rounded-xl border border-neutral-700 bg-white/10 px-4 py-2 text-sm text-white placeholder:text-neutral-400"
            />
          </div>
        )}
      </section>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-44 rounded-2xl bg-neutral-100 dark:bg-neutral-800 animate-pulse" />
          ))}
        </div>
      ) : tournaments.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-10 text-center">
          <p className="text-sm text-neutral-500">No active tournaments published yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tournaments.map((t) => {
            const expanded = expandedId === t.id;
            const standings = t.leaderboard || [];
            return (
              <div
                key={t.id}
                className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#E8771F] flex items-center gap-2">
                      <span>{t.status}</span>
                      <span>·</span>
                      <span>{t.category}</span>
                      {t.venueId && (
                        <>
                          <span>·</span>
                          <Link to={`/venue/${t.venueId}`} className="underline">Venue Cup</Link>
                        </>
                      )}
                    </div>
                    <h2 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white">
                      {t.title}
                    </h2>
                    <p className="text-sm text-neutral-600 dark:text-neutral-300 max-w-2xl">
                      {t.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-mono text-neutral-500 dark:text-neutral-400">
                      <span>{t.questionCount} Questions</span>
                      <span>{t.secondsPerQuestion}s / Q</span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#E8771F]" />
                        {t.participantCount || standings.length} Participants
                      </span>
                      {t.endDate && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> Ends {t.endDate}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : t.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-bold text-[#1A1A1A] dark:text-white cursor-pointer"
                    >
                      Standings ({standings.length})
                      {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    <button
                      type="button"
                      disabled={t.status === 'ended' || enteringId === t.id}
                      onClick={() => void handleEnterTournament(t)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] disabled:opacity-50 text-white text-xs font-bold cursor-pointer shadow-sm"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      {enteringId === t.id ? 'Starting...' : t.status === 'ended' ? 'Ended' : 'Enter Tournament'}
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3">
                      Verified Tournament Leaderboard
                    </h3>
                    {standings.length === 0 ? (
                      <p className="text-xs text-neutral-500">No verified entries recorded yet — be the first challenger!</p>
                    ) : (
                      <div className="divide-y divide-neutral-100 dark:divide-neutral-800 text-sm">
                        {standings.map((row) => (
                          <div key={row.uid} className="py-2 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <span className="font-mono font-bold text-[#E8771F] tabular-nums">#{row.rank}</span>
                              <span className="font-semibold text-[#1A1A1A] dark:text-white">{row.displayName}</span>
                            </div>
                            <div className="font-mono text-xs text-neutral-600 dark:text-neutral-300 tabular-nums">
                              <strong className="text-[#E8771F]">{row.score} pts</strong> · {row.percentage}% · {row.timeTakenSeconds}s
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
