import { n as __esmMin, r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { d as useNavigate, f as useParams, h as require_react, i as Link, n as init_dist, p as useSearchParams, t as require_jsx_runtime } from "./vendor-DEp_1eyR.js";
import { An as fetchMultiplayerRoom, Bn as startQuiz, Bt as CircleCheck, En as createMultiplayerRoom, H as RefreshCw, Hn as init_SoundContext, In as getQuizWsUrl, Ln as init_quizApi, M as Share2, Mt as Clock, On as fetchCatalog, Ot as Copy, Pt as CircleX, Un as useSound, W as Radio, X as Play, an as useLanguage, b as TriangleExclamationPoint, f as Users, i as Wifi, in as init_LanguageContext, jn as fetchOpenMultiplayerRooms, nn as ArrowLeft, o as WifiOff, on as init_AuthContext, r as init_lucide_react, sn as useAuth, v as Trophy } from "./index-B-ag0sBC.js";
import { n as init_QuizVisuals, t as QuizVisualCard } from "./QuizVisuals-BfahUgOn.js";
// quiz-arena-src/src/hooks/useMultiplayerSocket.ts
function useMultiplayerSocket() {
	const wsRef = (0, import_react$1.useRef)(null);
	const [connected, setConnected] = (0, import_react$1.useState)(false);
	const [connectionStatus, setConnectionStatus] = (0, import_react$1.useState)("idle");
	const [reconnectAttempt, setReconnectAttempt] = (0, import_react$1.useState)(0);
	const [room, setRoom] = (0, import_react$1.useState)(null);
	const [playerId, setPlayerId] = (0, import_react$1.useState)(null);
	const [myAnswerIndex, setMyAnswerIndex] = (0, import_react$1.useState)(null);
	const [error, setError] = (0, import_react$1.useState)("");
	const joinParamsRef = (0, import_react$1.useRef)(null);
	const reconnectTimerRef = (0, import_react$1.useRef)(null);
	const connectTimeoutRef = (0, import_react$1.useRef)(null);
	const pingIntervalRef = (0, import_react$1.useRef)(null);
	const closedByUserRef = (0, import_react$1.useRef)(false);
	const attemptsRef = (0, import_react$1.useRef)(0);
	const clearTimers = (0, import_react$1.useCallback)(() => {
		if (reconnectTimerRef.current) {
			window.clearTimeout(reconnectTimerRef.current);
			reconnectTimerRef.current = null;
		}
		if (connectTimeoutRef.current) {
			window.clearTimeout(connectTimeoutRef.current);
			connectTimeoutRef.current = null;
		}
		if (pingIntervalRef.current) {
			window.clearInterval(pingIntervalRef.current);
			pingIntervalRef.current = null;
		}
	}, []);
	const disconnect = (0, import_react$1.useCallback)(() => {
		closedByUserRef.current = true;
		joinParamsRef.current = null;
		attemptsRef.current = 0;
		clearTimers();
		if (wsRef.current) {
			wsRef.current.close();
			wsRef.current = null;
		}
		setConnected(false);
		setConnectionStatus("idle");
		setReconnectAttempt(0);
		setRoom(null);
		setPlayerId(null);
		setMyAnswerIndex(null);
		setError("");
	}, [clearTimers]);
	const openSocket = (0, import_react$1.useCallback)((params, isRetry) => {
		clearTimers();
		if (wsRef.current) {
			try {
				wsRef.current.close();
			} catch {}
			wsRef.current = null;
		}
		setConnectionStatus(isRetry ? "reconnecting" : "connecting");
		let ws;
		try {
			ws = new WebSocket(getQuizWsUrl());
		} catch {
			setConnected(false);
			setConnectionStatus("failed");
			setError("Live WebSocket connection is unavailable on this browser or network.");
			return;
		}
		wsRef.current = ws;
		connectTimeoutRef.current = window.setTimeout(() => {
			if (ws.readyState !== WebSocket.OPEN) try {
				ws.close();
			} catch {}
		}, 6e3);
		ws.onopen = () => {
			if (connectTimeoutRef.current) {
				window.clearTimeout(connectTimeoutRef.current);
				connectTimeoutRef.current = null;
			}
			attemptsRef.current = 0;
			setReconnectAttempt(0);
			setConnected(true);
			setConnectionStatus("connected");
			setError("");
			ws.send(JSON.stringify({
				type: "join",
				roomCode: params.roomCode,
				playerName: params.playerName,
				playerId: params.playerId,
				uid: params.uid
			}));
			pingIntervalRef.current = window.setInterval(() => {
				if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: "ping" }));
			}, 2e4);
		};
		ws.onmessage = (evt) => {
			try {
				const msg = JSON.parse(evt.data);
				if (msg.type === "error") {
					setError(msg.error || "Multiplayer connection error");
					return;
				}
				if (msg.type === "joined") {
					setPlayerId(msg.playerId);
					setRoom(msg.room);
					return;
				}
				if (msg.type === "answer:ack") {
					setMyAnswerIndex(msg.optionIndex);
					return;
				}
				if (msg.type === "question:start") {
					setMyAnswerIndex(null);
					setRoom(msg.room);
					return;
				}
				if (msg.type === "room:state" || msg.type === "question:reveal" || msg.type === "match:finished") setRoom(msg.room);
			} catch {}
		};
		ws.onclose = () => {
			clearTimers();
			setConnected(false);
			if (closedByUserRef.current || !joinParamsRef.current) return;
			const nextAttempt = attemptsRef.current + 1;
			attemptsRef.current = nextAttempt;
			setReconnectAttempt(nextAttempt);
			if (nextAttempt <= MAX_RECONNECT_ATTEMPTS) {
				setConnectionStatus("reconnecting");
				reconnectTimerRef.current = window.setTimeout(() => {
					if (!closedByUserRef.current && joinParamsRef.current) openSocket(joinParamsRef.current, true);
				}, 2200);
			} else {
				setConnectionStatus("failed");
				setError("Live WebSocket connection failed after 3 attempts.");
			}
		};
		ws.onerror = () => {
			if (!closedByUserRef.current) setError("Connection interrupted — checking live sync...");
		};
	}, [clearTimers]);
	const connectAndJoin = (0, import_react$1.useCallback)((params) => {
		closedByUserRef.current = false;
		attemptsRef.current = 0;
		setReconnectAttempt(0);
		setError("");
		joinParamsRef.current = params;
		openSocket(params, false);
	}, [openSocket]);
	const retryConnection = (0, import_react$1.useCallback)(() => {
		if (!joinParamsRef.current) return;
		closedByUserRef.current = false;
		attemptsRef.current = 0;
		setReconnectAttempt(0);
		setError("");
		openSocket(joinParamsRef.current, false);
	}, [openSocket]);
	const startMatch = (0, import_react$1.useCallback)(() => {
		if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) wsRef.current.send(JSON.stringify({ type: "start" }));
	}, []);
	const submitAnswer = (0, import_react$1.useCallback)((questionId, optionIndex) => {
		if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
			setMyAnswerIndex(optionIndex);
			wsRef.current.send(JSON.stringify({
				type: "answer",
				questionId,
				optionIndex
			}));
		}
	}, []);
	(0, import_react$1.useEffect)(() => {
		return () => {
			closedByUserRef.current = true;
			clearTimers();
			if (wsRef.current) wsRef.current.close();
		};
	}, [clearTimers]);
	return {
		connected,
		connectionStatus,
		reconnectAttempt,
		room,
		playerId,
		myAnswerIndex,
		error,
		connectAndJoin,
		retryConnection,
		startMatch,
		submitAnswer,
		disconnect
	};
}
var import_react$1, MAX_RECONNECT_ATTEMPTS;
var init_useMultiplayerSocket = __esmMin((() => {
	import_react$1 = /* @__PURE__ */ __toESM(require_react());
	init_quizApi();
	MAX_RECONNECT_ATTEMPTS = 3;
}));
// quiz-arena-src/src/pages/MultiplayerPage.tsx
function MultiplayerPage() {
	const { code: routeCode } = useParams();
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const { user, profile, getIdToken, recordCompletedAttempt } = useAuth();
	const { playClick, playVictory } = useSound();
	const { t } = useLanguage();
	const { connected, connectionStatus, reconnectAttempt, room, playerId, myAnswerIndex, error: wsError, connectAndJoin, retryConnection, startMatch, submitAnswer, disconnect } = useMultiplayerSocket();
	const [catalog, setCatalog] = (0, import_react.useState)(null);
	const [openRooms, setOpenRooms] = (0, import_react.useState)([]);
	const [loadingRooms, setLoadingRooms] = (0, import_react.useState)(true);
	const [playerName, setPlayerName] = (0, import_react.useState)(() => profile?.displayName || user?.displayName || "");
	const [joinCode, setJoinCode] = (0, import_react.useState)(routeCode || "");
	const [createCategory, setCreateCategory] = (0, import_react.useState)(() => searchParams.get("category") || "fun-entertainment");
	const [createClass, setCreateClass] = (0, import_react.useState)(8);
	const [createCount, setCreateCount] = (0, import_react.useState)(10);
	const [createSeconds, setCreateSeconds] = (0, import_react.useState)(20);
	const [creating, setCreating] = (0, import_react.useState)(false);
	const [launchingSolo, setLaunchingSolo] = (0, import_react.useState)(false);
	const [autoFallbackPaused, setAutoFallbackPaused] = (0, import_react.useState)(false);
	const [fallbackCountdown, setFallbackCountdown] = (0, import_react.useState)(null);
	const [formError, setFormError] = (0, import_react.useState)(null);
	const [copied, setCopied] = (0, import_react.useState)(false);
	const [roundSecondsLeft, setRoundSecondsLeft] = (0, import_react.useState)(0);
	const savedMatchRoomsRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	(0, import_react.useEffect)(() => {
		if (profile?.displayName && !playerName) setPlayerName(profile.displayName);
	}, [profile?.displayName, playerName]);
	const loadLobbyData = (0, import_react.useCallback)(async () => {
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
	(0, import_react.useEffect)(() => {
		document.title = "Live Multiplayer Rooms | Quiz Arena – Starline Adventures";
		loadLobbyData();
	}, [loadLobbyData]);
	(0, import_react.useEffect)(() => {
		if (routeCode && connectionStatus === "idle" && !room) {
			const normalized = routeCode.trim().toUpperCase();
			setJoinCode(normalized);
			fetchMultiplayerRoom(normalized).then((res) => {
				if (res.room) {
					const cleanName = (profile?.displayName || user?.displayName || "").trim() || `Guest ${Math.floor(100 + Math.random() * 899)}`;
					connectAndJoin({
						roomCode: normalized,
						playerName: cleanName,
						uid: user?.uid
					});
				}
			}).catch(() => {});
		}
	}, [
		routeCode,
		connectionStatus,
		room,
		profile?.displayName,
		user?.displayName,
		user?.uid,
		connectAndJoin
	]);
	(0, import_react.useEffect)(() => {
		if (!room || room.phase !== "question" || !room.questionDeadlineAt) {
			setRoundSecondsLeft(0);
			return;
		}
		const updateTick = () => {
			const left = Math.max(0, Math.ceil((room.questionDeadlineAt - Date.now()) / 1e3));
			setRoundSecondsLeft(left);
		};
		updateTick();
		const id = window.setInterval(updateTick, 350);
		return () => window.clearInterval(id);
	}, [room]);
	(0, import_react.useEffect)(() => {
		if (room?.phase !== "finished") return;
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
		const pct = Math.round(correct / totalQ * 100);
		const perfLevel = pct >= 90 ? "Quiz Champion" : pct >= 75 ? "Star Performer" : pct >= 55 ? "Sharp Challenger" : "Keep Exploring";
		recordCompletedAttempt({
			id: `res_mp_${room.code}_${user.uid}`,
			uid: user.uid,
			displayName: profile?.displayName || myPlayer.name || user.displayName || "Player",
			category: room.category || "fun-entertainment",
			classLevel: null,
			subject: "Multiplayer Live",
			difficulty: "all",
			mode: "multiplayer",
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
			createdAt: (/* @__PURE__ */ new Date()).toISOString()
		}).catch((err) => {
			console.warn("Multiplayer Firestore save note:", err instanceof Error ? err.message : err);
		});
	}, [
		room,
		user,
		playerId,
		profile?.displayName,
		playVictory,
		recordCompletedAttempt
	]);
	const handleFallbackToSolo = (0, import_react.useCallback)(async () => {
		if (launchingSolo) return;
		setLaunchingSolo(true);
		setFormError(null);
		const targetCategory = room?.category || createCategory || "fun-entertainment";
		const targetCount = room?.questionCount || createCount || 10;
		try {
			const token = user ? await getIdToken() : null;
			const session = await startQuiz({
				category: targetCategory,
				classLevel: targetCategory === "education" ? createClass : void 0,
				mode: "timed",
				count: targetCount,
				guestName: playerName.trim() || void 0
			}, token);
			disconnect();
			try {
				sessionStorage.setItem("starline_active_quiz", JSON.stringify(session));
			} catch {}
			navigate("/play", { state: { session } });
		} catch (err) {
			setFormError(err instanceof Error ? err.message : "Could not switch to solo mode.");
			setLaunchingSolo(false);
		}
	}, [
		launchingSolo,
		room?.category,
		room?.questionCount,
		createCategory,
		createCount,
		createClass,
		user,
		getIdToken,
		playerName,
		disconnect,
		navigate
	]);
	(0, import_react.useEffect)(() => {
		if (connectionStatus !== "failed" || autoFallbackPaused) {
			setFallbackCountdown(null);
			return;
		}
		setFallbackCountdown(5);
		const interval = window.setInterval(() => {
			setFallbackCountdown((prev) => {
				if (prev === null) return null;
				if (prev <= 1) {
					window.clearInterval(interval);
					handleFallbackToSolo();
					return 0;
				}
				return prev - 1;
			});
		}, 1e3);
		return () => window.clearInterval(interval);
	}, [
		connectionStatus,
		autoFallbackPaused,
		handleFallbackToSolo
	]);
	const handleCreateRoom = async (e) => {
		e.preventDefault();
		playClick();
		setFormError(null);
		setAutoFallbackPaused(false);
		const cleanName = playerName.trim() || "Host Player";
		setCreating(true);
		try {
			const token = user ? await getIdToken() : null;
			const res = await createMultiplayerRoom({
				category: createCategory,
				classLevel: createCategory === "education" ? createClass : void 0,
				count: createCount,
				secondsPerQuestion: createSeconds,
				hostName: cleanName
			}, token);
			connectAndJoin({
				roomCode: res.roomCode,
				playerName: cleanName,
				playerId: res.hostPlayerId,
				uid: user?.uid
			});
			navigate(`/multiplayer/${res.roomCode}`, { replace: true });
		} catch (err) {
			setFormError(err instanceof Error ? err.message : "Unable to create multiplayer room.");
		} finally {
			setCreating(false);
		}
	};
	const handleJoinRoom = (targetCode) => {
		playClick();
		setFormError(null);
		setAutoFallbackPaused(false);
		const normalized = targetCode.trim().toUpperCase();
		if (normalized.length < 4) {
			setFormError("Enter a valid 6-character room code.");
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
	const roomShareUrl = room ? `${window.location.origin}/quiz-arena/multiplayer/${room.code}` : "";
	const handleCopyCode = () => {
		if (!room) return;
		navigator.clipboard?.writeText(roomShareUrl).catch(() => {});
		setCopied(true);
		window.setTimeout(() => setCopied(false), 1800);
	};
	const handleShareInvite = () => {
		if (!room) return;
		const text = `Join my Starline Quiz Arena multiplayer room! Code: ${room.code} — ${roomShareUrl}`;
		if (navigator.share) navigator.share({
			title: "Starline Quiz Arena Multiplayer",
			text,
			url: roomShareUrl
		}).catch(() => {});
		else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
	};
	const sortedPlayers = (0, import_react.useMemo)(() => [...room?.players || []].sort((a, b) => b.score - a.score || b.correctCount - a.correctCount), [room?.players]);
	const isHost = Boolean(room && playerId && room.hostPlayerId === playerId);
	const statusBadge = () => {
		if (connectionStatus === "connected" || connected) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 font-bold text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wifi, { className: "w-3.5 h-3.5" }), t("mp.statusConnected")]
		});
		if (connectionStatus === "failed") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-800 dark:text-red-300 font-bold text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "w-3.5 h-3.5" }), t("mp.statusFailed")]
		});
		if (connectionStatus === "reconnecting") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 font-bold text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5 animate-spin" }), t("mp.statusReconnecting", { attempt: Math.min(3, Math.max(1, reconnectAttempt)) })]
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 font-bold text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5 animate-spin" }), t("mp.statusConnecting")]
		});
	};
	const fallbackBanner = connectionStatus === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "alert",
		className: "rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-500 p-5 space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleExclamationPoint, { className: "w-6 h-6 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display font-bold text-base text-amber-950 dark:text-amber-100",
					children: t("mp.fallbackTitle")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs sm:text-sm text-amber-900 dark:text-amber-200",
					children: [t("mp.fallbackDesc"), !autoFallbackPaused && fallbackCountdown !== null && fallbackCountdown > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-bold",
						children: [
							" (",
							fallbackCountdown,
							"s)"
						]
					})]
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap gap-2.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				disabled: launchingSolo,
				onClick: () => void handleFallbackToSolo(),
				className: "min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#B84B06] hover:bg-[#9A3D04] text-white text-sm font-bold cursor-pointer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 fill-current" }), launchingSolo ? t("cat.starting") : t("mp.playSoloFallback")]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => {
					setAutoFallbackPaused(true);
					retryConnection();
				},
				className: "min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-400 dark:border-neutral-600 text-neutral-900 dark:text-white text-sm font-bold cursor-pointer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4" }), t("mp.retryWs")]
			})]
		})]
	});
	if (room) {
		const q = room.currentQuestion;
		const optionLabels = [
			"A",
			"B",
			"C",
			"D"
		];
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-5xl mx-auto space-y-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							disconnect();
							navigate("/multiplayer", { replace: true });
						},
						className: "min-h-[48px] inline-flex items-center gap-1.5 text-sm font-bold text-neutral-700 dark:text-neutral-300 hover:text-[#B84B06] dark:hover:text-[#FDBA74] cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), t("mp.leaveRoom")]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							statusBadge(),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleCopyCode,
								className: "min-h-[48px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 font-mono text-xs font-bold text-[#1A1A1A] dark:text-white cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-4 h-4 text-[#B84B06] dark:text-[#FB923C]" }), copied ? t("mp.copied") : t("mp.copyCode", { code: room.code })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleShareInvite,
								className: "min-h-[48px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-4 h-4" }), t("mp.shareRoom")]
							})
						]
					})]
				}),
				fallbackBanner,
				wsError && connectionStatus !== "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "alert",
					className: "p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: wsError }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => void handleFallbackToSolo(),
						className: "min-h-[40px] px-3 py-1 rounded-lg bg-[#B84B06] text-white font-bold shrink-0 cursor-pointer",
						children: t("mp.playSoloFallback")
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lg:col-span-8 space-y-5",
						children: [
							room.phase === "waiting" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-3xl bg-[#1A1A1A] text-white p-6 sm:p-8 border border-neutral-800 space-y-5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs font-bold uppercase tracking-wider text-[#FDBA74]",
										children: ["Multiplayer Lobby · ", room.category]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
										className: "font-display text-2xl sm:text-3xl font-extrabold",
										children: ["Room Code: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono text-[#FB923C]",
											children: room.code
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-neutral-300",
										children: [
											room.questionCount,
											" questions · ",
											room.secondsPerQuestion,
											"s per round · Synchronized server countdown."
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl bg-white/5 border border-white/15 p-4 space-y-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs font-bold uppercase tracking-wider text-[#FDBA74] flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-4 h-4" }), t("mp.playersInLobby", { count: room.players.length })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-wrap gap-2",
											children: room.players.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-semibold flex items-center gap-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `w-2 h-2 rounded-full ${p.connected ? "bg-emerald-400" : "bg-neutral-400"}` }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: p.name }),
													p.isHost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[#FDBA74] font-bold",
														children: "(Host)"
													})
												]
											}, p.id))
										})]
									}),
									isHost ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: !connected,
										onClick: () => {
											playClick();
											startMatch();
										},
										className: "w-full sm:w-auto min-h-[54px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#E8771F] hover:bg-[#FF5A1F] disabled:opacity-50 text-[#1A1A1A] font-display font-extrabold text-base cursor-pointer shadow-md",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-5 h-5 fill-current" }), t("mp.startMatch", { count: room.players.length })]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "p-4 rounded-xl bg-white/10 border border-white/15 text-sm text-neutral-200",
										children: t("mp.waitingHost", { host: room.hostName })
									})
								]
							}),
							(room.phase === "question" || room.phase === "reveal") && q && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-3xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-8 space-y-5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs font-bold text-[#B84B06] dark:text-[#FDBA74]",
											children: [
												q.subject,
												" · ",
												q.difficulty
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "font-display text-lg font-bold text-[#1A1A1A] dark:text-white tabular-nums",
											children: [
												"Round ",
												room.currentIndex + 1,
												" of ",
												room.questionCount
											]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											role: "timer",
											className: `min-h-[48px] px-3.5 py-2 rounded-xl border-2 font-mono text-sm font-extrabold flex items-center gap-2 tabular-nums ${room.phase === "reveal" ? "bg-emerald-50 dark:bg-emerald-950/35 border-emerald-500 text-emerald-800 dark:text-emerald-200" : roundSecondsLeft <= 5 ? "animate-timer-urgent bg-red-50 dark:bg-red-950/40 border-red-500 text-red-700 dark:text-red-300" : "bg-[#FFEBD6]/70 dark:bg-[#E8771F]/20 border-[#E8771F]/50 text-[#1A1A1A] dark:text-white"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-4 h-4" }), room.phase === "reveal" ? "Reveal" : `${roundSecondsLeft}s`]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuizVisualCard, {
										questionId: q.id,
										imageUrl: q.imageUrl,
										visualType: q.visualType,
										visualKey: q.visualKey,
										memorySequence: q.memorySequence,
										allowReplay: false
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-display text-xl sm:text-2xl font-bold text-[#1A1A1A] dark:text-white",
										children: q.question
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-3",
										role: "radiogroup",
										"aria-label": "Multiplayer answer options",
										children: q.options.map((opt, idx) => {
											const isMine = myAnswerIndex === idx;
											const reveal = room.phase === "reveal" ? room.lastReveal : null;
											const isCorrect = Boolean(reveal && reveal.correctAnswer === idx);
											const isWrongMine = Boolean(reveal && isMine && reveal.correctAnswer !== idx);
											let cardCls = "border-neutral-300 dark:border-neutral-700 hover:border-[#B84B06] cursor-pointer";
											if (isCorrect) cardCls = "border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100";
											else if (isWrongMine) cardCls = "border-red-600 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-100";
											else if (isMine) cardCls = "border-[#B84B06] bg-[#FFEBD6]/75 dark:bg-[#E8771F]/25";
											else if (room.phase !== "question" || myAnswerIndex !== null) cardCls = "border-neutral-200 dark:border-neutral-800 opacity-60 cursor-not-allowed";
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: room.phase !== "question" || myAnswerIndex !== null || !connected,
												onClick: () => {
													playClick();
													submitAnswer(q.id, idx);
												},
												className: `w-full min-h-[54px] text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 ${cardCls}`,
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-3 min-w-0",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "w-9 h-9 rounded-xl font-mono text-sm font-bold flex items-center justify-center bg-neutral-100 dark:bg-neutral-800 text-[#1A1A1A] dark:text-white shrink-0",
															children: optionLabels[idx]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-semibold text-sm sm:text-base break-words",
															children: opt
														})]
													}),
													isCorrect && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 shrink-0",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-5 h-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "hidden sm:inline",
															children: t("result.correct")
														})]
													}),
													isWrongMine && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1 text-xs font-bold text-red-700 dark:text-red-300 shrink-0",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-5 h-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "hidden sm:inline",
															children: t("result.wrong")
														})]
													})
												]
											}, idx);
										})
									}),
									room.phase === "reveal" && room.lastReveal && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-4 rounded-xl bg-[#FFEBD6]/60 dark:bg-neutral-900 text-xs sm:text-sm text-neutral-800 dark:text-neutral-200",
										"aria-live": "polite",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
												className: "text-[#9A3D04] dark:text-[#FDBA74]",
												children: t("result.explanation")
											}),
											" ",
											room.lastReveal.explanation
										]
									})
								]
							}),
							room.phase === "finished" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-3xl bg-[#1A1A1A] text-white p-6 sm:p-8 border border-neutral-800 space-y-6",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-8 h-8 text-[#FB923C]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs font-bold uppercase tracking-wider text-[#FDBA74]",
											children: "Multiplayer Match Complete"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
											className: "font-display text-2xl sm:text-3xl font-extrabold",
											children: ["Final Podium — Room ", room.code]
										})] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "space-y-3",
										children: sortedPlayers.map((p, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `p-4 rounded-xl border flex items-center justify-between ${idx === 0 ? "border-[#E8771F] bg-[#E8771F]/20" : "border-neutral-800 bg-white/5"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-mono font-bold text-lg text-[#FB923C] tabular-nums",
													children: ["#", idx + 1]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-bold text-base",
													children: p.name
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-xs text-neutral-300",
													children: [
														p.correctCount,
														" correct of ",
														room.questionCount
													]
												})] })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "font-mono text-2xl font-extrabold tabular-nums",
												children: [p.score, " pts"]
											})]
										}, p.id))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											disconnect();
											navigate("/multiplayer", { replace: true });
											loadLobbyData();
										},
										className: "min-h-[48px] px-6 py-3 rounded-xl bg-[#B84B06] hover:bg-[#9A3D04] text-white text-sm font-bold cursor-pointer",
										children: "Back to Multiplayer Lobby"
									})
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						className: "lg:col-span-4 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 space-y-4 h-fit",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center justify-between",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "font-display font-bold text-base text-[#1A1A1A] dark:text-white flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-4 h-4 text-[#B84B06] dark:text-[#FB923C]" }),
									"Live Players (",
									room.players.length,
									")"
								]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-neutral-100 dark:divide-neutral-800",
							children: sortedPlayers.map((p, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2.5 flex items-center justify-between gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-semibold text-[#1A1A1A] dark:text-white truncate",
										children: [
											idx + 1,
											". ",
											p.name,
											" ",
											p.id === playerId ? "(You)" : ""
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-neutral-600 dark:text-neutral-400",
										children: [p.isHost ? "Host · " : "", p.connected ? p.answeredCurrent ? "Answered" : "Ready" : "Reconnecting"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-mono font-bold text-[#B84B06] dark:text-[#FB923C] tabular-nums shrink-0",
									children: p.score
								})]
							}, p.id))
						})]
					})]
				})
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-6xl mx-auto space-y-7",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl bg-[#1A1A1A] text-white p-5 sm:p-10 border border-neutral-800",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs font-bold uppercase tracking-wider text-[#FDBA74] flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-4 h-4 text-[#FB923C]" }), "Real-Time WebSocket Arena"]
						}), connectionStatus !== "idle" && statusBadge()]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-3xl sm:text-4xl font-extrabold mt-2",
						children: t("mp.title")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm sm:text-base text-neutral-300 mt-2 max-w-2xl",
						children: t("mp.sub")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 max-w-md",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "mp-nickname",
							className: "block text-xs font-bold text-[#FDBA74] mb-1.5",
							children: "Your Player Nickname"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "mp-nickname",
							type: "text",
							maxLength: 32,
							value: playerName,
							onChange: (e) => setPlayerName(e.target.value),
							placeholder: t("cat.guestPlaceholder"),
							className: "w-full min-h-[48px] rounded-xl border border-neutral-700 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-neutral-400"
						})]
					})
				]
			}),
			fallbackBanner,
			formError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "alert",
				className: "p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-800 dark:text-red-200",
				children: formError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleCreateRoom,
					className: "lg:col-span-6 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white",
							children: "Create New Multiplayer Room"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "mp-create-cat",
							className: "block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1",
							children: "Arena"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							id: "mp-create-cat",
							value: createCategory,
							onChange: (e) => setCreateCategory(e.target.value),
							className: "w-full min-h-[48px] rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2.5 text-sm text-[#1A1A1A] dark:text-white",
							children: (catalog?.categories || []).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: c.id,
								children: c.name
							}, c.id))
						})] }),
						createCategory === "education" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "mp-create-class",
							className: "block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1",
							children: "Class (5–10)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							id: "mp-create-class",
							value: createClass,
							onChange: (e) => setCreateClass(Number(e.target.value)),
							className: "w-full min-h-[48px] rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2.5 text-sm text-[#1A1A1A] dark:text-white",
							children: [
								5,
								6,
								7,
								8,
								9,
								10
							].map((cls) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: cls,
								children: ["Class ", cls]
							}, cls))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "mp-create-count",
								className: "block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1",
								children: "Questions"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								id: "mp-create-count",
								value: createCount,
								onChange: (e) => setCreateCount(Number(e.target.value)),
								className: "w-full min-h-[48px] rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2.5 text-sm text-[#1A1A1A] dark:text-white",
								children: [
									5,
									10,
									15,
									20
								].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: n,
									children: [n, " Questions"]
								}, n))
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "mp-create-sec",
								className: "block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1",
								children: "Timer per Round"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								id: "mp-create-sec",
								value: createSeconds,
								onChange: (e) => setCreateSeconds(Number(e.target.value)),
								className: "w-full min-h-[48px] rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2.5 text-sm text-[#1A1A1A] dark:text-white",
								children: [
									12,
									15,
									20,
									25,
									30
								].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: s,
									children: [s, " Seconds"]
								}, s))
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: creating,
							className: "w-full min-h-[52px] py-3 rounded-xl bg-[#B84B06] hover:bg-[#9A3D04] text-white font-display font-bold text-sm cursor-pointer",
							children: creating ? "Creating Room..." : "Create & Open Lobby"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-6 space-y-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white",
							children: "Join by Room Code"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col sm:flex-row gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								maxLength: 8,
								"aria-label": "Room Code",
								value: joinCode,
								onChange: (e) => setJoinCode(e.target.value.toUpperCase()),
								placeholder: "e.g., K8M4P2",
								className: "flex-1 min-h-[48px] rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-4 py-2.5 font-mono text-sm uppercase text-[#1A1A1A] dark:text-white"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => handleJoinRoom(joinCode),
								className: "min-h-[48px] px-5 py-2.5 rounded-xl bg-[#1A1A1A] dark:bg-[#B84B06] text-white text-sm font-bold cursor-pointer shrink-0",
								children: "Join Room"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-lg font-bold text-[#1A1A1A] dark:text-white",
								children: "Open Public Lobbies"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void loadLobbyData(),
								className: "min-h-[44px] px-2 text-xs font-bold text-[#B84B06] dark:text-[#FB923C] inline-flex items-center gap-1 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5" }), " Refresh"]
							})]
						}), loadingRooms ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-24 rounded-xl bg-neutral-200/70 dark:bg-neutral-800 animate-pulse" }) : openRooms.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-neutral-600 dark:text-neutral-300",
							children: "No waiting rooms right now. Create one or switch to Quick Play Solo anytime!"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2.5",
							children: openRooms.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-mono font-bold text-sm text-[#B84B06] dark:text-[#FB923C] truncate",
										children: [
											r.code,
											" · ",
											r.hostName
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-neutral-600 dark:text-neutral-400",
										children: [
											r.category,
											" · ",
											r.questionCount,
											" Qs · ",
											r.playerCount,
											" online"
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => handleJoinRoom(r.code),
									className: "min-h-[48px] px-4 py-2 rounded-xl bg-[#B84B06] text-white text-xs font-bold cursor-pointer shrink-0",
									children: "Join"
								})]
							}, r.code))
						})]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/",
					className: "min-h-[48px] inline-flex items-center text-xs font-bold text-neutral-600 dark:text-neutral-300 hover:text-[#B84B06]",
					children: ["← ", t("play.goHub")]
				})
			})
		]
	});
}
var import_react, import_jsx_runtime;
__esmMin((() => {
	import_react = /* @__PURE__ */ __toESM(require_react());
	init_dist();
	init_lucide_react();
	init_quizApi();
	init_AuthContext();
	init_SoundContext();
	init_LanguageContext();
	init_useMultiplayerSocket();
	init_QuizVisuals();
	import_jsx_runtime = require_jsx_runtime();
}))();
export { MultiplayerPage };
