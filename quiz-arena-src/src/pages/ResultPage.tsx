import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Clock,
  Compass,
  MinusCircle,
  RotateCcw,
  Share2,
  ShieldCheck,
  Star,
  Trophy,
  Users,
  XCircle
} from 'lucide-react';
import { FamilyPlayerResult, SubmitQuizResponse } from '../types';
import { QuizVisualCard } from '../components/QuizVisuals';
import { useLanguage } from '../context/LanguageContext';

interface StoredResultBundle {
  submission: SubmitQuizResponse & { familyScores?: FamilyPlayerResult[] };
  categoryName?: string;
  classLevel?: number | null;
}

export function ResultPage() {
  const location = useLocation();
  const { t } = useLanguage();
  const [filter, setFilter] = useState<'all' | 'correct' | 'incorrect' | 'unanswered'>('all');

  const bundle = useMemo<StoredResultBundle | null>(() => {
    const state = location.state as StoredResultBundle | null;
    if (state?.submission) return state;
    try {
      const raw = sessionStorage.getItem('starline_last_result');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return {
        submission: parsed,
        categoryName: parsed.categoryName,
        classLevel: parsed.classLevel,
      };
    } catch {
      return null;
    }
  }, [location.state]);

  useEffect(() => {
    document.title = 'Quiz Results | Quiz Arena – Starline Adventures';
  }, []);

  if (!bundle?.submission?.result) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#222222] p-8 text-center space-y-4">
        <Trophy className="w-10 h-10 text-[#B84B06] dark:text-[#FB923C] mx-auto" />
        <h1 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white">
          No Recent Result Found
        </h1>
        <p className="text-sm text-neutral-700 dark:text-neutral-300">
          Complete any quiz round to view your verified score breakdown and answer explanations.
        </p>
        <Link
          to="/"
          className="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#B84B06] text-white font-bold text-sm"
        >
          {t('play.goHub')}
        </Link>
      </div>
    );
  }

  const { result, review, savedToLeaderboard, newlyUnlockedBadges, familyScores } = bundle.submission;
  const safeCat = result.category && result.category !== 'all' ? result.category : 'general-knowledge';
  const playAgainPath = result.classLevel ? `/${safeCat}?class=${result.classLevel}` : `/${safeCat}`;

  const starsEarned =
    result.percentage >= 90 ? 5 : result.percentage >= 75 ? 4 : result.percentage >= 50 ? 3 : result.percentage >= 25 ? 2 : 1;

  const arenaLabel = bundle.categoryName || result.category;
  const shareUrl = 'https://starlineadventure.com/quiz-arena/';
  const whatsappText = t('result.waMessage', {
    score: result.score,
    total: result.totalQuestions,
    pct: result.percentage,
    arena: arenaLabel,
    url: shareUrl
  });
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;

  const safeReview = Array.isArray(review) ? review : [];
  const filteredReview = safeReview.filter((item) => {
    if (filter === 'correct') return item.isCorrect;
    if (filter === 'incorrect') return item.selectedAnswer !== null && !item.isCorrect;
    if (filter === 'unanswered') return item.selectedAnswer === null;
    return true;
  });

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  const correctPct = Math.round((result.correct / Math.max(1, result.totalQuestions)) * 100);
  const wrongPct = Math.round((result.incorrect / Math.max(1, result.totalQuestions)) * 100);

  return (
    <div className="max-w-5xl mx-auto space-y-7">
      {/* Performance Banner with Star Rating, Score & WhatsApp Share */}
      <section className="rounded-3xl bg-[#1A1A1A] text-white p-5 sm:p-10 border border-neutral-800 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#FDBA74]">
              {arenaLabel}
              {result.classLevel ? ` · Class ${result.classLevel}` : ''}
              {' · '}
              <span className="capitalize">{(result.mode || 'timed').replace('-', ' ')}</span>
            </div>

            {/* 1-5 Star Rating Visual */}
            <div className="flex items-center gap-1.5" aria-label={`${t('result.starRating')}: ${starsEarned} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`w-7 h-7 ${
                    n <= starsEarned
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-neutral-600'
                  }`}
                />
              ))}
              <span className="ml-2 font-mono text-xs font-bold text-[#FDBA74]">
                {starsEarned}/5 Stars
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold">
              {result.performanceLevel}
            </h1>
            <p className="text-sm text-neutral-300">
              {savedToLeaderboard
                ? 'Verified result saved and ranked on the live Leaderboard.'
                : t('hub.privacyBanner')}
            </p>

            {newlyUnlockedBadges && newlyUnlockedBadges.length > 0 && (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E8771F]/20 border border-[#FB923C] text-sm font-semibold text-[#FFEBD6]">
                <Award className="w-4 h-4 text-[#FB923C]" />
                Unlocked {newlyUnlockedBadges.length} new badge{newlyUnlockedBadges.length > 1 ? 's' : ''}!
              </div>
            )}
          </div>

          <div className="flex items-center gap-5 sm:gap-6 shrink-0">
            <div className="text-center">
              <div className="font-mono text-4xl sm:text-5xl font-extrabold text-[#FB923C] tabular-nums">
                {result.percentage}%
              </div>
              <div className="text-xs font-semibold text-neutral-300 mt-1">{t('result.accuracy')}</div>
            </div>
            <div className="h-14 w-px bg-neutral-700" />
            <div className="text-center">
              <div className="font-mono text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                {result.score}<span className="text-lg text-neutral-400">/{result.totalQuestions}</span>
              </div>
              <div className="text-xs font-semibold text-neutral-300 mt-1">{t('result.totalScore')}</div>
            </div>
          </div>
        </div>

        {/* Correct vs Wrong Visual Bar */}
        <div className="mt-6 space-y-2">
          <div className="flex justify-between text-xs font-semibold text-neutral-300">
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" /> {t('result.correct')}: {result.correct}
            </span>
            <span className="inline-flex items-center gap-1 text-red-300">
              <XCircle className="w-3.5 h-3.5" /> {t('result.wrong')}: {result.incorrect}
            </span>
            <span className="text-neutral-300">
              {t('result.skipped')}: {result.unanswered}
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-neutral-800 overflow-hidden flex">
            <div className="h-full bg-emerald-500" style={{ width: `${correctPct}%` }} />
            <div className="h-full bg-red-500" style={{ width: `${wrongPct}%` }} />
          </div>
        </div>

        {/* Primary Action Buttons (>=48px tap targets) */}
        <div className="mt-6 pt-6 border-t border-neutral-800 grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap gap-3">
          <Link
            to={playAgainPath}
            className="min-h-[50px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#E8771F] hover:bg-[#FF5A1F] text-[#1A1A1A] font-display font-extrabold text-sm transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            {t('result.playAgain')}
          </Link>
          <Link
            to="/"
            className="min-h-[50px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-sm transition-colors"
          >
            {t('result.tryAnother')}
          </Link>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[50px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-sm transition-colors"
          >
            <Share2 className="w-4 h-4" />
            {t('result.shareWhatsapp')}
          </a>
          <Link
            to="/leaderboard"
            className="min-h-[50px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-[#FDBA74] font-bold text-sm transition-colors"
          >
            <Trophy className="w-4 h-4" />
            {t('result.viewLeaderboard')}
          </Link>
        </div>
      </section>

      {/* Book Your Adventure / Contact Starline CTA + Kid-Safe Privacy Note */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-2xl bg-[#FFEBD6] dark:bg-[#2A1D12] border-2 border-[#E8771F]/50 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#9A3D04] dark:text-[#FDBA74]">
              <Compass className="w-4 h-4" />
              Starline Adventures · Nagpur
            </div>
            <h2 className="font-display text-xl font-extrabold text-[#1A1A1A] dark:text-white">
              {t('result.ctaTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-800 dark:text-neutral-200">
              {t('result.ctaDesc')}
            </p>
          </div>
          <a
            href="/contact.html"
            className="min-h-[52px] inline-flex items-center justify-center px-5 py-3 rounded-xl bg-[#B84B06] hover:bg-[#9A3D04] text-white font-display font-bold text-sm text-center shrink-0 shadow-sm transition-colors"
          >
            {t('result.ctaBtn')}
          </a>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-5 flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-display font-bold text-sm text-emerald-950 dark:text-emerald-100">
              {t('result.privacyTitle')}
            </h2>
            <p className="text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
              {t('result.privacyBody')}
            </p>
          </div>
        </div>
      </section>

      {/* Family & Group Mode Podium */}
      {familyScores && familyScores.length > 0 && (
        <section className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#B84B06] dark:text-[#FB923C]" />
            <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
              Family &amp; Group Challenge Standings
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {familyScores.map((player, idx) => (
              <div
                key={`${player.name}-${idx}`}
                className={`p-4 rounded-xl border flex items-center justify-between ${
                  idx === 0
                    ? 'border-[#B84B06] bg-[#FFEBD6]/65 dark:bg-[#E8771F]/20'
                    : 'border-neutral-200 dark:border-neutral-800'
                }`}
              >
                <div>
                  <div className="text-xs font-mono font-bold text-[#B84B06] dark:text-[#FB923C]">
                    {idx === 0 ? 'Winner · #1' : `Rank #${idx + 1}`}
                  </div>
                  <div className="font-display font-bold text-base text-[#1A1A1A] dark:text-white">
                    {player.name}
                  </div>
                  <div className="text-xs text-neutral-600 dark:text-neutral-300">
                    {player.correct} correct of {player.answered} turns
                  </div>
                </div>
                <div className="font-mono text-2xl font-extrabold text-[#B84B06] dark:text-[#FB923C] tabular-nums">
                  {player.score}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Metrics Grid */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4">
          <div className="text-xs text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4" /> {t('result.correct')}
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {result.correct}
          </div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4">
          <div className="text-xs text-red-700 dark:text-red-400 font-bold flex items-center gap-1">
            <XCircle className="w-4 h-4" /> {t('result.wrong')}
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-red-700 dark:text-red-400 tabular-nums">
            {result.incorrect}
          </div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4">
          <div className="text-xs text-neutral-600 dark:text-neutral-300 font-bold flex items-center gap-1">
            <MinusCircle className="w-4 h-4" /> {t('result.skipped')}
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-neutral-800 dark:text-neutral-200 tabular-nums">
            {result.unanswered}
          </div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4">
          <div className="text-xs text-neutral-600 dark:text-neutral-300 font-bold flex items-center gap-1">
            <Clock className="w-4 h-4" /> {t('result.timeTaken')}
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#1A1A1A] dark:text-white tabular-nums">
            {formatTime(result.timeTakenSeconds)}
          </div>
        </div>
      </section>

      {/* Detailed Answer Review */}
      <section className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
            {t('result.reviewTitle')}
          </h2>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', `All (${safeReview.length})`],
                ['correct', `${t('result.correct')} (${result.correct})`],
                ['incorrect', `${t('result.wrong')} (${result.incorrect})`],
                ['unanswered', `${t('result.skipped')} (${result.unanswered})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`min-h-[48px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  filter === key
                    ? 'bg-[#B84B06] border-[#B84B06] text-white'
                    : 'border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filteredReview.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                <span className="text-neutral-600 dark:text-neutral-400">
                  #{idx + 1} · {item.subject} · {item.difficulty}
                </span>
                {item.selectedAnswer === null ? (
                  <span className="inline-flex items-center gap-1 text-neutral-600 dark:text-neutral-300">
                    <MinusCircle className="w-4 h-4" /> {t('result.skipped')} (0)
                  </span>
                ) : item.isCorrect ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold">
                    <CheckCircle2 className="w-4 h-4" /> {t('result.correct')} (+1)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-red-700 dark:text-red-400 font-bold">
                    <XCircle className="w-4 h-4" /> {t('result.wrong')} (0)
                  </span>
                )}
              </div>

              {(item.imageUrl || item.visualType === 'picture' || item.visualType === 'logo' || item.visualType === 'emoji' || item.visualType === 'spot-diff') && (
                <QuizVisualCard
                  questionId={`rev-${item.id}`}
                  imageUrl={item.imageUrl}
                  visualType={item.visualType}
                  visualKey={item.visualKey}
                  allowReplay={false}
                />
              )}

              <p className="font-display font-bold text-base text-[#1A1A1A] dark:text-white">
                {item.question}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                {(Array.isArray(item.options) ? item.options : []).map((opt, optIdx) => {
                  const isRight = optIdx === item.correctAnswer;
                  const isChosen = optIdx === item.selectedAnswer;
                  let cls = 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 text-neutral-800 dark:text-neutral-200';
                  if (isRight) {
                    cls = 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold';
                  } else if (isChosen && !isRight) {
                    cls = 'border-red-500 bg-red-50 dark:bg-red-950/35 text-red-900 dark:text-red-200';
                  }
                  return (
                    <div key={optIdx} className={`px-3.5 py-2.5 rounded-lg border flex items-center justify-between gap-2 ${cls}`}>
                      <span>{opt}</span>
                      {isRight && <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />}
                      {isChosen && !isRight && <XCircle className="w-4 h-4 text-red-700 dark:text-red-400 shrink-0" />}
                    </div>
                  );
                })}
              </div>

              <div className="text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 bg-[#FFEBD6]/55 dark:bg-neutral-900 rounded-lg p-3">
                <strong className="text-[#9A3D04] dark:text-[#FDBA74]">{t('result.explanation')}</strong> {item.explanation}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
