import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Clock,
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Flame,
  Users,
  Sparkles,
  Volume2,
  VolumeX,
  Trophy,
  RefreshCw
} from 'lucide-react';
import { checkAnswer, submitQuiz } from '../api/quizApi';
import { FamilyPlayerResult, StartQuizResponse, SubmitQuizResponse } from '../types';
import { QuizVisualCard } from '../components/QuizVisuals';
import { useAuth } from '../context/AuthContext';
import { useSound } from '../context/SoundContext';
import { useLanguage } from '../context/LanguageContext';

interface InstantFeedback {
  isCorrect: boolean;
  correctAnswer: number;
  explanation: string;
  timedOut: boolean;
}

export function QuizPlayPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, getIdToken, recordCompletedAttempt } = useAuth();
  const { muted, toggleMute, playClick, playCorrect, playWrong, playVictory } = useSound();
  const { t } = useLanguage();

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
  const [feedbackMap, setFeedbackMap] = useState<Record<string, InstantFeedback>>({});
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [liveScore, setLiveScore] = useState(0);
  const [questionTimer, setQuestionTimer] = useState<number>(() => session?.perQuestionSeconds || 25);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [rapidStreak, setRapidStreak] = useState(0);

  const isFamilyMode = session?.mode === 'family-challenge' && Array.isArray(session.familyPlayers) && session.familyPlayers.length >= 2;
  const familyList = session?.familyPlayers || [];
  const [familyAnswers, setFamilyAnswers] = useState<Record<number, Record<string, number>>>({});
  const activeFamilyIdx = isFamilyMode ? currentIndex % familyList.length : 0;
  const activeFamilyPlayer = isFamilyMode ? familyList[activeFamilyIdx] : null;

  const answersRef = useRef<Record<string, number>>({});
  const familyAnswersRef = useRef<Record<number, Record<string, number>>>({});
  const elapsedRef = useRef<number>(0);
  const hasSubmittedRef = useRef(false);
  const submittedSubmissionRef = useRef<(SubmitQuizResponse & { familyScores?: FamilyPlayerResult[] }) | null>(null);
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
    if (!session) return;
    if (advanceTimeoutRef.current) {
      window.clearTimeout(advanceTimeoutRef.current);
      advanceTimeoutRef.current = null;
    }

    // If grading already completed for this session, go directly to Results
    if (submittedSubmissionRef.current) {
      navigate('/result', {
        replace: true,
        state: {
          submission: submittedSubmissionRef.current,
          categoryName: session.categoryName,
          classLevel: session.classLevel
        }
      });
      return;
    }

    if (hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const token = user ? await getIdToken() : null;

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

      let enrichedFamilyScores: FamilyPlayerResult[] | undefined;
      if (isFamilyMode && Array.isArray(resultRes.review)) {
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

      const submissionBundle: SubmitQuizResponse & { familyScores?: FamilyPlayerResult[] } = {
        ...resultRes,
        familyScores: enrichedFamilyScores
      };
      submittedSubmissionRef.current = submissionBundle;

      playVictory();

      try {
        sessionStorage.removeItem('starline_active_quiz');
        sessionStorage.setItem(
          'starline_last_result',
          JSON.stringify({
            ...submissionBundle,
            categoryName: session.categoryName,
            classLevel: session.classLevel
          })
        );
      } catch {}

      if (user) {
        try {
          await recordCompletedAttempt(resultRes.result, {
            profileFromServer: resultRes.profile,
            newBadges: resultRes.newlyUnlockedBadges,
          });
        } catch (syncErr) {
          console.warn(
            'Result graded, but Firestore background sync had a warning:',
            syncErr instanceof Error ? syncErr.message : syncErr
          );
        }
      }

      navigate('/result', {
        replace: true,
        state: {
          submission: submissionBundle,
          categoryName: session.categoryName,
          classLevel: session.classLevel
        }
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to submit quiz.';
      // Recover cleanly if this session was already graded and stored locally
      if (/already been submitted/i.test(msg)) {
        try {
          const rawSaved = sessionStorage.getItem('starline_last_result');
          if (rawSaved) {
            const parsed = JSON.parse(rawSaved);
            if (parsed?.result) {
              navigate('/result', {
                replace: true,
                state: {
                  submission: parsed,
                  categoryName: parsed.categoryName || session.categoryName,
                  classLevel: parsed.classLevel ?? session.classLevel
                }
              });
              return;
            }
          }
        } catch {}
      }
      hasSubmittedRef.current = false;
      setSubmitting(false);
      setSubmitError(msg);
    }
  }, [session, user, getIdToken, recordCompletedAttempt, navigate, isFamilyMode, familyList, playVictory]);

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

  const verifyWithServer = useCallback(
    async (questionId: string, optionIndex: number | null, timedOut: boolean) => {
      if (!session) return;
      setCheckingId(questionId);
      try {
        const res = await checkAnswer({
          quizSessionToken: session.quizSessionToken,
          questionId,
          optionIndex
        });
        setFeedbackMap((prev) => ({
          ...prev,
          [questionId]: {
            isCorrect: res.isCorrect,
            correctAnswer: res.correctAnswer,
            explanation: res.explanation,
            timedOut
          }
        }));
        if (optionIndex !== null) {
          if (res.isCorrect) {
            setLiveScore((s) => s + 1);
            setRapidStreak((st) => st + 1);
            playCorrect();
          } else {
            setRapidStreak(0);
            playWrong();
          }
        } else {
          setRapidStreak(0);
          playWrong();
        }
      } catch {
        setFeedbackMap((prev) => ({
          ...prev,
          [questionId]: {
            isCorrect: false,
            correctAnswer: -1,
            explanation: '',
            timedOut
          }
        }));
      } finally {
        setCheckingId(null);
      }

      if (session.mode === 'rapid-fire') {
        advanceTimeoutRef.current = window.setTimeout(() => {
          advanceQuestion();
        }, 1600);
      }
    },
    [session, playCorrect, playWrong, advanceQuestion]
  );

  // Elapsed timer
  useEffect(() => {
    if (!session || submitting) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [session, submitting]);

  const currentQuestion = session?.questions?.[currentIndex];
  const isCurrentLocked = currentQuestion ? Boolean(lockedQuestions[currentQuestion.id]) : false;

  // Countdown timer: pauses immediately when question is locked so player can read feedback
  useEffect(() => {
    if (!session || submitting || !currentQuestion || isCurrentLocked) return;

    const timer = window.setInterval(() => {
      setQuestionTimer((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setLockedQuestions((l) => ({ ...l, [currentQuestion.id]: true }));
          void verifyWithServer(currentQuestion.id, null, true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [session, currentQuestion, isCurrentLocked, submitting, verifyWithServer]);

  useEffect(() => {
    return () => {
      if (advanceTimeoutRef.current) window.clearTimeout(advanceTimeoutRef.current);
    };
  }, []);

  if (!session || !session.questions || session.questions.length === 0 || !currentQuestion) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#222222] p-8 text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-[#B84B06] dark:text-[#FB923C] mx-auto" />
        <h1 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white">
          {t('play.noSession')}
        </h1>
        <p className="text-sm text-neutral-700 dark:text-neutral-300">
          {t('play.noSessionDesc')}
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

  const totalQ = session.questions.length;
  const isLocked = isCurrentLocked;
  const selectedOption = answers[currentQuestion.id];
  const feedback = feedbackMap[currentQuestion.id];
  const isChecking = checkingId === currentQuestion.id;
  const progressPct = Math.round(((currentIndex + 1) / totalQ) * 100);
  const optionLabels = ['A', 'B', 'C', 'D'];
  const isUrgent = !isLocked && questionTimer <= 6;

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

    void verifyWithServer(currentQuestion.id, optIndex, false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4 sm:space-y-5">
      {/* Family / Group Turn Banner */}
      {isFamilyMode && activeFamilyPlayer && (
        <div className="rounded-2xl bg-[#FFEBD6] dark:bg-[#E8771F]/20 border border-[#E8771F]/50 px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#B84B06] dark:text-[#FDBA74]" />
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#9A3D04] dark:text-[#FDBA74]">
                Pass &amp; Play Turn
              </div>
              <div className="font-display font-extrabold text-base text-[#1A1A1A] dark:text-white">
                {activeFamilyPlayer}’s Question
              </div>
            </div>
          </div>
          <div className="text-xs font-mono font-bold text-neutral-800 dark:text-neutral-200">
            Player {activeFamilyIdx + 1} / {familyList.length}
          </div>
        </div>
      )}

      {/* Top Status HUD: Progress Q3/10, Live Score, Countdown Timer, Sound Toggle */}
      <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#B84B06] dark:text-[#FDBA74] truncate">
              {session.tournamentTitle ? `${session.tournamentTitle} · ` : ''}
              {session.categoryName}
              {session.classLevel ? ` · Class ${session.classLevel}` : ''}
            </div>
            <div className="flex items-center gap-2.5 mt-0.5">
              <span className="font-display text-lg sm:text-xl font-extrabold text-[#1A1A1A] dark:text-white tabular-nums">
                {t('play.questionOf', { current: currentIndex + 1, total: totalQ })}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 font-mono text-xs font-extrabold text-emerald-800 dark:text-emerald-300 tabular-nums">
                <Trophy className="w-3.5 h-3.5" />
                {t('play.score')}: {liveScore}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {session.mode === 'rapid-fire' && rapidStreak > 0 && (
              <div className="min-h-[48px] px-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 font-mono text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1 tabular-nums">
                <Flame className="w-4 h-4 text-[#B84B06] dark:text-[#FB923C]" />
                {rapidStreak}x
              </div>
            )}

            <div
              role="timer"
              aria-label={`${questionTimer} seconds left`}
              className={`min-h-[48px] px-3.5 rounded-xl border-2 font-mono text-sm font-extrabold flex items-center gap-1.5 tabular-nums ${
                isUrgent
                  ? 'animate-timer-urgent bg-red-50 dark:bg-red-950/50 border-red-500 text-red-700 dark:text-red-300'
                  : 'bg-[#FFEBD6]/75 dark:bg-[#E8771F]/20 border-[#E8771F]/50 text-[#1A1A1A] dark:text-white'
              }`}
            >
              <Clock className="w-4 h-4 text-[#B84B06] dark:text-[#FB923C]" />
              {questionTimer}s
            </div>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? t('play.soundOff') : t('play.soundOn')}
              aria-pressed={!muted}
              className="w-12 h-12 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:border-[#B84B06] flex items-center justify-center text-neutral-800 dark:text-neutral-100 cursor-pointer shrink-0"
            >
              {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => void finishQuiz()}
              className="min-h-[48px] px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:border-[#B84B06] text-xs font-bold text-neutral-800 dark:text-neutral-200 cursor-pointer shrink-0"
            >
              {t('play.finishEarly')}
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div
          className="mt-3.5 w-full h-3 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Question ${currentIndex + 1} of ${totalQ}`}
        >
          <div
            className="h-full bg-gradient-to-r from-[#B84B06] to-[#FF6A1A] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-3xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-3">
          <span>
            {currentQuestion.subject}
            {currentQuestion.topic ? ` · ${currentQuestion.topic}` : ''}
          </span>
          <span className="font-mono">{currentQuestion.difficulty}</span>
        </div>

        <QuizVisualCard
          questionId={currentQuestion.id}
          imageUrl={currentQuestion.imageUrl}
          visualType={currentQuestion.visualType}
          visualKey={currentQuestion.visualKey}
          memorySequence={currentQuestion.memorySequence}
          allowReplay={session.mode === 'practice'}
        />

        <h2 className="font-display text-lg sm:text-2xl font-bold text-[#1A1A1A] dark:text-white leading-snug">
          {currentQuestion.question}
        </h2>

        {/* Four Large Answer Buttons (all >= 52px tall, icon + text + color for accessibility) */}
        <div className="mt-5 space-y-3" role="radiogroup" aria-label="Answer Options">
          {currentQuestion.options.map((optionText, idx) => {
            const isSelected = selectedOption === idx;
            const hasRevealed = Boolean(feedback && feedback.correctAnswer >= 0);
            const isCorrectOption = hasRevealed && feedback!.correctAnswer === idx;
            const isWrongSelected = hasRevealed && isSelected && !feedback!.isCorrect;

            let cardCls =
              'border-neutral-300 dark:border-neutral-700 hover:border-[#B84B06] hover:bg-neutral-50 dark:hover:bg-neutral-800/60 cursor-pointer';
            let badgeCls = 'bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-100';

            if (isCorrectOption) {
              cardCls =
                'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 shadow-sm';
              badgeCls = 'bg-emerald-700 text-white';
            } else if (isWrongSelected) {
              cardCls =
                'border-red-600 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-100 shadow-sm';
              badgeCls = 'bg-red-700 text-white';
            } else if (isSelected) {
              cardCls =
                'border-[#B84B06] bg-[#FFEBD6]/80 dark:bg-[#E8771F]/25 text-[#1A1A1A] dark:text-white shadow-sm';
              badgeCls = 'bg-[#B84B06] text-white';
            } else if (isLocked) {
              cardCls = 'border-neutral-200 dark:border-neutral-800 opacity-60 cursor-not-allowed';
            }

            return (
              <button
                key={`${currentQuestion.id}-opt-${idx}`}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={isLocked || submitting}
                onClick={() => handleSelectOption(idx)}
                className={`w-full min-h-[54px] text-left p-3.5 sm:p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 ${cardCls}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-xl font-mono text-sm font-extrabold flex items-center justify-center shrink-0 ${badgeCls}`}
                  >
                    {optionLabels[idx]}
                  </span>
                  <span className="text-sm sm:text-base font-semibold break-words">
                    {optionText}
                  </span>
                </div>

                {isCorrectOption && (
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-800 dark:text-emerald-300 shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                    <span className="hidden sm:inline">{t('result.correct')}</span>
                  </span>
                )}
                {isWrongSelected && (
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-red-800 dark:text-red-300 shrink-0">
                    <XCircle className="w-5 h-5" />
                    <span className="hidden sm:inline">{t('result.wrong')}</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Instant Feedback & One-Line Explanation */}
        <div className="mt-5 pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-3" aria-live="polite">
          {!isLocked ? (
            <div className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#B84B06] dark:text-[#FB923C] shrink-0" />
              <span>{t('play.selectHint')}</span>
            </div>
          ) : isChecking ? (
            <div className="p-3.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-xs sm:text-sm font-semibold text-neutral-700 dark:text-neutral-200">
              {t('play.checking')}
            </div>
          ) : (
            <div
              className={`rounded-2xl border-2 p-4 space-y-2 ${
                feedback?.isCorrect
                  ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-500 text-emerald-950 dark:text-emerald-100'
                  : 'bg-amber-50 dark:bg-amber-950/35 border-amber-500 text-amber-950 dark:text-amber-100'
              }`}
            >
              <div className="flex items-center gap-2 font-display font-bold text-sm sm:text-base">
                {feedback?.isCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span>{t('play.correctTitle')}</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-red-700 dark:text-red-400 shrink-0" />
                    <span>{feedback?.timedOut ? t('play.timeUpTitle') : t('play.wrongTitle')}</span>
                  </>
                )}
              </div>
              {feedback?.explanation && (
                <p className="text-xs sm:text-sm leading-relaxed opacity-95">
                  {feedback.explanation}
                </p>
              )}
            </div>
          )}

          {isLocked && !isChecking && (
            <button
              type="button"
              disabled={submitting}
              onClick={advanceQuestion}
              className="w-full min-h-[52px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#B84B06] hover:bg-[#9A3D04] text-white font-display font-bold text-base cursor-pointer shadow-sm"
            >
              <span>
                {currentIndex + 1 >= totalQ
                  ? submitting
                    ? t('common.loading')
                    : t('play.viewResults')
                  : t('play.nextQuestion')}
              </span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {submitError && (
          <div
            role="alert"
            className="mt-4 p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-xs sm:text-sm text-red-800 dark:text-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <span>{submitError}</span>
            <button
              type="button"
              onClick={() => void finishQuiz()}
              className="min-h-[48px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold cursor-pointer shrink-0"
            >
              <RefreshCw className="w-4 h-4" />
              {t('play.retrySubmit')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
