import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Copy,
  Play,
  Radio,
  RefreshCw,
  Share2,
  Trophy,
  Users,
  Wifi,
  WifiOff,
  XCircle
} from 'lucide-react';
import {
  createMultiplayerRoom,
  fetchCatalog,
  fetchMultiplayerRoom,
  fetchOpenMultiplayerRooms,
  startQuiz
} from '../api/quizApi';
import { CatalogResponse } from '../types';
import { useAuth } from '../context/AuthContext';
import { useSound } from '../context/SoundContext';
import { useLanguage } from '../context/LanguageContext';
import { useMultiplayerSocket } from '../hooks/useMultiplayerSocket';
import { QuizVisualCard } from '../components/QuizVisuals';

export function MultiplayerPage() {
  const { code: routeCode } = useParams<{ code?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, profile, getIdToken, recordCompletedAttempt } = useAuth();
  const { playClick, playVictory } = useSound();
  const { t } = useLanguage();
  const {
    connected,
    connectionStatus,
    reconnectAttempt,
    room,
    playerId,
    myAnswerIndex,
    error: wsError,
    connectAndJoin,
    retryConnection,
    startMatch,
    submitAnswer,
    disconnect
  } = useMultiplayerSocket();

  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [openRooms, setOpenRooms] = useState<Array<{
    code: string;
    hostName: string;
    category: string;
    questionCount: number;
    secondsPerQuestion: number;
    playerCount: number;
  }>>([]);
  const [loadingRooms, setLoadingRooms] = useState(true);

  const [playerName, setPlayerName] = useState<string>(() => profile?.displayName || user?.displayName || '');
  const [joinCode, setJoinCode] = useState<string>(routeCode || '');

  const [createCategory, setCreateCategory] = useState<string>(() => searchParams.get('category') || 'fun-entertainment');
  const [createClass, setCreateClass] = useState<number>(8);
  const [createCount, setCreateCount] = useState<number>(10);
  const [createSeconds, setCreateSeconds] = useState<number>(20);
  const [creating, setCreating] = useState(false);
  const [launchingSolo, setLaunchingSolo] = useState(false);
  const [autoFallbackPaused, setAutoFallbackPaused] = useState(false);
  const [fallbackCountdown, setFallbackCountdown] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [roundSecondsLeft, setRoundSecondsLeft] = useState<number>(0);
  const savedMatchRoomsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (profile?.displayName && !playerName) {
      setPlayerName(profile.displayName);
    }
  }, [profile?.displayName, playerName]);

  const loadLobbyData = useCallback(async () => {
    setLoadingRooms(true);
    try {
      const [catRes, roomsRes] = await Promise.all([fetchCatalog(), fetchOpenMultiplayerRooms()]);
      setCatalog(catRes);
      setOpenRooms(roomsRes.rooms || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRooms(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Live Multiplayer Rooms | Quiz Arena – Starline Adventures';
    void loadLobbyData();
  }, [loadLobbyData]);

  // If landed on /multiplayer/:code without active socket yet, pre-fill and attempt connection
  useEffect(() => {
    if (routeCode && connectionStatus === 'idle' && !room) {
      const normalized = routeCode.trim().toUpperCase();
      setJoinCode(normalized);
      fetchMultiplayerRoom(normalized)
        .then((res) => {
          if (res.room) {
            const cleanName = (profile?.displayName || user?.displayName || '').trim() || `Guest ${Math.floor(100 + Math.random() * 899)}`;
            connectAndJoin({
              roomCode: normalized,
              playerName: cleanName,
              uid: user?.uid
            });
          }
        })
        .catch(() => {});
    }
  }, [routeCode, connectionStatus, room, profile?.displayName, user?.displayName, user?.uid, connectAndJoin]);

  useEffect(() => {
    if (!room || room.phase !== 'question' || !room.questionDeadlineAt) {
      setRoundSecondsLeft(0);
      return;
    }
    const updateTick = () => {
      const left = Math.max(0, Math.ceil((room.questionDeadlineAt! - Date.now()) / 1000));
      setRoundSecondsLeft(left);
    };
    updateTick();
    const id = window.setInterval(updateTick, 350);
    return () => window.clearInterval(id);
  }, [room]);

  useEffect(() => {
    if (room?.phase !== 'finished') return;
    playVictory();

    if (!user || !playerId) return;
    const matchKey = `${room.code}_${user.uid}`;
    if (savedMatchRoomsRef.current.has(matchKey)) return;

    const myPlayer = room.players.find((p) => p.id === playerId);
    if (!myPlayer) return;

    savedMatchRoomsRef.current.add(matchKey);
    const totalQ = Math.max(1, Number(room.questionCount || 10));
    const correct = Math.max(0, Number(myPlayer.correctCount || 0));
    const attempted = Math.max(0, Number(myPlayer.answeredCount || 0));
    const pct = Math.round((correct / totalQ) * 100);
    const perfLevel =
      pct >= 90
        ? 'Quiz Champion'
        : pct >= 75
        ? 'Star Performer'
        : pct >= 55
        ? 'Sharp Challenger'
        : 'Keep Exploring';

    void recordCompletedAttempt({
      id: `res_mp_${room.code}_${user.uid}`,
      uid: user.uid,
      displayName: profile?.displayName || myPlayer.name || user.displayName || 'Player',
      category: room.category || 'fun-entertainment',
      classLevel: null,
      subject: 'Multiplayer Live',
      difficulty: 'all',
      mode: 'multiplayer',
      venueId: room.venueId || null,
      roomCode: room.code,
      totalQuestions: totalQ,
      attempted,
      correct,
      incorrect: Math.max(0, attempted - correct),
      unanswered: Math.max(0, totalQ - attempted),
      score: Math.max(0, Number(myPlayer.score || 0)),
      percentage: pct,
      timeTakenSeconds: Math.max(1, totalQ * Math.max(5, Number(room.secondsPerQuestion || 20))),
      performanceLevel: perfLevel,
      createdAt: new Date().toISOString(),
    }).catch((err) => {
      console.warn('Multiplayer Firestore save note:', err instanceof Error ? err.message : err);
    });
  }, [room, user, playerId, profile?.displayName, playVictory, recordCompletedAttempt]);

  const handleFallbackToSolo = useCallback(async () => {
    if (launchingSolo) return;
    setLaunchingSolo(true);
    setFormError(null);
    const targetCategory = room?.category || createCategory || 'fun-entertainment';
    const targetCount = room?.questionCount || createCount || 10;
    try {
      const token = user ? await getIdToken() : null;
      const session = await startQuiz(
        {
          category: targetCategory,
          classLevel: targetCategory === 'education' ? createClass : undefined,
          mode: 'timed',
          count: targetCount,
          guestName: playerName.trim() || undefined
        },
        token
      );
      disconnect();
      try {
        sessionStorage.setItem('starline_active_quiz', JSON.stringify(session));
      } catch {}
      navigate('/play', { state: { session } });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not switch to solo mode.');
      setLaunchingSolo(false);
    }
  }, [launchingSolo, room?.category, room?.questionCount, createCategory, createCount, createClass, user, getIdToken, playerName, disconnect, navigate]);

  // Automatic fallback countdown when WebSocket connection permanently fails
  useEffect(() => {
    if (connectionStatus !== 'failed' || autoFallbackPaused) {
      setFallbackCountdown(null);
      return;
    }
    setFallbackCountdown(5);
    const interval = window.setInterval(() => {
      setFallbackCountdown((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          window.clearInterval(interval);
          void handleFallbackToSolo();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [connectionStatus, autoFallbackPaused, handleFallbackToSolo]);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    setFormError(null);
    setAutoFallbackPaused(false);
    const cleanName = playerName.trim() || 'Host Player';
    setCreating(true);
    try {
      const token = user ? await getIdToken() : null;
      const res = await createMultiplayerRoom(
        {
          category: createCategory,
          classLevel: createCategory === 'education' ? createClass : undefined,
          count: createCount,
          secondsPerQuestion: createSeconds,
          hostName: cleanName
        },
        token
      );
      connectAndJoin({
        roomCode: res.roomCode,
        playerName: cleanName,
        playerId: res.hostPlayerId,
        uid: user?.uid
      });
      navigate(`/multiplayer/${res.roomCode}`, { replace: true });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to create multiplayer room.');
    } finally {
      setCreating(false);
    }
  };

  const handleJoinRoom = (targetCode: string) => {
    playClick();
    setFormError(null);
    setAutoFallbackPaused(false);
    const normalized = targetCode.trim().toUpperCase();
    if (normalized.length < 4) {
      setFormError('Enter a valid 6-character room code.');
      return;
    }
    const cleanName = playerName.trim() || `Guest ${Math.floor(100 + Math.random() * 899)}`;
    connectAndJoin({
      roomCode: normalized,
      playerName: cleanName,
      uid: user?.uid
    });
    navigate(`/multiplayer/${normalized}`, { replace: true });
  };

  const roomShareUrl = room ? `${window.location.origin}/quiz-arena/multiplayer/${room.code}` : '';

  const handleCopyCode = () => {
    if (!room) return;
    navigator.clipboard?.writeText(roomShareUrl).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleShareInvite = () => {
    if (!room) return;
    const text = `Join my Starline Quiz Arena multiplayer room! Code: ${room.code} — ${roomShareUrl}`;
    if (navigator.share) {
      navigator.share({ title: 'Starline Quiz Arena Multiplayer', text, url: roomShareUrl }).catch(() => {});
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    }
  };

  const sortedPlayers = useMemo(
    () => [...(room?.players || [])].sort((a, b) => (b.score - a.score) || (b.correctCount - a.correctCount)),
    [room?.players]
  );

  const isHost = Boolean(room && playerId && room.hostPlayerId === playerId);

  const statusBadge = () => {
    if (connectionStatus === 'connected' || connected) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 font-bold text-xs">
          <Wifi className="w-3.5 h-3.5" />
          {t('mp.statusConnected')}
        </span>
      );
    }
    if (connectionStatus === 'failed') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-800 dark:text-red-300 font-bold text-xs">
          <WifiOff className="w-3.5 h-3.5" />
          {t('mp.statusFailed')}
        </span>
      );
    }
    if (connectionStatus === 'reconnecting') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 font-bold text-xs">
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          {t('mp.statusReconnecting', { attempt: Math.min(3, Math.max(1, reconnectAttempt)) })}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 font-bold text-xs">
        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
        {t('mp.statusConnecting')}
      </span>
    );
  };

  // Automatic Solo Mode Fallback Banner if WebSocket fails
  const fallbackBanner = connectionStatus === 'failed' && (
    <div
      role="alert"
      className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-500 p-5 space-y-3"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-6 h-6 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h2 className="font-display font-bold text-base text-amber-950 dark:text-amber-100">
            {t('mp.fallbackTitle')}
          </h2>
          <p className="text-xs sm:text-sm text-amber-900 dark:text-amber-200">
            {t('mp.fallbackDesc')}
            {!autoFallbackPaused && fallbackCountdown !== null && fallbackCountdown > 0 && (
              <span className="font-bold"> ({fallbackCountdown}s)</span>
            )}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          disabled={launchingSolo}
          onClick={() => void handleFallbackToSolo()}
          className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#B84B06] hover:bg-[#9A3D04] text-white text-sm font-bold cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          {launchingSolo ? t('cat.starting') : t('mp.playSoloFallback')}
        </button>
        <button
          type="button"
          onClick={() => {
            setAutoFallbackPaused(true);
            retryConnection();
          }}
          className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-400 dark:border-neutral-600 text-neutral-900 dark:text-white text-sm font-bold cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          {t('mp.retryWs')}
        </button>
      </div>
    </div>
  );

  // Active Room View
  if (room) {
    const q = room.currentQuestion;
    const optionLabels = ['A', 'B', 'C', 'D'];

    return (
      <div className="max-w-5xl mx-auto space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              disconnect();
              navigate('/multiplayer', { replace: true });
            }}
            className="min-h-[48px] inline-flex items-center gap-1.5 text-sm font-bold text-neutral-700 dark:text-neutral-300 hover:text-[#B84B06] dark:hover:text-[#FDBA74] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {t('mp.leaveRoom')}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {statusBadge()}
            <button
              type="button"
              onClick={handleCopyCode}
              className="min-h-[48px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 font-mono text-xs font-bold text-[#1A1A1A] dark:text-white cursor-pointer"
            >
              <Copy className="w-4 h-4 text-[#B84B06] dark:text-[#FB923C]" />
              {copied ? t('mp.copied') : t('mp.copyCode', { code: room.code })}
            </button>
            <button
              type="button"
              onClick={handleShareInvite}
              className="min-h-[48px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              {t('mp.shareRoom')}
            </button>
          </div>
        </div>

        {fallbackBanner}

        {wsError && connectionStatus !== 'failed' && (
          <div role="alert" className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2">
            <span>{wsError}</span>
            <button
              type="button"
              onClick={() => void handleFallbackToSolo()}
              className="min-h-[40px] px-3 py-1 rounded-lg bg-[#B84B06] text-white font-bold shrink-0 cursor-pointer"
            >
              {t('mp.playSoloFallback')}
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Stage */}
          <div className="lg:col-span-8 space-y-5">
            {room.phase === 'waiting' && (
              <div className="rounded-3xl bg-[#1A1A1A] text-white p-6 sm:p-8 border border-neutral-800 space-y-5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#FDBA74]">
                  Multiplayer Lobby · {room.category}
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
                  Room Code: <span className="font-mono text-[#FB923C]">{room.code}</span>
                </h1>
                <p className="text-sm text-neutral-300">
                  {room.questionCount} questions · {room.secondsPerQuestion}s per round · Synchronized server countdown.
                </p>

                {/* Visible Waiting Lobby Player Roster */}
                <div className="rounded-2xl bg-white/5 border border-white/15 p-4 space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#FDBA74] flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    {t('mp.playersInLobby', { count: room.players.length })}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {room.players.map((p) => (
                      <div
                        key={p.id}
                        className="px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-semibold flex items-center gap-2"
                      >
                        <span className={`w-2 h-2 rounded-full ${p.connected ? 'bg-emerald-400' : 'bg-neutral-400'}`} />
                        <span>{p.name}</span>
                        {p.isHost && <span className="text-[#FDBA74] font-bold">(Host)</span>}
                      </div>
                    ))}
                  </div>
                </div>

                {isHost ? (
                  <button
                    type="button"
                    disabled={!connected}
                    onClick={() => {
                      playClick();
                      startMatch();
                    }}
                    className="w-full sm:w-auto min-h-[54px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#E8771F] hover:bg-[#FF5A1F] disabled:opacity-50 text-[#1A1A1A] font-display font-extrabold text-base cursor-pointer shadow-md"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    {t('mp.startMatch', { count: room.players.length })}
                  </button>
                ) : (
                  <div className="p-4 rounded-xl bg-white/10 border border-white/15 text-sm text-neutral-200">
                    {t('mp.waitingHost', { host: room.hostName })}
                  </div>
                )}
              </div>
            )}

            {(room.phase === 'question' || room.phase === 'reveal') && q && (
              <div className="rounded-3xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-8 space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-[#B84B06] dark:text-[#FDBA74]">
                      {q.subject} · {q.difficulty}
                    </div>
                    <div className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white tabular-nums">
                      Round {room.currentIndex + 1} of {room.questionCount}
                    </div>
                  </div>
                  <div
                    role="timer"
                    className={`min-h-[48px] px-3.5 py-2 rounded-xl border-2 font-mono text-sm font-extrabold flex items-center gap-2 tabular-nums ${
                      room.phase === 'reveal'
                        ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                        : roundSecondsLeft <= 5
                        ? 'animate-timer-urgent bg-red-50 dark:bg-red-950/40 border-red-500 text-red-700 dark:text-red-300'
                        : 'bg-[#FFEBD6]/70 dark:bg-[#E8771F]/20 border-[#E8771F]/50 text-[#1A1A1A] dark:text-white'
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                    {room.phase === 'reveal' ? 'Reveal' : `${roundSecondsLeft}s`}
                  </div>
                </div>

                <QuizVisualCard
                  questionId={q.id}
                  imageUrl={q.imageUrl}
                  visualType={q.visualType}
                  visualKey={q.visualKey}
                  memorySequence={q.memorySequence}
                  allowReplay={false}
                />

                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1A1A1A] dark:text-white">
                  {q.question}
                </h2>

                <div className="space-y-3" role="radiogroup" aria-label="Multiplayer answer options">
                  {q.options.map((opt, idx) => {
                    const isMine = myAnswerIndex === idx;
                    const reveal = room.phase === 'reveal' ? room.lastReveal : null;
                    const isCorrect = Boolean(reveal && reveal.correctAnswer === idx);
                    const isWrongMine = Boolean(reveal && isMine && reveal.correctAnswer !== idx);

                    let cardCls = 'border-neutral-300 dark:border-neutral-700 hover:border-[#B84B06] cursor-pointer';
                    if (isCorrect) {
                      cardCls = 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100';
                    } else if (isWrongMine) {
                      cardCls = 'border-red-600 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-100';
                    } else if (isMine) {
                      cardCls = 'border-[#B84B06] bg-[#FFEBD6]/75 dark:bg-[#E8771F]/25';
                    } else if (room.phase !== 'question' || myAnswerIndex !== null) {
                      cardCls = 'border-neutral-200 dark:border-neutral-800 opacity-60 cursor-not-allowed';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={room.phase !== 'question' || myAnswerIndex !== null || !connected}
                        onClick={() => {
                          playClick();
                          submitAnswer(q.id, idx);
                        }}
                        className={`w-full min-h-[54px] text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 ${cardCls}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-9 h-9 rounded-xl font-mono text-sm font-bold flex items-center justify-center bg-neutral-100 dark:bg-neutral-800 text-[#1A1A1A] dark:text-white shrink-0">
                            {optionLabels[idx]}
                          </span>
                          <span className="font-semibold text-sm sm:text-base break-words">{opt}</span>
                        </div>
                        {isCorrect && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                            <CheckCircle2 className="w-5 h-5" />
                            <span className="hidden sm:inline">{t('result.correct')}</span>
                          </span>
                        )}
                        {isWrongMine && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 dark:text-red-300 shrink-0">
                            <XCircle className="w-5 h-5" />
                            <span className="hidden sm:inline">{t('result.wrong')}</span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {room.phase === 'reveal' && room.lastReveal && (
                  <div className="p-4 rounded-xl bg-[#FFEBD6]/60 dark:bg-neutral-900 text-xs sm:text-sm text-neutral-800 dark:text-neutral-200" aria-live="polite">
                    <strong className="text-[#9A3D04] dark:text-[#FDBA74]">{t('result.explanation')}</strong> {room.lastReveal.explanation}
                  </div>
                )}
              </div>
            )}

            {room.phase === 'finished' && (
              <div className="rounded-3xl bg-[#1A1A1A] text-white p-6 sm:p-8 border border-neutral-800 space-y-6">
                <div className="flex items-center gap-3">
                  <Trophy className="w-8 h-8 text-[#FB923C]" />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[#FDBA74]">
                      Multiplayer Match Complete
                    </div>
                    <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
                      Final Podium — Room {room.code}
                    </h1>
                  </div>
                </div>

                <div className="space-y-3">
                  {sortedPlayers.map((p, idx) => (
                    <div
                      key={p.id}
                      className={`p-4 rounded-xl border flex items-center justify-between ${
                        idx === 0
                          ? 'border-[#E8771F] bg-[#E8771F]/20'
                          : 'border-neutral-800 bg-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-lg text-[#FB923C] tabular-nums">#{idx + 1}</span>
                        <div>
                          <div className="font-bold text-base">{p.name}</div>
                          <div className="text-xs text-neutral-300">
                            {p.correctCount} correct of {room.questionCount}
                          </div>
                        </div>
                      </div>
                      <div className="font-mono text-2xl font-extrabold tabular-nums">
                        {p.score} pts
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    disconnect();
                    navigate('/multiplayer', { replace: true });
                    void loadLobbyData();
                  }}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-[#B84B06] hover:bg-[#9A3D04] text-white text-sm font-bold cursor-pointer"
                >
                  Back to Multiplayer Lobby
                </button>
              </div>
            )}
          </div>

          {/* Live Room Scoreboard */}
          <aside className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 space-y-4 h-fit">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-[#1A1A1A] dark:text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-[#B84B06] dark:text-[#FB923C]" />
                Live Players ({room.players.length})
              </h2>
            </div>

            <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {sortedPlayers.map((p, idx) => (
                <div key={p.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#1A1A1A] dark:text-white truncate">
                      {idx + 1}. {p.name} {p.id === playerId ? '(You)' : ''}
                    </div>
                    <div className="text-[11px] text-neutral-600 dark:text-neutral-400">
                      {p.isHost ? 'Host · ' : ''}
                      {p.connected ? (p.answeredCurrent ? 'Answered' : 'Ready') : 'Reconnecting'}
                    </div>
                  </div>
                  <div className="font-mono font-bold text-[#B84B06] dark:text-[#FB923C] tabular-nums shrink-0">
                    {p.score}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // Lobby View (Create / Join / Open Rooms)
  return (
    <div className="max-w-6xl mx-auto space-y-7">
      <section className="rounded-3xl bg-[#1A1A1A] text-white p-5 sm:p-10 border border-neutral-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[#FDBA74] flex items-center gap-1.5">
            <Radio className="w-4 h-4 text-[#FB923C]" />
            Real-Time WebSocket Arena
          </div>
          {connectionStatus !== 'idle' && statusBadge()}
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-extrabold mt-2">
          {t('mp.title')}
        </h1>
        <p className="text-sm sm:text-base text-neutral-300 mt-2 max-w-2xl">
          {t('mp.sub')}
        </p>

        <div className="mt-5 max-w-md">
          <label htmlFor="mp-nickname" className="block text-xs font-bold text-[#FDBA74] mb-1.5">
            Your Player Nickname
          </label>
          <input
            id="mp-nickname"
            type="text"
            maxLength={32}
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder={t('cat.guestPlaceholder')}
            className="w-full min-h-[48px] rounded-xl border border-neutral-700 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-neutral-400"
          />
        </div>
      </section>

      {fallbackBanner}

      {formError && (
        <div role="alert" className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-800 dark:text-red-200">
          {formError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Create Room */}
        <form onSubmit={handleCreateRoom} className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
            Create New Multiplayer Room
          </h2>

          <div>
            <label htmlFor="mp-create-cat" className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Arena</label>
            <select
              id="mp-create-cat"
              value={createCategory}
              onChange={(e) => setCreateCategory(e.target.value)}
              className="w-full min-h-[48px] rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
            >
              {(catalog?.categories || []).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {createCategory === 'education' && (
            <div>
              <label htmlFor="mp-create-class" className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Class (5–10)</label>
              <select
                id="mp-create-class"
                value={createClass}
                onChange={(e) => setCreateClass(Number(e.target.value))}
                className="w-full min-h-[48px] rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
              >
                {[5, 6, 7, 8, 9, 10].map((cls) => (
                  <option key={cls} value={cls}>Class {cls}</option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="mp-create-count" className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Questions</label>
              <select
                id="mp-create-count"
                value={createCount}
                onChange={(e) => setCreateCount(Number(e.target.value))}
                className="w-full min-h-[48px] rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
              >
                {[5, 10, 15, 20].map((n) => (
                  <option key={n} value={n}>{n} Questions</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="mp-create-sec" className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Timer per Round</label>
              <select
                id="mp-create-sec"
                value={createSeconds}
                onChange={(e) => setCreateSeconds(Number(e.target.value))}
                className="w-full min-h-[48px] rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
              >
                {[12, 15, 20, 25, 30].map((s) => (
                  <option key={s} value={s}>{s} Seconds</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="w-full min-h-[52px] py-3 rounded-xl bg-[#B84B06] hover:bg-[#9A3D04] text-white font-display font-bold text-sm cursor-pointer"
          >
            {creating ? 'Creating Room...' : 'Create & Open Lobby'}
          </button>
        </form>

        {/* Join by Code & Open Lobby Directory */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
              Join by Room Code
            </h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                maxLength={8}
                aria-label="Room Code"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="e.g., K8M4P2"
                className="flex-1 min-h-[48px] rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-4 py-2.5 font-mono text-sm uppercase text-[#1A1A1A] dark:text-white"
              />
              <button
                type="button"
                onClick={() => handleJoinRoom(joinCode)}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#1A1A1A] dark:bg-[#B84B06] text-white text-sm font-bold cursor-pointer shrink-0"
              >
                Join Room
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white">
                Open Public Lobbies
              </h2>
              <button
                type="button"
                onClick={() => void loadLobbyData()}
                className="min-h-[44px] px-2 text-xs font-bold text-[#B84B06] dark:text-[#FB923C] inline-flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Refresh
              </button>
            </div>

            {loadingRooms ? (
              <div className="h-24 rounded-xl bg-neutral-200/70 dark:bg-neutral-800 animate-pulse" />
            ) : openRooms.length === 0 ? (
              <p className="text-xs text-neutral-600 dark:text-neutral-300">
                No waiting rooms right now. Create one or switch to Quick Play Solo anytime!
              </p>
            ) : (
              <div className="space-y-2.5">
                {openRooms.map((r) => (
                  <div key={r.code} className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-mono font-bold text-sm text-[#B84B06] dark:text-[#FB923C] truncate">
                        {r.code} · {r.hostName}
                      </div>
                      <div className="text-xs text-neutral-600 dark:text-neutral-400">
                        {r.category} · {r.questionCount} Qs · {r.playerCount} online
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleJoinRoom(r.code)}
                      className="min-h-[48px] px-4 py-2 rounded-xl bg-[#B84B06] text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      Join
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="text-center">
        <Link to="/" className="min-h-[48px] inline-flex items-center text-xs font-bold text-neutral-600 dark:text-neutral-300 hover:text-[#B84B06]">
          ← {t('play.goHub')}
        </Link>
      </div>
    </div>
  );
}
