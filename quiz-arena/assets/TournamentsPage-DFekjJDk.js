import { n as __esmMin, r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { d as useNavigate, h as require_react, i as Link, n as init_dist, t as require_jsx_runtime } from "./vendor-DEp_1eyR.js";
import { Bn as startQuiz, Hn as init_SoundContext, Ht as ChevronUp, Jt as Calendar, Ln as init_quizApi, Mn as fetchTournaments, Un as useSound, Wt as ChevronDown, X as Play, f as Users, on as init_AuthContext, r as init_lucide_react, sn as useAuth, v as Trophy } from "./index-B-ag0sBC.js";
// quiz-arena-src/src/pages/TournamentsPage.tsx
function TournamentsPage() {
	const navigate = useNavigate();
	const { user, getIdToken } = useAuth();
	const { playClick } = useSound();
	const [tournaments, setTournaments] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [expandedId, setExpandedId] = (0, import_react.useState)(null);
	const [guestName, setGuestName] = (0, import_react.useState)("");
	const [enteringId, setEnteringId] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		document.title = "Tournaments & Competitions | Quiz Arena – Starline Adventures";
		fetchTournaments().then((res) => setTournaments(res.tournaments || [])).catch((err) => setError(err instanceof Error ? err.message : "Failed to load tournaments")).finally(() => setLoading(false));
	}, []);
	const handleEnterTournament = async (t) => {
		playClick();
		setError(null);
		setEnteringId(t.id);
		try {
			const token = user ? await getIdToken() : null;
			const session = await startQuiz({
				category: t.category,
				mode: "tournament",
				tournamentId: t.id,
				venueId: t.venueId || void 0,
				count: t.questionCount,
				guestName: guestName.trim() || void 0
			}, token);
			try {
				sessionStorage.setItem("starline_active_quiz", JSON.stringify(session));
			} catch {}
			navigate("/play", { state: { session } });
		} catch (err) {
			setError(err instanceof Error ? err.message : "Unable to enter tournament.");
		} finally {
			setEnteringId(null);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-5xl mx-auto space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl bg-[#1A1A1A] text-white p-6 sm:p-10 border border-neutral-800",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs font-bold uppercase tracking-wider text-[#FFEBD6] flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-4 h-4 text-[#E8771F]" }), "Organized Championships"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-3xl sm:text-4xl font-extrabold mt-2",
						children: "Starline Quiz Arena Tournaments"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm sm:text-base text-neutral-300 mt-2 max-w-2xl",
						children: "Compete in curated school, agro-tourism, resort family, and coastal adventure championships ranked by verified accuracy and completion speed."
					}),
					!user && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 max-w-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "trn-guest-name",
							className: "block text-xs font-bold text-[#FFEBD6] mb-1",
							children: "Competitor Name (Guest or Signed In)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "trn-guest-name",
							type: "text",
							maxLength: 32,
							value: guestName,
							onChange: (e) => setGuestName(e.target.value),
							placeholder: "e.g., Rohan Kulkarni",
							className: "w-full rounded-xl border border-neutral-700 bg-white/10 px-4 py-2 text-sm text-white placeholder:text-neutral-400"
						})]
					})
				]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300",
				children: error
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-4",
				children: Array.from({ length: 3 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-44 rounded-2xl bg-neutral-100 dark:bg-neutral-800 animate-pulse" }, i))
			}) : tournaments.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-10 text-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-neutral-500",
					children: "No active tournaments published yet."
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-4",
				children: tournaments.map((t) => {
					const expanded = expandedId === t.id;
					const standings = t.leaderboard || [];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col md:flex-row md:items-center justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs font-bold uppercase tracking-wider text-[#E8771F] flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.status }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "·" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.category }),
											t.venueId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "·" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: `/venue/${t.venueId}`,
												className: "underline",
												children: "Venue Cup"
											})] })
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-display text-2xl font-bold text-[#1A1A1A] dark:text-white",
										children: t.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-neutral-600 dark:text-neutral-300 max-w-2xl",
										children: t.description
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-4 pt-1 text-xs font-mono text-neutral-500 dark:text-neutral-400",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [t.questionCount, " Questions"] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [t.secondsPerQuestion, "s / Q"] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-3.5 h-3.5 text-[#E8771F]" }),
													t.participantCount || standings.length,
													" Participants"
												]
											}),
											t.endDate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-3.5 h-3.5" }),
													" Ends ",
													t.endDate
												]
											})
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2.5 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setExpandedId(expanded ? null : t.id),
									className: "inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-bold text-[#1A1A1A] dark:text-white cursor-pointer",
									children: [
										"Standings (",
										standings.length,
										")",
										expanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-4 h-4" })
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: t.status === "ended" || enteringId === t.id,
									onClick: () => void handleEnterTournament(t),
									className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] disabled:opacity-50 text-white text-xs font-bold cursor-pointer shadow-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 fill-current" }), enteringId === t.id ? "Starting..." : t.status === "ended" ? "Ended" : "Enter Tournament"]
								})]
							})]
						}), expanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-4 border-t border-neutral-100 dark:border-neutral-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3",
								children: "Verified Tournament Leaderboard"
							}), standings.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-neutral-500",
								children: "No verified entries recorded yet — be the first challenger!"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-neutral-100 dark:divide-neutral-800 text-sm",
								children: standings.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-2 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono font-bold text-[#E8771F] tabular-nums",
											children: ["#", row.rank]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-[#1A1A1A] dark:text-white",
											children: row.displayName
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-mono text-xs text-neutral-600 dark:text-neutral-300 tabular-nums",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
												className: "text-[#E8771F]",
												children: [row.score, " pts"]
											}),
											" · ",
											row.percentage,
											"% · ",
											row.timeTakenSeconds,
											"s"
										]
									})]
								}, row.uid))
							})]
						})]
					}, t.id);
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
	import_jsx_runtime = require_jsx_runtime();
}))();
export { TournamentsPage };
