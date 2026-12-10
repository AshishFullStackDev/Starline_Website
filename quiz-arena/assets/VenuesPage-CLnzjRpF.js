import { n as __esmMin, r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { h as require_react, i as Link, n as init_dist, t as require_jsx_runtime } from "./vendor-DEp_1eyR.js";
import { Fn as fetchVenues, I as Search, K as QrCode, Ln as init_quizApi, en as ArrowRight, nt as MapPin, r as init_lucide_react } from "./index-B-ag0sBC.js";
// quiz-arena-src/src/pages/VenuesPage.tsx
function VenuesPage() {
	const [venues, setVenues] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [typeFilter, setTypeFilter] = (0, import_react.useState)("all");
	const [query, setQuery] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		document.title = "Partner Venues & QR Play | Quiz Arena – Starline Adventures";
		fetchVenues().then((res) => setVenues(res.venues || [])).catch((err) => console.error(err)).finally(() => setLoading(false));
	}, []);
	const filtered = (0, import_react.useMemo)(() => {
		const q = query.trim().toLowerCase();
		return venues.filter((v) => {
			if (typeFilter !== "all" && v.type !== typeFilter) return false;
			if (q && !v.name.toLowerCase().includes(q) && !v.location.toLowerCase().includes(q)) return false;
			return true;
		});
	}, [
		venues,
		typeFilter,
		query
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-6xl mx-auto space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl bg-[#1A1A1A] text-white p-6 sm:p-10 border border-neutral-800",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs font-bold uppercase tracking-wider text-[#FFEBD6] flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "w-4 h-4 text-[#E8771F]" }), "Starline Partner Network"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-3xl sm:text-4xl font-extrabold mt-2",
						children: "Resorts, Agro Farms, Adventure Parks & Schools"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm sm:text-base text-neutral-300 mt-2 max-w-2xl",
						children: "Every partner location gets a dedicated branded portal with scannable QR table/trail cards, guest quick-play, and local venue leaderboards."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						["all", "All Venues"],
						["resort", "Resorts & Hotels"],
						["agro-tourism", "Agro Farms"],
						["adventure-park", "Adventure Parks"],
						["school", "Schools"]
					].map(([val, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setTypeFilter(val),
						className: `px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${typeFilter === val ? "bg-[#E8771F] border-[#E8771F] text-white" : "border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:border-[#E8771F]"}`,
						children: label
					}, val))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-neutral-400 absolute left-3 top-2.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: query,
						onChange: (e) => setQuery(e.target.value),
						placeholder: "Search venue or city...",
						className: "pl-9 pr-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] text-xs text-[#1A1A1A] dark:text-white w-full sm:w-60"
					})]
				})]
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-5",
				children: Array.from({ length: 4 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-52 rounded-2xl bg-neutral-100 dark:bg-neutral-800 animate-pulse" }, i))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-5",
				children: filtered.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: `/venue/${v.slug}`,
					className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 hover:border-[#E8771F] p-6 transition-all flex flex-col justify-between gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: v.logoUrl,
								alt: v.name,
								referrerPolicy: "no-referrer",
								className: "w-16 h-16 rounded-2xl object-cover border border-neutral-200 dark:border-neutral-700 shrink-0"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-bold uppercase tracking-wider text-[#E8771F]",
										children: v.type.replace("-", " ")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white mt-0.5",
										children: v.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-neutral-500 dark:text-neutral-400 flex items-center gap-1 mt-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3.5 h-3.5 text-[#E8771F]" }), v.location]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed",
							children: v.welcomeMessage
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs font-bold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-neutral-500 dark:text-neutral-400",
								children: [v.linkedCategories.length, " Linked Arenas"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[#E8771F] inline-flex items-center gap-1",
								children: ["Open Venue Portal & QR ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })]
							})]
						})
					]
				}, v.id))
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
	import_jsx_runtime = require_jsx_runtime();
}))();
export { VenuesPage };
