import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Flame,
  MapPin,
  QrCode,
  Radio,
  Trophy,
  Users,
  Zap
} from 'lucide-react';
import { fetchCatalog, fetchLeaderboard, startQuiz } from '../api/quizApi';
import { CatalogResponse, LeaderboardEntry } from '../types';
import { CategoryIcon } from '../components/CategoryIcon';
import { useAuth } from '../context/AuthContext';
import { useSound } from '../context/SoundContext';

export function HubPage() {
  const navigate = useNavigate();
  const { user, profile, getIdToken } = useAuth();
  const { playClick } = useSound();
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [topPlayers, setTopPlayers] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [launchingDaily, setLaunchingDaily] = useState(false);

  useEffect(() => {
    document.title = 'Quiz Arena – Starline Adventures | Learn. Play. Explore. Win.';
    let active = true;
    Promise.all([
      fetchCatalog(),
      fetchLeaderboard({ period: 'all-time', classLevel: 'all' })
    ])
      .then(([catRes, lbRes]) => {
        if (!active) return;
        setCatalog(catRes);
        setTopPlayers((lbRes.entries || []).slice(0, 6));
      })
      .catch((err) => console.error(err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleQuickDailyChallenge = async () => {
    playClick();
    setLaunchingDaily(true);
    try {
      const token = user ? await getIdToken() : null;
      const session = await startQuiz(
        {
          category: 'general-knowledge',
          mode: 'daily-challenge',
          count: 10
        },
        token
      );
      try {
        sessionStorage.setItem('starline_active_quiz', JSON.stringify(session));
      } catch {}
      navigate('/play', { state: { session } });
    } catch (err) {
      console.error(err);
      navigate('/general-knowledge');
    } finally {
      setLaunchingDaily(false);
    }
  };

  const categories = catalog?.categories || [];
  const eduClasses = catalog?.educationClasses || [];
  const venues = catalog?.venues || [];
  const gameModes = catalog?.gameModes || [];
  const tournaments = (catalog?.tournaments || []).slice(0, 2);

  return (
    <div className="space-y-14">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-[#1A1A1A] text-white p-6 sm:p-10 lg:p-12 border border-neutral-800 shadow-lg">
        <div className="absolute -right-24 -top-24 w-80 h-80 rounded-full bg-[#E8771F]/20 blur-3xl pointer-events-none" />
        <div className="absolute -left-24 -bottom-24 w-72 h-72 rounded-full bg-[#FF4500]/15 blur-3xl pointer-events-none" />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFEBD6]">
              Starline Adventures · Learn. Play. Explore. Win.
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
              One Arena for <span className="text-[#E8771F]">Schools, Resorts, Agro Parks</span> &amp; Live Trivia
            </h1>
            <p className="text-base sm:text-lg text-neutral-300 max-w-2xl">
              Explore {catalog?.totalQuestions || 1100} verified questions across 6 specialized arenas—from Class 5–10 syllabus battles and resort family quizzes to real-time WebSocket multiplayer rooms.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                disabled={launchingDaily}
                onClick={() => void handleQuickDailyChallenge()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] text-white font-semibold text-sm sm:text-base transition-colors shadow-md cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                {launchingDaily ? 'Starting Daily...' : 'Play Today’s Daily Challenge'}
              </button>
              <Link
                to="/multiplayer"
                onClick={() => playClick()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm sm:text-base transition-colors border border-white/15"
              >
                <Radio className="w-4 h-4 text-[#FFEBD6]" />
                Join Live Multiplayer
              </Link>
              <Link
                to="/venues"
                onClick={() => playClick()}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-[#FFEBD6] hover:text-white font-semibold text-sm underline underline-offset-4"
              >
                Resort &amp; Park QR Mode
              </Link>
            </div>
          </div>

          {/* Key Platform Metrics */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="text-xs font-semibold text-neutral-400">Verified Bank</div>
              <div className="mt-1 font-mono text-2xl sm:text-3xl font-bold text-[#E8771F] tabular-nums">
                {catalog?.totalQuestions || 1100}
              </div>
              <div className="mt-1 text-xs text-neutral-300">Questions Active</div>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="text-xs font-semibold text-neutral-400">Gaming Zones</div>
              <div className="mt-1 font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
                {categories.length || 6}
              </div>
              <div className="mt-1 text-xs text-neutral-300">All Ages &amp; Venues</div>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="text-xs font-semibold text-neutral-400">Daily Challenge</div>
              <div className="mt-1 font-mono text-lg sm:text-xl font-bold text-emerald-400 tabular-nums">
                {catalog?.dailyDateKey || 'IST Live'}
              </div>
              <div className="mt-1 text-xs text-neutral-300">
                {profile?.dailyStreak ? `${profile.dailyStreak}-Day Streak` : 'Refreshes Midnight IST'}
              </div>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="text-xs font-semibold text-neutral-400">
                {profile ? 'Your Points' : 'Guest Quick Play'}
              </div>
              <div className="mt-1 font-mono text-2xl sm:text-3xl font-bold text-[#FFEBD6] tabular-nums">
                {profile ? profile.totalPoints : 'Free'}
              </div>
              <div className="mt-1 text-xs text-neutral-300">
                {profile ? `${profile.quizzesCompleted} Verified Games` : 'No Sign-Up Needed'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Major Gaming Zones */}
      <section aria-labelledby="arenas-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h2 id="arenas-heading" className="font-display text-2xl sm:text-3xl font-bold text-[#1A1A1A] dark:text-white">
              Six Specialized Gaming Arenas
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
              From school classrooms and agro-tourism orchards to adventure parks and luxury resorts.
            </p>
          </div>
          <Link to="/leaderboard" className="text-sm font-semibold text-[#E8771F] hover:text-[#FF4500] inline-flex items-center gap-1">
            Global &amp; Venue Rankings
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-64 rounded-2xl bg-neutral-100 dark:bg-neutral-800/60 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/${cat.slug}`}
                onClick={() => playClick()}
                className={`group rounded-2xl border overflow-hidden transition-all flex flex-col justify-between bg-white dark:bg-[#222222] ${
                  cat.published
                    ? 'border-neutral-200 dark:border-neutral-800 hover:border-[#E8771F] hover:shadow-md'
                    : 'border-neutral-200 dark:border-neutral-800 opacity-65'
                }`}
              >
                <div>
                  {cat.heroImage && (
                    <div className="aspect-video w-full overflow-hidden relative bg-neutral-900">
                      <img
                        src={cat.heroImage}
                        alt={cat.heroImageAlt || `${cat.name} – Quiz Arena`}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (img.dataset.fallbackApplied === 'true') return;
                          img.dataset.fallbackApplied = 'true';
                          if (cat.fallbackImage) {
                            img.src = cat.fallbackImage;
                          }
                        }}
                        className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10 pointer-events-none" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md"
                          style={{ backgroundColor: cat.accentColor || '#E8771F' }}
                        >
                          <CategoryIcon iconName={cat.icon} className="w-5 h-5" />
                        </div>
                        <span className="font-mono text-xs font-bold bg-black/65 backdrop-blur-xs px-2.5 py-1 rounded-md tabular-nums">
                          {cat.questionCount} Qs
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="p-5">
                    <div className="text-xs font-semibold text-[#E8771F]">
                      {cat.tagline}
                    </div>
                    <h3 className="mt-1 font-display text-xl font-bold text-[#1A1A1A] dark:text-white group-hover:text-[#E8771F] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed line-clamp-3">
                      {cat.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs font-semibold">
                  <span className="text-neutral-500 dark:text-neutral-400 truncate max-w-[205px]">
                    {cat.subtopics.slice(0, 3).join(' · ')}
                  </span>
                  <span className="text-[#E8771F] inline-flex items-center gap-1 shrink-0">
                    {cat.published ? 'Enter Arena' : 'Paused'}
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Interactive Game Modes Showcase */}
      <section className="rounded-3xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white">
              Nine Ways to Play &amp; Compete
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
              Switch between relaxed syllabus practice, 12-second Rapid Fire blitzes, Family pass-and-play, or live multiplayer rooms.
            </p>
          </div>
          <Link to="/tournaments" className="text-sm font-semibold text-[#E8771F] hover:underline inline-flex items-center gap-1">
            View Active Tournaments
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {gameModes.map((gm) => {
            const target =
              gm.id === 'multiplayer'
                ? '/multiplayer'
                : gm.id === 'tournament'
                ? '/tournaments'
                : gm.id === 'full'
                ? '/education'
                : `/fun-entertainment?mode=${gm.id}`;
            return (
              <Link
                key={gm.id}
                to={target}
                className="rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-[#E8771F] p-4 transition-colors flex flex-col justify-between bg-neutral-50/70 dark:bg-[#1A1A1A]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-base text-[#1A1A1A] dark:text-white">
                      {gm.name}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#E8771F] tabular-nums">
                      {gm.timed ? `${gm.defaultSecondsPerQuestion}s/Q` : 'Untimed'}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mt-0.5">
                    {gm.tagline}
                  </div>
                  <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                    {gm.description}
                  </p>
                </div>
                <div className="mt-3 text-xs font-bold text-[#E8771F] inline-flex items-center gap-1">
                  Launch {gm.name} <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Education Arena Quick Launcher */}
      <section className="rounded-3xl bg-[#FFEBD6]/55 dark:bg-[#222222] border border-[#E8771F]/25 dark:border-neutral-800 p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E8771F]">
              <BookOpen className="w-4 h-4" />
              Maharashtra State Board · CBSE Extensible
            </div>
            <h2 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white mt-1">
              Education Arena: Classes 5 to 10
            </h2>
            <p className="text-sm text-neutral-700 dark:text-neutral-300 mt-1">
              100 verified syllabus questions per class across Maths, Science, EVS, History, Geography, Civics, English &amp; Computer Science.
            </p>
          </div>
          <Link
            to="/education"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1A1A1A] dark:bg-[#E8771F] text-white text-sm font-semibold hover:bg-[#E8771F] transition-colors shrink-0 self-start"
          >
            Customize Subject &amp; Difficulty
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {(eduClasses.length > 0
            ? eduClasses
            : [5, 6, 7, 8, 9, 10].map((cls) => ({
                classLevel: cls,
                label: `Class ${cls}`,
                totalQuestions: 100,
                published: true,
                subjects: {}
              }))
          ).map((item) => (
            <Link
              key={item.classLevel}
              to={`/education?class=${item.classLevel}`}
              className="rounded-2xl bg-white dark:bg-[#1A1A1A] border border-neutral-200 dark:border-neutral-800 hover:border-[#E8771F] p-4 transition-all group"
            >
              <div className="font-display text-lg font-extrabold text-[#1A1A1A] dark:text-white group-hover:text-[#E8771F]">
                {item.label}
              </div>
              <div className="mt-1 font-mono text-xs font-semibold text-[#E8771F] tabular-nums">
                {item.totalQuestions} Questions
              </div>
              <div className="mt-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                {Object.keys(item.subjects || {}).length || 6} Subjects
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Partner Venues & QR Play Strip */}
      {venues.length > 0 && (
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#E8771F] flex items-center gap-1.5">
                <QrCode className="w-4 h-4" />
                Venue QR Play Mode
              </div>
              <h2 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white mt-1">
                Play at Starline Partner Resorts, Farms &amp; Parks
              </h2>
            </div>
            <Link to="/venues" className="text-sm font-semibold text-[#E8771F] hover:underline inline-flex items-center gap-1">
              Explore All Partner Venues <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {venues.map((v) => (
              <Link
                key={v.id}
                to={`/venue/${v.slug}`}
                className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 hover:border-[#E8771F] p-5 transition-all flex flex-col justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={v.logoUrl}
                    alt={v.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover border border-neutral-200 dark:border-neutral-700 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#E8771F]">
                      {v.type.replace('-', ' ')}
                    </div>
                    <h3 className="font-display font-bold text-base text-[#1A1A1A] dark:text-white truncate">
                      {v.name}
                    </h3>
                  </div>
                </div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-[#E8771F]" />
                  <span className="truncate">{v.location}</span>
                </div>
                <div className="text-xs font-bold text-[#E8771F] flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-neutral-800">
                  <span>Open Venue Portal &amp; QR</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Bottom Split: Live Top Leaderboard + Live Tournaments & Fair Play */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <Trophy className="w-5 h-5 text-[#E8771F]" />
              <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
                All-Time Champions
              </h2>
            </div>
            <Link to="/leaderboard" className="text-xs font-semibold text-[#E8771F] hover:underline">
              Full Leaderboard →
            </Link>
          </div>

          {topPlayers.length === 0 ? (
            <div className="py-8 text-center rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-dashed border-neutral-200 dark:border-neutral-800 px-4">
              <Users className="w-8 h-8 text-[#E8771F] mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#1A1A1A] dark:text-white">
                Be the First Verified Champion
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                Play any quiz as a guest or sign in to record verified points on the live board.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {topPlayers.map((entry) => (
                <div key={entry.uid} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                      entry.rank === 1
                        ? 'bg-[#E8771F] text-white'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200'
                    }`}>
                      #{entry.rank}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#1A1A1A] dark:text-white truncate">
                        {entry.displayName}
                      </div>
                      <div className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                        {entry.schoolName ? `${entry.schoolName} · ` : ''}Class {entry.selectedClass} · {entry.quizzesCompleted} quizzes
                      </div>
                    </div>
                  </div>
                  <div className="font-mono text-sm font-bold text-[#E8771F] tabular-nums shrink-0">
                    {entry.points} pts
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-[#FF4500]" />
                <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
                  Active Tournaments &amp; Fair Play
                </h2>
              </div>
              <Link to="/tournaments" className="text-xs font-semibold text-[#E8771F] hover:underline">
                All Cups →
              </Link>
            </div>

            {tournaments.length > 0 && (
              <div className="space-y-2.5 mb-4">
                {tournaments.map((t) => (
                  <Link
                    key={t.id}
                    to="/tournaments"
                    className="block p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-[#E8771F] transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#E8771F] uppercase">{t.status}</span>
                      <span className="font-mono text-neutral-500 tabular-nums">{t.questionCount} Qs</span>
                    </div>
                    <div className="font-display font-bold text-sm text-[#1A1A1A] dark:text-white mt-0.5">
                      {t.title}
                    </div>
                  </Link>
                ))}
              </div>
            )}

            <ul className="space-y-2.5 text-xs text-neutral-600 dark:text-neutral-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#E8771F] mt-0.5 shrink-0" />
                <span>Server-locked sessions &amp; WebSocket timing prevent score tampering.</span>
              </li>
              <li className="flex items-start gap-2">
                <Calendar className="w-4 h-4 text-[#E8771F] mt-0.5 shrink-0" />
                <span>Build Daily IST Streaks and earn 8 verified achievement badges.</span>
              </li>
            </ul>
          </div>

          <Link
            to="/profile"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E8771F] text-[#E8771F] hover:bg-[#E8771F] hover:text-white font-semibold text-sm transition-colors"
          >
            <Award className="w-4 h-4" />
            {user ? 'View My Badges & Streaks' : 'Sign In for Streaks & Badges'}
          </Link>
        </div>
      </section>
    </div>
  );
}
