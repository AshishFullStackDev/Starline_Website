import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Play,
  Clock,
  BookOpen,
  Layers,
  AlertCircle,
  ShieldAlert,
  Users,
  Plus,
  Trash2,
  Radio,
  Gauge,
  QrCode,
  RefreshCw
} from 'lucide-react';
import { fetchCatalog, resolveVenueTarget, startQuiz } from '../api/quizApi';
import { CatalogResponse, DifficultyFilter, QuizMode } from '../types';
import { CategoryIcon } from '../components/CategoryIcon';
import { useAuth } from '../context/AuthContext';
import { useSound } from '../context/SoundContext';
import { useLanguage } from '../context/LanguageContext';

interface CategoryPageProps {
  categoryId: string;
}

const VALID_SOLO_MODES: QuizMode[] = [
  'practice',
  'timed',
  'rapid-fire',
  'picture-quiz',
  'daily-challenge',
  'family-challenge',
  'full'
];

export function CategoryPage({ categoryId }: CategoryPageProps) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, profile, getIdToken } = useAuth();
  const { playClick } = useSound();
  const { t } = useLanguage();

  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [selectedClass, setSelectedClass] = useState<number>(() => {
    const q = Number(searchParams.get('class'));
    return q >= 5 && q <= 10 ? q : (profile?.selectedClass || 8);
  });
  const [board, setBoard] = useState<string>('Maharashtra State Board');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all');
  const [mode, setMode] = useState<QuizMode>(() => {
    const qMode = searchParams.get('mode') as QuizMode | null;
    return qMode && VALID_SOLO_MODES.includes(qMode) ? qMode : 'timed';
  });
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [guestName, setGuestName] = useState<string>('');
  const [familyPlayers, setFamilyPlayers] = useState<string[]>(['Player 1', 'Player 2']);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const venueIdParam = searchParams.get('venue') || undefined;

  useEffect(() => {
    const qClass = Number(searchParams.get('class'));
    if (qClass >= 5 && qClass <= 10) {
      setSelectedClass(qClass);
    } else if (profile?.selectedClass) {
      setSelectedClass(profile.selectedClass);
    }
    const qMode = searchParams.get('mode') as QuizMode | null;
    if (qMode && VALID_SOLO_MODES.includes(qMode)) {
      setMode(qMode);
    }
  }, [searchParams, profile?.selectedClass]);

  const loadArenaCatalog = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchCatalog()
      .then((res) => setCatalog(res))
      .catch((err) => setError(err instanceof Error ? err.message : t('hub.loadError')))
      .finally(() => setLoading(false));
  }, [t]);

  useEffect(() => {
    setSelectedSubject('all');
    setDifficulty('all');
    loadArenaCatalog();
  }, [categoryId, loadArenaCatalog]);

  const resolvedId = useMemo(() => {
    const alias = catalog?.categoryAliases?.[categoryId];
    return alias || categoryId;
  }, [catalog, categoryId]);

  const categoryMeta = useMemo(
    () => catalog?.categories.find((c) => c.id === resolvedId) || null,
    [catalog, resolvedId]
  );

  const venueTarget = useMemo(
    () => (venueIdParam ? resolveVenueTarget(venueIdParam, catalog?.venues || []) : null),
    [catalog?.venues, venueIdParam]
  );
  const venueMeta = venueTarget?.venue || null;

  useEffect(() => {
    if (categoryMeta) {
      document.title = `${categoryMeta.name} | Quiz Arena – Starline Adventures`;
    }
  }, [categoryMeta]);

  const classMeta = useMemo(
    () => catalog?.educationClasses.find((c) => c.classLevel === selectedClass) || null,
    [catalog, selectedClass]
  );

  const availableSubjects = useMemo(() => {
    if (resolvedId === 'education' && classMeta) {
      return Object.entries(classMeta.subjects);
    }
    if (categoryMeta) {
      return Object.entries(categoryMeta.subtopicCounts || {});
    }
    return [];
  }, [resolvedId, classMeta, categoryMeta]);

  const maxAvailableForFilter = useMemo(() => {
    if (mode === 'daily-challenge') return 10;
    if (mode === 'picture-quiz') return Math.max(4, categoryMeta?.visualCount || 14);
    if (selectedSubject === 'all') {
      return resolvedId === 'education' ? (classMeta?.totalQuestions || 100) : (categoryMeta?.questionCount || 100);
    }
    const found = availableSubjects.find(([name]) => name === selectedSubject);
    return found ? found[1] : 10;
  }, [mode, selectedSubject, resolvedId, classMeta, categoryMeta, availableSubjects]);

  const countChoices = useMemo(() => {
    if (mode === 'daily-challenge') return [10];
    if (resolvedId === 'education') return [10, 20, 100];
    return [10, 20, 50, 100];
  }, [mode, resolvedId]);

  useEffect(() => {
    if (mode === 'full') {
      setQuestionCount(Math.min(100, maxAvailableForFilter));
    } else if (mode === 'daily-challenge') {
      setQuestionCount(10);
    }
  }, [mode, maxAvailableForFilter]);

  const updateFamilyPlayer = (idx: number, val: string) => {
    setFamilyPlayers((prev) => prev.map((p, i) => (i === idx ? val : p)));
  };

  const launchQuiz = async (instantQuick = false) => {
    playClick();
    setError(null);
    setStarting(true);
    try {
      const token = user ? await getIdToken() : null;
      const effectiveMode: QuizMode = instantQuick ? 'timed' : mode;
      const effectiveCount = instantQuick
        ? 10
        : mode === 'daily-challenge'
        ? 10
        : mode === 'full'
        ? Math.min(100, maxAvailableForFilter)
        : Math.min(questionCount, maxAvailableForFilter);

      const cleanFamilyPlayers =
        effectiveMode === 'family-challenge'
          ? familyPlayers.map((s) => s.trim()).filter(Boolean)
          : undefined;

      if (effectiveMode === 'family-challenge' && (!cleanFamilyPlayers || cleanFamilyPlayers.length < 2)) {
        throw new Error('Add at least 2 players for Family & Group Challenge.');
      }

      const session = await startQuiz(
        {
          category: resolvedId,
          classLevel: resolvedId === 'education' ? selectedClass : undefined,
          board: resolvedId === 'education' ? board : undefined,
          subject: instantQuick ? 'all' : selectedSubject,
          difficulty: instantQuick ? 'all' : difficulty,
          mode: effectiveMode,
          count: Math.max(1, effectiveCount),
          venueId: venueTarget?.venueId || venueIdParam,
          players: cleanFamilyPlayers,
          guestName: guestName.trim() || undefined
        },
        token
      );

      try {
        sessionStorage.setItem('starline_active_quiz', JSON.stringify(session));
      } catch {}
      navigate('/play', { state: { session } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start quiz.');
    } finally {
      setStarting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6" role="status" aria-live="polite">
        <div className="h-44 rounded-3xl bg-neutral-200/70 dark:bg-neutral-800 animate-pulse" />
        <div className="h-72 rounded-2xl bg-neutral-200/70 dark:bg-neutral-800 animate-pulse" />
      </div>
    );
  }

  if (!categoryMeta) {
    return (
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#222222] p-8 text-center space-y-4">
        <p className="text-lg font-semibold text-[#1A1A1A] dark:text-white">
          {error || 'Gaming arena not found.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {error && (
            <button
              type="button"
              onClick={loadArenaCatalog}
              className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B84B06] text-white text-sm font-bold cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              {t('common.retry')}
            </button>
          )}
          <Link to="/" className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-sm font-bold text-[#1A1A1A] dark:text-white">
            <ArrowLeft className="w-4 h-4" />
            {t('play.goHub')}
          </Link>
        </div>
      </div>
    );
  }

  const isPublished = categoryMeta.published && (resolvedId !== 'education' || classMeta?.published !== false);

  const modeCards: Array<{ id: QuizMode; title: string; desc: string }> = [
    { id: 'practice', title: 'Practice Mode', desc: '45s/Q · Check answer & explanation' },
    { id: 'timed', title: 'Timed Challenge', desc: '25s/Q · Classic speed & accuracy' },
    { id: 'rapid-fire', title: 'Rapid Fire', desc: '12s/Q blitz · Live streak combo' },
    { id: 'picture-quiz', title: 'Picture & Visual Quiz', desc: 'Photos, logos, landmarks & emojis' },
    { id: 'daily-challenge', title: 'Daily Challenge', desc: '10 daily IST-seeded questions' },
    { id: 'family-challenge', title: 'Family & Group Mode', desc: 'Pass-and-play for 2–6 players' },
    { id: 'full', title: 'Full Bank Test', desc: `Up to ${Math.min(100, maxAvailableForFilter)} questions` }
  ];

  return (
    <div className="space-y-7">
      <div>
        <Link
          to={venueMeta ? `/venue/${venueMeta.slug}` : '/'}
          className="inline-flex items-center gap-2 min-h-[48px] text-sm font-bold text-neutral-700 dark:text-neutral-300 hover:text-[#B84B06] dark:hover:text-[#FDBA74] mb-2"
        >
          <ArrowLeft className="w-4 h-4" />
          {venueMeta ? t('cat.backVenue', { venue: venueMeta.name }) : t('cat.allArenas')}
        </Link>

        {/* Venue QR Direct Welcome & 1-Tap Launch */}
        {venueIdParam && (
          <div className="mb-4 rounded-2xl bg-[#FFEBD6] dark:bg-[#2A1D12] border-2 border-[#E8771F] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#B84B06] text-white flex items-center justify-center shrink-0">
                <QrCode className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#9A3D04] dark:text-[#FDBA74]">
                  QR Play Ready · {categoryMeta.name}
                </div>
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#1A1A1A] dark:text-white">
                  {t('cat.venueWelcome', { venue: venueMeta?.name || venueIdParam })}
                </h2>
              </div>
            </div>
            <button
              type="button"
              disabled={starting || !isPublished}
              onClick={() => void launchQuiz(true)}
              className="min-h-[52px] w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#B84B06] hover:bg-[#9A3D04] text-white font-display font-bold text-base shadow-md cursor-pointer shrink-0"
            >
              <Play className="w-5 h-5 fill-current" />
              {starting ? t('cat.starting') : t('cat.venueInstantPlay')}
            </button>
          </div>
        )}

        {/* Arena Header */}
        <div className="rounded-3xl bg-[#1A1A1A] text-white p-5 sm:p-8 border border-neutral-800 relative overflow-hidden">
          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-md"
                style={{ backgroundColor: categoryMeta.accentColor || '#B84B06' }}
              >
                <CategoryIcon iconName={categoryMeta.icon} className="w-8 h-8" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#FDBA74]">
                  {venueMeta ? `${venueMeta.name} · ` : ''}{categoryMeta.tagline}
                </div>
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold mt-1">
                  {categoryMeta.name}
                </h1>
                <p className="text-sm sm:text-base text-neutral-200 mt-2 max-w-3xl">
                  {categoryMeta.description}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 self-start lg:self-center shrink-0">
              <button
                type="button"
                disabled={starting || !isPublished}
                onClick={() => void launchQuiz(true)}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#E8771F] hover:bg-[#FF5A1F] text-[#1A1A1A] font-display font-extrabold text-sm cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                {t('hub.playNow')} (10Q)
              </button>
              <Link
                to={`/multiplayer?category=${resolvedId}`}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white whitespace-nowrap"
              >
                <Radio className="w-4 h-4 text-[#FDBA74]" />
                {t('cat.hostMultiplayer')}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Adventure Safety Awareness Disclaimer */}
      {categoryMeta.safetyNotice && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 p-4 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-amber-950 dark:text-amber-200">
            <strong className="font-bold">Safety Awareness Notice:</strong> {categoryMeta.safetyNotice}
          </div>
        </div>
      )}

      {/* Education Arena Class & Board Picker */}
      {resolvedId === 'education' && (
        <section className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#B84B06] dark:text-[#FB923C]" />
                {t('cat.selectClass')}
              </h2>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                {t('hub.eduSub')}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="board-select" className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Board:
              </label>
              <select
                id="board-select"
                value={board}
                onChange={(e) => setBoard(e.target.value)}
                className="min-h-[48px] rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-semibold text-[#1A1A1A] dark:text-white"
              >
                <option value="Maharashtra State Board">Maharashtra State Board (Active)</option>
                <option value="CBSE" disabled>CBSE (Architecture Ready)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[5, 6, 7, 8, 9, 10].map((cls) => {
              const info = catalog?.educationClasses.find((c) => c.classLevel === cls);
              const active = selectedClass === cls;
              return (
                <button
                  key={cls}
                  type="button"
                  onClick={() => {
                    setSelectedClass(cls);
                    setSelectedSubject('all');
                    const nextParams: Record<string, string> = { class: String(cls) };
                    if (venueIdParam) nextParams.venue = venueIdParam;
                    setSearchParams(nextParams);
                  }}
                  className={`min-h-[64px] p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#B84B06] bg-[#FFEBD6]/80 dark:bg-[#E8771F]/20 shadow-sm'
                      : 'border-neutral-200 dark:border-neutral-700 hover:border-[#B84B06]'
                  }`}
                >
                  <div className="font-display font-bold text-base text-[#1A1A1A] dark:text-white">
                    Class {cls}
                  </div>
                  <div className="font-mono text-xs font-bold text-[#B84B06] dark:text-[#FB923C] mt-0.5 tabular-nums">
                    {info?.totalQuestions ?? 100} Qs
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Main Configurator */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-6">
          {/* Subject / Topic Filter */}
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white flex items-center gap-2 mb-3">
              <Layers className="w-5 h-5 text-[#B84B06] dark:text-[#FB923C]" />
              {resolvedId === 'education' ? `${t('cat.topicFilter')} (Class ${selectedClass})` : t('cat.topicFilter')}
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedSubject('all')}
                className={`min-h-[48px] px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  selectedSubject === 'all'
                    ? 'bg-[#B84B06] border-[#B84B06] text-white'
                    : 'border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:border-[#B84B06]'
                }`}
              >
                All Topics ({resolvedId === 'education' ? (classMeta?.totalQuestions ?? 100) : categoryMeta.questionCount})
              </button>
              {availableSubjects.map(([subj, count]) => (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setSelectedSubject(subj)}
                  className={`min-h-[48px] px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    selectedSubject === subj
                      ? 'bg-[#B84B06] border-[#B84B06] text-white'
                      : 'border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:border-[#B84B06]'
                  }`}
                >
                  {subj} ({count})
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty Filter */}
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white flex items-center gap-2 mb-3">
              <Gauge className="w-5 h-5 text-[#B84B06] dark:text-[#FB923C]" />
              {t('cat.difficulty')}
            </h2>
            <div className="flex flex-wrap gap-2">
              {(['all', 'Easy', 'Medium', 'Hard'] as DifficultyFilter[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficulty(lvl)}
                  className={`min-h-[48px] px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    difficulty === lvl
                      ? 'bg-[#1A1A1A] dark:bg-[#B84B06] border-[#1A1A1A] dark:border-[#B84B06] text-white'
                      : 'border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:border-[#B84B06]'
                  }`}
                >
                  {lvl === 'all' ? t('cat.mixedDifficulty') : lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Game Mode */}
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white flex items-center gap-2 mb-3">
              <Clock className="w-5 h-5 text-[#B84B06] dark:text-[#FB923C]" />
              {t('cat.chooseMode')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {modeCards.map((m) => {
                const disabledVisual = m.id === 'picture-quiz' && (categoryMeta.visualCount || 0) === 0;
                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={disabledVisual}
                    onClick={() => setMode(m.id)}
                    className={`min-h-[76px] p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer disabled:opacity-40 ${
                      mode === m.id
                        ? 'border-[#B84B06] bg-[#FFEBD6]/60 dark:bg-[#E8771F]/20'
                        : 'border-neutral-200 dark:border-neutral-700 hover:border-[#B84B06]'
                    }`}
                  >
                    <div className="font-display font-bold text-sm text-[#1A1A1A] dark:text-white">
                      {m.title}
                    </div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-300 mt-1">
                      {disabledVisual ? 'No visual cards in this arena' : m.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Family & Group Roster Setup */}
          {mode === 'family-challenge' && (
            <div className="p-4 rounded-xl bg-[#FFEBD6]/50 dark:bg-[#E8771F]/10 border border-[#E8771F]/35 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="font-display font-bold text-sm text-[#1A1A1A] dark:text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#B84B06] dark:text-[#FB923C]" />
                  Family / Team Roster (2–6 Players)
                </div>
                {familyPlayers.length < 6 && (
                  <button
                    type="button"
                    onClick={() => setFamilyPlayers((prev) => [...prev, `Player ${prev.length + 1}`])}
                    className="min-h-[48px] px-3 inline-flex items-center gap-1 text-xs font-bold text-[#B84B06] dark:text-[#FDBA74] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add Player
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {familyPlayers.map((p, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      maxLength={32}
                      value={p}
                      onChange={(e) => updateFamilyPlayer(idx, e.target.value)}
                      placeholder={`Player ${idx + 1} Name`}
                      aria-label={`Player ${idx + 1} Name`}
                      className="flex-1 min-h-[48px] rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-sm font-semibold text-[#1A1A1A] dark:text-white"
                    />
                    {familyPlayers.length > 2 && (
                      <button
                        type="button"
                        onClick={() => setFamilyPlayers((prev) => prev.filter((_, i) => i !== idx))}
                        className="w-12 h-12 flex items-center justify-center text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl cursor-pointer shrink-0"
                        aria-label={`Remove Player ${idx + 1}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Question Count */}
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white mb-3">
              {t('cat.questionCount')}
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {countChoices.map((cnt) => {
                const effective = Math.min(cnt, maxAvailableForFilter);
                const selected =
                  (mode === 'full' && cnt === 100) ||
                  (mode === 'daily-challenge' && cnt === 10) ||
                  questionCount === cnt;
                return (
                  <button
                    key={cnt}
                    type="button"
                    disabled={mode === 'full' || mode === 'daily-challenge'}
                    onClick={() => setQuestionCount(cnt)}
                    className={`min-h-[48px] px-5 py-2.5 rounded-xl font-mono text-sm font-bold border transition-colors cursor-pointer tabular-nums ${
                      selected
                        ? 'bg-[#1A1A1A] dark:bg-[#B84B06] border-[#1A1A1A] dark:border-[#B84B06] text-white'
                        : 'border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:border-[#B84B06]'
                    } disabled:opacity-60`}
                  >
                    {effective} Qs
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Launch Summary Card */}
        <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div>
            <h3 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
              {t('cat.readyTitle')}
            </h3>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between py-1.5 border-b border-neutral-100 dark:border-neutral-800">
                <dt className="text-neutral-600 dark:text-neutral-400">Arena</dt>
                <dd className="font-semibold text-[#1A1A1A] dark:text-white text-right">{categoryMeta.name}</dd>
              </div>
              {venueMeta && (
                <div className="flex justify-between py-1.5 border-b border-neutral-100 dark:border-neutral-800">
                  <dt className="text-neutral-600 dark:text-neutral-400">Venue</dt>
                  <dd className="font-semibold text-[#B84B06] dark:text-[#FB923C] text-right">{venueMeta.name}</dd>
                </div>
              )}
              {resolvedId === 'education' && (
                <div className="flex justify-between py-1.5 border-b border-neutral-100 dark:border-neutral-800">
                  <dt className="text-neutral-600 dark:text-neutral-400">Class</dt>
                  <dd className="font-semibold text-[#1A1A1A] dark:text-white">Class {selectedClass}</dd>
                </div>
              )}
              <div className="flex justify-between py-1.5 border-b border-neutral-100 dark:border-neutral-800">
                <dt className="text-neutral-600 dark:text-neutral-400">Topic</dt>
                <dd className="font-semibold text-[#1A1A1A] dark:text-white text-right">
                  {selectedSubject === 'all' ? 'Mixed All' : selectedSubject}
                </dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-neutral-100 dark:border-neutral-800">
                <dt className="text-neutral-600 dark:text-neutral-400">Difficulty</dt>
                <dd className="font-semibold text-[#1A1A1A] dark:text-white">{difficulty === 'all' ? 'Mixed' : difficulty}</dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-neutral-100 dark:border-neutral-800">
                <dt className="text-neutral-600 dark:text-neutral-400">Mode</dt>
                <dd className="font-semibold text-[#1A1A1A] dark:text-white capitalize">{mode.replace('-', ' ')}</dd>
              </div>
              <div className="flex justify-between py-1.5">
                <dt className="text-neutral-600 dark:text-neutral-400">Questions</dt>
                <dd className="font-mono font-bold text-[#B84B06] dark:text-[#FB923C] tabular-nums">
                  {mode === 'daily-challenge'
                    ? 10
                    : mode === 'full'
                    ? Math.min(100, maxAvailableForFilter)
                    : Math.min(questionCount, maxAvailableForFilter)}
                </dd>
              </div>
            </dl>

            {!user && (
              <div className="mt-4 space-y-2 p-3.5 rounded-xl bg-[#FFEBD6]/65 dark:bg-[#E8771F]/15">
                <label htmlFor="guest-nick" className="block text-xs font-bold text-[#1A1A1A] dark:text-white">
                  {t('cat.guestNick')}
                </label>
                <input
                  id="guest-nick"
                  type="text"
                  maxLength={32}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder={t('cat.guestPlaceholder')}
                  className="w-full min-h-[48px] rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-sm text-[#1A1A1A] dark:text-white"
                />
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-800 dark:text-red-200 flex items-start justify-between gap-2"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void launchQuiz(false)}
                  className="underline font-bold shrink-0 cursor-pointer"
                >
                  {t('common.retry')}
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={starting || !isPublished}
            onClick={() => void launchQuiz(false)}
            className="w-full min-h-[54px] py-3.5 px-5 rounded-xl bg-[#B84B06] hover:bg-[#9A3D04] disabled:opacity-50 text-white font-display font-bold text-base flex items-center justify-center gap-2 transition-colors shadow-md cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            {starting ? t('cat.starting') : isPublished ? t('cat.startQuiz') : t('hub.paused')}
          </button>
        </div>
      </section>
    </div>
  );
}
