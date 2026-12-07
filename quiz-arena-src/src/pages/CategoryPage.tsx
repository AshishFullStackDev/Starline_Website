import React, { useEffect, useMemo, useState } from 'react';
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
  Gauge
} from 'lucide-react';
import { fetchCatalog, startQuiz } from '../api/quizApi';
import { CatalogResponse, DifficultyFilter, QuizMode } from '../types';
import { CategoryIcon } from '../components/CategoryIcon';
import { useAuth } from '../context/AuthContext';
import { useSound } from '../context/SoundContext';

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

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelectedSubject('all');
    setDifficulty('all');
    setError(null);
    fetchCatalog()
      .then((res) => {
        if (active) setCatalog(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load arena');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [categoryId]);

  const resolvedId = useMemo(() => {
    const alias = catalog?.categoryAliases?.[categoryId];
    return alias || categoryId;
  }, [catalog, categoryId]);

  const categoryMeta = useMemo(
    () => catalog?.categories.find((c) => c.id === resolvedId) || null,
    [catalog, resolvedId]
  );

  const venueMeta = useMemo(
    () => (venueIdParam ? catalog?.venues.find((v) => v.id === venueIdParam || v.slug === venueIdParam) || null : null),
    [catalog, venueIdParam]
  );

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

  const handleStart = async () => {
    playClick();
    setError(null);
    setStarting(true);
    try {
      const token = user ? await getIdToken() : null;
      const effectiveCount =
        mode === 'daily-challenge'
          ? 10
          : mode === 'full'
          ? Math.min(100, maxAvailableForFilter)
          : Math.min(questionCount, maxAvailableForFilter);

      const cleanFamilyPlayers =
        mode === 'family-challenge'
          ? familyPlayers.map((s) => s.trim()).filter(Boolean)
          : undefined;

      if (mode === 'family-challenge' && (!cleanFamilyPlayers || cleanFamilyPlayers.length < 2)) {
        throw new Error('Add at least 2 players for Family & Group Challenge.');
      }

      const session = await startQuiz(
        {
          category: resolvedId,
          classLevel: resolvedId === 'education' ? selectedClass : undefined,
          board: resolvedId === 'education' ? board : undefined,
          subject: selectedSubject,
          difficulty,
          mode,
          count: Math.max(1, effectiveCount),
          venueId: venueMeta?.id || venueIdParam,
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
      <div className="space-y-6">
        <div className="h-44 rounded-3xl bg-neutral-100 dark:bg-neutral-800 animate-pulse" />
        <div className="h-72 rounded-2xl bg-neutral-100 dark:bg-neutral-800 animate-pulse" />
      </div>
    );
  }

  if (!categoryMeta) {
    return (
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#222222] p-8 text-center">
        <p className="text-lg font-semibold text-[#1A1A1A] dark:text-white">Gaming arena not found.</p>
        <Link to="/" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#E8771F]">
          <ArrowLeft className="w-4 h-4" />
          Back to Arena Hub
        </Link>
      </div>
    );
  }

  const isPublished = categoryMeta.published && (resolvedId !== 'education' || classMeta?.published !== false);

  const modeCards: Array<{ id: QuizMode; title: string; desc: string }> = [
    { id: 'practice', title: 'Practice Mode', desc: '45s/Q · Reveal verified answer & explanation anytime' },
    { id: 'timed', title: 'Timed Challenge', desc: '25s/Q · Classic speed & accuracy challenge' },
    { id: 'rapid-fire', title: 'Rapid Fire', desc: '12s/Q blitz · Live answer streak combo tracker' },
    { id: 'picture-quiz', title: 'Picture & Visual Quiz', desc: 'Photos, logos, landmarks, spot-the-difference & emojis' },
    { id: 'daily-challenge', title: 'Daily Challenge', desc: '10 daily IST-seeded questions for streak rewards' },
    { id: 'family-challenge', title: 'Family & Group Mode', desc: 'Turn-based pass-and-play for 2–6 players' },
    { id: 'full', title: 'Full Bank Test', desc: `Complete up to ${Math.min(100, maxAvailableForFilter)} questions` }
  ];

  return (
    <div className="space-y-8">
      <div>
        <Link
          to={venueMeta ? `/venue/${venueMeta.slug}` : '/'}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-600 dark:text-neutral-400 hover:text-[#E8771F] mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          {venueMeta ? `Back to ${venueMeta.name}` : 'All Six Gaming Arenas'}
        </Link>

        {/* Arena Header */}
        <div className="rounded-3xl bg-[#1A1A1A] text-white p-6 sm:p-8 border border-neutral-800 relative overflow-hidden">
          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-md"
                style={{ backgroundColor: categoryMeta.accentColor || '#E8771F' }}
              >
                <CategoryIcon iconName={categoryMeta.icon} className="w-8 h-8" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#FFEBD6]">
                  {venueMeta ? `${venueMeta.name} · ` : ''}{categoryMeta.tagline}
                </div>
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold mt-1">
                  {categoryMeta.name}
                </h1>
                <p className="text-sm sm:text-base text-neutral-300 mt-2 max-w-3xl">
                  {categoryMeta.description}
                </p>
              </div>
            </div>

            <Link
              to={`/multiplayer?category=${resolvedId}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white whitespace-nowrap self-start lg:self-center shrink-0"
            >
              <Radio className="w-4 h-4 text-[#E8771F]" />
              Host Live Multiplayer Room
            </Link>
          </div>
        </div>
      </div>

      {/* Adventure Safety Awareness Disclaimer */}
      {categoryMeta.safetyNotice && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 p-4 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-amber-900 dark:text-amber-200">
            <strong className="font-bold">Safety Awareness Notice:</strong> {categoryMeta.safetyNotice}
          </div>
        </div>
      )}

      {/* Education Arena Class & Board Picker */}
      {resolvedId === 'education' && (
        <section className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#E8771F]" />
                1. Select Class &amp; Syllabus Board
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                100 verified syllabus-matched questions for every class from 5 to 10.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="board-select" className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                Board:
              </label>
              <select
                id="board-select"
                value={board}
                onChange={(e) => setBoard(e.target.value)}
                className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-1.5 text-xs font-semibold text-[#1A1A1A] dark:text-white"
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
                    setSearchParams({ class: String(cls) });
                  }}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#E8771F] bg-[#FFEBD6]/60 dark:bg-[#E8771F]/20 shadow-sm'
                      : 'border-neutral-200 dark:border-neutral-700 hover:border-[#E8771F]/60'
                  }`}
                >
                  <div className="font-display font-bold text-base text-[#1A1A1A] dark:text-white">
                    Class {cls}
                  </div>
                  <div className="font-mono text-xs font-semibold text-[#E8771F] mt-0.5 tabular-nums">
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
        <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-6">
          {/* Subject / Topic Filter */}
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white flex items-center gap-2 mb-3">
              <Layers className="w-5 h-5 text-[#E8771F]" />
              {resolvedId === 'education' ? `2. Subject Focus (Class ${selectedClass})` : '1. Topic Filter'}
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedSubject('all')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  selectedSubject === 'all'
                    ? 'bg-[#E8771F] border-[#E8771F] text-white'
                    : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:border-[#E8771F]'
                }`}
              >
                All Topics ({resolvedId === 'education' ? (classMeta?.totalQuestions ?? 100) : categoryMeta.questionCount})
              </button>
              {availableSubjects.map(([subj, count]) => (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setSelectedSubject(subj)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    selectedSubject === subj
                      ? 'bg-[#E8771F] border-[#E8771F] text-white'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:border-[#E8771F]'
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
              <Gauge className="w-5 h-5 text-[#E8771F]" />
              Difficulty Level
            </h2>
            <div className="flex flex-wrap gap-2">
              {(['all', 'Easy', 'Medium', 'Hard'] as DifficultyFilter[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficulty(lvl)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    difficulty === lvl
                      ? 'bg-[#1A1A1A] dark:bg-[#E8771F] border-[#1A1A1A] dark:border-[#E8771F] text-white'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:border-[#E8771F]'
                  }`}
                >
                  {lvl === 'all' ? 'Mixed Difficulty' : lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Game Mode */}
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white flex items-center gap-2 mb-3">
              <Clock className="w-5 h-5 text-[#E8771F]" />
              Choose Game Mode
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
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-40 ${
                      mode === m.id
                        ? 'border-[#E8771F] bg-[#FFEBD6]/50 dark:bg-[#E8771F]/20'
                        : 'border-neutral-200 dark:border-neutral-700 hover:border-[#E8771F]/60'
                    }`}
                  >
                    <div className="font-display font-bold text-sm text-[#1A1A1A] dark:text-white">
                      {m.title}
                    </div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                      {disabledVisual ? 'No visual cards in this arena' : m.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Family & Group Roster Setup */}
          {mode === 'family-challenge' && (
            <div className="p-4 rounded-xl bg-[#FFEBD6]/40 dark:bg-[#E8771F]/10 border border-[#E8771F]/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="font-display font-bold text-sm text-[#1A1A1A] dark:text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#E8771F]" />
                  Family / Team Roster (2–6 Players)
                </div>
                {familyPlayers.length < 6 && (
                  <button
                    type="button"
                    onClick={() => setFamilyPlayers((prev) => [...prev, `Player ${prev.length + 1}`])}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#E8771F] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Player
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
                      className="flex-1 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-semibold text-[#1A1A1A] dark:text-white"
                    />
                    {familyPlayers.length > 2 && (
                      <button
                        type="button"
                        onClick={() => setFamilyPlayers((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg cursor-pointer"
                        aria-label="Remove player"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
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
              Number of Questions
            </h2>
            <div className="flex flex-wrap gap-3">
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
                    className={`px-5 py-2.5 rounded-xl font-mono text-sm font-bold border transition-colors cursor-pointer tabular-nums ${
                      selected
                        ? 'bg-[#1A1A1A] dark:bg-[#E8771F] border-[#1A1A1A] dark:border-[#E8771F] text-white'
                        : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:border-[#E8771F]'
                    } disabled:opacity-60`}
                  >
                    {effective} Questions
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Launch Summary Card */}
        <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 flex flex-col justify-between space-y-5">
          <div>
            <h3 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
              Ready to Launch
            </h3>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between py-1.5 border-b border-neutral-100 dark:border-neutral-800">
                <dt className="text-neutral-500 dark:text-neutral-400">Arena</dt>
                <dd className="font-semibold text-[#1A1A1A] dark:text-white text-right">{categoryMeta.name}</dd>
              </div>
              {venueMeta && (
                <div className="flex justify-between py-1.5 border-b border-neutral-100 dark:border-neutral-800">
                  <dt className="text-neutral-500 dark:text-neutral-400">Venue</dt>
                  <dd className="font-semibold text-[#E8771F] text-right">{venueMeta.name}</dd>
                </div>
              )}
              {resolvedId === 'education' && (
                <div className="flex justify-between py-1.5 border-b border-neutral-100 dark:border-neutral-800">
                  <dt className="text-neutral-500 dark:text-neutral-400">Class</dt>
                  <dd className="font-semibold text-[#1A1A1A] dark:text-white">Class {selectedClass}</dd>
                </div>
              )}
              <div className="flex justify-between py-1.5 border-b border-neutral-100 dark:border-neutral-800">
                <dt className="text-neutral-500 dark:text-neutral-400">Topic</dt>
                <dd className="font-semibold text-[#1A1A1A] dark:text-white text-right">
                  {selectedSubject === 'all' ? 'Mixed All' : selectedSubject}
                </dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-neutral-100 dark:border-neutral-800">
                <dt className="text-neutral-500 dark:text-neutral-400">Difficulty</dt>
                <dd className="font-semibold text-[#1A1A1A] dark:text-white">{difficulty === 'all' ? 'Mixed' : difficulty}</dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-neutral-100 dark:border-neutral-800">
                <dt className="text-neutral-500 dark:text-neutral-400">Mode</dt>
                <dd className="font-semibold text-[#1A1A1A] dark:text-white capitalize">{mode.replace('-', ' ')}</dd>
              </div>
              <div className="flex justify-between py-1.5">
                <dt className="text-neutral-500 dark:text-neutral-400">Questions</dt>
                <dd className="font-mono font-bold text-[#E8771F] tabular-nums">
                  {mode === 'daily-challenge'
                    ? 10
                    : mode === 'full'
                    ? Math.min(100, maxAvailableForFilter)
                    : Math.min(questionCount, maxAvailableForFilter)}
                </dd>
              </div>
            </dl>

            {!user && (
              <div className="mt-4 space-y-2.5 p-3.5 rounded-xl bg-[#FFEBD6]/55 dark:bg-[#E8771F]/15">
                <label htmlFor="guest-nick" className="block text-xs font-bold text-[#1A1A1A] dark:text-white">
                  Guest Nickname (optional for venue rankings)
                </label>
                <input
                  id="guest-nick"
                  type="text"
                  maxLength={32}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="e.g., Team Sahyadri"
                  className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs text-[#1A1A1A] dark:text-white"
                />
                <div className="text-[11px] text-neutral-700 dark:text-neutral-300">
                  Or <Link to="/profile" className="font-bold text-[#E8771F] underline">sign in</Link> to save global history &amp; daily streaks.
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={starting || !isPublished}
            onClick={() => void handleStart()}
            className="w-full py-3.5 px-5 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] disabled:opacity-50 text-white font-display font-bold text-base flex items-center justify-center gap-2 transition-colors shadow-md cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            {starting ? 'Preparing Arena...' : isPublished ? 'Start Quiz Now' : 'Currently Paused'}
          </button>
        </div>
      </section>
    </div>
  );
}
