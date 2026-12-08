import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  MapPin,
  Play,
  QrCode,
  RefreshCw,
  Trophy
} from 'lucide-react';
import {
  fetchCatalog,
  fetchVenueDetail,
  fetchVenueQr,
  startQuiz
} from '../api/quizApi';
import {
  LeaderboardEntry,
  QuizCategoryMeta,
  TournamentMeta,
  VenueMeta
} from '../types';
import { useAuth } from '../context/AuthContext';
import { useSound } from '../context/SoundContext';
import { useLanguage } from '../context/LanguageContext';

export function VenuePlayPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user, profile, getIdToken } = useAuth();
  const { playClick } = useSound();
  const { t } = useLanguage();

  const [venue, setVenue] = useState<VenueMeta | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [tournaments, setTournaments] = useState<TournamentMeta[]>([]);
  const [categories, setCategories] = useState<QuizCategoryMeta[]>([]);
  const [qrData, setQrData] = useState<{ svg: string; pngDataUrl: string; targetUrl: string } | null>(null);
  const [guestName, setGuestName] = useState<string>(() => profile?.displayName || '');
  const [loading, setLoading] = useState(true);
  const [startingCat, setStartingCat] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadVenue = useCallback(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    Promise.all([
      fetchVenueDetail(slug),
      fetchCatalog(),
      fetchVenueQr(slug).catch(() => null)
    ])
      .then(([vRes, catRes, qrRes]) => {
        setVenue(vRes.venue);
        setLeaderboard(vRes.leaderboard || []);
        setTournaments(vRes.tournaments || []);
        setCategories(catRes.categories || []);
        if (qrRes) {
          setQrData({ svg: qrRes.svg, pngDataUrl: qrRes.pngDataUrl, targetUrl: qrRes.targetUrl });
        }
        document.title = `${vRes.venue.name} | Quiz Arena – Starline Adventures`;
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Venue not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    loadVenue();
  }, [loadVenue]);

  const handleQuickPlay = async (categoryId: string) => {
    if (!venue) return;
    playClick();
    setStartingCat(categoryId);
    setError(null);
    try {
      const token = user ? await getIdToken() : null;
      const session = await startQuiz(
        {
          category: categoryId,
          classLevel: categoryId === 'education' ? 8 : undefined,
          mode: 'timed',
          count: 10,
          venueId: venue.id,
          guestName: guestName.trim() || undefined
        },
        token
      );
      try {
        sessionStorage.setItem('starline_active_quiz', JSON.stringify(session));
      } catch {}
      navigate('/play', { state: { session } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start venue quiz.');
    } finally {
      setStartingCat(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6" role="status" aria-live="polite">
        <div className="h-48 rounded-3xl bg-neutral-200/70 dark:bg-neutral-800 animate-pulse" />
        <div className="h-64 rounded-2xl bg-neutral-200/70 dark:bg-neutral-800 animate-pulse" />
      </div>
    );
  }

  if (!venue) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-8 text-center space-y-4">
        <p className="text-lg font-bold text-[#1A1A1A] dark:text-white">{error || 'Venue not found.'}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={loadVenue}
            className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B84B06] text-white text-sm font-bold cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" /> {t('common.retry')}
          </button>
          <Link to="/venues" className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-sm font-bold text-[#1A1A1A] dark:text-white">
            <ArrowLeft className="w-4 h-4" /> All Partner Venues
          </Link>
        </div>
      </div>
    );
  }

  const linkedCats = categories.filter((c) => venue.linkedCategories.includes(c.id));

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <Link to="/venues" className="inline-flex items-center gap-1.5 min-h-[48px] text-sm font-bold text-neutral-700 dark:text-neutral-300 hover:text-[#B84B06] dark:hover:text-[#FDBA74] mb-2">
          <ArrowLeft className="w-4 h-4" />
          All Partner Venues
        </Link>

        {/* Branded Venue Hero */}
        <section className="rounded-3xl bg-[#1A1A1A] text-white p-5 sm:p-10 border border-neutral-800">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center gap-4">
                <img
                  src={venue.logoUrl}
                  alt={venue.name}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-2xl object-cover border-2 bg-white shrink-0"
                  style={{ borderColor: venue.accentColor }}
                />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#FDBA74]">
                    {venue.type.replace('-', ' ')} · {t('hub.qrMode')}
                  </div>
                  <h1 className="font-display text-2xl sm:text-4xl font-extrabold mt-0.5">
                    {venue.name}
                  </h1>
                  <div className="text-xs text-neutral-300 flex items-center gap-1.5 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#FB923C]" />
                    {venue.location}
                  </div>
                </div>
              </div>

              <p className="text-sm sm:text-base text-neutral-200 max-w-2xl">
                {venue.welcomeMessage}
              </p>

              {!user && (
                <div className="max-w-sm">
                  <label htmlFor="venue-guest" className="block text-xs font-bold text-[#FDBA74] mb-1">
                    {t('cat.guestNick')}
                  </label>
                  <input
                    id="venue-guest"
                    type="text"
                    maxLength={32}
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={t('cat.guestPlaceholder')}
                    className="w-full min-h-[48px] rounded-xl border border-neutral-700 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-neutral-400"
                  />
                </div>
              )}
            </div>

            {/* Scannable QR Card */}
            {qrData && (
              <div className="lg:col-span-4 rounded-2xl bg-white text-[#1A1A1A] p-4 flex flex-col items-center text-center space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#B84B06] flex items-center gap-1">
                  <QrCode className="w-3.5 h-3.5" /> Scan to Play Here
                </div>
                <div
                  className="w-36 h-36 [&>svg]:w-full [&>svg]:h-full"
                  dangerouslySetInnerHTML={{ __html: qrData.svg }}
                />
                <a
                  href={qrData.pngDataUrl}
                  download={`${venue.slug}-quiz-qr.png`}
                  className="min-h-[48px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1A1A1A] text-white text-xs font-semibold hover:bg-[#B84B06] transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Poster QR (PNG)
                </a>
              </div>
            )}
          </div>
        </section>
      </div>

      {error && (
        <div role="alert" className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-800 dark:text-red-200">
          {error}
        </div>
      )}

      {/* Linked Quick-Play Arenas */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white">
          Quick Play at {venue.name}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {linkedCats.map((cat) => (
            <div
              key={cat.id}
              className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="text-xs font-bold text-[#B84B06] dark:text-[#FDBA74]">{cat.tagline}</div>
                <h3 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white mt-1">
                  {cat.name}
                </h3>
                <p className="text-xs text-neutral-700 dark:text-neutral-300 mt-2">
                  {cat.description}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={startingCat === cat.id}
                  onClick={() => void handleQuickPlay(cat.id)}
                  className="flex-1 min-h-[48px] py-2.5 px-4 rounded-xl bg-[#B84B06] hover:bg-[#9A3D04] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  {startingCat === cat.id ? t('cat.starting') : 'Quick 10Q Game'}
                </button>
                <Link
                  to={`/${cat.slug}?venue=${venue.id}`}
                  className="min-h-[48px] inline-flex items-center px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-bold text-neutral-800 dark:text-neutral-200 hover:border-[#B84B06]"
                >
                  Customize
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Venue Leaderboard & Tournaments */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#B84B06] dark:text-[#FB923C]" />
              Venue Leaderboard
            </h2>
            <Link to="/leaderboard" className="min-h-[44px] inline-flex items-center text-xs font-bold text-[#B84B06] dark:text-[#FB923C] hover:underline">
              {t('hub.fullLeaderboard')} →
            </Link>
          </div>

          {leaderboard.length === 0 ? (
            <p className="text-sm text-neutral-600 dark:text-neutral-300 py-6 text-center">
              No venue scores recorded yet. Complete a quick game above to take #1 at {venue.name}!
            </p>
          ) : (
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {leaderboard.map((row) => (
                <div key={row.uid} className="py-3 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-[#B84B06] dark:text-[#FB923C] tabular-nums">#{row.rank}</span>
                    <span className="font-semibold text-[#1A1A1A] dark:text-white">{row.displayName}</span>
                  </div>
                  <div className="font-mono font-bold text-[#B84B06] dark:text-[#FB923C] tabular-nums">{row.totalPoints} pts</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
            Venue Tournaments
          </h2>
          {tournaments.length === 0 ? (
            <p className="text-sm text-neutral-600 dark:text-neutral-300">No active tournaments at this location yet.</p>
          ) : (
            <div className="space-y-3">
              {tournaments.map((tour) => (
                <Link
                  key={tour.id}
                  to="/tournaments"
                  className="block p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-[#B84B06]"
                >
                  <div className="text-xs font-bold uppercase text-[#B84B06] dark:text-[#FB923C]">{tour.status}</div>
                  <div className="font-display font-bold text-base text-[#1A1A1A] dark:text-white mt-0.5">
                    {tour.title}
                  </div>
                  <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">{tour.questionCount} Qs · {tour.secondsPerQuestion}s/Q</div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
