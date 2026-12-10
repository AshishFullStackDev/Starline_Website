import { n as __esmMin, r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { d as useNavigate, f as useParams, h as require_react, i as Link, n as init_dist, t as require_jsx_runtime } from "./vendor-DEp_1eyR.js";
import { Bn as startQuiz, Et as Download, H as RefreshCw, Hn as init_SoundContext, K as QrCode, Ln as init_quizApi, Nn as fetchVenueDetail, On as fetchCatalog, Pn as fetchVenueQr, Un as useSound, X as Play, an as useLanguage, in as init_LanguageContext, nn as ArrowLeft, nt as MapPin, on as init_AuthContext, r as init_lucide_react, sn as useAuth, v as Trophy } from "./index-B-ag0sBC.js";
// quiz-arena-src/src/pages/VenuePlayPage.tsx
function VenuePlayPage() {
	const { slug } = useParams();
	const navigate = useNavigate();
	const { user, profile, getIdToken } = useAuth();
	const { playClick } = useSound();
	const { t } = useLanguage();
	const [venue, setVenue] = (0, import_react.useState)(null);
	const [leaderboard, setLeaderboard] = (0, import_react.useState)([]);
	const [tournaments, setTournaments] = (0, import_react.useState)([]);
	const [categories, setCategories] = (0, import_react.useState)([]);
	const [qrData, setQrData] = (0, import_react.useState)(null);
	const [guestName, setGuestName] = (0, import_react.useState)(() => profile?.displayName || "");
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [startingCat, setStartingCat] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const loadVenue = (0, import_react.useCallback)(() => {
		if (!slug) return;
		setLoading(true);
		setError(null);
		Promise.all([
			fetchVenueDetail(slug),
			fetchCatalog(),
			fetchVenueQr(slug).catch(() => null)
		]).then(([vRes, catRes, qrRes]) => {
			setVenue(vRes.venue);
			setLeaderboard(vRes.leaderboard || []);
			setTournaments(vRes.tournaments || []);
			setCategories(catRes.categories || []);
			if (qrRes) setQrData({
				svg: qrRes.svg,
				pngDataUrl: qrRes.pngDataUrl,
				targetUrl: qrRes.targetUrl
			});
			document.title = `${vRes.venue.name} | Quiz Arena – Starline Adventures`;
		}).catch((err) => setError(err instanceof Error ? err.message : "Venue not found")).finally(() => setLoading(false));
	}, [slug]);
	(0, import_react.useEffect)(() => {
		loadVenue();
	}, [loadVenue]);
	const handleQuickPlay = async (categoryId) => {
		if (!venue) return;
		playClick();
		setStartingCat(categoryId);
		setError(null);
		try {
			const token = user ? await getIdToken() : null;
			const session = await startQuiz({
				category: categoryId,
				classLevel: categoryId === "education" ? 8 : void 0,
				mode: "timed",
				count: 10,
				venueId: venue.id,
				guestName: guestName.trim() || void 0
			}, token);
			try {
				sessionStorage.setItem("starline_active_quiz", JSON.stringify(session));
			} catch {}
			navigate("/play", { state: { session } });
		} catch (err) {
			setError(err instanceof Error ? err.message : "Unable to start venue quiz.");
		} finally {
			setStartingCat(null);
		}
	};
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		role: "status",
		"aria-live": "polite",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-48 rounded-3xl bg-neutral-200/70 dark:bg-neutral-800 animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 rounded-2xl bg-neutral-200/70 dark:bg-neutral-800 animate-pulse" })]
	});
	if (!venue) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-xl mx-auto rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-8 text-center space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-lg font-bold text-[#1A1A1A] dark:text-white",
			children: error || "Venue not found."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap justify-center gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: loadVenue,
				className: "min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B84B06] text-white text-sm font-bold cursor-pointer",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4" }),
					" ",
					t("common.retry")
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/venues",
				className: "min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-sm font-bold text-[#1A1A1A] dark:text-white",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), " All Partner Venues"]
			})]
		})]
	});
	const linkedCats = categories.filter((c) => venue.linkedCategories.includes(c.id));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-6xl mx-auto space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/venues",
				className: "inline-flex items-center gap-1.5 min-h-[48px] text-sm font-bold text-neutral-700 dark:text-neutral-300 hover:text-[#B84B06] dark:hover:text-[#FDBA74] mb-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-4 h-4" }), "All Partner Venues"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "rounded-3xl bg-[#1A1A1A] text-white p-5 sm:p-10 border border-neutral-800",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lg:col-span-8 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: venue.logoUrl,
									alt: venue.name,
									loading: "lazy",
									decoding: "async",
									referrerPolicy: "no-referrer",
									className: "w-16 h-16 rounded-2xl object-cover border-2 bg-white shrink-0",
									style: { borderColor: venue.accentColor }
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs font-bold uppercase tracking-wider text-[#FDBA74]",
										children: [
											venue.type.replace("-", " "),
											" · ",
											t("hub.qrMode")
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "font-display text-2xl sm:text-4xl font-extrabold mt-0.5",
										children: venue.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-neutral-300 flex items-center gap-1.5 mt-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3.5 h-3.5 text-[#FB923C]" }), venue.location]
									})
								] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm sm:text-base text-neutral-200 max-w-2xl",
								children: venue.welcomeMessage
							}),
							!user && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "max-w-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "venue-guest",
									className: "block text-xs font-bold text-[#FDBA74] mb-1",
									children: t("cat.guestNick")
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "venue-guest",
									type: "text",
									maxLength: 32,
									value: guestName,
									onChange: (e) => setGuestName(e.target.value),
									placeholder: t("cat.guestPlaceholder"),
									className: "w-full min-h-[48px] rounded-xl border border-neutral-700 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-neutral-400"
								})]
							})
						]
					}), qrData && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "lg:col-span-4 rounded-2xl bg-white text-[#1A1A1A] p-4 flex flex-col items-center text-center space-y-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-bold uppercase tracking-wider text-[#B84B06] flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "w-3.5 h-3.5" }), " Scan to Play Here"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-36 h-36 [&>svg]:w-full [&>svg]:h-full",
								dangerouslySetInnerHTML: { __html: qrData.svg }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: qrData.pngDataUrl,
								download: `${venue.slug}-quiz-qr.png`,
								className: "min-h-[48px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1A1A1A] text-white text-xs font-semibold hover:bg-[#B84B06] transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "Download Poster QR (PNG)"]
							})
						]
					})]
				})
			})] }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "alert",
				className: "p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-800 dark:text-red-200",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-display text-2xl font-bold text-[#1A1A1A] dark:text-white",
					children: ["Quick Play at ", venue.name]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 md:grid-cols-3 gap-5",
					children: linkedCats.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 flex flex-col justify-between space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs font-bold text-[#B84B06] dark:text-[#FDBA74]",
								children: cat.tagline
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white mt-1",
								children: cat.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-neutral-700 dark:text-neutral-300 mt-2",
								children: cat.description
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: startingCat === cat.id,
								onClick: () => void handleQuickPlay(cat.id),
								className: "flex-1 min-h-[48px] py-2.5 px-4 rounded-xl bg-[#B84B06] hover:bg-[#9A3D04] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-4 h-4 fill-current" }), startingCat === cat.id ? t("cat.starting") : "Quick 10Q Game"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: `/${cat.slug}?venue=${venue.id}`,
								className: "min-h-[48px] inline-flex items-center px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-bold text-neutral-800 dark:text-neutral-200 hover:border-[#B84B06]",
								children: "Customize"
							})]
						})]
					}, cat.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-7 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-5 h-5 text-[#B84B06] dark:text-[#FB923C]" }), "Venue Leaderboard"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/leaderboard",
							className: "min-h-[44px] inline-flex items-center text-xs font-bold text-[#B84B06] dark:text-[#FB923C] hover:underline",
							children: [t("hub.fullLeaderboard"), " →"]
						})]
					}), leaderboard.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-neutral-600 dark:text-neutral-300 py-6 text-center",
						children: [
							"No venue scores recorded yet. Complete a quick game above to take #1 at ",
							venue.name,
							"!"
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-neutral-100 dark:divide-neutral-800",
						children: leaderboard.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-3 flex items-center justify-between text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono font-bold text-[#B84B06] dark:text-[#FB923C] tabular-nums",
									children: ["#", row.rank]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-[#1A1A1A] dark:text-white",
									children: row.displayName
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-mono font-bold text-[#B84B06] dark:text-[#FB923C] tabular-nums",
								children: [row.totalPoints, " pts"]
							})]
						}, row.uid))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-5 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white",
						children: "Venue Tournaments"
					}), tournaments.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-neutral-600 dark:text-neutral-300",
						children: "No active tournaments at this location yet."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3",
						children: tournaments.map((tour) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/tournaments",
							className: "block p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-[#B84B06]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs font-bold uppercase text-[#B84B06] dark:text-[#FB923C]",
									children: tour.status
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-display font-bold text-base text-[#1A1A1A] dark:text-white mt-0.5",
									children: tour.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-neutral-600 dark:text-neutral-400 mt-1",
									children: [
										tour.questionCount,
										" Qs · ",
										tour.secondsPerQuestion,
										"s/Q"
									]
								})
							]
						}, tour.id))
					})]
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
	init_quizApi();
	init_AuthContext();
	init_SoundContext();
	init_LanguageContext();
	import_jsx_runtime = require_jsx_runtime();
}))();
export { VenuePlayPage };
