import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Copy,
  Play,
  Radio,
  RefreshCw,
  Trophy,
  Users,
  Wifi
} from 'lucide-react';
import {
  createMultiplayerRoom,
  fetchCatalog,
  fetchOpenMultiplayerRooms
} from '../api/quizApi';
import { CatalogResponse } from '../types';
import { useAuth } from '../context/AuthContext';
import { useSound } from '../context/SoundContext';
import { useMultiplayerSocket } from '../hooks/useMultiplayerSocket';
import { QuizVisualCard } from '../components/QuizVisuals';

export function MultiplayerPage() {
  const { code: routeCode } = useParams<{ code?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, profile, getIdToken } = useAuth();
  const { playClick, playVictory } = useSound();
  const {
    connected,
    room,
    playerId,
    myAnswerIndex,
    error: wsError,
    connectAndJoin,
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

  // Create room form state
  const [createCategory, setCreateCategory] = useState<string>(() => searchParams.get('category') || 'fun-entertainment');
  const [createClass, setCreateClass] = useState<number>(8);
  const [createCount, setCreateCount] = useState<number>(10);
  const [createSeconds, setCreateSeconds] = useState<number>(20);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [roundSecondsLeft, setRoundSecondsLeft] = useState<number>(0);

  useEffect(() => {
    if (profile?.displayName && !playerName) {
      setPlayerName(profile.displayName);
    }
  }, [profile?.displayName, playerName]);

  const loadLobbyData = async () => {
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
  };

  useEffect(() => {
    document.title = 'Live Multiplayer Rooms | Quiz Arena – Starline Adventures';
    void loadLobbyData();
  }, []);

  // Round live countdown derived from authoritative questionDeadlineAt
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
    if (room?.phase === 'finished') {
      playVictory();
    }
  }, [room?.phase, playVictory]);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    setFormError(null);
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

  const handleCopyCode = () => {
    if (!room) return;
    navigator.clipboard?.writeText(`${window.location.origin}/quiz-arena/multiplayer/${room.code}`).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const sortedPlayers = useMemo(
    () => [...(room?.players || [])].sort((a, b) => (b.score - a.score) || (b.correctCount - a.correctCount)),
    [room?.players]
  );

  const isHost = Boolean(room && playerId && room.hostPlayerId === playerId);

  // Active Room View
  if (room) {
    const q = room.currentQuestion;
    const optionLabels = ['A', 'B', 'C', 'D'];

    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              disconnect();
              navigate('/multiplayer', { replace: true });
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-600 dark:text-neutral-400 hover:text-[#E8771F] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Leave Room
          </button>

          <div className="flex items-center gap-3 text-xs font-mono">
            <span className={`inline-flex items-center gap-1.5 font-bold ${connected ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'}`}>
              <Wifi className="w-3.5 h-3.5" />
              {connected ? 'Live WebSocket Sync' : 'Reconnecting...'}
            </span>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-300 dark:border-neutral-700 font-bold text-[#1A1A1A] dark:text-white cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-[#E8771F]" />
              {copied ? 'Link Copied!' : `Code: ${room.code}`}
            </button>
          </div>
        </div>

        {wsError && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
            {wsError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Stage */}
          <div className="lg:col-span-8 space-y-5">
            {room.phase === 'waiting' && (
              <div className="rounded-3xl bg-[#1A1A1A] text-white p-8 border border-neutral-800 space-y-5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#FFEBD6]">
                  Multiplayer Room Lobby · {room.category}
                </div>
                <h1 className="font-display text-3xl font-extrabold">
                  Share Code <span className="font-mono text-[#E8771F]">{room.code}</span> to Invite Players
                </h1>
                <p className="text-sm text-neutral-300">
                  {room.questionCount} questions · {room.secondsPerQuestion}s per round · Synchronized server countdown.
                </p>

                {isHost ? (
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      startMatch();
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] text-white font-display font-bold text-base cursor-pointer shadow-md"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    Start Match Now ({room.players.length} Ready)
                  </button>
                ) : (
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-sm text-neutral-300">
                    Waiting for host <strong>{room.hostName}</strong> to start the match...
                  </div>
                )}
              </div>
            )}

            {(room.phase === 'question' || room.phase === 'reveal') && q && (
              <div className="rounded-3xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8 space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-[#E8771F]">
                      {q.subject} · {q.difficulty}
                    </div>
                    <div className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white tabular-nums">
                      Round {room.currentIndex + 1} of {room.questionCount}
                    </div>
                  </div>
                  <div className={`px-3.5 py-2 rounded-xl border font-mono text-sm font-bold flex items-center gap-2 tabular-nums ${
                    room.phase === 'reveal'
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                      : roundSecondsLeft <= 5
                      ? 'bg-red-50 dark:bg-red-950/40 border-red-300 text-red-600'
                      : 'bg-[#FFEBD6]/60 dark:bg-[#E8771F]/15 border-[#E8771F]/40 text-[#1A1A1A] dark:text-white'
                  }`}>
                    <Clock className="w-4 h-4" />
                    {room.phase === 'reveal' ? 'Answer Reveal' : `${roundSecondsLeft}s`}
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

                <div className="space-y-3">
                  {q.options.map((opt, idx) => {
                    const isMine = myAnswerIndex === idx;
                    const reveal = room.phase === 'reveal' ? room.lastReveal : null;
                    const isCorrect = reveal && reveal.correctAnswer === idx;
                    const isWrongMine = reveal && isMine && reveal.correctAnswer !== idx;

                    let cardCls = 'border-neutral-200 dark:border-neutral-700 hover:border-[#E8771F] cursor-pointer';
                    if (isCorrect) {
                      cardCls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                    } else if (isWrongMine) {
                      cardCls = 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200';
                    } else if (isMine) {
                      cardCls = 'border-[#E8771F] bg-[#FFEBD6]/60 dark:bg-[#E8771F]/25';
                    } else if (room.phase !== 'question' || myAnswerIndex !== null) {
                      cardCls = 'border-neutral-200 dark:border-neutral-800 opacity-60 cursor-not-allowed';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={room.phase !== 'question' || myAnswerIndex !== null}
                        onClick={() => {
                          playClick();
                          submitAnswer(q.id, idx);
                        }}
                        className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center justify-between gap-3 ${cardCls}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-lg font-mono text-sm font-bold flex items-center justify-center bg-neutral-100 dark:bg-neutral-800 text-[#1A1A1A] dark:text-white shrink-0">
                            {optionLabels[idx]}
                          </span>
                          <span className="font-medium text-sm sm:text-base">{opt}</span>
                        </div>
                        {isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {room.phase === 'reveal' && room.lastReveal && (
                  <div className="p-4 rounded-xl bg-[#FFEBD6]/45 dark:bg-neutral-900 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300">
                    <strong className="text-[#E8771F]">Explanation:</strong> {room.lastReveal.explanation}
                  </div>
                )}
              </div>
            )}

            {room.phase === 'finished' && (
              <div className="rounded-3xl bg-[#1A1A1A] text-white p-8 border border-neutral-800 space-y-6">
                <div className="flex items-center gap-3">
                  <Trophy className="w-8 h-8 text-[#E8771F]" />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[#FFEBD6]">
                      Multiplayer Match Complete
                    </div>
                    <h1 className="font-display text-3xl font-extrabold">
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
                        <span className="font-mono font-bold text-lg text-[#E8771F] tabular-nums">#{idx + 1}</span>
                        <div>
                          <div className="font-bold text-base">{p.name}</div>
                          <div className="text-xs text-neutral-400">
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
                  className="px-5 py-2.5 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] text-white text-sm font-bold cursor-pointer"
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
                <Users className="w-4 h-4 text-[#E8771F]" />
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
                    <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      {p.isHost ? 'Host · ' : ''}
                      {p.connected ? (p.answeredCurrent ? 'Answered' : 'Ready') : 'Disconnected'}
                    </div>
                  </div>
                  <div className="font-mono font-bold text-[#E8771F] tabular-nums shrink-0">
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
    <div className="max-w-6xl mx-auto space-y-8">
      <section className="rounded-3xl bg-[#1A1A1A] text-white p-6 sm:p-10 border border-neutral-800">
        <div className="text-xs font-bold uppercase tracking-wider text-[#FFEBD6] flex items-center gap-1.5">
          <Radio className="w-4 h-4 text-[#E8771F]" />
          Real-Time WebSocket Arena
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold mt-2">
          Live Multiplayer Quiz Rooms
        </h1>
        <p className="text-sm sm:text-base text-neutral-300 mt-2 max-w-2xl">
          Create a private room for friends, school classrooms, or resort tables, or enter any open 6-character room code for instant head-to-head play.
        </p>

        <div className="mt-5 max-w-md">
          <label htmlFor="mp-nickname" className="block text-xs font-bold text-[#FFEBD6] mb-1.5">
            Your Player Nickname
          </label>
          <input
            id="mp-nickname"
            type="text"
            maxLength={32}
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Enter your display nickname..."
            className="w-full rounded-xl border border-neutral-700 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-neutral-400"
          />
        </div>
      </section>

      {formError && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300">
          {formError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Create Room */}
        <form onSubmit={handleCreateRoom} className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
            Create New Multiplayer Room
          </h2>

          <div>
            <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-300 mb-1">Arena</label>
            <select
              value={createCategory}
              onChange={(e) => setCreateCategory(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
            >
              {(catalog?.categories || []).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {createCategory === 'education' && (
            <div>
              <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-300 mb-1">Class (5–10)</label>
              <select
                value={createClass}
                onChange={(e) => setCreateClass(Number(e.target.value))}
                className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
              >
                {[5, 6, 7, 8, 9, 10].map((cls) => (
                  <option key={cls} value={cls}>Class {cls}</option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-300 mb-1">Questions</label>
              <select
                value={createCount}
                onChange={(e) => setCreateCount(Number(e.target.value))}
                className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
              >
                {[5, 10, 15, 20].map((n) => (
                  <option key={n} value={n}>{n} Questions</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-300 mb-1">Timer per Round</label>
              <select
                value={createSeconds}
                onChange={(e) => setCreateSeconds(Number(e.target.value))}
                className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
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
            className="w-full py-3 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] text-white font-display font-bold text-sm cursor-pointer"
          >
            {creating ? 'Creating Room...' : 'Create & Open Lobby'}
          </button>
        </form>

        {/* Join by Code & Open Lobby Directory */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
              Join by Room Code
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={8}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="e.g., K8M4P2"
                className="flex-1 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-4 py-2.5 font-mono text-sm uppercase text-[#1A1A1A] dark:text-white"
              />
              <button
                type="button"
                onClick={() => handleJoinRoom(joinCode)}
                className="px-5 py-2.5 rounded-xl bg-[#1A1A1A] dark:bg-[#E8771F] text-white text-sm font-bold cursor-pointer"
              >
                Join Room
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white">
                Open Public Lobbies
              </h2>
              <button
                type="button"
                onClick={() => void loadLobbyData()}
                className="text-xs font-semibold text-[#E8771F] inline-flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Refresh
              </button>
            </div>

            {loadingRooms ? (
              <div className="h-24 rounded-xl bg-neutral-100 dark:bg-neutral-800 animate-pulse" />
            ) : openRooms.length === 0 ? (
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                No waiting rooms right now. Create one on the left and invite friends!
              </p>
            ) : (
              <div className="space-y-2.5">
                {openRooms.map((r) => (
                  <div key={r.code} className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-mono font-bold text-sm text-[#E8771F]">
                        {r.code} · {r.hostName}
                      </div>
                      <div className="text-xs text-neutral-500 dark:text-neutral-400">
                        {r.category} · {r.questionCount} Qs · {r.playerCount} online
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleJoinRoom(r.code)}
                      className="px-3.5 py-2 rounded-lg bg-[#E8771F] text-white text-xs font-bold cursor-pointer"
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
        <Link to="/" className="text-xs font-semibold text-neutral-500 hover:text-[#E8771F]">
          ← Back to Quiz Arena Hub
        </Link>
      </div>
    </div>
  );
}
