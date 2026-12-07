import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Clock,
  Lock,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Users,
  Sparkles
} from 'lucide-react';
import { submitQuiz } from '../api/quizApi';
import { FamilyPlayerResult, StartQuizResponse } from '../types';
import { QuizVisualCard } from '../components/QuizVisuals';
import { useAuth } from '../context/AuthContext';
import { useSound } from '../context/SoundContext';

export function QuizPlayPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, getIdToken, refreshProfile } = useAuth();
  const { playClick, playVictory } = useSound();

  const [session] = useState<StartQuizResponse | null>(() => {
    const stateSession = (location.state as { session?: StartQuizResponse } | null)?.session;
    if (stateSession) return stateSession;
    try {
      const saved = sessionStorage.getItem('starline_active_quiz');
      return saved ? (JSON.parse(saved) as StartQuizResponse) : null;
    } catch {
      return null;
    }
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [lockedQuestions, setLockedQuestions] = useState<Record<string, boolean>>({});
  const [questionTimer, setQuestionTimer] = useState<number>(() => session?.perQuestionSeconds || 25);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [rapidStreak, setRapidStreak] = useState(0);

  // Family & Group mode tracking: record each player's answers map { playerIdx -> answers }
  const isFamilyMode = session?.mode === 'family-challenge' && Array.isArray(session.familyPlayers) && session.familyPlayers.length >= 2;
  const familyList = session?.familyPlayers || [];
  const [familyAnswers, setFamilyAnswers] = useState<Record<number, Record<string, number>>>({});
  const activeFamilyIdx = isFamilyMode ? currentIndex % familyList.length : 0;
  const activeFamilyPlayer = isFamilyMode ? familyList[activeFamilyIdx] : null;

  const answersRef = useRef<Record<string, number>>({});
  const familyAnswersRef = useRef<Record<number, Record<string, number>>>({});
  const elapsedRef = useRef<number>(0);
  const hasSubmittedRef = useRef(false);
  const advanceTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    familyAnswersRef.current = familyAnswers;
  }, [familyAnswers]);

  useEffect(() => {
    elapsedRef.current = elapsedSeconds;
  }, [elapsedSeconds]);

  useEffect(() => {
    if (session) {
      document.title = `Playing ${session.categoryName} | Quiz Arena`;
    }
  }, [session]);

  const finishQuiz = useCallback(async () => {
    if (!session || hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const token = user ? await getIdToken() : null;

      // For family pass-and-play, pass tentative participant breakdown (server grades official session answers; client tags per-player Q assignment)
      const familyBreakdown: FamilyPlayerResult[] | undefined = isFamilyMode
        ? familyList.map((name, pIdx) => {
            const pMap = familyAnswersRef.current[pIdx] || {};
            return {
              name,
              score: 0,
              correct: 0,
              answered: Object.keys(pMap).length
            };
          })
        : undefined;

      const resultRes = await submitQuiz(
        {
          quizSessionToken: session.quizSessionToken,
          answers: answersRef.current,
          timeTakenSeconds: Math.max(1, elapsedRef.current),
          familyScores: familyBreakdown
        },
        token
      );

      // Enrich family player exact scores using the server-verified review array!
      let enrichedFamilyScores: FamilyPlayerResult[] | undefined;
      if (isFamilyMode && resultRes.review) {
        const scoreAccumulator = familyList.map((name) => ({ name, score: 0, correct: 0, answered: 0 }));
        session.questions.forEach((q, qIdx) => {
          const pIdx = qIdx % familyList.length;
          const rev = resultRes.review.find((r) => r.id === q.id);
          if (rev) {
            if (rev.selectedAnswer !== null) scoreAccumulator[pIdx].answered += 1;
            if (rev.isCorrect) {
              scoreAccumulator[pIdx].correct += 1;
              scoreAccumulator[pIdx].score += 1;
            }
          }
        });
        enrichedFamilyScores = scoreAccumulator.sort((a, b) => b.score - a.score);
      }

      playVictory();

      try {
        sessionStorage.removeItem('starline_active_quiz');
        sessionStorage.setItem(
          'starline_last_result',
          JSON.stringify({
            ...resultRes,
            familyScores: enrichedFamilyScores,
            categoryName: session.categoryName,
            classLevel: session.classLevel
          })
        );
      } catch {}

      if (user) {
        await refreshProfile();
      }

      navigate('/result', {
        replace: true,
        state: {
          submission: {
            ...resultRes,
            familyScores: enrichedFamilyScores
          },
          categoryName: session.categoryName,
          classLevel: session.classLevel
        }
      });
    } catch (err) {
      hasSubmittedRef.current = false;
      setSubmitting(false);
      setSubmitError(err instanceof Error ? err.message : 'Failed to submit quiz.');
    }
  }, [session, user, getIdToken, refreshProfile, navigate, isFamilyMode, familyList, playVictory]);

  const advanceQuestion = useCallback(() => {
    if (!session) return;
    if (advanceTimeoutRef.current) {
      window.clearTimeout(advanceTimeoutRef.current);
      advanceTimeoutRef.current = null;
    }

    if (currentIndex + 1 >= session.questions.length) {
      void finishQuiz();
    } else {
      setCurrentIndex((prev) => prev + 1);
      setQuestionTimer(session.perQuestionSeconds || 25);
    }
  }, [session, currentIndex, finishQuiz]);

  // Elapsed timer
  useEffect(() => {
    if (!session || submitting) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [session, submitting]);

  // Countdown timer (Practice mode still displays timer gently, or auto-advances on timed modes)
  useEffect(() => {
    if (!session || submitting) return;
    const currentQ = session.questions[currentIndex];
    if (!currentQ) return;

    const timer = window.setInterval(() => {
      setQuestionTimer((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setLockedQuestions((l) => ({ ...l, [currentQ.id]: true }));
          setRapidStreak(0);
          advanceTimeoutRef.current = window.setTimeout(() => {
            advanceQuestion();
          }, 450);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [session, currentIndex, submitting, advanceQuestion]);

  useEffect(() => {
    return () => {
      if (advanceTimeoutRef.current) window.clearTimeout(advanceTimeoutRef.current);
    };
  }, []);

  if (!session || !session.questions || session.questions.length === 0) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#222222] p-8 text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-[#E8771F] mx-auto" />
        <h1 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white">
          No Active Quiz Session
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-300">
          Choose an arena from the Hub to start a fresh, server-verified quiz session.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E8771F] text-white font-semibold text-sm"
        >
          Go to Arena Hub
        </Link>
      </div>
    );
  }

  const currentQuestion = session.questions[currentIndex];
  const totalQ = session.questions.length;
  const isLocked = Boolean(lockedQuestions[currentQuestion.id]);
  const selectedOption = answers[currentQuestion.id];
  const progressPct = Math.round(((currentIndex + 1) / totalQ) * 100);
  const optionLabels = ['A', 'B', 'C', 'D'];

  const handleSelectOption = (optIndex: number) => {
    if (isLocked || submitting) return;
    playClick();

    const nextAnswers = { ...answers, [currentQuestion.id]: optIndex };
    answersRef.current = nextAnswers;
    setAnswers(nextAnswers);
    setLockedQuestions((prev) => ({ ...prev, [currentQuestion.id]: true }));

    if (isFamilyMode) {
      const nextFam = {
        ...familyAnswers,
        [activeFamilyIdx]: { ...(familyAnswers[activeFamilyIdx] || {}), [currentQuestion.id]: optIndex }
      };
      familyAnswersRef.current = nextFam;
      setFamilyAnswers(nextFam);
    }

    if (session.mode === 'rapid-fire') {
      setRapidStreak((s) => s + 1);
    }

    advanceTimeoutRef.current = window.setTimeout(() => {
      advanceQuestion();
    }, session.mode === 'rapid-fire' ? 600 : 900);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Family / Group Turn Banner */}
      {isFamilyMode && activeFamilyPlayer && (
        <div className="rounded-2xl bg-[#FFEBD6] dark:bg-[#E8771F]/20 border border-[#E8771F]/40 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#E8771F]" />
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#E8771F]">
                Pass &amp; Play Turn
              </div>
              <div className="font-display font-extrabold text-base text-[#1A1A1A] dark:text-white">
                {activeFamilyPlayer}’s Question
              </div>
            </div>
          </div>
          <div className="text-xs font-mono font-semibold text-neutral-700 dark:text-neutral-200">
            Player {(activeFamilyIdx + 1)} of {familyList.length}
          </div>
        </div>
      )}

      {/* Top Status Bar */}
      <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#E8771F]">
              {session.tournamentTitle ? `${session.tournamentTitle} · ` : ''}
              {session.categoryName}
              {session.classLevel ? ` · Class ${session.classLevel}` : ''}
              {' · '}
              <span className="capitalize">{session.mode.replace('-', ' ')}</span>
            </div>
            <div className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white tabular-nums">
              Question {currentIndex + 1} of {totalQ}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {session.mode === 'rapid-fire' && rapidStreak > 0 && (
              <div className="px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 font-mono text-xs font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5 tabular-nums">
                <Flame className="w-4 h-4 text-[#FF4500]" />
                {rapidStreak} answered
              </div>
            )}

            <div
              className={`px-3.5 py-2 rounded-xl border font-mono text-sm font-bold flex items-center gap-2 tabular-nums ${
                questionTimer <= 6
                  ? 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800 text-red-600 dark:text-red-400'
                  : 'bg-[#FFEBD6]/60 dark:bg-[#E8771F]/15 border-[#E8771F]/40 text-[#1A1A1A] dark:text-white'
              }`}
            >
              <Clock className="w-4 h-4 text-[#E8771F]" />
              {questionTimer}s
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={() => void finishQuiz()}
              className="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 hover:border-[#E8771F] text-xs font-semibold text-neutral-700 dark:text-neutral-200 cursor-pointer"
            >
              Finish Early
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 w-full h-2 rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#E8771F] to-[#FF4500] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-3xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-4">
          <span>
            {currentQuestion.subject}
            {currentQuestion.topic ? ` · ${currentQuestion.topic}` : ''}
          </span>
          <span className="font-mono">Difficulty: {currentQuestion.difficulty}</span>
        </div>

        {/* Visual, Photo, Logo, Emoji, Spot-the-Difference or Memory Card */}
        <QuizVisualCard
          questionId={currentQuestion.id}
          imageUrl={currentQuestion.imageUrl}
          visualType={currentQuestion.visualType}
          visualKey={currentQuestion.visualKey}
          memorySequence={currentQuestion.memorySequence}
          allowReplay={session.mode === 'practice'}
        />

        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1A1A1A] dark:text-white leading-snug">
          {currentQuestion.question}
        </h2>

        {/* Four Options */}
        <div className="mt-6 space-y-3" role="radiogroup" aria-label="Answer Options">
          {currentQuestion.options.map((optionText, idx) => {
            const isSelected = selectedOption === idx;
            return (
              <button
                key={`${currentQuestion.id}-opt-${idx}`}
                type="button"
                disabled={isLocked || submitting}
                onClick={() => handleSelectOption(idx)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'border-[#E8771F] bg-[#FFEBD6]/70 dark:bg-[#E8771F]/25 text-[#1A1A1A] dark:text-white shadow-sm'
                    : isLocked
                    ? 'border-neutral-200 dark:border-neutral-800 opacity-55 cursor-not-allowed'
                    : 'border-neutral-200 dark:border-neutral-700 hover:border-[#E8771F] hover:bg-neutral-50 dark:hover:bg-neutral-800/50 cursor-pointer'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-lg font-mono text-sm font-bold flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-[#E8771F] text-white'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200'
                    }`}
                  >
                    {optionLabels[idx]}
                  </span>
                  <span className="text-sm sm:text-base font-medium text-[#1A1A1A] dark:text-white">
                    {optionText}
                  </span>
                </div>

                {isSelected && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#E8771F] shrink-0">
                    <Lock className="w-3.5 h-3.5" />
                    Locked
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Footer feedback */}
        <div className="mt-6 pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between gap-3">
          <div className="text-xs text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
            {isLocked ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#E8771F]" />
                <span>Answer locked — advancing automatically...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-[#E8771F]" />
                <span>Select one option to lock (+1 if correct, zero negative marks).</span>
              </>
            )}
          </div>

          {isLocked && (
            <button
              type="button"
              disabled={submitting}
              onClick={advanceQuestion}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1A1A1A] dark:bg-[#E8771F] text-white text-xs font-semibold cursor-pointer shrink-0"
            >
              {currentIndex + 1 >= totalQ ? (submitting ? 'Submitting...' : 'View Result') : 'Next'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {submitError && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300">
            {submitError}
          </div>
        )}
      </div>
    </div>
  );
}
