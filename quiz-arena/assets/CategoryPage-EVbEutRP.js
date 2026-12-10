import { n as __esmMin, r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { d as useNavigate, h as require_react, i as Link, n as init_dist, p as useSearchParams, t as require_jsx_runtime } from "./vendor-DEp_1eyR.js";
import { Bn as startQuiz, H as RefreshCw, Hn as init_SoundContext, J as Plus, K as QrCode, Ln as init_quizApi, Mt as Clock, O as ShieldExclamationPoint, On as fetchCatalog, Rt as CircleExclamationPoint, S as Trash, Un as useSound, W as Radio, X as Play, Xt as BookOpen, an as useLanguage, f as Users, in as init_LanguageContext, n as init_CategoryIcon, nn as ArrowLeft, on as init_AuthContext, r as init_lucide_react, sn as useAuth, t as CategoryIcon, ut as Layers, vt as Gauge, zn as resolveVenueTarget } from "./index-B-ag0sBC.js";
// quiz-arena-src/src/pages/CategoryPage.tsx
function CategoryPage({ categoryId }) {
	const navigate = useNavigate();
	const [searchParams, setSearchParams] = useSearchParams();
	const { user, profile, getIdToken } = useAuth();
	const { playClick } = useSound();
	const { t } = useLanguage();
	const [catalog, setCatalog] = (0, import_react.useState)(null);
	const [selectedClass, setSelectedClass] = (0, import_react.useState)(() => {
		const q = Number(searchParams.get("class"));
		return q >= 5 && q <= 10 ? q : profile?.selectedClass || 8;
	});
	const [board, setBoard] = (0, import_react.useState)("Maharashtra State Board");
	const [selectedSubject, setSelectedSubject] = (0, import_react.useState)("all");
	const [difficulty, setDifficulty] = (0, import_react.useState)("all");
	const [mode, setMode] = (0, import_react.useState)(() => {
		const qMode = searchParams.get("mode");
		return qMode && VALID_SOLO_MODES.includes(qMode) ? qMode : "timed";
	});
	const [questionCount, setQuestionCount] = (0, import_react.useState)(10);
	const [guestName, setGuestName] = (0, import_react.useState)("");
	const [familyPlayers, setFamilyPlayers] = (0, import_react.useState)(["Player 1", "Player 2"]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [starting, setStarting] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const venueIdParam = searchParams.get("venue") || void 0;
	(0, import_react.useEffect)(() => {
		const qClass = Number(searchParams.get("class"));
		if (qClass >= 5 && qClass <= 10) setSelectedClass(qClass);
		else if (profile?.selectedClass) setSelectedClass(profile.selectedClass);
		const qMode = searchParams.get("mode");
		if (qMode && VALID_SOLO_MODES.includes(qMode)) setMode(qMode);
	}, [searchParams, profile?.selectedClass]);
	const loadArenaCatalog = (0, import_react.useCallback)(() => {
		setLoading(true);
		setError(null);
		fetchCatalog().then((res) => setCatalog(res)).catch((err) => setError(err instanceof Error ? err.message : t("hub.loadError"))).finally(() => setLoading(false));
	}, [t]);
	(0, import_react.useEffect)(() => {
		setSelectedSubject("all");
		setDifficulty("all");
		loadArenaCatalog();
	}, [categoryId, loadArenaCatalog]);
	const resolvedId = (0, import_react.useMemo)(() => {
		return catalog?.categoryAliases?.[categoryId] || categoryId;
	}, [catalog, categoryId]);
	const categoryMeta = (0, import_react.useMemo)(() => catalog?.categories.find((c) => c.id === resolvedId) || null, [catalog, resolvedId]);
	const venueTarget = (0, import_react.useMemo)(() => venueIdParam ? resolveVenueTarget(venueIdParam, catalog?.venues || []) : null, [catalog?.venues, venueIdParam]);
	const venueMeta = venueTarget?.venue || null;
	(0, import_react.useEffect)(() => {
		if (categoryMeta) document.title = `${categoryMeta.name} | Quiz Arena – Starline Adventures`;
	}, [categoryMeta]);
	const classMeta = (0, import_react.useMemo)(() => catalog?.educationClasses.find((c) => c.classLevel === selectedClass) || null, [catalog, selectedClass]);
	const availableSubjects = (0, import_react.useMemo)(() => {
		if (resolvedId === "education" && classMeta) return Object.entries(classMeta.subjects);
		if (categoryMeta) return Object.entries(categoryMeta.subtopicCounts || {});
		return [];
	}, [
		resolvedId,
		classMeta,
		categoryMeta
	]);
	const maxAvailableForFilter = (0, import_react.useMemo)(() => {
		if (mode === "daily-challenge") return 10;
		if (mode === "picture-quiz") return Math.max(4, categoryMeta?.visualCount || 14);
		if (selectedSubject === "all") return resolvedId === "education" ? classMeta?.totalQuestions || 100 : categoryMeta?.questionCount || 100;
		const found = availableSubjects.find(([name]) => name === selectedSubject);
		return found ? found[1] : 10;
	}, [
		mode,
		selectedSubject,
		resolvedId,
		classMeta,
		categoryMeta,
		availableSubjects
	]);
	const countChoices = (0, import_react.useMemo)(() => {
		if (mode === "daily-challenge") return [10];
		if (resolvedId === "education") return [
			10,
			20,
			100
		];
		return [
			10,
			20,
			50,
			100
		];
	}, [mode, resolvedId]);
	(0, import_react.useEffect)(() => {
		if (mode === "full") setQuestionCount(Math.min(100, maxAvailableForFilter));
		else if (mode === "daily-challenge") setQuestionCount(10);
	}, [mode, maxAvailableForFilter]);
	const updateFamilyPlayer = (idx, val) => {
		setFamilyPlayers((prev) => prev.map((p, i) => i === idx ? val : p));
	};
	const launchQuiz = async (instantQuick = false) => {
		playClick();
		setError(null);
		setStarting(true);
		try {
			const token = user ? await getIdToken() : null;
			const effectiveMode = instantQuick ? "timed" : mode;
			const effectiveCount = instantQuick ? 10 : mode === "daily-challenge" ? 10 : mode === "full" ? Math.min(100, maxAvailableForFilter) : Math.min(questionCount, maxAvailableForFilter);
			const cleanFamilyPlayers = effectiveMode === "family-challenge" ? familyPlayers.map((s) => s.trim()).filter(Boolean) : void 0;
			if (effectiveMode === "family-challenge" && (!cleanFamilyPlayers || cleanFamilyPlayers.length < 2)) throw new Error("Add at least 2 players for Family & Group Challenge.");
			const session = await startQuiz({
				category: resolvedId,
				classLevel: resolvedId === "education" ? selectedClass : void 0,
				board: resolvedId === "education" ? board : void 0,
				subject: instantQuick ? "all" : selectedSubject,
				difficulty: instantQuick ? "all" : difficulty,
				mode: effectiveMode,
				count: Math.max(1, effectiveCount),
				venueId: venueTarget?.venueId || venueIdParam,
				players: cleanFamilyPlayers,
				guestName: guestName.trim() || void 0
			}, token);
			try {
				sessionStorage.setItem("starline_active_quiz", JSON.stringify(session));
			} catch {}
			navigate("/play", { state: { session } });
		} catch (err) {
			setError(err instanceof Error ? err.message : "Unable to start quiz.");
		} finally {
			setStarting(false);
		}
	};
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		role: "status",
		"aria-live": "polite",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-44 rounded-3xl bg-neutral-200/70 dark:bg-neutral-800 animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-72 rounded-2xl bg-neutral-200/70 dark:bg-neutral-800 animate-pulse" })]
	});
	if (!categoryMeta) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#222222] p-8 text-center space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-lg font-semibold text-[#1A1A1A] dark:text-white",
			children: error || "Gaming arena not found."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap justify-center gap-3",
			children: [error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: loadArenaCatalog,
				className: "min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B84B06] text-white text-sm font-bold cursor-pointer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4" }), t("common.retry")]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/",
				className: "min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-sm font-bold text-[#1A1A1A] dark:text-white",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), t("play.goHub")]
			})]
		})]
	});
	const isPublished = categoryMeta.published && (resolvedId !== "education" || classMeta?.published !== false);
	const modeCards = [
		{
			id: "practice",
			title: "Practice Mode",
			desc: "45s/Q · Check answer & explanation"
		},
		{
			id: "timed",
			title: "Timed Challenge",
			desc: "25s/Q · Classic speed & accuracy"
		},
		{
			id: "rapid-fire",
			title: "Rapid Fire",
			desc: "12s/Q blitz · Live streak combo"
		},
		{
			id: "picture-quiz",
			title: "Picture & Visual Quiz",
			desc: "Photos, logos, landmarks & emojis"
		},
		{
			id: "daily-challenge",
			title: "Daily Challenge",
			desc: "10 daily IST-seeded questions"
		},
		{
			id: "family-challenge",
			title: "Family & Group Mode",
			desc: "Pass-and-play for 2–6 players"
		},
		{
			id: "full",
			title: "Full Bank Test",
			desc: `Up to ${Math.min(100, maxAvailableForFilter)} questions`
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-7",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: venueMeta ? `/venue/${venueMeta.slug}` : "/",
					className: "inline-flex items-center gap-2 min-h-[48px] text-sm font-bold text-neutral-700 dark:text-neutral-300 hover:text-[#B84B06] dark:hover:text-[#FDBA74] mb-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), venueMeta ? t("cat.backVenue", { venue: venueMeta.name }) : t("cat.allArenas")]
				}),
				venueIdParam && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-4 rounded-2xl bg-[#FFEBD6] dark:bg-[#2A1D12] border-2 border-[#E8771F] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-12 h-12 rounded-xl bg-[#B84B06] text-white flex items-center justify-center shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "w-6 h-6" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs font-bold uppercase tracking-wider text-[#9A3D04] dark:text-[#FDBA74]",
							children: ["QR Play Ready · ", categoryMeta.name]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-lg sm:text-xl font-extrabold text-[#1A1A1A] dark:text-white",
							children: t("cat.venueWelcome", { venue: venueMeta?.name || venueIdParam })
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: starting || !isPublished,
						onClick: () => void launchQuiz(true),
						className: "min-h-[52px] w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#B84B06] hover:bg-[#9A3D04] text-white font-display font-bold text-base shadow-md cursor-pointer shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-5 h-5 fill-current" }), starting ? t("cat.starting") : t("cat.venueInstantPlay")]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-3xl bg-[#1A1A1A] text-white p-5 sm:p-8 border border-neutral-800 relative overflow-hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex flex-col lg:flex-row lg:items-center justify-between gap-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-16 h-16 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-md",
								style: { backgroundColor: categoryMeta.accentColor || "#B84B06" },
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryIcon, {
									iconName: categoryMeta.icon,
									className: "w-8 h-8"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-bold uppercase tracking-wider text-[#FDBA74]",
									children: [venueMeta ? `${venueMeta.name} · ` : "", categoryMeta.tagline]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "font-display text-2xl sm:text-4xl font-extrabold mt-1",
									children: categoryMeta.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm sm:text-base text-neutral-200 mt-2 max-w-3xl",
									children: categoryMeta.description
								})
							] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2.5 self-start lg:self-center shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: starting || !isPublished,
								onClick: () => void launchQuiz(true),
								className: "min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#E8771F] hover:bg-[#FF5A1F] text-[#1A1A1A] font-display font-extrabold text-sm cursor-pointer",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 fill-current" }),
									t("hub.playNow"),
									" (10Q)"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: `/multiplayer?category=${resolvedId}`,
								className: "min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, { className: "w-4 h-4 text-[#FDBA74]" }), t("cat.hostMultiplayer")]
							})]
						})]
					})
				})
			] }),
			categoryMeta.safetyNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 p-4 flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldExclamationPoint, { className: "w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-xs sm:text-sm text-amber-950 dark:text-amber-200",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "font-bold",
							children: "Safety Awareness Notice:"
						}),
						" ",
						categoryMeta.safetyNotice
					]
				})]
			}),
			resolvedId === "education" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-5 h-5 text-[#B84B06] dark:text-[#FB923C]" }), t("cat.selectClass")]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-neutral-600 dark:text-neutral-400 mt-1",
						children: t("hub.eduSub")
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "board-select",
							className: "text-xs font-semibold text-neutral-700 dark:text-neutral-300",
							children: "Board:"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							id: "board-select",
							value: board,
							onChange: (e) => setBoard(e.target.value),
							className: "min-h-[48px] rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-semibold text-[#1A1A1A] dark:text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "Maharashtra State Board",
								children: "Maharashtra State Board (Active)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "CBSE",
								disabled: true,
								children: "CBSE (Architecture Ready)"
							})]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3",
					children: [
						5,
						6,
						7,
						8,
						9,
						10
					].map((cls) => {
						const info = catalog?.educationClasses.find((c) => c.classLevel === cls);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setSelectedClass(cls);
								setSelectedSubject("all");
								const nextParams = { class: String(cls) };
								if (venueIdParam) nextParams.venue = venueIdParam;
								setSearchParams(nextParams);
							},
							className: `min-h-[64px] p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer ${selectedClass === cls ? "border-[#B84B06] bg-[#FFEBD6]/80 dark:bg-[#E8771F]/20 shadow-sm" : "border-neutral-200 dark:border-neutral-700 hover:border-[#B84B06]"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-display font-bold text-base text-[#1A1A1A] dark:text-white",
								children: ["Class ", cls]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-mono text-xs font-bold text-[#B84B06] dark:text-[#FB923C] mt-0.5 tabular-nums",
								children: [info?.totalQuestions ?? 100, " Qs"]
							})]
						}, cls);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-8 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-display text-lg font-bold text-[#1A1A1A] dark:text-white flex items-center gap-2 mb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-5 h-5 text-[#B84B06] dark:text-[#FB923C]" }), resolvedId === "education" ? `${t("cat.topicFilter")} (Class ${selectedClass})` : t("cat.topicFilter")]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSelectedSubject("all"),
								className: `min-h-[48px] px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${selectedSubject === "all" ? "bg-[#B84B06] border-[#B84B06] text-white" : "border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:border-[#B84B06]"}`,
								children: [
									"All Topics (",
									resolvedId === "education" ? classMeta?.totalQuestions ?? 100 : categoryMeta.questionCount,
									")"
								]
							}), availableSubjects.map(([subj, count]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSelectedSubject(subj),
								className: `min-h-[48px] px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${selectedSubject === subj ? "bg-[#B84B06] border-[#B84B06] text-white" : "border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:border-[#B84B06]"}`,
								children: [
									subj,
									" (",
									count,
									")"
								]
							}, subj))]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-display text-lg font-bold text-[#1A1A1A] dark:text-white flex items-center gap-2 mb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, { className: "w-5 h-5 text-[#B84B06] dark:text-[#FB923C]" }), t("cat.difficulty")]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								"all",
								"Easy",
								"Medium",
								"Hard"
							].map((lvl) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setDifficulty(lvl),
								className: `min-h-[48px] px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${difficulty === lvl ? "bg-[#1A1A1A] dark:bg-[#B84B06] border-[#1A1A1A] dark:border-[#B84B06] text-white" : "border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:border-[#B84B06]"}`,
								children: lvl === "all" ? t("cat.mixedDifficulty") : lvl
							}, lvl))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-display text-lg font-bold text-[#1A1A1A] dark:text-white flex items-center gap-2 mb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-5 h-5 text-[#B84B06] dark:text-[#FB923C]" }), t("cat.chooseMode")]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3",
							children: modeCards.map((m) => {
								const disabledVisual = m.id === "picture-quiz" && (categoryMeta.visualCount || 0) === 0;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: disabledVisual,
									onClick: () => setMode(m.id),
									className: `min-h-[76px] p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer disabled:opacity-40 ${mode === m.id ? "border-[#B84B06] bg-[#FFEBD6]/60 dark:bg-[#E8771F]/20" : "border-neutral-200 dark:border-neutral-700 hover:border-[#B84B06]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-display font-bold text-sm text-[#1A1A1A] dark:text-white",
										children: m.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-neutral-600 dark:text-neutral-300 mt-1",
										children: disabledVisual ? "No visual cards in this arena" : m.desc
									})]
								}, m.id);
							})
						})] }),
						mode === "family-challenge" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 rounded-xl bg-[#FFEBD6]/50 dark:bg-[#E8771F]/10 border border-[#E8771F]/35 space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-display font-bold text-sm text-[#1A1A1A] dark:text-white flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-4 h-4 text-[#B84B06] dark:text-[#FB923C]" }), "Family / Team Roster (2–6 Players)"]
								}), familyPlayers.length < 6 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setFamilyPlayers((prev) => [...prev, `Player ${prev.length + 1}`]),
									className: "min-h-[48px] px-3 inline-flex items-center gap-1 text-xs font-bold text-[#B84B06] dark:text-[#FDBA74] cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), " Add Player"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
								children: familyPlayers.map((p, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										maxLength: 32,
										value: p,
										onChange: (e) => updateFamilyPlayer(idx, e.target.value),
										placeholder: `Player ${idx + 1} Name`,
										"aria-label": `Player ${idx + 1} Name`,
										className: "flex-1 min-h-[48px] rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-sm font-semibold text-[#1A1A1A] dark:text-white"
									}), familyPlayers.length > 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setFamilyPlayers((prev) => prev.filter((_, i) => i !== idx)),
										className: "w-12 h-12 flex items-center justify-center text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl cursor-pointer shrink-0",
										"aria-label": `Remove Player ${idx + 1}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash, { className: "w-4 h-4" })
									})]
								}, idx))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-lg font-bold text-[#1A1A1A] dark:text-white mb-3",
							children: t("cat.questionCount")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2.5",
							children: countChoices.map((cnt) => {
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: mode === "full" || mode === "daily-challenge",
									onClick: () => setQuestionCount(cnt),
									className: `min-h-[48px] px-5 py-2.5 rounded-xl font-mono text-sm font-bold border transition-colors cursor-pointer tabular-nums ${mode === "full" && cnt === 100 || mode === "daily-challenge" && cnt === 10 || questionCount === cnt ? "bg-[#1A1A1A] dark:bg-[#B84B06] border-[#1A1A1A] dark:border-[#B84B06] text-white" : "border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:border-[#B84B06]"} disabled:opacity-60`,
									children: [Math.min(cnt, maxAvailableForFilter), " Qs"]
								}, cnt);
							})
						})] })
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-4 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 flex flex-col justify-between space-y-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white",
							children: t("cat.readyTitle")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "mt-4 space-y-2.5 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between py-1.5 border-b border-neutral-100 dark:border-neutral-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "text-neutral-600 dark:text-neutral-400",
										children: "Arena"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "font-semibold text-[#1A1A1A] dark:text-white text-right",
										children: categoryMeta.name
									})]
								}),
								venueMeta && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between py-1.5 border-b border-neutral-100 dark:border-neutral-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "text-neutral-600 dark:text-neutral-400",
										children: "Venue"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "font-semibold text-[#B84B06] dark:text-[#FB923C] text-right",
										children: venueMeta.name
									})]
								}),
								resolvedId === "education" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between py-1.5 border-b border-neutral-100 dark:border-neutral-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "text-neutral-600 dark:text-neutral-400",
										children: "Class"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", {
										className: "font-semibold text-[#1A1A1A] dark:text-white",
										children: ["Class ", selectedClass]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between py-1.5 border-b border-neutral-100 dark:border-neutral-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "text-neutral-600 dark:text-neutral-400",
										children: "Topic"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "font-semibold text-[#1A1A1A] dark:text-white text-right",
										children: selectedSubject === "all" ? "Mixed All" : selectedSubject
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between py-1.5 border-b border-neutral-100 dark:border-neutral-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "text-neutral-600 dark:text-neutral-400",
										children: "Difficulty"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "font-semibold text-[#1A1A1A] dark:text-white",
										children: difficulty === "all" ? "Mixed" : difficulty
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between py-1.5 border-b border-neutral-100 dark:border-neutral-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "text-neutral-600 dark:text-neutral-400",
										children: "Mode"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "font-semibold text-[#1A1A1A] dark:text-white capitalize",
										children: mode.replace("-", " ")
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between py-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "text-neutral-600 dark:text-neutral-400",
										children: "Questions"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "font-mono font-bold text-[#B84B06] dark:text-[#FB923C] tabular-nums",
										children: mode === "daily-challenge" ? 10 : mode === "full" ? Math.min(100, maxAvailableForFilter) : Math.min(questionCount, maxAvailableForFilter)
									})]
								})
							]
						}),
						!user && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 space-y-2 p-3.5 rounded-xl bg-[#FFEBD6]/65 dark:bg-[#E8771F]/15",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "guest-nick",
								className: "block text-xs font-bold text-[#1A1A1A] dark:text-white",
								children: t("cat.guestNick")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "guest-nick",
								type: "text",
								maxLength: 32,
								value: guestName,
								onChange: (e) => setGuestName(e.target.value),
								placeholder: t("cat.guestPlaceholder"),
								className: "w-full min-h-[48px] rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-sm text-[#1A1A1A] dark:text-white"
							})]
						}),
						error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "alert",
							className: "mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-800 dark:text-red-200 flex items-start justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleExclamationPoint, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void launchQuiz(false),
								className: "underline font-bold shrink-0 cursor-pointer",
								children: t("common.retry")
							})]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: starting || !isPublished,
						onClick: () => void launchQuiz(false),
						className: "w-full min-h-[54px] py-3.5 px-5 rounded-xl bg-[#B84B06] hover:bg-[#9A3D04] disabled:opacity-50 text-white font-display font-bold text-base flex items-center justify-center gap-2 transition-colors shadow-md cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-5 h-5 fill-current" }), starting ? t("cat.starting") : isPublished ? t("cat.startQuiz") : t("hub.paused")]
					})]
				})]
			})
		]
	});
}
var import_react, import_jsx_runtime, VALID_SOLO_MODES;
__esmMin((() => {
	import_react = /* @__PURE__ */ __toESM(require_react());
	init_dist();
	init_lucide_react();
	init_quizApi();
	init_CategoryIcon();
	init_AuthContext();
	init_SoundContext();
	init_LanguageContext();
	import_jsx_runtime = require_jsx_runtime();
	VALID_SOLO_MODES = [
		"practice",
		"timed",
		"rapid-fire",
		"picture-quiz",
		"daily-challenge",
		"family-challenge",
		"full"
	];
}))();
export { CategoryPage };
