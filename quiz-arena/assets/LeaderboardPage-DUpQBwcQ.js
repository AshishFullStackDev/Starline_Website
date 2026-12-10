import { n as __esmMin, r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { h as require_react, i as Link, n as init_dist, t as require_jsx_runtime } from "./vendor-DEp_1eyR.js";
import { A as ShieldCheck, H as RefreshCw, Ln as init_quizApi, On as fetchCatalog, dn as init_firestoreQuizStore, et as Medal, kn as fetchLeaderboard, r as init_lucide_react, un as fetchFirestoreLeaderboard, v as Trophy } from "./index-B-ag0sBC.js";
// quiz-arena-src/src/pages/LeaderboardPage.tsx
function LeaderboardPage() {
	const [period, setPeriod] = (0, import_react.useState)("all-time");
	const [categoryFilter, setCategoryFilter] = (0, import_react.useState)("all");
	const [venueFilter, setVenueFilter] = (0, import_react.useState)("all");
	const [schoolFilter, setSchoolFilter] = (0, import_react.useState)("all");
	const [classFilter, setClassFilter] = (0, import_react.useState)("all");
	const [categories, setCategories] = (0, import_react.useState)([]);
	const [venues, setVenues] = (0, import_react.useState)([]);
	const [schools, setSchools] = (0, import_react.useState)([]);
	const [entries, setEntries] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		fetchCatalog().then((res) => {
			setCategories(res.categories || []);
			setVenues(res.venues || []);
		}).catch(() => {});
	}, []);
	const loadData = (0, import_react.useCallback)(() => {
		setLoading(true);
		setError(null);
		Promise.all([fetchLeaderboard({
			period,
			category: categoryFilter,
			venueId: venueFilter,
			school: schoolFilter,
			classLevel: classFilter
		}), period === "all-time" ? fetchFirestoreLeaderboard(100).catch(() => []) : Promise.resolve([])]).then(([res, fsRows]) => {
			const merged = /* @__PURE__ */ new Map();
			for (const row of res.entries || []) merged.set(row.uid, row);
			for (const row of fsRows) {
				if (categoryFilter !== "all" && row.category !== categoryFilter) continue;
				if (venueFilter !== "all" && row.venueId !== venueFilter) continue;
				if (classFilter !== "all" && String(row.selectedClass) !== classFilter) continue;
				if (schoolFilter !== "all" && String(row.schoolName || "").toLowerCase() !== schoolFilter.toLowerCase()) continue;
				const prev = merged.get(row.uid);
				if (!prev || row.totalPoints > prev.totalPoints) merged.set(row.uid, row);
			}
			const combined = Array.from(merged.values()).sort((a, b) => b.points - a.points || b.bestScore - a.bestScore).slice(0, 100).map((row, idx) => ({
				...row,
				rank: idx + 1
			}));
			setEntries(combined);
			const allSchools = new Set(Array.isArray(res.schools) ? res.schools : []);
			for (const row of fsRows) if (row.schoolName) allSchools.add(row.schoolName);
			setSchools(Array.from(allSchools).sort());
		}).catch((err) => setError(err instanceof Error ? err.message : "Failed to load leaderboard")).finally(() => setLoading(false));
	}, [
		period,
		categoryFilter,
		venueFilter,
		schoolFilter,
		classFilter
	]);
	(0, import_react.useEffect)(() => {
		document.title = "Leaderboard | Quiz Arena – Starline Adventures";
		loadData();
	}, [loadData]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-6xl mx-auto space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl bg-[#1A1A1A] text-white p-6 sm:p-8 border border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs font-bold uppercase tracking-wider text-[#FFEBD6] flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-[#E8771F]" }), "Server-Verified Rankings"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-3xl font-extrabold mt-1",
						children: "Quiz Arena Leaderboard"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-neutral-300 mt-1",
						children: "Filter rankings across timeframes, all 6 gaming arenas, partner venues, schools, and classes."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: loadData,
					className: "inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer self-start sm:self-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4" }), "Refresh Board"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					role: "tablist",
					"aria-label": "Leaderboard Timeframes",
					children: PERIODS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						role: "tab",
						"aria-selected": period === p.id,
						onClick: () => setPeriod(p.id),
						className: `px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${period === p.id ? "bg-[#E8771F] border-[#E8771F] text-white" : "border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:border-[#E8771F]"}`,
						children: p.label
					}, p.id))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-neutral-100 dark:border-neutral-800",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "lb-cat",
							className: "block text-[11px] font-bold text-neutral-500 uppercase mb-1",
							children: "Arena"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							id: "lb-cat",
							value: categoryFilter,
							onChange: (e) => setCategoryFilter(e.target.value),
							className: "w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-semibold text-[#1A1A1A] dark:text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "All Arenas"
							}), categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: c.id,
								children: c.name
							}, c.id))]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "lb-venue",
							className: "block text-[11px] font-bold text-neutral-500 uppercase mb-1",
							children: "Partner Venue"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							id: "lb-venue",
							value: venueFilter,
							onChange: (e) => setVenueFilter(e.target.value),
							className: "w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-semibold text-[#1A1A1A] dark:text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "All Venues"
							}), venues.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: v.id,
								children: v.name
							}, v.id))]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "lb-school",
							className: "block text-[11px] font-bold text-neutral-500 uppercase mb-1",
							children: "School"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							id: "lb-school",
							value: schoolFilter,
							onChange: (e) => setSchoolFilter(e.target.value),
							className: "w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-semibold text-[#1A1A1A] dark:text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "All Schools"
							}), schools.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: s,
								children: s
							}, s))]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "lb-class",
							className: "block text-[11px] font-bold text-neutral-500 uppercase mb-1",
							children: "Class (Education)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							id: "lb-class",
							value: classFilter,
							onChange: (e) => setClassFilter(e.target.value),
							className: "w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-semibold text-[#1A1A1A] dark:text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "All Classes"
							}), [
								5,
								6,
								7,
								8,
								9,
								10
							].map((cls) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: String(cls),
								children: ["Class ", cls]
							}, cls))]
						})] })
					]
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 p-4 text-sm text-red-700 dark:text-red-300",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 overflow-hidden",
				children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-8 space-y-3",
					children: Array.from({ length: 5 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-12 rounded-xl bg-neutral-100 dark:bg-neutral-800 animate-pulse" }, i))
				}) : entries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-10 text-center space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-10 h-10 text-[#E8771F] mx-auto" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white",
							children: "No Ranked Scores Yet for This Filter"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-neutral-600 dark:text-neutral-400 max-w-md mx-auto",
							children: "Be the first verified challenger on this board! Complete any quiz to post your official score."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "pt-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/",
								className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E8771F] text-white font-semibold text-sm",
								children: "Explore Arenas"
							})
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-left border-collapse",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-neutral-200 dark:border-neutral-800 text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 bg-neutral-50 dark:bg-neutral-900/40",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3.5 px-5",
									children: "Rank"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3.5 px-5",
									children: "Player"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3.5 px-5",
									children: "School / Class"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3.5 px-5",
									children: "Quizzes"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3.5 px-5",
									children: "Best Single Score"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3.5 px-5 text-right",
									children: "Points"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
							className: "divide-y divide-neutral-100 dark:divide-neutral-800 text-sm",
							children: entries.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "hover:bg-neutral-50/80 dark:hover:bg-neutral-800/30 transition-colors",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3.5 px-5 font-mono font-bold tabular-nums",
										children: entry.rank <= 3 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${entry.rank === 1 ? "bg-[#E8771F] text-white" : entry.rank === 2 ? "bg-neutral-200 dark:bg-neutral-700 text-[#1A1A1A] dark:text-white" : "bg-[#FFEBD6] text-[#1A1A1A]"}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Medal, { className: "w-3.5 h-3.5" }),
												"#",
												entry.rank
											]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-neutral-500 dark:text-neutral-400",
											children: ["#", entry.rank]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3.5 px-5 font-semibold text-[#1A1A1A] dark:text-white",
										children: entry.displayName
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-3.5 px-5 text-neutral-600 dark:text-neutral-300",
										children: [
											entry.schoolName ? `${entry.schoolName} · ` : "",
											"Class ",
											entry.selectedClass
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3.5 px-5 font-mono text-neutral-600 dark:text-neutral-300 tabular-nums",
										children: entry.quizzesCompleted
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3.5 px-5 font-mono text-neutral-600 dark:text-neutral-300 tabular-nums",
										children: entry.bestScore
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-3.5 px-5 font-mono font-bold text-[#E8771F] text-right tabular-nums",
										children: entry.points
									})
								]
							}, entry.uid))
						})]
					})
				})
			})
		]
	});
}
var import_react, import_jsx_runtime, PERIODS;
__esmMin((() => {
	import_react = /* @__PURE__ */ __toESM(require_react());
	init_dist();
	init_lucide_react();
	init_quizApi();
	init_firestoreQuizStore();
	import_jsx_runtime = require_jsx_runtime();
	PERIODS = [
		{
			id: "daily",
			label: "Daily"
		},
		{
			id: "weekly",
			label: "Weekly"
		},
		{
			id: "monthly",
			label: "Monthly"
		},
		{
			id: "all-time",
			label: "All-Time"
		}
	];
}))();
export { LeaderboardPage };
