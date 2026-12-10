import { n as __esmMin, r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { d as useNavigate, h as require_react, i as Link, n as init_dist, t as require_jsx_runtime, u as useLocation } from "./vendor-DEp_1eyR.js";
import { Bt as CircleCheck, E as Sparkles, H as RefreshCw, Hn as init_SoundContext, Ln as init_quizApi, Mt as Clock, Pt as CircleX, Tn as checkAnswer, Un as useSound, Vn as submitQuiz, an as useLanguage, b as TriangleExclamationPoint, bt as Flame, c as VolumeX, en as ArrowRight, f as Users, in as init_LanguageContext, on as init_AuthContext, r as init_lucide_react, sn as useAuth, u as Volume2, v as Trophy } from "./index-B-ag0sBC.js";
import { n as init_QuizVisuals, t as QuizVisualCard } from "./QuizVisuals-BfahUgOn.js";
// quiz-arena-src/src/pages/QuizPlayPage.tsx
function QuizPlayPage() {
	const location = useLocation();
	const navigate = useNavigate();
	const { user, getIdToken, recordCompletedAttempt } = useAuth();
	const { muted, toggleMute, playClick, playCorrect, playWrong, playVictory } = useSound();
	const { t } = useLanguage();
	const [session] = (0, import_react.useState)(() => {
		const stateSession = location.state?.session;
		if (stateSession) return stateSession;
		try {
			const saved = sessionStorage.getItem("starline_active_quiz");
			return saved ? JSON.parse(saved) : null;
		} catch {
			return null;
		}
	});
	const [currentIndex, setCurrentIndex] = (0, import_react.useState)(0);
	const [answers, setAnswers] = (0, import_react.useState)({});
	const [lockedQuestions, setLockedQuestions] = (0, import_react.useState)({});
	const [feedbackMap, setFeedbackMap] = (0, import_react.useState)({});
	const [checkingId, setCheckingId] = (0, import_react.useState)(null);
	const [liveScore, setLiveScore] = (0, import_react.useState)(0);
	const [questionTimer, setQuestionTimer] = (0, import_react.useState)(() => session?.perQuestionSeconds || 25);
	const [elapsedSeconds, setElapsedSeconds] = (0, import_react.useState)(0);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [submitError, setSubmitError] = (0, import_react.useState)(null);
	const [rapidStreak, setRapidStreak] = (0, import_react.useState)(0);
	const isFamilyMode = session?.mode === "family-challenge" && Array.isArray(session.familyPlayers) && session.familyPlayers.length >= 2;
	const familyList = session?.familyPlayers || [];
	const [familyAnswers, setFamilyAnswers] = (0, import_react.useState)({});
	const activeFamilyIdx = isFamilyMode ? currentIndex % familyList.length : 0;
	const activeFamilyPlayer = isFamilyMode ? familyList[activeFamilyIdx] : null;
	const answersRef = (0, import_react.useRef)({});
	const familyAnswersRef = (0, import_react.useRef)({});
	const elapsedRef = (0, import_react.useRef)(0);
	const hasSubmittedRef = (0, import_react.useRef)(false);
	const submittedSubmissionRef = (0, import_react.useRef)(null);
	const advanceTimeoutRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		answersRef.current = answers;
	}, [answers]);
	(0, import_react.useEffect)(() => {
		familyAnswersRef.current = familyAnswers;
	}, [familyAnswers]);
	(0, import_react.useEffect)(() => {
		elapsedRef.current = elapsedSeconds;
	}, [elapsedSeconds]);
	(0, import_react.useEffect)(() => {
		if (session) document.title = `Playing ${session.categoryName} | Quiz Arena`;
	}, [session]);
	const finishQuiz = (0, import_react.useCallback)(async () => {
		if (!session) return;
		if (advanceTimeoutRef.current) {
			window.clearTimeout(advanceTimeoutRef.current);
			advanceTimeoutRef.current = null;
		}
		if (submittedSubmissionRef.current) {
			navigate("/result", {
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
			const familyBreakdown = isFamilyMode ? familyList.map((name, pIdx) => {
				const pMap = familyAnswersRef.current[pIdx] || {};
				return {
					name,
					score: 0,
					correct: 0,
					answered: Object.keys(pMap).length
				};
			}) : void 0;
			const resultRes = await submitQuiz({
				quizSessionToken: session.quizSessionToken,
				answers: answersRef.current,
				timeTakenSeconds: Math.max(1, elapsedRef.current),
				familyScores: familyBreakdown
			}, token);
			let enrichedFamilyScores;
			if (isFamilyMode && Array.isArray(resultRes.review)) {
				const scoreAccumulator = familyList.map((name) => ({
					name,
					score: 0,
					correct: 0,
					answered: 0
				}));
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
			const submissionBundle = {
				...resultRes,
				familyScores: enrichedFamilyScores
			};
			submittedSubmissionRef.current = submissionBundle;
			playVictory();
			try {
				sessionStorage.removeItem("starline_active_quiz");
				sessionStorage.setItem("starline_last_result", JSON.stringify({
					...submissionBundle,
					categoryName: session.categoryName,
					classLevel: session.classLevel
				}));
			} catch {}
			if (user) try {
				await recordCompletedAttempt(resultRes.result, {
					profileFromServer: resultRes.profile,
					newBadges: resultRes.newlyUnlockedBadges
				});
			} catch (syncErr) {
				console.warn("Result graded, but Firestore background sync had a warning:", syncErr instanceof Error ? syncErr.message : syncErr);
			}
			navigate("/result", {
				replace: true,
				state: {
					submission: submissionBundle,
					categoryName: session.categoryName,
					classLevel: session.classLevel
				}
			});
		} catch (err) {
			const msg = err instanceof Error ? err.message : "Failed to submit quiz.";
			if (/already been submitted/i.test(msg)) try {
				const rawSaved = sessionStorage.getItem("starline_last_result");
				if (rawSaved) {
					const parsed = JSON.parse(rawSaved);
					if (parsed?.result) {
						navigate("/result", {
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
			hasSubmittedRef.current = false;
			setSubmitting(false);
			setSubmitError(msg);
		}
	}, [
		session,
		user,
		getIdToken,
		recordCompletedAttempt,
		navigate,
		isFamilyMode,
		familyList,
		playVictory
	]);
	const advanceQuestion = (0, import_react.useCallback)(() => {
		if (!session) return;
		if (advanceTimeoutRef.current) {
			window.clearTimeout(advanceTimeoutRef.current);
			advanceTimeoutRef.current = null;
		}
		if (currentIndex + 1 >= session.questions.length) finishQuiz();
		else {
			setCurrentIndex((prev) => prev + 1);
			setQuestionTimer(session.perQuestionSeconds || 25);
		}
	}, [
		session,
		currentIndex,
		finishQuiz
	]);
	const verifyWithServer = (0, import_react.useCallback)(async (questionId, optionIndex, timedOut) => {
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
					explanation: "",
					timedOut
				}
			}));
		} finally {
			setCheckingId(null);
		}
		if (session.mode === "rapid-fire") advanceTimeoutRef.current = window.setTimeout(() => {
			advanceQuestion();
		}, 1600);
	}, [
		session,
		playCorrect,
		playWrong,
		advanceQuestion
	]);
	(0, import_react.useEffect)(() => {
		if (!session || submitting) return;
		const id = window.setInterval(() => {
			setElapsedSeconds((s) => s + 1);
		}, 1e3);
		return () => window.clearInterval(id);
	}, [session, submitting]);
	const currentQuestion = session?.questions?.[currentIndex];
	const isCurrentLocked = currentQuestion ? Boolean(lockedQuestions[currentQuestion.id]) : false;
	(0, import_react.useEffect)(() => {
		if (!session || submitting || !currentQuestion || isCurrentLocked) return;
		const timer = window.setInterval(() => {
			setQuestionTimer((prev) => {
				if (prev <= 1) {
					window.clearInterval(timer);
					setLockedQuestions((l) => ({
						...l,
						[currentQuestion.id]: true
					}));
					verifyWithServer(currentQuestion.id, null, true);
					return 0;
				}
				return prev - 1;
			});
		}, 1e3);
		return () => window.clearInterval(timer);
	}, [
		session,
		currentQuestion,
		isCurrentLocked,
		submitting,
		verifyWithServer
	]);
	(0, import_react.useEffect)(() => {
		return () => {
			if (advanceTimeoutRef.current) window.clearTimeout(advanceTimeoutRef.current);
		};
	}, []);
	if (!session || !session.questions || session.questions.length === 0 || !currentQuestion) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-xl mx-auto rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#222222] p-8 text-center space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleExclamationPoint, { className: "w-10 h-10 text-[#B84B06] dark:text-[#FB923C] mx-auto" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-2xl font-bold text-[#1A1A1A] dark:text-white",
				children: t("play.noSession")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-neutral-700 dark:text-neutral-300",
				children: t("play.noSessionDesc")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "min-h-[48px] inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#B84B06] text-white font-bold text-sm",
				children: t("play.goHub")
			})
		]
	});
	const totalQ = session.questions.length;
	const isLocked = isCurrentLocked;
	const selectedOption = answers[currentQuestion.id];
	const feedback = feedbackMap[currentQuestion.id];
	const isChecking = checkingId === currentQuestion.id;
	const progressPct = Math.round((currentIndex + 1) / totalQ * 100);
	const optionLabels = [
		"A",
		"B",
		"C",
		"D"
	];
	const isUrgent = !isLocked && questionTimer <= 6;
	const handleSelectOption = (optIndex) => {
		if (isLocked || submitting) return;
		playClick();
		const nextAnswers = {
			...answers,
			[currentQuestion.id]: optIndex
		};
		answersRef.current = nextAnswers;
		setAnswers(nextAnswers);
		setLockedQuestions((prev) => ({
			...prev,
			[currentQuestion.id]: true
		}));
		if (isFamilyMode) {
			const nextFam = {
				...familyAnswers,
				[activeFamilyIdx]: {
					...familyAnswers[activeFamilyIdx] || {},
					[currentQuestion.id]: optIndex
				}
			};
			familyAnswersRef.current = nextFam;
			setFamilyAnswers(nextFam);
		}
		verifyWithServer(currentQuestion.id, optIndex, false);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-3xl mx-auto space-y-4 sm:space-y-5",
		children: [
			isFamilyMode && activeFamilyPlayer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl bg-[#FFEBD6] dark:bg-[#E8771F]/20 border border-[#E8771F]/50 px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-5 h-5 text-[#B84B06] dark:text-[#FDBA74]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-[11px] font-bold uppercase tracking-wider text-[#9A3D04] dark:text-[#FDBA74]",
						children: "Pass & Play Turn"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "font-display font-extrabold text-base text-[#1A1A1A] dark:text-white",
						children: [activeFamilyPlayer, "’s Question"]
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-xs font-mono font-bold text-neutral-800 dark:text-neutral-200",
					children: [
						"Player ",
						activeFamilyIdx + 1,
						" / ",
						familyList.length
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4 sm:p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs font-bold text-[#B84B06] dark:text-[#FDBA74] truncate",
							children: [
								session.tournamentTitle ? `${session.tournamentTitle} · ` : "",
								session.categoryName,
								session.classLevel ? ` · Class ${session.classLevel}` : ""
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5 mt-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-display text-lg sm:text-xl font-extrabold text-[#1A1A1A] dark:text-white tabular-nums",
								children: t("play.questionOf", {
									current: currentIndex + 1,
									total: totalQ
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 font-mono text-xs font-extrabold text-emerald-800 dark:text-emerald-300 tabular-nums",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-3.5 h-3.5" }),
									t("play.score"),
									": ",
									liveScore
								]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							session.mode === "rapid-fire" && rapidStreak > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-h-[48px] px-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 font-mono text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1 tabular-nums",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "w-4 h-4 text-[#B84B06] dark:text-[#FB923C]" }),
									rapidStreak,
									"x"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								role: "timer",
								"aria-label": `${questionTimer} seconds left`,
								className: `min-h-[48px] px-3.5 rounded-xl border-2 font-mono text-sm font-extrabold flex items-center gap-1.5 tabular-nums ${isUrgent ? "animate-timer-urgent bg-red-50 dark:bg-red-950/50 border-red-500 text-red-700 dark:text-red-300" : "bg-[#FFEBD6]/75 dark:bg-[#E8771F]/20 border-[#E8771F]/50 text-[#1A1A1A] dark:text-white"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-4 h-4 text-[#B84B06] dark:text-[#FB923C]" }),
									questionTimer,
									"s"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: toggleMute,
								"aria-label": muted ? t("play.soundOff") : t("play.soundOn"),
								"aria-pressed": !muted,
								className: "w-12 h-12 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:border-[#B84B06] flex items-center justify-center text-neutral-800 dark:text-neutral-100 cursor-pointer shrink-0",
								children: muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, { className: "w-5 h-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "w-5 h-5" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: submitting,
								onClick: () => void finishQuiz(),
								className: "min-h-[48px] px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:border-[#B84B06] text-xs font-bold text-neutral-800 dark:text-neutral-200 cursor-pointer shrink-0",
								children: t("play.finishEarly")
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3.5 w-full h-3 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden",
					role: "progressbar",
					"aria-valuenow": progressPct,
					"aria-valuemin": 0,
					"aria-valuemax": 100,
					"aria-label": `Question ${currentIndex + 1} of ${totalQ}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-full bg-gradient-to-r from-[#B84B06] to-[#FF6A1A] transition-all duration-300",
						style: { width: `${progressPct}%` }
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-8 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [currentQuestion.subject, currentQuestion.topic ? ` · ${currentQuestion.topic}` : ""] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono",
							children: currentQuestion.difficulty
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuizVisualCard, {
						questionId: currentQuestion.id,
						imageUrl: currentQuestion.imageUrl,
						visualType: currentQuestion.visualType,
						visualKey: currentQuestion.visualKey,
						memorySequence: currentQuestion.memorySequence,
						allowReplay: session.mode === "practice"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-lg sm:text-2xl font-bold text-[#1A1A1A] dark:text-white leading-snug",
						children: currentQuestion.question
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-5 space-y-3",
						role: "radiogroup",
						"aria-label": "Answer Options",
						children: currentQuestion.options.map((optionText, idx) => {
							const isSelected = selectedOption === idx;
							const hasRevealed = Boolean(feedback && feedback.correctAnswer >= 0);
							const isCorrectOption = hasRevealed && feedback.correctAnswer === idx;
							const isWrongSelected = hasRevealed && isSelected && !feedback.isCorrect;
							let cardCls = "border-neutral-300 dark:border-neutral-700 hover:border-[#B84B06] hover:bg-neutral-50 dark:hover:bg-neutral-800/60 cursor-pointer";
							let badgeCls = "bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-100";
							if (isCorrectOption) {
								cardCls = "border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 shadow-sm";
								badgeCls = "bg-emerald-700 text-white";
							} else if (isWrongSelected) {
								cardCls = "border-red-600 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-100 shadow-sm";
								badgeCls = "bg-red-700 text-white";
							} else if (isSelected) {
								cardCls = "border-[#B84B06] bg-[#FFEBD6]/80 dark:bg-[#E8771F]/25 text-[#1A1A1A] dark:text-white shadow-sm";
								badgeCls = "bg-[#B84B06] text-white";
							} else if (isLocked) cardCls = "border-neutral-200 dark:border-neutral-800 opacity-60 cursor-not-allowed";
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "radio",
								"aria-checked": isSelected,
								disabled: isLocked || submitting,
								onClick: () => handleSelectOption(idx),
								className: `w-full min-h-[54px] text-left p-3.5 sm:p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 ${cardCls}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `w-9 h-9 rounded-xl font-mono text-sm font-extrabold flex items-center justify-center shrink-0 ${badgeCls}`,
											children: optionLabels[idx]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm sm:text-base font-semibold break-words",
											children: optionText
										})]
									}),
									isCorrectOption && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 text-xs font-extrabold text-emerald-800 dark:text-emerald-300 shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-5 h-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "hidden sm:inline",
											children: t("result.correct")
										})]
									}),
									isWrongSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 text-xs font-extrabold text-red-800 dark:text-red-300 shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-5 h-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "hidden sm:inline",
											children: t("result.wrong")
										})]
									})
								]
							}, `${currentQuestion.id}-opt-${idx}`);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-3",
						"aria-live": "polite",
						children: [!isLocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-[#B84B06] dark:text-[#FB923C] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("play.selectHint") })]
						}) : isChecking ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-3.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-xs sm:text-sm font-semibold text-neutral-700 dark:text-neutral-200",
							children: t("play.checking")
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `rounded-2xl border-2 p-4 space-y-2 ${feedback?.isCorrect ? "bg-emerald-50 dark:bg-emerald-950/35 border-emerald-500 text-emerald-950 dark:text-emerald-100" : "bg-amber-50 dark:bg-amber-950/35 border-amber-500 text-amber-950 dark:text-amber-100"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-center gap-2 font-display font-bold text-sm sm:text-base",
								children: feedback?.isCorrect ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("play.correctTitle") })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-5 h-5 text-red-700 dark:text-red-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: feedback?.timedOut ? t("play.timeUpTitle") : t("play.wrongTitle") })] })
							}), feedback?.explanation && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs sm:text-sm leading-relaxed opacity-95",
								children: feedback.explanation
							})]
						}), isLocked && !isChecking && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: submitting,
							onClick: advanceQuestion,
							className: "w-full min-h-[52px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#B84B06] hover:bg-[#9A3D04] text-white font-display font-bold text-base cursor-pointer shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: currentIndex + 1 >= totalQ ? submitting ? t("common.loading") : t("play.viewResults") : t("play.nextQuestion") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-5 h-5" })]
						})]
					}),
					submitError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "alert",
						className: "mt-4 p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-xs sm:text-sm text-red-800 dark:text-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: submitError }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void finishQuiz(),
							className: "min-h-[48px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold cursor-pointer shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4" }), t("play.retrySubmit")]
						})]
					})
				]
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
	init_QuizVisuals();
	init_AuthContext();
	init_SoundContext();
	init_LanguageContext();
	import_jsx_runtime = require_jsx_runtime();
}))();
export { QuizPlayPage };
