import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Flame,
  MapPin,
  Play,
  QrCode,
  Radio,
  RefreshCw,
  ShieldCheck,
  Trophy,
  Users
} from 'lucide-react';
import { fetchCatalog, fetchLeaderboard, resolveVenueTarget, startQuiz } from '../api/quizApi';
import { fetchFirestoreLeaderboard } from '../services/firestoreQuizStore';
import { CatalogResponse, LeaderboardEntry } from '../types';
import { CategoryIcon } from '../components/CategoryIcon';
import { useAuth } from '../context/AuthContext';
import { useSound } from '../context/SoundContext';
import { useLanguage } from '../context/LanguageContext';

const QUICK_ARENA_FALLBACKS = [
  { id: 'fun-entertainment', label: 'Fun & Games' },
  { id: 'general-knowledge', label: 'General Knowledge' },
  { id: 'adventure-park', label: 'Adventure Park' },
  { id: 'agro-tourism', label: 'Agro Tourism' },
  { id: 'resort-hotel', label: 'Resort & Hotel' },
  { id: 'education', label: 'Class 5–10' },
];

export function HubPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, profile, getIdToken } = useAuth();
  const { playClick } = useSound();
  const { t } = useLanguage();

  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [topPlayers, setTopPlayers] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [quickArena, setQuickArena] = useState<string>('fun-entertainment');
  const [launchingQuick, setLaunchingQuick] = useState(false);
  const [quickError, setQuickError] = useState<string | null>(null);

  const venueParam = searchParams.get('venue');

  const loadHubData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [catRes, lbRes, fsLb] = await Promise.all([
        fetchCatalog(),
        fetchLeaderboard({ period: 'all-time', classLevel: 'all' }).catch(() => ({ entries: [] as LeaderboardEntry[] })),
        fetchFirestoreLeaderboard(10).catch(() => [] as LeaderboardEntry[])
      ]);
      setCatalog(catRes);

      const mergedMap = new Map<string, LeaderboardEntry>();
      for (const e of [...(lbRes.entries || []), ...fsLb]) {
        const prev = mergedMap.get(e.uid);
        if (!prev || e.totalPoints > prev.totalPoints) {
          mergedMap.set(e.uid, e);
        }
      }
      const ranked = Array.from(mergedMap.values())
        .sort((a, b) => (b.points - a.points) || (b.bestScore - a.bestScore))
        .slice(0, 6)
        .map((e, idx) => ({ ...e, rank: idx + 1 }));
      setTopPlayers(ranked);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : t('hub.loadError'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    document.title = 'Quiz Arena – Starline Adventures | Learn. Play. Explore. Win.';
    void loadHubData();
  }, [loadHubData]);

  // Direct Venue QR deep-link: /quiz-arena/?venue=resort1 opens right into the matched arena
  useEffect(() => {
    if (!venueParam) return;
    const venues = catalog?.venues || [];
    const target = resolveVenueTarget(venueParam, venues);
    // Wait for catalog only if the param is not a built-in alias so custom venue slugs resolve accurately
    const isKnownBuiltIn = Boolean(target.venue) || ['resort1', 'resort', 'agro1', 'agro', 'park1', 'adventure1', 'school1', 'school'].includes(venueParam.trim().toLowerCase());
    if (catalog || isKnownBuiltIn) {
      navigate(`/${target.categorySlug}?venue=${encodeURIComponent(target.venueId)}`, { replace: true });
    }
  }, [venueParam, catalog, navigate]);

  const handleQuickPlay = async (arenaOverride?: string) => {
    playClick();
    setLaunchingQuick(true);
    setQuickError(null);
    const chosenArena = arenaOverride || quickArena || 'fun-entertainment';
    try {
      const token = user ? await getIdToken() : null;
      const session = await startQuiz(
        {
          category: chosenArena,
          classLevel: chosenArena === 'education' ? (profile?.selectedClass || 8) : undefined,
          mode: 'timed',
          count: 10
        },
        token
      );
      try {
        sessionStorage.setItem('starline_active_quiz', JSON.stringify(session));
      } catch {}
      navigate('/play', { state: { session } });
    } catch (err) {
      setQuickError(err instanceof Error ? err.message : t('hub.loadError'));
    } finally {
      setLaunchingQuick(false);
    }
  };

  if (venueParam) {
    return (
      <div className="max-w-lg mx-auto py-16 text-center space-y-4" role="status" aria-live="polite">
        <div className="w-12 h-12 rounded-full border-4 border-[#B84B06] border-t-transparent animate-spin mx-auto" />
        <p className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white">
          {t('common.loading')}
        </p>
      </div>
    );
  }

  const categories = catalog?.categories || [];
  const eduClasses = catalog?.educationClasses || [];
  const venues = catalog?.venues || [];
  const gameModes = catalog?.gameModes || [];
  const tournaments = (catalog?.tournaments || []).slice(0, 2);

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* Kid-Friendly Hero with 1 Big Play Now Button & No-Login Quick Play */}
      <section className="relative overflow-hidden rounded-3xl bg-[#1A1A1A] text-white p-5 sm:p-10 border border-neutral-800 shadow-lg">
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#E8771F]/20 blur-3xl pointer-events-none" />
        <div className="absolute -left-24 -bottom-24 w-72 h-72 rounded-full bg-[#FF4500]/15 blur-3xl pointer-events-none" />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          <div className="lg:col-span-8 space-y-4 sm:space-y-5">
            <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#FDBA74]">
              {t('hub.badge')}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.1]">
              {t('hub.titlePrefix')}{' '}
              <span className="text-[#FB923C]">{t('hub.titleHighlight')}</span>
            </h1>

            <p className="text-sm sm:text-lg text-neutral-200 max-w-2xl leading-relaxed">
              {t('hub.subtitle', { count: (catalog?.totalQuestions || 1100).toLocaleString() })}
            </p>

            {/* Quick Play Arena Picker */}
            <div className="space-y-2 pt-1">
              <div className="text-xs font-semibold text-neutral-300">
                {t('hub.quickPickLabel')}
              </div>
              <div className="flex flex-wrap gap-2">
                {(categories.length > 0
                  ? categories.map((c) => ({ id: c.id, label: c.name.replace(' Arena', '') }))
                  : QUICK_ARENA_FALLBACKS
                ).map((item) => {
                  const active = quickArena === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        playClick();
                        setQuickArena(item.id);
                      }}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FFEBD6] text-[#1A1A1A] border-[#FFEBD6]'
                          : 'bg-white/10 text-neutral-100 border-white/20 hover:border-[#FB923C]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary Play Now CTA + Secondary Modes */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 pt-1">
              <button
                type="button"
                disabled={launchingQuick}
                onClick={() => void handleQuickPlay()}
                className="w-full sm:w-auto min-h-[56px] inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-2xl bg-[#E8771F] hover:bg-[#FF5A1F] text-[#1A1A1A] font-display font-extrabold text-lg transition-transform active:scale-[0.99] shadow-lg cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>{launchingQuick ? t('hub.startingQuick') : t('hub.playNow')}</span>
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to="/multiplayer"
                  onClick={() => playClick()}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-colors border border-white/20"
                >
                  <Radio className="w-4 h-4 text-[#FDBA74]" />
                  {t('hub.joinMultiplayer')}
                </Link>
                <Link
                  to="/venues"
                  onClick={() => playClick()}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#FDBA74] hover:text-white font-semibold text-sm border border-white/15"
                >
                  <QrCode className="w-4 h-4" />
                  {t('hub.qrMode')}
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-300 font-medium pt-1">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{t('hub.quickPlayHint')} · {t('hub.privacyBanner')}</span>
            </div>

            {quickError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-950/70 border border-red-400/50 text-xs text-red-100 flex items-center justify-between gap-2"
              >
                <span>{quickError}</span>
                <button
                  type="button"
                  onClick={() => void handleQuickPlay()}
                  className="min-h-[40px] px-3 py-1 rounded-lg bg-white text-[#1A1A1A] font-bold shrink-0 cursor-pointer"
                >
                  {t('common.retry')}
                </button>
              </div>
            )}
          </div>

          {/* Key Platform Metrics */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
              <div className="text-xs font-semibold text-neutral-300">Verified Bank</div>
              <div className="mt-1 font-mono text-2xl sm:text-3xl font-bold text-[#FB923C] tabular-nums">
                {catalog?.totalQuestions || 1100}
              </div>
              <div className="mt-1 text-xs text-neutral-200">{t('hub.questionsCount', { count: '' }).trim()}</div>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
              <div className="text-xs font-semibold text-neutral-300">Gaming Zones</div>
              <div className="mt-1 font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
                {categories.length || 6}
              </div>
              <div className="mt-1 text-xs text-neutral-200">Ages 5–13 &amp; Family</div>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
              <div className="text-xs font-semibold text-neutral-300">Daily Challenge</div>
              <div className="mt-1 font-mono text-lg sm:text-xl font-bold text-emerald-300 tabular-nums">
                {catalog?.dailyDateKey || 'IST Live'}
              </div>
              <div className="mt-1 text-xs text-neutral-200">
                {profile?.dailyStreak ? `${profile.dailyStreak}-Day Streak` : 'Midnight IST'}
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
              <div className="text-xs font-semibold text-neutral-300">
                Your Points
              </div>
              <div className="mt-1 font-mono text-2xl sm:text-3xl font-bold text-[#FDBA74] tabular-nums">
                {profile?.totalPoints ?? 0}
              </div>
              <div className="mt-1 text-xs text-neutral-200">
                {profile?.quizzesCompleted ?? 0} Games
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Friendly Load Error Banner with Retry */}
      {loadError && (
        <div
          role="alert"
          className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-display font-bold text-base text-red-900 dark:text-red-100">
                {t('hub.loadError')}
              </p>
              <p className="text-xs text-red-700 dark:text-red-300 mt-0.5">{loadError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void loadHubData()}
            className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-sm font-bold cursor-pointer shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
            {t('hub.retry')}
          </button>
        </div>
      )}

      {/* 6 Major Gaming Arenas: Large Icons, Short Descriptions & Question Counts */}
      <section aria-labelledby="arenas-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div>
            <h2 id="arenas-heading" className="font-display text-2xl sm:text-3xl font-bold text-[#1A1A1A] dark:text-white">
              {t('hub.arenasHeading')}
            </h2>
            <p className="text-sm text-neutral-700 dark:text-neutral-300 mt-1">
              {t('hub.arenasSub')}
            </p>
          </div>
          <Link
            to="/leaderboard"
            className="min-h-[48px] text-sm font-bold text-[#B84B06] dark:text-[#FB923C] hover:underline inline-flex items-center gap-1"
          >
            {t('hub.fullLeaderboard')}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-72 rounded-2xl bg-neutral-200/70 dark:bg-neutral-800/60 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map((cat) => {
              const shortDescKey = `arena.short.${cat.id}`;
              const translatedShort = t(shortDescKey);
              const shortDesc = translatedShort !== shortDescKey ? translatedShort : cat.description;

              return (
                <Link
                  key={cat.id}
                  to={`/${cat.slug}`}
                  onClick={() => playClick()}
                  aria-label={`${cat.name} — ${t('hub.questionsCount', { count: cat.questionCount })}`}
                  className={`group rounded-2xl border-2 overflow-hidden transition-all flex flex-col justify-between bg-white dark:bg-[#222222] ${
                    cat.published
                      ? 'border-neutral-200 dark:border-neutral-800 hover:border-[#B84B06] dark:hover:border-[#FB923C] hover:shadow-md'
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
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10 pointer-events-none" />
                        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                          <div
                            className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg border-2 border-white/25"
                            style={{ backgroundColor: cat.accentColor || '#B84B06' }}
                          >
                            <CategoryIcon iconName={cat.icon} className="w-7 h-7" />
                          </div>
                          <span className="font-mono text-xs font-bold bg-black/75 px-3 py-1.5 rounded-lg tabular-nums border border-white/15">
                            {t('hub.questionsCount', { count: cat.questionCount })}
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="p-5">
                      <div className="text-xs font-bold text-[#B84B06] dark:text-[#FDBA74]">
                        {cat.tagline}
                      </div>
                      <h3 className="mt-1 font-display text-xl font-bold text-[#1A1A1A] dark:text-white group-hover:text-[#B84B06] dark:group-hover:text-[#FDBA74] transition-colors">
                        {cat.name}
                      </h3>
                      <p className="mt-1.5 text-sm text-neutral-700 dark:text-neutral-200 leading-relaxed">
                        {shortDesc}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 min-h-[52px] border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-sm font-bold">
                    <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300 truncate max-w-[180px]">
                      {cat.subtopics.slice(0, 2).join(' · ')}
                    </span>
                    <span className="text-[#B84B06] dark:text-[#FB923C] inline-flex items-center gap-1.5 shrink-0">
                      {cat.published ? t('hub.enterArena') : t('hub.paused')}
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Interactive Game Modes Showcase */}
      <section className="rounded-3xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white">
              {t('hub.modesHeading')}
            </h2>
            <p className="text-sm text-neutral-700 dark:text-neutral-300 mt-1">
              Practice, Timed, 12s Rapid Fire, Picture Quizzes, Family pass-and-play &amp; Live Multiplayer.
            </p>
          </div>
          <Link to="/tournaments" className="min-h-[48px] text-sm font-bold text-[#B84B06] dark:text-[#FB923C] hover:underline inline-flex items-center gap-1">
            {t('nav.tournaments')}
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
                className="min-h-[120px] rounded-2xl border border-neutral-200 dark:border-neutral-800 hover:border-[#B84B06] dark:hover:border-[#FB923C] p-4 transition-colors flex flex-col justify-between bg-neutral-50/80 dark:bg-[#1A1A1A]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-base text-[#1A1A1A] dark:text-white">
                      {gm.name}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#B84B06] dark:text-[#FB923C] tabular-nums">
                      {gm.timed ? `${gm.defaultSecondsPerQuestion}s/Q` : 'Untimed'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed">
                    {gm.description}
                  </p>
                </div>
                <div className="mt-3 text-xs font-bold text-[#B84B06] dark:text-[#FB923C] inline-flex items-center gap-1">
                  {t('hub.playNow')} <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Education Arena Quick Launcher */}
      <section className="rounded-3xl bg-[#FFEBD6]/65 dark:bg-[#222222] border border-[#E8771F]/30 dark:border-neutral-800 p-5 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9A3D04] dark:text-[#FDBA74]">
              <BookOpen className="w-4 h-4" />
              Maharashtra State Board · CBSE Ready
            </div>
            <h2 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white mt-1">
              {t('hub.eduHeading')}
            </h2>
            <p className="text-sm text-neutral-800 dark:text-neutral-300 mt-1">
              {t('hub.eduSub')}
            </p>
          </div>
          <Link
            to="/education"
            className="min-h-[48px] inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1A1A1A] dark:bg-[#B84B06] text-white text-sm font-bold hover:bg-[#B84B06] transition-colors shrink-0 self-start"
          >
            {t('hub.enterArena')}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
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
              className="min-h-[88px] rounded-2xl bg-white dark:bg-[#1A1A1A] border border-neutral-200 dark:border-neutral-800 hover:border-[#B84B06] p-4 transition-all group flex flex-col justify-center"
            >
              <div className="font-display text-lg font-extrabold text-[#1A1A1A] dark:text-white group-hover:text-[#B84B06] dark:group-hover:text-[#FDBA74]">
                {item.label}
              </div>
              <div className="mt-1 font-mono text-xs font-bold text-[#B84B06] dark:text-[#FB923C] tabular-nums">
                {t('hub.questionsCount', { count: item.totalQuestions })}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Partner Venues & QR Play Strip */}
      {venues.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#B84B06] dark:text-[#FDBA74] flex items-center gap-1.5">
                <QrCode className="w-4 h-4" />
                {t('hub.qrMode')}
              </div>
              <h2 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white mt-1">
                {t('hub.venuesHeading')}
              </h2>
            </div>
            <Link to="/venues" className="min-h-[48px] text-sm font-bold text-[#B84B06] dark:text-[#FB923C] hover:underline inline-flex items-center gap-1">
              {t('nav.venues')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {venues.map((v) => (
              <Link
                key={v.id}
                to={`/venue/${v.slug}`}
                className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 hover:border-[#B84B06] p-5 transition-all flex flex-col justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={v.logoUrl}
                    alt={v.name}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover border border-neutral-200 dark:border-neutral-700 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#B84B06] dark:text-[#FDBA74]">
                      {v.type.replace('-', ' ')}
                    </div>
                    <h3 className="font-display font-bold text-base text-[#1A1A1A] dark:text-white truncate">
                      {v.name}
                    </h3>
                  </div>
                </div>
                <div className="text-xs text-neutral-600 dark:text-neutral-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-[#B84B06] dark:text-[#FB923C]" />
                  <span className="truncate">{v.location}</span>
                </div>
                <div className="text-xs font-bold text-[#B84B06] dark:text-[#FB923C] flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-neutral-800">
                  <span>{t('hub.openPortal')}</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Bottom Split: Live Top Leaderboard + Live Tournaments & Fair Play */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <Trophy className="w-5 h-5 text-[#B84B06] dark:text-[#FB923C]" />
              <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
                {t('hub.champions')}
              </h2>
            </div>
            <Link to="/leaderboard" className="min-h-[44px] inline-flex items-center text-xs font-bold text-[#B84B06] dark:text-[#FB923C] hover:underline">
              {t('hub.fullLeaderboard')} →
            </Link>
          </div>

          {topPlayers.length === 0 ? (
            <div className="py-8 text-center rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-dashed border-neutral-200 dark:border-neutral-800 px-4">
              <Users className="w-8 h-8 text-[#B84B06] dark:text-[#FB923C] mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#1A1A1A] dark:text-white">
                Be the First Verified Champion
              </p>
              <p className="text-xs text-neutral-600 dark:text-neutral-300 mt-1">
                Complete any quiz or multiplayer match to record verified points on the live board.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {topPlayers.map((entry) => (
                <div key={entry.uid} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-8 h-8 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                      entry.rank === 1
                        ? 'bg-[#B84B06] text-white'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200'
                    }`}>
                      #{entry.rank}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#1A1A1A] dark:text-white truncate">
                        {entry.displayName}
                      </div>
                      <div className="text-xs text-neutral-600 dark:text-neutral-400 truncate">
                        {entry.schoolName ? `${entry.schoolName} · ` : ''}Class {entry.selectedClass} · {entry.quizzesCompleted} quizzes
                      </div>
                    </div>
                  </div>
                  <div className="font-mono text-sm font-bold text-[#B84B06] dark:text-[#FB923C] tabular-nums shrink-0">
                    {entry.points} pts
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-[#B84B06] dark:text-[#FB923C]" />
                <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
                  {t('hub.tournamentsTitle')}
                </h2>
              </div>
              <Link to="/tournaments" className="min-h-[44px] inline-flex items-center text-xs font-bold text-[#B84B06] dark:text-[#FB923C] hover:underline">
                {t('nav.tournaments')} →
              </Link>
            </div>

            {tournaments.length > 0 && (
              <div className="space-y-2.5 mb-4">
                {tournaments.map((tour) => (
                  <Link
                    key={tour.id}
                    to="/tournaments"
                    className="block p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-[#B84B06] transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#B84B06] dark:text-[#FB923C] uppercase">{tour.status}</span>
                      <span className="font-mono text-neutral-600 dark:text-neutral-300 tabular-nums">{tour.questionCount} Qs</span>
                    </div>
                    <div className="font-display font-bold text-sm text-[#1A1A1A] dark:text-white mt-0.5">
                      {tour.title}
                    </div>
                  </Link>
                ))}
              </div>
            )}

            <ul className="space-y-2.5 text-xs text-neutral-700 dark:text-neutral-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#B84B06] dark:text-[#FB923C] mt-0.5 shrink-0" />
                <span>Server-locked sessions &amp; WebSocket timing prevent score tampering.</span>
              </li>
              <li className="flex items-start gap-2">
                <Calendar className="w-4 h-4 text-[#B84B06] dark:text-[#FB923C] mt-0.5 shrink-0" />
                <span>Build Daily IST Streaks and earn 8 verified achievement badges.</span>
              </li>
            </ul>
          </div>

          <Link
            to="/profile"
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-[#B84B06] text-[#B84B06] dark:border-[#FB923C] dark:text-[#FB923C] hover:bg-[#B84B06] hover:text-white dark:hover:bg-[#FB923C] dark:hover:text-[#1A1A1A] font-bold text-sm transition-colors"
          >
            <Award className="w-4 h-4" />
            {user ? 'View My Badges & Streaks' : t('nav.signIn')}
          </Link>
        </div>
      </section>
    </div>
  );
}
