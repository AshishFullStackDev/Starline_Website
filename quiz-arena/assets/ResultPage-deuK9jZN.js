import { n as __esmMin, r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { h as require_react, i as Link, n as init_dist, t as require_jsx_runtime, u as useLocation } from "./vendor-DEp_1eyR.js";
import { A as ShieldCheck, At as Compass, B as RotateCcw, Bt as CircleCheck, It as CircleMinus, M as Share2, Mt as Clock, Pt as CircleX, Qt as Award, an as useLanguage, f as Users, in as init_LanguageContext, r as init_lucide_react, v as Trophy, w as Star } from "./index-B-ag0sBC.js";
import { n as init_QuizVisuals, t as QuizVisualCard } from "./QuizVisuals-BfahUgOn.js";
// quiz-arena-src/src/pages/ResultPage.tsx
function ResultPage() {
	const location = useLocation();
	const { t } = useLanguage();
	const [filter, setFilter] = (0, import_react.useState)("all");
	const bundle = (0, import_react.useMemo)(() => {
		const state = location.state;
		if (state?.submission) return state;
		try {
			const raw = sessionStorage.getItem("starline_last_result");
			if (!raw) return null;
			const parsed = JSON.parse(raw);
			return {
				submission: parsed,
				categoryName: parsed.categoryName,
				classLevel: parsed.classLevel
			};
		} catch {
			return null;
		}
	}, [location.state]);
	(0, import_react.useEffect)(() => {
		document.title = "Quiz Results | Quiz Arena – Starline Adventures";
	}, []);
	if (!bundle?.submission?.result) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-xl mx-auto rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#222222] p-8 text-center space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-10 h-10 text-[#B84B06] dark:text-[#FB923C] mx-auto" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-2xl font-bold text-[#1A1A1A] dark:text-white",
				children: "No Recent Result Found"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-neutral-700 dark:text-neutral-300",
				children: "Complete any quiz round to view your verified score breakdown and answer explanations."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "min-h-[48px] inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#B84B06] text-white font-bold text-sm",
				children: t("play.goHub")
			})
		]
	});
	const { result, review, savedToLeaderboard, newlyUnlockedBadges, familyScores } = bundle.submission;
	const safeCat = result.category && result.category !== "all" ? result.category : "general-knowledge";
	const playAgainPath = result.classLevel ? `/${safeCat}?class=${result.classLevel}` : `/${safeCat}`;
	const starsEarned = result.percentage >= 90 ? 5 : result.percentage >= 75 ? 4 : result.percentage >= 50 ? 3 : result.percentage >= 25 ? 2 : 1;
	const arenaLabel = bundle.categoryName || result.category;
	const whatsappText = t("result.waMessage", {
		score: result.score,
		total: result.totalQuestions,
		pct: result.percentage,
		arena: arenaLabel,
		url: "https://starlineadventure.com/quiz-arena/"
	});
	const whatsappHref = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;
	const safeReview = Array.isArray(review) ? review : [];
	const filteredReview = safeReview.filter((item) => {
		if (filter === "correct") return item.isCorrect;
		if (filter === "incorrect") return item.selectedAnswer !== null && !item.isCorrect;
		if (filter === "unanswered") return item.selectedAnswer === null;
		return true;
	});
	const formatTime = (sec) => {
		const m = Math.floor(sec / 60);
		const s = sec % 60;
		return m > 0 ? `${m}m ${s}s` : `${s}s`;
	};
	const correctPct = Math.round(result.correct / Math.max(1, result.totalQuestions) * 100);
	const wrongPct = Math.round(result.incorrect / Math.max(1, result.totalQuestions) * 100);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-5xl mx-auto space-y-7",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl bg-[#1A1A1A] text-white p-5 sm:p-10 border border-neutral-800 shadow-lg",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col md:flex-row md:items-center justify-between gap-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-bold uppercase tracking-wider text-[#FDBA74]",
									children: [
										arenaLabel,
										result.classLevel ? ` · Class ${result.classLevel}` : "",
										" · ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "capitalize",
											children: (result.mode || "timed").replace("-", " ")
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5",
									"aria-label": `${t("result.starRating")}: ${starsEarned} out of 5 stars`,
									children: [[
										1,
										2,
										3,
										4,
										5
									].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `w-7 h-7 ${n <= starsEarned ? "text-amber-400 fill-amber-400" : "text-neutral-600"}` }, n)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "ml-2 font-mono text-xs font-bold text-[#FDBA74]",
										children: [starsEarned, "/5 Stars"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "font-display text-3xl sm:text-4xl font-extrabold",
									children: result.performanceLevel
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-neutral-300",
									children: savedToLeaderboard ? "Verified result saved and ranked on the live Leaderboard." : t("hub.privacyBanner")
								}),
								newlyUnlockedBadges && newlyUnlockedBadges.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E8771F]/20 border border-[#FB923C] text-sm font-semibold text-[#FFEBD6]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, { className: "w-4 h-4 text-[#FB923C]" }),
										"Unlocked ",
										newlyUnlockedBadges.length,
										" new badge",
										newlyUnlockedBadges.length > 1 ? "s" : "",
										"!"
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-5 sm:gap-6 shrink-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-mono text-4xl sm:text-5xl font-extrabold text-[#FB923C] tabular-nums",
										children: [result.percentage, "%"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-semibold text-neutral-300 mt-1",
										children: t("result.accuracy")
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-14 w-px bg-neutral-700" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-mono text-3xl sm:text-4xl font-extrabold text-white tabular-nums",
										children: [result.score, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-lg text-neutral-400",
											children: ["/", result.totalQuestions]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-semibold text-neutral-300 mt-1",
										children: t("result.totalScore")
									})]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between text-xs font-semibold text-neutral-300",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 text-emerald-300",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }),
										" ",
										t("result.correct"),
										": ",
										result.correct
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 text-red-300",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-3.5 h-3.5" }),
										" ",
										t("result.wrong"),
										": ",
										result.incorrect
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-neutral-300",
									children: [
										t("result.skipped"),
										": ",
										result.unanswered
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "h-3 w-full rounded-full bg-neutral-800 overflow-hidden flex",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-full bg-emerald-500",
								style: { width: `${correctPct}%` }
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-full bg-red-500",
								style: { width: `${wrongPct}%` }
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 pt-6 border-t border-neutral-800 grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: playAgainPath,
								className: "min-h-[50px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#E8771F] hover:bg-[#FF5A1F] text-[#1A1A1A] font-display font-extrabold text-sm transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-4 h-4" }), t("result.playAgain")]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/",
								className: "min-h-[50px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-sm transition-colors",
								children: t("result.tryAnother")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: whatsappHref,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "min-h-[50px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-sm transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-4 h-4" }), t("result.shareWhatsapp")]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/leaderboard",
								className: "min-h-[50px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-[#FDBA74] font-bold text-sm transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-4 h-4" }), t("result.viewLeaderboard")]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-7 rounded-2xl bg-[#FFEBD6] dark:bg-[#2A1D12] border-2 border-[#E8771F]/50 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#9A3D04] dark:text-[#FDBA74]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { className: "w-4 h-4" }), "Starline Adventures · Nagpur"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-xl font-extrabold text-[#1A1A1A] dark:text-white",
								children: t("result.ctaTitle")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs sm:text-sm text-neutral-800 dark:text-neutral-200",
								children: t("result.ctaDesc")
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/contact.html",
						className: "min-h-[52px] inline-flex items-center justify-center px-5 py-3 rounded-xl bg-[#B84B06] hover:bg-[#9A3D04] text-white font-display font-bold text-sm text-center shrink-0 shadow-sm transition-colors",
						children: t("result.ctaBtn")
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-5 flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-6 h-6 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display font-bold text-sm text-emerald-950 dark:text-emerald-100",
							children: t("result.privacyTitle")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed",
							children: t("result.privacyBody")
						})]
					})]
				})]
			}),
			familyScores && familyScores.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-5 h-5 text-[#B84B06] dark:text-[#FB923C]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white",
						children: "Family & Group Challenge Standings"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3",
					children: familyScores.map((player, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `p-4 rounded-xl border flex items-center justify-between ${idx === 0 ? "border-[#B84B06] bg-[#FFEBD6]/65 dark:bg-[#E8771F]/20" : "border-neutral-200 dark:border-neutral-800"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs font-mono font-bold text-[#B84B06] dark:text-[#FB923C]",
								children: idx === 0 ? "Winner · #1" : `Rank #${idx + 1}`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-display font-bold text-base text-[#1A1A1A] dark:text-white",
								children: player.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs text-neutral-600 dark:text-neutral-300",
								children: [
									player.correct,
									" correct of ",
									player.answered,
									" turns"
								]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-mono text-2xl font-extrabold text-[#B84B06] dark:text-[#FB923C] tabular-nums",
							children: player.score
						})]
					}, `${player.name}-${idx}`))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-2 sm:grid-cols-4 gap-3.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }),
								" ",
								t("result.correct")
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1 font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums",
							children: result.correct
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-red-700 dark:text-red-400 font-bold flex items-center gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-4 h-4" }),
								" ",
								t("result.wrong")
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1 font-mono text-2xl font-bold text-red-700 dark:text-red-400 tabular-nums",
							children: result.incorrect
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-neutral-600 dark:text-neutral-300 font-bold flex items-center gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleMinus, { className: "w-4 h-4" }),
								" ",
								t("result.skipped")
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1 font-mono text-2xl font-bold text-neutral-800 dark:text-neutral-200 tabular-nums",
							children: result.unanswered
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-neutral-600 dark:text-neutral-300 font-bold flex items-center gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-4 h-4" }),
								" ",
								t("result.timeTaken")
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1 font-mono text-2xl font-bold text-[#1A1A1A] dark:text-white tabular-nums",
							children: formatTime(result.timeTakenSeconds)
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white",
						children: t("result.reviewTitle")
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							["all", `All (${safeReview.length})`],
							["correct", `${t("result.correct")} (${result.correct})`],
							["incorrect", `${t("result.wrong")} (${result.incorrect})`],
							["unanswered", `${t("result.skipped")} (${result.unanswered})`]
						].map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setFilter(key),
							className: `min-h-[48px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${filter === key ? "bg-[#B84B06] border-[#B84B06] text-white" : "border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200"}`,
							children: label
						}, key))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-4",
					children: filteredReview.map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-neutral-200 dark:border-neutral-800 p-4 sm:p-5 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 text-xs font-semibold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-neutral-600 dark:text-neutral-400",
									children: [
										"#",
										idx + 1,
										" · ",
										item.subject,
										" · ",
										item.difficulty
									]
								}), item.selectedAnswer === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 text-neutral-600 dark:text-neutral-300",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleMinus, { className: "w-4 h-4" }),
										" ",
										t("result.skipped"),
										" (0)"
									]
								}) : item.isCorrect ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }),
										" ",
										t("result.correct"),
										" (+1)"
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1 text-red-700 dark:text-red-400 font-bold",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-4 h-4" }),
										" ",
										t("result.wrong"),
										" (0)"
									]
								})]
							}),
							(item.imageUrl || item.visualType === "picture" || item.visualType === "logo" || item.visualType === "emoji" || item.visualType === "spot-diff") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuizVisualCard, {
								questionId: `rev-${item.id}`,
								imageUrl: item.imageUrl,
								visualType: item.visualType,
								visualKey: item.visualKey,
								allowReplay: false
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display font-bold text-base text-[#1A1A1A] dark:text-white",
								children: item.question
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm",
								children: (Array.isArray(item.options) ? item.options : []).map((opt, optIdx) => {
									const isRight = optIdx === item.correctAnswer;
									const isChosen = optIdx === item.selectedAnswer;
									let cls = "border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 text-neutral-800 dark:text-neutral-200";
									if (isRight) cls = "border-emerald-600 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold";
									else if (isChosen && !isRight) cls = "border-red-500 bg-red-50 dark:bg-red-950/35 text-red-900 dark:text-red-200";
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `px-3.5 py-2.5 rounded-lg border flex items-center justify-between gap-2 ${cls}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: opt }),
											isRight && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" }),
											isChosen && !isRight && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-4 h-4 text-red-700 dark:text-red-400 shrink-0" })
										]
									}, optIdx);
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 bg-[#FFEBD6]/55 dark:bg-neutral-900 rounded-lg p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-[#9A3D04] dark:text-[#FDBA74]",
										children: t("result.explanation")
									}),
									" ",
									item.explanation
								]
							})
						]
					}, item.id))
				})]
			})
		]
	});
}
var import_react, import_jsx_runtime;
__esmMin((() => {
	import_react = /* @__PURE__ */ __toESM(require_react());
	init_dist();
	init_lucide_react();
	init_QuizVisuals();
	init_LanguageContext();
	import_jsx_runtime = require_jsx_runtime();
}))();
export { ResultPage };
