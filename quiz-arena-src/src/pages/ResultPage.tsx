import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Clock,
  MinusCircle,
  RotateCcw,
  Trophy,
  Users,
  XCircle
} from 'lucide-react';
import { FamilyPlayerResult, SubmitQuizResponse } from '../types';
import { QuizVisualCard } from '../components/QuizVisuals';

interface StoredResultBundle {
  submission: SubmitQuizResponse & { familyScores?: FamilyPlayerResult[] };
  categoryName?: string;
  classLevel?: number | null;
}

export function ResultPage() {
  const location = useLocation();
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
        <Trophy className="w-10 h-10 text-[#E8771F] mx-auto" />
        <h1 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white">
          No Recent Result Found
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-300">
          Complete any quiz round to view your verified score breakdown and answer explanations.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E8771F] text-white font-semibold text-sm"
        >
          Back to Arena Hub
        </Link>
      </div>
    );
  }

  const { result, review, savedToLeaderboard, newlyUnlockedBadges, familyScores } = bundle.submission;
  const playAgainPath = result.classLevel
    ? `/${result.category}?class=${result.classLevel}`
    : `/${result.category}`;

  const filteredReview = (review || []).filter((item) => {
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

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Performance Banner */}
      <section className="rounded-3xl bg-[#1A1A1A] text-white p-6 sm:p-10 border border-neutral-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#FFEBD6]">
              {bundle.categoryName || result.category}
              {result.classLevel ? ` · Class ${result.classLevel}` : ''}
              {' · '}
              <span className="capitalize">{result.mode.replace('-', ' ')} Mode</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold mt-2">
              {result.performanceLevel}
            </h1>
            <p className="text-sm text-neutral-300 mt-2">
              {savedToLeaderboard
                ? 'Verified result saved and ranked on the live Leaderboard.'
                : 'Completed in Guest Mode. Sign in to build streaks, unlock badges, and save permanent history.'}
            </p>

            {newlyUnlockedBadges && newlyUnlockedBadges.length > 0 && (
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E8771F]/20 border border-[#E8771F] text-sm font-semibold text-[#FFEBD6]">
                <Award className="w-4 h-4 text-[#E8771F]" />
                Unlocked {newlyUnlockedBadges.length} new badge{newlyUnlockedBadges.length > 1 ? 's' : ''}!
              </div>
            )}
          </div>

          <div className="flex items-center gap-6 shrink-0">
            <div className="text-center">
              <div className="font-mono text-4xl sm:text-5xl font-extrabold text-[#E8771F] tabular-nums">
                {result.percentage}%
              </div>
              <div className="text-xs font-semibold text-neutral-400 mt-1">Accuracy</div>
            </div>
            <div className="h-14 w-px bg-neutral-700" />
            <div className="text-center">
              <div className="font-mono text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                {result.score}<span className="text-lg text-neutral-400">/{result.totalQuestions}</span>
              </div>
              <div className="text-xs font-semibold text-neutral-400 mt-1">Total Score</div>
            </div>
          </div>
        </div>

        <div className="mt-7 pt-6 border-t border-neutral-800 flex flex-wrap items-center gap-3">
          <Link
            to={playAgainPath}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] text-white font-semibold text-sm transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Play Again
          </Link>
          <Link
            to="/leaderboard"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-colors"
          >
            <Trophy className="w-4 h-4" />
            View Leaderboard
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-neutral-300 hover:text-white text-sm font-semibold"
          >
            Explore Other Arenas
          </Link>
        </div>
      </section>

      {/* Family & Group Mode Podium */}
      {familyScores && familyScores.length > 0 && (
        <section className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#E8771F]" />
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
                    ? 'border-[#E8771F] bg-[#FFEBD6]/55 dark:bg-[#E8771F]/15'
                    : 'border-neutral-200 dark:border-neutral-800'
                }`}
              >
                <div>
                  <div className="text-xs font-mono font-bold text-[#E8771F]">
                    {idx === 0 ? 'Winner · #1' : `Rank #${idx + 1}`}
                  </div>
                  <div className="font-display font-bold text-base text-[#1A1A1A] dark:text-white">
                    {player.name}
                  </div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">
                    {player.correct} correct of {player.answered} turns
                  </div>
                </div>
                <div className="font-mono text-2xl font-extrabold text-[#E8771F] tabular-nums">
                  {player.score}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Metrics Grid */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4">
          <div className="text-xs text-neutral-500 dark:text-neutral-400">Attempted</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#1A1A1A] dark:text-white tabular-nums">
            {result.attempted} / {result.totalQuestions}
          </div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4">
          <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">Correct (+1)</div>
          <div className="mt-1 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {result.correct}
          </div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4">
          <div className="text-xs text-red-600 dark:text-red-400 font-semibold">Incorrect (0)</div>
          <div className="mt-1 font-mono text-2xl font-bold text-red-600 dark:text-red-400 tabular-nums">
            {result.incorrect}
          </div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4">
          <div className="text-xs text-neutral-500 dark:text-neutral-400">Unanswered</div>
          <div className="mt-1 font-mono text-2xl font-bold text-neutral-700 dark:text-neutral-300 tabular-nums">
            {result.unanswered}
          </div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4">
          <div className="text-xs text-neutral-500 dark:text-neutral-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Time Taken
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#1A1A1A] dark:text-white tabular-nums">
            {formatTime(result.timeTakenSeconds)}
          </div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4">
          <div className="text-xs text-neutral-500 dark:text-neutral-400">Points Earned</div>
          <div className="mt-1 font-mono text-2xl font-bold text-[#E8771F] tabular-nums">
            +{result.score}
          </div>
        </div>
      </section>

      {/* Detailed Answer Review */}
      <section className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
              Detailed Answer Review
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Inspect every question alongside the verified answer and explanation.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', `All (${review.length})`],
                ['correct', `Correct (${result.correct})`],
                ['incorrect', `Incorrect (${result.incorrect})`],
                ['unanswered', `Unanswered (${result.unanswered})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  filter === key
                    ? 'bg-[#E8771F] border-[#E8771F] text-white'
                    : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200'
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
              className="rounded-xl border border-neutral-200 dark:border-neutral-800 p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                <span className="text-neutral-500 dark:text-neutral-400">
                  #{idx + 1} · {item.subject} · {item.difficulty}
                </span>
                {item.selectedAnswer === null ? (
                  <span className="inline-flex items-center gap-1 text-neutral-500">
                    <MinusCircle className="w-4 h-4" /> Unanswered (0)
                  </span>
                ) : item.isCorrect ? (
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" /> Correct (+1)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400">
                    <XCircle className="w-4 h-4" /> Incorrect (0)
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
                {item.options.map((opt, optIdx) => {
                  const isRight = optIdx === item.correctAnswer;
                  const isChosen = optIdx === item.selectedAnswer;
                  let cls = 'border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 text-neutral-700 dark:text-neutral-300';
                  if (isRight) {
                    cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 font-semibold';
                  } else if (isChosen && !isRight) {
                    cls = 'border-red-400 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300';
                  }
                  return (
                    <div key={optIdx} className={`px-3.5 py-2.5 rounded-lg border ${cls}`}>
                      {opt}
                      {isRight && ' ✓'}
                      {isChosen && !isRight && ' ✗ (Your choice)'}
                    </div>
                  );
                })}
              </div>

              <div className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 bg-[#FFEBD6]/45 dark:bg-neutral-900 rounded-lg p-3">
                <strong className="text-[#E8771F]">Explanation:</strong> {item.explanation}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
