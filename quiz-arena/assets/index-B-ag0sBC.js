const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/CategoryPage-EVbEutRP.js","assets/rolldown-runtime-CdJHXlWv.js","assets/vendor-DEp_1eyR.js","assets/QuizPlayPage-vIXu83Kz.js","assets/QuizVisuals-BfahUgOn.js","assets/ResultPage-deuK9jZN.js","assets/LeaderboardPage-DUpQBwcQ.js","assets/ProfilePage-DeFty9wM.js","assets/AdminPage-kRliSWy1.js","assets/MultiplayerPage-nIV0W-CJ.js","assets/TournamentsPage-DFekjJDk.js","assets/VenuesPage-CLnzjRpF.js","assets/VenuePlayPage-Dy8ypEBd.js"])))=>i.map(i=>d[i]);
import { n as __esmMin, r as __toESM, t as __commonJSMin } from "./rolldown-runtime-CdJHXlWv.js";
import { a as NavLink, c as Routes, d as useNavigate, h as require_react, i as Link, m as require_client, n as init_dist, o as Navigate, p as useSearchParams, r as BrowserRouter, s as Route, t as require_jsx_runtime, u as useLocation } from "./vendor-DEp_1eyR.js";
import { A as getApps, C as onAuthStateChanged, D as signInWithRedirect, E as signInWithPopup, M as initializeApp, O as signOut, T as signInWithEmailAndPassword, _ as init_index_esm$1, b as getAuth, c as query, d as where, f as collection, g as init_index_esm, i as getDocs, k as updateProfile, l as setDoc, m as getFirestore, n as getDoc, o as limit, p as doc, r as getDocFromServer, s as orderBy, t as init_index_esm$2, u as updateDoc, v as GoogleAuthProvider, w as sendPasswordResetEmail, x as getRedirectResult, y as createUserWithEmailAndPassword } from "./firebase-goi5f3Tp.js";
// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts);
	}
})();
// quiz-arena-src/src/context/ThemeContext.tsx
function ThemeProvider({ children }) {
	const [theme, setTheme] = (0, import_react$12.useState)(() => {
		try {
			const saved = localStorage.getItem("starline_quiz_theme");
			if (saved === "dark" || saved === "light") return saved;
			if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
		} catch {}
		return "light";
	});
	(0, import_react$12.useEffect)(() => {
		const root = document.documentElement;
		if (theme === "dark") root.classList.add("dark");
		else root.classList.remove("dark");
		try {
			localStorage.setItem("starline_quiz_theme", theme);
		} catch {}
	}, [theme]);
	const toggleTheme = () => setTheme((prev) => prev === "dark" ? "light" : "dark");
	return /* @__PURE__ */ (0, import_jsx_runtime$9.jsx)(ThemeContext.Provider, {
		value: {
			theme,
			toggleTheme
		},
		children
	});
}
var import_react$12, import_jsx_runtime$9, ThemeContext;
var init_ThemeContext = __esmMin((() => {
	import_react$12 = /* @__PURE__ */ __toESM(require_react());
	import_jsx_runtime$9 = require_jsx_runtime();
	ThemeContext = (0, import_react$12.createContext)({
		theme: "light",
		toggleTheme: () => {}
	});
}));
// quiz-arena-src/src/context/SoundContext.tsx
function SoundProvider({ children }) {
	const [muted, setMuted] = (0, import_react$11.useState)(() => {
		try {
			return localStorage.getItem("quiz_arena_muted") === "1";
		} catch {
			return false;
		}
	});
	const ctxRef = (0, import_react$11.useRef)(null);
	const ensureCtx = () => {
		if (muted || typeof window === "undefined") return null;
		if (!ctxRef.current) {
			const AudioCtx = window.AudioContext || window.webkitAudioContext;
			if (AudioCtx) ctxRef.current = new AudioCtx();
		}
		if (ctxRef.current && ctxRef.current.state === "suspended") ctxRef.current.resume().catch(() => {});
		return ctxRef.current;
	};
	const tone = (0, import_react$11.useCallback)((freq, dur, type = "sine", gainVal = .08, delay = 0) => {
		try {
			const ac = ensureCtx();
			if (!ac) return;
			const now = ac.currentTime + delay;
			const osc = ac.createOscillator();
			const gain = ac.createGain();
			osc.type = type;
			osc.frequency.setValueAtTime(freq, now);
			gain.gain.setValueAtTime(gainVal, now);
			gain.gain.exponentialRampToValueAtTime(.001, now + dur);
			osc.connect(gain);
			gain.connect(ac.destination);
			osc.start(now);
			osc.stop(now + dur);
		} catch {}
	}, [muted]);
	const toggleMute = () => {
		setMuted((prev) => {
			const next = !prev;
			try {
				localStorage.setItem("quiz_arena_muted", next ? "1" : "0");
			} catch {}
			return next;
		});
	};
	const playClick = (0, import_react$11.useCallback)(() => tone(520, .06, "triangle", .05), [tone]);
	const playCorrect = (0, import_react$11.useCallback)(() => {
		tone(587.33, .12, "sine", .08, 0);
		tone(880, .18, "sine", .09, .08);
	}, [tone]);
	const playWrong = (0, import_react$11.useCallback)(() => {
		tone(240, .14, "sawtooth", .05, 0);
		tone(185, .2, "sawtooth", .04, .08);
	}, [tone]);
	const playVictory = (0, import_react$11.useCallback)(() => {
		tone(523.25, .14, "triangle", .08, 0);
		tone(659.25, .14, "triangle", .08, .1);
		tone(783.99, .18, "triangle", .09, .2);
		tone(1046.5, .35, "triangle", .1, .32);
	}, [tone]);
	return /* @__PURE__ */ (0, import_jsx_runtime$8.jsx)(SoundContext.Provider, {
		value: {
			muted,
			toggleMute,
			playClick,
			playCorrect,
			playWrong,
			playVictory
		},
		children
	});
}
function useSound() {
	const ctx = (0, import_react$11.useContext)(SoundContext);
	if (!ctx) throw new Error("useSound must be used inside SoundProvider");
	return ctx;
}
var import_react$11, import_jsx_runtime$8, SoundContext;
var init_SoundContext = __esmMin((() => {
	import_react$11 = /* @__PURE__ */ __toESM(require_react());
	import_jsx_runtime$8 = require_jsx_runtime();
	SoundContext = (0, import_react$11.createContext)(null);
})), projectId, appId, apiKey, authDomain, firestoreDatabaseId, storageBucket, messagingSenderId, firebase_applet_config_default;
var init_firebase_applet_config = __esmMin((() => {
	projectId = "starline-website-f2f87";
	appId = "1:1062561310475:web:starline-website-f2f87";
	apiKey = "AIzaSyCa16whyY9AL2s_DUr__85V7odYzgd0W94";
	authDomain = "starline-website-f2f87.firebaseapp.com";
	firestoreDatabaseId = "(default)";
	storageBucket = "starline-website-f2f87.firebasestorage.app";
	messagingSenderId = "1062561310475";
	firebase_applet_config_default = {
		projectId,
		appId,
		apiKey,
		authDomain,
		firestoreDatabaseId,
		storageBucket,
		messagingSenderId,
		measurementId: "",
		oAuthClientId: "",
		recaptchaSiteKey: ""
	};
}));
// quiz-arena-src/src/firebase.ts
function handleFirestoreError(error, operationType, path) {
	const errInfo = {
		error: error instanceof Error ? error.message : String(error),
		authInfo: {
			userId: auth.currentUser?.uid,
			email: auth.currentUser?.email,
			emailVerified: auth.currentUser?.emailVerified,
			isAnonymous: auth.currentUser?.isAnonymous,
			tenantId: auth.currentUser?.tenantId,
			providerInfo: auth.currentUser?.providerData.map((provider) => ({
				providerId: provider.providerId,
				displayName: provider.displayName,
				email: provider.email,
				photoUrl: provider.photoURL
			})) || []
		},
		operationType,
		path
	};
	console.error("Firestore Error:", JSON.stringify(errInfo));
	throw new Error(JSON.stringify(errInfo));
}
async function testConnection() {
	try {
		await getDocFromServer(doc(db, "test", "connection"));
		return true;
	} catch (error) {
		if (error instanceof Error && error.message.includes("the client is offline")) console.error("Please check your Firebase configuration (client appears offline).");
		return false;
	}
}
var resolvedAuthDomain, effectiveConfig, app, db, auth, googleProvider, OperationType;
var init_firebase = __esmMin((() => {
	init_index_esm();
	init_index_esm$1();
	init_index_esm$2();
	init_firebase_applet_config();
	resolvedAuthDomain = firebase_applet_config_default.messagingSenderId === "1062561310475" && firebase_applet_config_default.authDomain === "starline-website-f2f87.firebaseapp.com" ? "gen-lang-client-0356205054.firebaseapp.com" : firebase_applet_config_default.authDomain;
	effectiveConfig = {
		...firebase_applet_config_default,
		authDomain: resolvedAuthDomain
	};
	app = getApps().length > 0 ? getApps()[0] : initializeApp(effectiveConfig);
	db = firebase_applet_config_default.firestoreDatabaseId && firebase_applet_config_default.firestoreDatabaseId !== "(default)" ? getFirestore(app, firebase_applet_config_default.firestoreDatabaseId) : getFirestore(app);
	auth = getAuth(app);
	googleProvider = new GoogleAuthProvider();
	googleProvider.addScope("email");
	googleProvider.addScope("profile");
	googleProvider.setCustomParameters({ prompt: "select_account" });
	OperationType = /* @__PURE__ */ function(OperationType) {
		OperationType["CREATE"] = "create";
		OperationType["UPDATE"] = "update";
		OperationType["DELETE"] = "delete";
		OperationType["LIST"] = "list";
		OperationType["GET"] = "get";
		OperationType["WRITE"] = "write";
		return OperationType;
	}({});
	testConnection();
}));
// quiz-arena-src/src/api/quizApi.ts
function getQuizApiBaseUrl() {
	if (typeof window === "undefined") return "";
	const win = window;
	if (win.__STARLINE_BACKEND_URL__ && win.__STARLINE_BACKEND_URL__.trim()) return win.__STARLINE_BACKEND_URL__.trim().replace(/\/+$/, "");
	const hostname = (window.location.hostname || "").toLowerCase();
	if (hostname === "localhost" || hostname === "127.0.0.1") return window.location.port === "3000" ? "" : "http://localhost:3000";
	if (hostname.endsWith(".run.app") || hostname.endsWith(".googleusercontent.com") || hostname.endsWith(".onrender.com")) return "";
	return DEFAULT_PRODUCTION_BACKEND_URL;
}
function resolveApiUrl(pathOrUrl) {
	if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
	const base = getQuizApiBaseUrl();
	if (!base) return pathOrUrl;
	return `${base}${pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`}`;
}
function resolveBackendAssetUrl(url) {
	if (!url) return url;
	if (/^https?:\/\//i.test(url) || url.startsWith("data:") || url.startsWith("blob:")) return url;
	if (url.startsWith("/api/")) return resolveApiUrl(url);
	return url;
}
function getQuizWsUrl() {
	const base = getQuizApiBaseUrl();
	if (base) {
		const parsed = new URL(base);
		return `${parsed.protocol === "https:" ? "wss:" : "ws:"}//${parsed.host}/ws/quiz-arena`;
	}
	return `${window.location.protocol === "https:" ? "wss:" : "ws:"}//${window.location.host}/ws/quiz-arena`;
}
async function apiJson(url, options = {}) {
	const res = await fetch(resolveApiUrl(url), options);
	const data = await res.json().catch(() => ({
		ok: false,
		error: "Invalid server response"
	}));
	if (!res.ok || data.ok === false) throw new Error(data.error || `Request failed with status ${res.status}`);
	return data;
}
function fetchCatalog() {
	return apiJson("/api/quiz/catalog");
}
function startQuiz(params, token) {
	return apiJson("/api/quiz/start", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			...token ? { Authorization: `Bearer ${token}` } : {}
		},
		body: JSON.stringify(params)
	});
}
function resolveVenueTarget(rawVenueParam, venues = []) {
	const clean = rawVenueParam.trim().toLowerCase();
	const alias = VENUE_QR_ALIAS_MAP[clean];
	const targetId = alias ? alias.venueId : rawVenueParam.trim();
	const matched = venues.find((v) => v.id.toLowerCase() === targetId.toLowerCase() || v.slug.toLowerCase() === targetId.toLowerCase());
	if (matched) return {
		venueId: matched.id,
		categorySlug: matched.linkedCategories?.[0] || alias?.defaultCategory || "resort-hotel",
		venue: matched
	};
	if (alias) return {
		venueId: alias.venueId,
		categorySlug: alias.defaultCategory
	};
	const fallbackCategory = clean.includes("agro") || clean.includes("farm") ? "agro-tourism" : clean.includes("park") || clean.includes("adv") || clean.includes("zip") ? "adventure-park" : clean.includes("school") || clean.includes("edu") ? "education" : "resort-hotel";
	return {
		venueId: rawVenueParam.trim(),
		categorySlug: fallbackCategory
	};
}
function checkAnswer(params) {
	return apiJson("/api/quiz/check", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(params)
	});
}
function submitQuiz(params, token) {
	return apiJson("/api/quiz/submit", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			...token ? { Authorization: `Bearer ${token}` } : {}
		},
		body: JSON.stringify(params)
	});
}
function fetchLeaderboard(params) {
	return apiJson(`/api/quiz/leaderboard?${new URLSearchParams({
		period: params.period,
		classLevel: String(params.classLevel || "all"),
		category: params.category || "all",
		venueId: params.venueId || "all",
		school: params.school || "all"
	}).toString()}`);
}
function fetchVenues() {
	return apiJson("/api/quiz/venues");
}
function fetchVenueDetail(slug) {
	return apiJson(`/api/quiz/venues/${encodeURIComponent(slug)}`);
}
function fetchVenueQr(slug) {
	return apiJson(`/api/quiz/venues/${encodeURIComponent(slug)}/qr`);
}
function fetchTournaments() {
	return apiJson("/api/quiz/tournaments");
}
function fetchOpenMultiplayerRooms() {
	return apiJson("/api/quiz/multiplayer/rooms");
}
function createMultiplayerRoom(payload, token) {
	return apiJson("/api/quiz/multiplayer/rooms", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			...token ? { Authorization: `Bearer ${token}` } : {}
		},
		body: JSON.stringify(payload)
	});
}
function fetchMultiplayerRoom(code) {
	return apiJson(`/api/quiz/multiplayer/rooms/${encodeURIComponent(code)}`);
}
function fetchMyProfile(token) {
	return apiJson("/api/quiz/profile", { headers: { Authorization: `Bearer ${token}` } });
}
function updateMyProfile(token, payload) {
	return apiJson("/api/quiz/profile", {
		method: "PUT",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${token}`
		},
		body: JSON.stringify(payload)
	});
}
function buildAdminHeaders(token, adminSecret) {
	const headers = { "Content-Type": "application/json" };
	if (token) headers.Authorization = `Bearer ${token}`;
	if (adminSecret) headers["X-Admin-Secret"] = adminSecret;
	return headers;
}
function fetchAdminOverview(params, token, adminSecret) {
	const q = new URLSearchParams();
	if (params.category) q.set("category", params.category);
	if (params.classLevel) q.set("classLevel", params.classLevel);
	if (params.subject) q.set("subject", params.subject);
	if (params.venueId) q.set("venueId", params.venueId);
	if (params.search) q.set("search", params.search);
	if (params.page) q.set("page", String(params.page));
	if (params.limit) q.set("limit", String(params.limit));
	return apiJson(`/api/quiz/admin/overview?${q.toString()}`, { headers: buildAdminHeaders(token, adminSecret) });
}
function adminCreateQuestion(payload, token, adminSecret) {
	return apiJson("/api/quiz/admin/questions", {
		method: "POST",
		headers: buildAdminHeaders(token, adminSecret),
		body: JSON.stringify(payload)
	});
}
function adminUpdateQuestion(id, payload, token, adminSecret) {
	return apiJson(`/api/quiz/admin/questions/${encodeURIComponent(id)}`, {
		method: "PUT",
		headers: buildAdminHeaders(token, adminSecret),
		body: JSON.stringify(payload)
	});
}
function adminDeleteQuestion(id, token, adminSecret) {
	return apiJson(`/api/quiz/admin/questions/${encodeURIComponent(id)}`, {
		method: "DELETE",
		headers: buildAdminHeaders(token, adminSecret)
	});
}
function adminImportQuestions(payload, token, adminSecret) {
	return apiJson("/api/quiz/admin/import", {
		method: "POST",
		headers: buildAdminHeaders(token, adminSecret),
		body: JSON.stringify(payload)
	});
}
function adminToggleCategory(id, payload, token, adminSecret) {
	return apiJson(`/api/quiz/admin/categories/${encodeURIComponent(id)}`, {
		method: "PUT",
		headers: buildAdminHeaders(token, adminSecret),
		body: JSON.stringify(payload)
	});
}
function adminToggleClass(classLevel, published, token, adminSecret) {
	return apiJson(`/api/quiz/admin/classes/${classLevel}`, {
		method: "PUT",
		headers: buildAdminHeaders(token, adminSecret),
		body: JSON.stringify({ published })
	});
}
function adminUpdateSettings(payload, token, adminSecret) {
	return apiJson("/api/quiz/admin/settings", {
		method: "PUT",
		headers: buildAdminHeaders(token, adminSecret),
		body: JSON.stringify(payload)
	});
}
function adminUpsertVenue(payload, token, adminSecret) {
	const isUpdate = Boolean(payload.id);
	return apiJson(isUpdate ? `/api/quiz/admin/venues/${encodeURIComponent(String(payload.id))}` : "/api/quiz/admin/venues", {
		method: isUpdate ? "PUT" : "POST",
		headers: buildAdminHeaders(token, adminSecret),
		body: JSON.stringify(payload)
	});
}
function adminDeleteVenue(id, token, adminSecret) {
	return apiJson(`/api/quiz/admin/venues/${encodeURIComponent(id)}`, {
		method: "DELETE",
		headers: buildAdminHeaders(token, adminSecret)
	});
}
function adminUpsertTournament(payload, token, adminSecret) {
	const isUpdate = Boolean(payload.id);
	return apiJson(isUpdate ? `/api/quiz/admin/tournaments/${encodeURIComponent(String(payload.id))}` : "/api/quiz/admin/tournaments", {
		method: isUpdate ? "PUT" : "POST",
		headers: buildAdminHeaders(token, adminSecret),
		body: JSON.stringify(payload)
	});
}
function adminDeleteTournament(id, token, adminSecret) {
	return apiJson(`/api/quiz/admin/tournaments/${encodeURIComponent(id)}`, {
		method: "DELETE",
		headers: buildAdminHeaders(token, adminSecret)
	});
}
function adminFetchMedia(token, adminSecret) {
	return apiJson("/api/quiz/admin/media", { headers: buildAdminHeaders(token, adminSecret) });
}
function adminUploadMedia(payload, token, adminSecret) {
	return apiJson("/api/quiz/admin/media", {
		method: "POST",
		headers: buildAdminHeaders(token, adminSecret),
		body: JSON.stringify(payload)
	});
}
var DEFAULT_PRODUCTION_BACKEND_URL, VENUE_QR_ALIAS_MAP;
var init_quizApi = __esmMin((() => {
	DEFAULT_PRODUCTION_BACKEND_URL = "https://starline-website.onrender.com";
	VENUE_QR_ALIAS_MAP = {
		resort1: {
			venueId: "grand-machal-resort",
			defaultCategory: "resort-hotel"
		},
		resort: {
			venueId: "grand-machal-resort",
			defaultCategory: "resort-hotel"
		},
		"grand-machal": {
			venueId: "grand-machal-resort",
			defaultCategory: "resort-hotel"
		},
		"grand-machal-resort": {
			venueId: "grand-machal-resort",
			defaultCategory: "resort-hotel"
		},
		agro1: {
			venueId: "srushti-agro-farm",
			defaultCategory: "agro-tourism"
		},
		agro: {
			venueId: "srushti-agro-farm",
			defaultCategory: "agro-tourism"
		},
		srushti: {
			venueId: "srushti-agro-farm",
			defaultCategory: "agro-tourism"
		},
		"srushti-agro-farm": {
			venueId: "srushti-agro-farm",
			defaultCategory: "agro-tourism"
		},
		park1: {
			venueId: "flying-kokan-park",
			defaultCategory: "adventure-park"
		},
		adventure1: {
			venueId: "flying-kokan-park",
			defaultCategory: "adventure-park"
		},
		"flying-kokan": {
			venueId: "flying-kokan-park",
			defaultCategory: "adventure-park"
		},
		"flying-kokan-park": {
			venueId: "flying-kokan-park",
			defaultCategory: "adventure-park"
		},
		school1: {
			venueId: "maharashtra-scholars-cup",
			defaultCategory: "education"
		},
		school: {
			venueId: "maharashtra-scholars-cup",
			defaultCategory: "education"
		},
		"maharashtra-scholars-cup": {
			venueId: "maharashtra-scholars-cup",
			defaultCategory: "education"
		}
	};
}));
// quiz-arena-src/src/services/firestoreQuizStore.ts
function clampText(val, maxLen, fallback = "") {
	return ((typeof val === "string" ? val.trim() : "") || fallback).slice(0, maxLen);
}
function resolveSafeDisplayName(name, email) {
	const clean = typeof name === "string" ? name.trim().slice(0, 80) : "";
	if (clean.length >= 2) return clean;
	const emailPrefix = email ? email.split("@")[0].trim().slice(0, 80) : "";
	if (emailPrefix.length >= 2) return emailPrefix;
	return "Explorer";
}
function clampClass(val) {
	const n = Number(val);
	return Number.isInteger(n) && n >= 5 && n <= 10 ? n : 8;
}
function sanitizeDocId(rawId, fallbackPrefix = "rec") {
	const cleaned = String(rawId || "").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 128);
	if (cleaned.length > 0) return cleaned;
	return `${fallbackPrefix}_${Date.now()}`;
}
function getIstDateKeysClient(now = /* @__PURE__ */ new Date()) {
	const istMs = now.getTime() + 198e5;
	const ist = new Date(istMs);
	const dailyKey = ist.toISOString().slice(0, 10);
	const yesterdayKey = (/* @__PURE__ */ new Date(istMs - 864e5)).toISOString().slice(0, 10);
	const monthlyKey = dailyKey.slice(0, 7);
	const d = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()));
	const dayNum = d.getUTCDay() || 7;
	d.setUTCDate(d.getUTCDate() + 4 - dayNum);
	const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
	const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 864e5 + 1) / 7);
	return {
		dailyKey,
		yesterdayKey,
		weeklyKey: `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`,
		monthlyKey
	};
}
async function syncUserAndProfileOnAuth(fbUser, options) {
	const uid = sanitizeDocId(fbUser.uid, "usr");
	const nowIso = (/* @__PURE__ */ new Date()).toISOString();
	const safeName = resolveSafeDisplayName(options?.displayName ?? fbUser.displayName, fbUser.email);
	const safeEmail = clampText(fbUser.email, 120, "player@starline.local");
	const safeClass = clampClass(options?.selectedClass);
	const safeSchool = clampText(options?.schoolName, 120);
	const userPath = `users/${uid}`;
	const userRef = doc(db, "users", uid);
	let userSnap;
	try {
		userSnap = await getDoc(userRef);
	} catch (err) {
		handleFirestoreError(err, OperationType.GET, userPath);
	}
	if (!userSnap.exists()) {
		const newUserDoc = {
			uid,
			email: safeEmail,
			displayName: safeName,
			role: "student",
			selectedClass: safeClass,
			lastLoginAt: nowIso,
			createdAt: nowIso,
			updatedAt: nowIso,
			...fbUser.photoURL ? { photoURL: clampText(fbUser.photoURL, 500) } : {},
			...safeSchool ? { schoolName: safeSchool } : {}
		};
		try {
			await setDoc(userRef, newUserDoc);
		} catch (err) {
			handleFirestoreError(err, OperationType.CREATE, userPath);
		}
	} else {
		const existingData = userSnap.data();
		const userUpdate = {
			lastLoginAt: nowIso,
			updatedAt: nowIso
		};
		if (options?.updateProfileInfo) {
			userUpdate.displayName = safeName;
			userUpdate.selectedClass = safeClass;
			userUpdate.schoolName = safeSchool;
		} else if (!existingData.displayName && safeName) userUpdate.displayName = safeName;
		if (fbUser.photoURL && !existingData.photoURL) userUpdate.photoURL = clampText(fbUser.photoURL, 500);
		try {
			await updateDoc(userRef, userUpdate);
		} catch (err) {
			handleFirestoreError(err, OperationType.UPDATE, userPath);
		}
	}
	const profilePath = `quiz_profiles/${uid}`;
	const profileRef = doc(db, "quiz_profiles", uid);
	let profileSnap;
	try {
		profileSnap = await getDoc(profileRef);
	} catch (err) {
		handleFirestoreError(err, OperationType.GET, profilePath);
	}
	if (!profileSnap.exists()) {
		const initialProfile = {
			uid,
			displayName: safeName,
			...fbUser.email ? { email: safeEmail } : {},
			selectedClass: safeClass,
			schoolName: safeSchool,
			totalPoints: 0,
			bestScore: 0,
			bestPercentage: 0,
			quizzesCompleted: 0,
			dailyStreak: 0,
			lastDailyDate: "",
			lastPlayedAt: "",
			badges: [],
			playedCategories: [],
			managedVenues: [],
			role: "student",
			createdAt: nowIso,
			updatedAt: nowIso
		};
		try {
			await setDoc(profileRef, initialProfile);
		} catch (err) {
			handleFirestoreError(err, OperationType.CREATE, profilePath);
		}
		return initialProfile;
	}
	const currentProfile = profileSnap.data();
	if (options?.updateProfileInfo) {
		const profilePatch = {
			displayName: safeName,
			selectedClass: safeClass,
			schoolName: safeSchool,
			updatedAt: nowIso
		};
		try {
			await updateDoc(profileRef, profilePatch);
		} catch (err) {
			handleFirestoreError(err, OperationType.UPDATE, profilePath);
		}
		const lbPath = `leaderboard_entries/${uid}`;
		const lbRef = doc(db, "leaderboard_entries", uid);
		let lbSnap;
		try {
			lbSnap = await getDoc(lbRef);
		} catch (err) {
			handleFirestoreError(err, OperationType.GET, lbPath);
		}
		if (lbSnap.exists()) try {
			await updateDoc(lbRef, {
				displayName: safeName,
				selectedClass: safeClass,
				schoolName: safeSchool,
				updatedAt: nowIso
			});
		} catch (err) {
			handleFirestoreError(err, OperationType.UPDATE, lbPath);
		}
		return {
			...currentProfile,
			displayName: safeName,
			selectedClass: safeClass,
			schoolName: safeSchool,
			updatedAt: nowIso
		};
	}
	return currentProfile;
}
async function fetchUserFirestoreData(uid) {
	const safeUid = sanitizeDocId(uid, "usr");
	const profilePath = `quiz_profiles/${safeUid}`;
	let profile = null;
	try {
		const snap = await getDoc(doc(db, "quiz_profiles", safeUid));
		if (snap.exists()) profile = snap.data();
	} catch (err) {
		handleFirestoreError(err, OperationType.GET, profilePath);
	}
	const resultsPath = "quiz_results";
	let history = [];
	try {
		const q = query(collection(db, resultsPath), where("uid", "==", safeUid), limit(50));
		history = (await getDocs(q)).docs.map((d) => d.data()).sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
	} catch (err) {
		handleFirestoreError(err, OperationType.LIST, resultsPath);
	}
	return {
		profile,
		history
	};
}
async function saveQuizAttemptToFirestore(fbUser, rawResult, options) {
	const uid = sanitizeDocId(fbUser.uid, "usr");
	const resultId = sanitizeDocId(rawResult.id, "res");
	const nowIso = (/* @__PURE__ */ new Date()).toISOString();
	const keys = getIstDateKeysClient();
	const safeName = resolveSafeDisplayName(options?.profileFromServer?.displayName || rawResult.displayName || fbUser.displayName, fbUser.email);
	const profilePath = `quiz_profiles/${uid}`;
	const profileRef = doc(db, "quiz_profiles", uid);
	let profileSnap;
	try {
		profileSnap = await getDoc(profileRef);
	} catch (err) {
		handleFirestoreError(err, OperationType.GET, profilePath);
	}
	if (!profileSnap.exists()) {
		await syncUserAndProfileOnAuth(fbUser, {
			displayName: safeName,
			selectedClass: options?.profileFromServer?.selectedClass || rawResult.classLevel || 8,
			schoolName: options?.profileFromServer?.schoolName || ""
		});
		try {
			profileSnap = await getDoc(profileRef);
		} catch (err) {
			handleFirestoreError(err, OperationType.GET, profilePath);
		}
	}
	const existingProfile = profileSnap.data() || {
		uid,
		displayName: safeName,
		selectedClass: 8,
		schoolName: "",
		totalPoints: 0,
		bestScore: 0,
		bestPercentage: 0,
		quizzesCompleted: 0,
		dailyStreak: 0,
		lastDailyDate: "",
		lastPlayedAt: "",
		badges: [],
		playedCategories: [],
		role: "student",
		createdAt: nowIso,
		updatedAt: nowIso
	};
	const safeTotalQuestions = Math.max(1, Math.min(200, Math.round(Number(rawResult.totalQuestions) || 10)));
	const safeAttempted = Math.max(0, Math.min(200, Math.round(Number(rawResult.attempted) || 0)));
	const safeCorrect = Math.max(0, Math.min(200, Math.round(Number(rawResult.correct) || 0)));
	const safeIncorrect = Math.max(0, Math.min(200, Math.round(Number(rawResult.incorrect) || 0)));
	const safeUnanswered = Math.max(0, Math.min(200, Math.round(Number(rawResult.unanswered) || 0)));
	const safeScore = Math.max(0, Math.min(200, Math.round(Number(rawResult.score) || 0)));
	const safePercentage = Math.max(0, Math.min(100, Math.round(Number(rawResult.percentage) || 0)));
	const safeTimeSeconds = Math.max(1, Math.min(86400, Math.round(Number(rawResult.timeTakenSeconds) || 1)));
	const safeCategory = clampText(rawResult.category, 64, "general-knowledge");
	const resultDoc = {
		id: resultId,
		uid,
		displayName: resolveSafeDisplayName(existingProfile.displayName || safeName, fbUser.email),
		category: safeCategory,
		subject: clampText(rawResult.subject, 80, "all"),
		difficulty: clampText(rawResult.difficulty, 16, "all"),
		mode: clampText(rawResult.mode, 32, "timed"),
		totalQuestions: safeTotalQuestions,
		attempted: safeAttempted,
		correct: safeCorrect,
		incorrect: safeIncorrect,
		unanswered: safeUnanswered,
		score: safeScore,
		percentage: safePercentage,
		timeTakenSeconds: safeTimeSeconds,
		performanceLevel: clampText(rawResult.performanceLevel, 40, "Good Effort"),
		createdAt: clampText(rawResult.createdAt, 64, nowIso)
	};
	if (typeof rawResult.classLevel === "number" && rawResult.classLevel >= 5 && rawResult.classLevel <= 10) resultDoc.classLevel = rawResult.classLevel;
	if (rawResult.venueId) resultDoc.venueId = clampText(rawResult.venueId, 64);
	if (rawResult.tournamentId) resultDoc.tournamentId = clampText(rawResult.tournamentId, 64);
	if (rawResult.roomCode) resultDoc.roomCode = clampText(rawResult.roomCode, 16);
	const resultPath = `quiz_results/${resultId}`;
	try {
		if ((await getDoc(doc(db, "quiz_results", resultId))).exists()) return existingProfile;
		await setDoc(doc(db, "quiz_results", resultId), resultDoc);
	} catch (err) {
		handleFirestoreError(err, OperationType.CREATE, resultPath);
	}
	const existingPlayedCats = Array.isArray(existingProfile.playedCategories) ? existingProfile.playedCategories : [];
	const mergedPlayedCats = Array.from(/* @__PURE__ */ new Set([...existingPlayedCats, safeCategory])).slice(0, 10);
	const serverBadges = Array.isArray(options?.profileFromServer?.badges) ? options.profileFromServer.badges : [];
	const extraBadges = Array.isArray(options?.newBadges) ? options.newBadges : [];
	const existingBadges = Array.isArray(existingProfile.badges) ? existingProfile.badges : [];
	const mergedBadges = Array.from(/* @__PURE__ */ new Set([
		...existingBadges,
		...serverBadges,
		...extraBadges,
		"first_quiz"
	])).slice(0, 30);
	let nextDailyStreak = Number(existingProfile.dailyStreak || 0);
	let nextLastDaily = existingProfile.lastDailyDate || "";
	if (rawResult.mode === "daily-challenge") {
		if (nextLastDaily !== keys.dailyKey) {
			nextDailyStreak = nextLastDaily === keys.yesterdayKey ? nextDailyStreak + 1 : 1;
			nextLastDaily = keys.dailyKey;
		}
	}
	if (typeof options?.profileFromServer?.dailyStreak === "number") nextDailyStreak = Math.max(nextDailyStreak, options.profileFromServer.dailyStreak);
	const nextTotalPoints = Math.min(1e6, Math.max(0, Number(existingProfile.totalPoints || 0) + safeScore));
	const nextBestScore = Math.max(Number(existingProfile.bestScore || 0), safeScore);
	const nextBestPct = Math.max(Number(existingProfile.bestPercentage || 0), safePercentage);
	const nextCompleted = Math.min(1e5, Number(existingProfile.quizzesCompleted || 0) + 1);
	const progressPatch = {
		displayName: resolveSafeDisplayName(existingProfile.displayName || safeName, fbUser.email),
		totalPoints: nextTotalPoints,
		bestScore: nextBestScore,
		bestPercentage: nextBestPct,
		quizzesCompleted: nextCompleted,
		dailyStreak: Math.min(3650, Math.max(0, nextDailyStreak)),
		lastDailyDate: clampText(nextLastDaily, 20),
		lastPlayedAt: clampText(rawResult.createdAt, 64, nowIso),
		badges: mergedBadges,
		playedCategories: mergedPlayedCats,
		updatedAt: nowIso
	};
	try {
		await updateDoc(profileRef, progressPatch);
	} catch (err) {
		handleFirestoreError(err, OperationType.UPDATE, profilePath);
	}
	const lbPath = `leaderboard_entries/${uid}`;
	const lbRef = doc(db, "leaderboard_entries", uid);
	let lbSnap;
	try {
		lbSnap = await getDoc(lbRef);
	} catch (err) {
		handleFirestoreError(err, OperationType.GET, lbPath);
	}
	const prevLb = lbSnap.exists() ? lbSnap.data() : null;
	const nextDailyPoints = prevLb && prevLb.dailyKey === keys.dailyKey ? Number(prevLb.dailyPoints || 0) + safeScore : safeScore;
	const nextWeeklyPoints = prevLb && prevLb.weeklyKey === keys.weeklyKey ? Number(prevLb.weeklyPoints || 0) + safeScore : safeScore;
	const nextMonthlyPoints = prevLb && prevLb.monthlyKey === keys.monthlyKey ? Number(prevLb.monthlyPoints || 0) + safeScore : safeScore;
	const lbPayload = {
		uid,
		displayName: resolveSafeDisplayName(existingProfile.displayName || safeName, fbUser.email),
		selectedClass: clampClass(existingProfile.selectedClass),
		schoolName: clampText(existingProfile.schoolName, 120),
		category: safeCategory,
		...rawResult.venueId ? { venueId: clampText(rawResult.venueId, 64) } : {},
		totalPoints: prevLb ? Math.min(1e6, Number(prevLb.totalPoints || 0) + safeScore) : Math.min(200, safeScore),
		dailyPoints: Math.min(1e5, nextDailyPoints),
		dailyKey: keys.dailyKey,
		weeklyPoints: Math.min(1e6, nextWeeklyPoints),
		weeklyKey: keys.weeklyKey,
		monthlyPoints: Math.min(1e6, nextMonthlyPoints),
		monthlyKey: keys.monthlyKey,
		bestScore: prevLb ? Math.max(Number(prevLb.bestScore || 0), safeScore) : safeScore,
		quizzesCompleted: prevLb ? Math.min(1e5, Number(prevLb.quizzesCompleted || 0) + 1) : 1,
		updatedAt: nowIso
	};
	try {
		if (!lbSnap.exists()) await setDoc(lbRef, lbPayload);
		else {
			const { uid: _omitUid, ...lbUpdatePatch } = lbPayload;
			await updateDoc(lbRef, lbUpdatePatch);
		}
	} catch (err) {
		handleFirestoreError(err, prevLb ? OperationType.UPDATE : OperationType.CREATE, lbPath);
	}
	return {
		...existingProfile,
		...progressPatch
	};
}
async function fetchFirestoreLeaderboard(maxRows = 100) {
	const path = "leaderboard_entries";
	try {
		const q = query(collection(db, path), orderBy("totalPoints", "desc"), limit(Math.max(1, Math.min(100, maxRows))));
		return (await getDocs(q)).docs.map((d, idx) => {
			const row = d.data();
			return {
				rank: idx + 1,
				uid: String(row.uid || d.id),
				displayName: String(row.displayName || "Player"),
				selectedClass: Number(row.selectedClass || 8),
				schoolName: typeof row.schoolName === "string" ? row.schoolName : "",
				category: typeof row.category === "string" ? row.category : null,
				venueId: typeof row.venueId === "string" ? row.venueId : null,
				points: Number(row.totalPoints || 0),
				totalPoints: Number(row.totalPoints || 0),
				bestScore: Number(row.bestScore || 0),
				quizzesCompleted: Number(row.quizzesCompleted || 0),
				updatedAt: String(row.updatedAt || "")
			};
		});
	} catch (err) {
		handleFirestoreError(err, OperationType.LIST, path);
	}
}
var init_firestoreQuizStore = __esmMin((() => {
	init_index_esm$2();
	init_firebase();
}));
// quiz-arena-src/src/utils/authErrors.ts
function extractFirebaseAuthCode(err) {
	if (!err || typeof err !== "object") return "";
	const maybeCode = err.code;
	if (typeof maybeCode === "string" && maybeCode.trim()) return maybeCode.trim().toLowerCase();
	const msg = err instanceof Error ? err.message : String(err);
	const match = msg.match(/\((auth\/[a-z0-9-]+)\)/i) || msg.match(/(auth\/[a-z0-9-]+)/i);
	if (match && match[1]) return match[1].toLowerCase();
	if (msg.includes("INVALID_LOGIN_CREDENTIALS")) return "auth/invalid-credential";
	if (msg.includes("INVALID_CONTINUE_URI")) return "auth/invalid-continue-uri";
	if (msg.includes("UNAUTHORIZED_DOMAIN")) return "auth/unauthorized-domain";
	return "";
}
function logSafeAuthDiagnostic(context, err) {
	const code = extractFirebaseAuthCode(err) || "unknown";
	const hostname = typeof window !== "undefined" ? window.location.hostname : "server";
	console.warn("[QuizArena Auth Diagnostic]", {
		context,
		code,
		hostname,
		authDomain: resolvedAuthDomain
	});
}
function getFriendlyAuthError(err, context = "login") {
	const code = extractFirebaseAuthCode(err);
	const rawMessage = err instanceof Error ? err.message : "";
	const hostname = typeof window !== "undefined" ? window.location.hostname : "";
	switch (code) {
		case "auth/invalid-credential":
		case "auth/invalid-login-credentials":
			if (context === "google") return {
				code,
				message: "Google authentication returned an invalid or expired credential. Please try \"Continue with Google\" again or sign in with Email/Password."
			};
			return {
				code,
				message: "Invalid email or password. Please check your spelling, click \"Forgot password?\" to reset it, or use \"Continue with Google\" if you originally signed in with Google."
			};
		case "auth/account-exists-with-different-credential": return {
			code,
			message: "An account already exists with this email address using Email & Password. Please sign in with your email and password below (or use \"Forgot password?\" to reset it)."
		};
		case "auth/credential-already-in-use": return {
			code,
			message: "This Google account is already linked to another Quiz Arena player profile. Please sign in directly with that account."
		};
		case "auth/user-not-found": return {
			code,
			message: context === "reset" ? "No account was found with this email address. Please verify the email or create a new account." : "No account exists for this email address. Please check your email or switch to \"Quick Register\" to create a new account."
		};
		case "auth/wrong-password": return {
			code,
			message: "Incorrect password. Please try again or click \"Forgot password?\" to reset your password."
		};
		case "auth/email-already-in-use": return {
			code,
			message: "An account with this email already exists. Switch to \"Login\" to sign in, or use \"Forgot password?\" if you need to reset your password."
		};
		case "auth/weak-password": return {
			code,
			message: "Password is too weak. Please use at least 6 characters with a mix of letters and numbers."
		};
		case "auth/invalid-email": return {
			code,
			message: "Please enter a valid email address (for example, student@example.com)."
		};
		case "auth/missing-password": return {
			code,
			message: "Please enter your password."
		};
		case "auth/missing-email": return {
			code,
			message: "Please enter your email address."
		};
		case "auth/too-many-requests": return {
			code,
			message: "Too many failed attempts from this device. Please wait a few minutes before trying again or reset your password."
		};
		case "auth/network-request-failed": return {
			code,
			message: "Network error while reaching Firebase Authentication. Please check your internet connection and try again."
		};
		case "auth/operation-not-allowed": return {
			code,
			message: context === "google" ? "Google Sign-In is not currently enabled in Firebase Console (Authentication → Sign-in method → Google). Please enable it or use Email/Password below." : "Email/Password sign-in is not currently enabled in Firebase Console. Please sign in using \"Continue with Google\" above."
		};
		case "auth/popup-closed-by-user":
		case "auth/cancelled-popup-request":
		case "auth/redirect-cancelled-by-user": return {
			code,
			message: "Google sign-in was cancelled before completing. Please click \"Continue with Google\" to try again."
		};
		case "auth/popup-blocked": return {
			code,
			message: "Your browser blocked the Google sign-in popup. Please allow popups for this site or use the redirect sign-in option below."
		};
		case "auth/redirect-operation-pending": return {
			code,
			message: "A Google sign-in request is already in progress. Please wait a moment and try again."
		};
		case "auth/unauthorized-domain":
		case "auth/unauthorized-continue-uri": return {
			code,
			message: `Domain "${hostname || "this origin"}" is not listed under Firebase Authentication → Settings → Authorized domains. Please authorize it in Firebase Console or use Email/Password below.`
		};
		case "auth/invalid-continue-uri": return {
			code,
			message: "Firebase OAuth continue URL mismatch detected. Please verify the project authDomain configuration in Firebase Console."
		};
		case "auth/web-storage-unsupported": return {
			code,
			message: "Your browser has third-party cookies or storage disabled, which is required for Google Sign-In. Please enable cookies or use Email/Password sign-in."
		};
		case "auth/internal-error": return {
			code,
			message: "Firebase Authentication encountered a temporary internal error during Google Sign-In. Please try again or use Email/Password."
		};
		case "auth/user-disabled": return {
			code,
			message: "This account has been disabled. Please contact Starline Adventures support."
		};
		case "auth/requires-recent-login": return {
			code,
			message: "For your security, please sign out and sign back in before completing this action."
		};
		default:
			if (rawMessage && !rawMessage.startsWith("Firebase:")) return {
				code: code || "auth/error",
				message: rawMessage
			};
			return {
				code: code || "auth/unknown",
				message: context === "reset" ? `Unable to send password reset email right now${code ? ` (${code})` : ""}. Please verify your email and try again.` : context === "google" ? `Google sign-in could not be completed${code ? ` (${code})` : ""}. Please try again or use Email/Password.` : `Authentication failed${code ? ` (${code})` : ""}. Please verify your details and try again.`
			};
	}
}
var init_authErrors = __esmMin((() => {
	init_firebase();
}));
// quiz-arena-src/src/context/AuthContext.tsx
function mergeProfiles(fsProfile, apiProfile) {
	if (!fsProfile && !apiProfile) return null;
	if (!fsProfile) return apiProfile;
	if (!apiProfile) return fsProfile;
	const newer = String(fsProfile.updatedAt || "") >= String(apiProfile.updatedAt || "") ? fsProfile : apiProfile;
	return {
		...apiProfile,
		...fsProfile,
		displayName: newer.displayName || fsProfile.displayName || apiProfile.displayName,
		selectedClass: newer.selectedClass || fsProfile.selectedClass || apiProfile.selectedClass,
		schoolName: newer.schoolName ?? fsProfile.schoolName ?? apiProfile.schoolName ?? "",
		email: fsProfile.email || apiProfile.email,
		totalPoints: Math.max(Number(fsProfile.totalPoints || 0), Number(apiProfile.totalPoints || 0)),
		bestScore: Math.max(Number(fsProfile.bestScore || 0), Number(apiProfile.bestScore || 0)),
		bestPercentage: Math.max(Number(fsProfile.bestPercentage || 0), Number(apiProfile.bestPercentage || 0)),
		quizzesCompleted: Math.max(Number(fsProfile.quizzesCompleted || 0), Number(apiProfile.quizzesCompleted || 0)),
		dailyStreak: Math.max(Number(fsProfile.dailyStreak || 0), Number(apiProfile.dailyStreak || 0)),
		lastDailyDate: String(fsProfile.lastDailyDate || "") >= String(apiProfile.lastDailyDate || "") ? fsProfile.lastDailyDate || "" : apiProfile.lastDailyDate || "",
		lastPlayedAt: String(fsProfile.lastPlayedAt || "") >= String(apiProfile.lastPlayedAt || "") ? fsProfile.lastPlayedAt || "" : apiProfile.lastPlayedAt || "",
		badges: Array.from(/* @__PURE__ */ new Set([...fsProfile.badges || [], ...apiProfile.badges || []])),
		playedCategories: Array.from(/* @__PURE__ */ new Set([...fsProfile.playedCategories || [], ...apiProfile.playedCategories || []])),
		role: apiProfile.role || fsProfile.role || "student",
		managedVenues: apiProfile.managedVenues || fsProfile.managedVenues || [],
		updatedAt: newer.updatedAt || fsProfile.updatedAt || apiProfile.updatedAt
	};
}
function mergeHistory(fsHistory, apiHistory) {
	const byId = /* @__PURE__ */ new Map();
	for (const item of apiHistory) if (item && item.id) byId.set(item.id, item);
	for (const item of fsHistory) if (item && item.id) byId.set(item.id, item);
	return Array.from(byId.values()).sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || ""))).slice(0, 60);
}
function AuthProvider({ children }) {
	const [user, setUser] = (0, import_react$10.useState)(null);
	const [profile, setProfile] = (0, import_react$10.useState)(null);
	const [history, setHistory] = (0, import_react$10.useState)([]);
	const [badgesCatalog, setBadgesCatalog] = (0, import_react$10.useState)(DEFAULT_BADGES_CATALOG);
	const [isAdmin, setIsAdmin] = (0, import_react$10.useState)(false);
	const [adminRole, setAdminRole] = (0, import_react$10.useState)("none");
	const [managedVenues, setManagedVenues] = (0, import_react$10.useState)([]);
	const [loading, setLoading] = (0, import_react$10.useState)(true);
	const [authPending, setAuthPending] = (0, import_react$10.useState)(false);
	const [authNoticeError, setAuthNoticeError] = (0, import_react$10.useState)(null);
	const [authNoticeErrorCode, setAuthNoticeErrorCode] = (0, import_react$10.useState)("");
	const authFlowActiveRef = (0, import_react$10.useRef)(false);
	const syncedUidSessionRef = (0, import_react$10.useRef)(null);
	const clearAuthNoticeError = (0, import_react$10.useCallback)(() => {
		setAuthNoticeError(null);
		setAuthNoticeErrorCode("");
	}, []);
	const getIdToken = (0, import_react$10.useCallback)(async () => {
		if (!auth.currentUser) return null;
		return auth.currentUser.getIdToken();
	}, []);
	const refreshProfile = (0, import_react$10.useCallback)(async () => {
		const fbUser = auth.currentUser;
		if (!fbUser) {
			setProfile(null);
			setHistory([]);
			setIsAdmin(false);
			setAdminRole("none");
			setManagedVenues([]);
			return;
		}
		let syncedFsProfile = null;
		if (syncedUidSessionRef.current !== fbUser.uid) {
			syncedUidSessionRef.current = fbUser.uid;
			syncedFsProfile = await syncUserAndProfileOnAuth(fbUser);
		}
		const [apiSettled, fsSettled] = await Promise.allSettled([(async () => {
			return fetchMyProfile(await fbUser.getIdToken());
		})(), fetchUserFirestoreData(fbUser.uid)]);
		const apiData = apiSettled.status === "fulfilled" && apiSettled.value.ok ? apiSettled.value : null;
		if (fsSettled.status === "rejected") throw fsSettled.reason;
		const fsData = fsSettled.value;
		const mergedProfile = mergeProfiles(fsData.profile || syncedFsProfile, apiData?.profile || null);
		const mergedHistory = mergeHistory(fsData.history || [], apiData?.history || []);
		setProfile(mergedProfile);
		setHistory(mergedHistory);
		if (apiData) {
			setBadgesCatalog(apiData.badgesCatalog?.length ? apiData.badgesCatalog : DEFAULT_BADGES_CATALOG);
			setIsAdmin(Boolean(apiData.isAdmin));
			setAdminRole(apiData.adminRole || "none");
			setManagedVenues(apiData.managedVenues || []);
		}
	}, []);
	(0, import_react$10.useEffect)(() => {
		let mounted = true;
		getRedirectResult(auth).then(async (result) => {
			if (!mounted || !result?.user) return;
			syncedUidSessionRef.current = result.user.uid;
			await syncUserAndProfileOnAuth(result.user);
			await refreshProfile();
		}).catch((err) => {
			if (!mounted) return;
			logSafeAuthDiagnostic("google", err);
			const friendly = getFriendlyAuthError(err, "google");
			setAuthNoticeError(friendly.message);
			setAuthNoticeErrorCode(friendly.code);
		});
		const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
			setUser(fbUser);
			setLoading(false);
			if (fbUser) {
				if (!authFlowActiveRef.current) refreshProfile().catch((err) => {
					console.warn("Could not sync profile:", err instanceof Error ? err.message : err);
				});
			} else {
				syncedUidSessionRef.current = null;
				setProfile(null);
				setHistory([]);
				setIsAdmin(false);
				setAdminRole("none");
				setManagedVenues([]);
			}
		});
		return () => {
			mounted = false;
			unsubscribe();
		};
	}, [refreshProfile]);
	const loginWithGoogle = async () => {
		clearAuthNoticeError();
		authFlowActiveRef.current = true;
		setAuthPending(true);
		try {
			const cred = await signInWithPopup(auth, googleProvider);
			if (cred.user) {
				syncedUidSessionRef.current = cred.user.uid;
				await syncUserAndProfileOnAuth(cred.user);
			}
			await refreshProfile();
		} catch (err) {
			logSafeAuthDiagnostic("google", err);
			const code = extractFirebaseAuthCode(err);
			if ((code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") && typeof window !== "undefined" && window.self === window.top) {
				await signInWithRedirect(auth, googleProvider);
				return;
			}
			throw err;
		} finally {
			authFlowActiveRef.current = false;
			setAuthPending(false);
		}
	};
	const loginWithGoogleRedirect = async () => {
		clearAuthNoticeError();
		authFlowActiveRef.current = true;
		setAuthPending(true);
		try {
			await signInWithRedirect(auth, googleProvider);
		} catch (err) {
			logSafeAuthDiagnostic("google", err);
			throw err;
		} finally {
			authFlowActiveRef.current = false;
			setAuthPending(false);
		}
	};
	const loginWithEmail = async (email, password) => {
		const cleanEmail = email.trim();
		if (!cleanEmail) throw new Error("Please enter your email address.");
		if (!password) throw new Error("Please enter your password.");
		clearAuthNoticeError();
		authFlowActiveRef.current = true;
		setAuthPending(true);
		try {
			const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
			if (cred.user) {
				syncedUidSessionRef.current = cred.user.uid;
				await syncUserAndProfileOnAuth(cred.user);
			}
			await refreshProfile();
		} catch (err) {
			logSafeAuthDiagnostic("login", err);
			throw err;
		} finally {
			authFlowActiveRef.current = false;
			setAuthPending(false);
		}
	};
	const registerStudent = async (name, email, password, selectedClass, schoolName) => {
		const cleanName = name.trim();
		const cleanEmail = email.trim();
		const cleanSchool = schoolName?.trim() || "";
		const validClass = Number.isInteger(selectedClass) && selectedClass >= 5 && selectedClass <= 10 ? selectedClass : 8;
		if (cleanName.length < 2) throw new Error("Please enter your full name or nickname (minimum 2 characters).");
		if (!cleanEmail) throw new Error("Please enter a valid email address.");
		if (!password || password.length < 6) throw new Error("Password must be at least 6 characters long.");
		clearAuthNoticeError();
		authFlowActiveRef.current = true;
		setAuthPending(true);
		try {
			const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
			if (cred.user) {
				await updateProfile(cred.user, { displayName: cleanName });
				syncedUidSessionRef.current = cred.user.uid;
				await syncUserAndProfileOnAuth(cred.user, {
					displayName: cleanName,
					selectedClass: validClass,
					schoolName: cleanSchool,
					updateProfileInfo: true
				});
				const token = await cred.user.getIdToken(true);
				try {
					const res = await updateMyProfile(token, {
						displayName: cleanName,
						selectedClass: validClass,
						schoolName: cleanSchool
					});
					if (res.ok && res.profile) setProfile(res.profile);
				} catch (profileErr) {
					const msg = profileErr instanceof Error ? profileErr.message : "Profile backend sync deferred";
					console.warn("Initial profile sync warning:", msg);
				}
				await refreshProfile();
			}
		} catch (err) {
			logSafeAuthDiagnostic("register", err);
			throw err;
		} finally {
			authFlowActiveRef.current = false;
			setAuthPending(false);
		}
	};
	const resetPassword = async (email) => {
		const cleanEmail = email.trim();
		if (!cleanEmail) throw new Error("Please enter your email address to receive a password reset link.");
		clearAuthNoticeError();
		try {
			await sendPasswordResetEmail(auth, cleanEmail);
		} catch (err) {
			logSafeAuthDiagnostic("reset", err);
			throw err;
		}
	};
	const saveClassAndName = async (displayName, selectedClass, schoolName) => {
		if (!auth.currentUser) return;
		const cleanName = displayName.trim();
		const cleanSchool = schoolName?.trim() || "";
		const updatedFs = await syncUserAndProfileOnAuth(auth.currentUser, {
			displayName: cleanName,
			selectedClass,
			schoolName: cleanSchool,
			updateProfileInfo: true
		});
		if (cleanName && auth.currentUser.displayName !== cleanName) try {
			await updateProfile(auth.currentUser, { displayName: cleanName });
		} catch {}
		try {
			const res = await updateMyProfile(await auth.currentUser.getIdToken(), {
				displayName: cleanName,
				selectedClass,
				schoolName: cleanSchool
			});
			if (res.ok && res.profile) {
				setProfile(mergeProfiles(updatedFs, res.profile));
				return;
			}
		} catch (err) {
			console.warn("Backend profile update note:", err instanceof Error ? err.message : err);
		}
		if (updatedFs) setProfile(updatedFs);
	};
	const recordCompletedAttempt = (0, import_react$10.useCallback)(async (result, opts) => {
		const fbUser = auth.currentUser;
		if (!fbUser) return;
		await saveQuizAttemptToFirestore(fbUser, result, opts);
		await refreshProfile();
	}, [refreshProfile]);
	const logout = async () => {
		syncedUidSessionRef.current = null;
		await signOut(auth);
		setProfile(null);
		setHistory([]);
		setIsAdmin(false);
		setAdminRole("none");
		setManagedVenues([]);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime$7.jsx)(AuthContext.Provider, {
		value: {
			user,
			profile,
			history,
			badgesCatalog,
			isAdmin,
			adminRole,
			managedVenues,
			loading,
			authPending,
			authNoticeError,
			authNoticeErrorCode,
			clearAuthNoticeError,
			getIdToken,
			loginWithGoogle,
			loginWithGoogleRedirect,
			loginWithEmail,
			registerStudent,
			resetPassword,
			logout,
			refreshProfile,
			saveClassAndName,
			recordCompletedAttempt
		},
		children
	});
}
function useAuth() {
	const ctx = (0, import_react$10.useContext)(AuthContext);
	if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
	return ctx;
}
var import_react$10, import_jsx_runtime$7, DEFAULT_BADGES_CATALOG, AuthContext;
var init_AuthContext = __esmMin((() => {
	import_react$10 = /* @__PURE__ */ __toESM(require_react());
	init_index_esm$1();
	init_firebase();
	init_quizApi();
	init_firestoreQuizStore();
	init_authErrors();
	import_jsx_runtime$7 = require_jsx_runtime();
	DEFAULT_BADGES_CATALOG = [
		{
			id: "first_quiz",
			name: "First Game",
			description: "Completed your first verified quiz in Quiz Arena",
			icon: "Sparkles"
		},
		{
			id: "quiz_master",
			name: "Quiz Master",
			description: "Maintained 85%+ accuracy across 5 or more verified games",
			icon: "Crown"
		},
		{
			id: "brain_champion",
			name: "Brain Champion",
			description: "Scored 90%+ in Fun & Entertainment or General Knowledge",
			icon: "Brain"
		},
		{
			id: "adventure_explorer",
			name: "Adventure Explorer",
			description: "Completed quizzes across 3 or more gaming arenas",
			icon: "Compass"
		},
		{
			id: "knowledge_expert",
			name: "Knowledge Expert",
			description: "Earned 150+ cumulative Quiz Arena points",
			icon: "BookOpen"
		},
		{
			id: "daily_streak",
			name: "Daily Streak",
			description: "Completed Daily Challenges on 3+ consecutive IST days",
			icon: "Flame"
		},
		{
			id: "perfect_score",
			name: "Perfectionist",
			description: "Achieved 100% accuracy in a quiz of 5+ questions",
			icon: "Target"
		},
		{
			id: "centurion",
			name: "Centurion",
			description: "Completed a 100-question Full Test marathon",
			icon: "Award"
		}
	];
	AuthContext = (0, import_react$10.createContext)(null);
}));
// quiz-arena-src/src/context/LanguageContext.tsx
function LanguageProvider({ children }) {
	const [lang, setLangState] = (0, import_react$9.useState)("en");
	(0, import_react$9.useEffect)(() => {
		try {
			localStorage.removeItem(STORAGE_KEY);
		} catch {}
		document.documentElement.lang = "en";
	}, []);
	const setLang = (0, import_react$9.useCallback)((next) => {
		setLangState(next);
	}, []);
	const t = (0, import_react$9.useCallback)((key, vars) => {
		let template = TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;
		if (vars) for (const [k, v] of Object.entries(vars)) template = template.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
		return template;
	}, [lang]);
	return /* @__PURE__ */ (0, import_jsx_runtime$6.jsx)(LanguageContext.Provider, {
		value: {
			lang,
			setLang,
			t
		},
		children
	});
}
function useLanguage() {
	const ctx = (0, import_react$9.useContext)(LanguageContext);
	if (!ctx) throw new Error("useLanguage must be used inside LanguageProvider");
	return ctx;
}
var import_react$9, import_jsx_runtime$6, STORAGE_KEY, TRANSLATIONS, LanguageContext;
var init_LanguageContext = __esmMin((() => {
	import_react$9 = /* @__PURE__ */ __toESM(require_react());
	import_jsx_runtime$6 = require_jsx_runtime();
	STORAGE_KEY = "starline_quiz_lang";
	TRANSLATIONS = {
		en: {
			"nav.hub": "Hub",
			"nav.multiplayer": "Multiplayer",
			"nav.tournaments": "Tournaments",
			"nav.venues": "Venues & QR",
			"nav.leaderboard": "Leaderboard",
			"nav.signIn": "Sign In",
			"nav.starlineSite": "Starline Site",
			"nav.backStarline": "Back to Starline Adventures",
			"nav.soundOn": "Sound On",
			"nav.soundOff": "Sound Off",
			"nav.themeLight": "Light Mode",
			"nav.themeDark": "Dark Mode",
			"nav.menu": "Menu",
			"hub.badge": "Starline Adventures · Learn. Play. Explore. Win.",
			"hub.titlePrefix": "Play Fun Quizzes Across",
			"hub.titleHighlight": "Schools, Resorts & Adventure Parks",
			"hub.subtitle": "{count}+ verified questions across 6 arenas. Play solo challenges, battle friends live, and save every score to your profile!",
			"hub.playNow": "Play Now",
			"hub.startingQuick": "Starting Quick Play...",
			"hub.quickPlayHint": "All 6 Arenas Unlocked · Progress & Scores Saved",
			"hub.joinMultiplayer": "Live Multiplayer",
			"hub.qrMode": "Venue QR Play",
			"hub.quickPickLabel": "Instant Quick Play Arena:",
			"hub.arenasHeading": "Choose Your Gaming Arena",
			"hub.arenasSub": "Tap any arena to start a quick round or pick your favourite topic.",
			"hub.enterArena": "Play Arena",
			"hub.paused": "Paused",
			"hub.questionsCount": "{count} Questions",
			"hub.modesHeading": "Ways to Play & Compete",
			"hub.eduHeading": "School Arena: Classes 5 to 10",
			"hub.eduSub": "100 verified Maharashtra Board syllabus questions for every class.",
			"hub.venuesHeading": "Play at Partner Resorts, Farms & Parks",
			"hub.openPortal": "Open Venue Portal",
			"hub.champions": "All-Time Champions",
			"hub.fullLeaderboard": "Full Leaderboard",
			"hub.tournamentsTitle": "Tournaments & Fair Play",
			"hub.retry": "Retry Loading",
			"hub.loadError": "Could not load Quiz Arena right now. Check your connection and try again.",
			"hub.privacyBanner": "Verified Player Profiles: Your attempts, scores & badges are saved securely.",
			"arena.short.education": "Maths, Science, History & Coding for Classes 5–10.",
			"arena.short.resort-hotel": "World landmarks, Indian getaways, food & travel fun.",
			"arena.short.agro-tourism": "Farms, crops, animals, birds & green nature trivia.",
			"arena.short.adventure-park": "Ziplines, climbing walls, gear & outdoor safety.",
			"arena.short.general-knowledge": "India, World, Space, Science & amazing records.",
			"arena.short.fun-entertainment": "Emojis, logos, riddles, movies & sports games.",
			"cat.allArenas": "All 6 Arenas",
			"cat.backVenue": "Back to {venue}",
			"cat.venueWelcome": "Welcome to {venue}!",
			"cat.venueInstantPlay": "Play 10Q Quick Game Now",
			"cat.hostMultiplayer": "Host Multiplayer Room",
			"cat.selectClass": "1. Select Class & Board",
			"cat.topicFilter": "Choose Topic",
			"cat.difficulty": "Difficulty Level",
			"cat.mixedDifficulty": "Mixed Difficulty",
			"cat.chooseMode": "Choose Game Mode",
			"cat.questionCount": "Number of Questions",
			"cat.readyTitle": "Ready to Play",
			"cat.startQuiz": "Play Now",
			"cat.starting": "Starting Quiz...",
			"cat.guestNick": "Display Name (saved to your profile)",
			"cat.guestPlaceholder": "e.g., Team Explorer",
			"play.questionOf": "Q{current}/{total}",
			"play.score": "Score",
			"play.soundOn": "Sound On",
			"play.soundOff": "Sound Off",
			"play.finishEarly": "Finish",
			"play.checking": "Checking answer...",
			"play.correctTitle": "Correct! +1 Point",
			"play.wrongTitle": "Not quite — see the right answer above",
			"play.timeUpTitle": "Time is up! See the right answer above",
			"play.nextQuestion": "Next Question",
			"play.viewResults": "View Results",
			"play.selectHint": "Tap an option to lock in your answer (+1 if correct, zero negative marks).",
			"play.noSession": "No Active Quiz Session",
			"play.noSessionDesc": "Pick an arena on the Hub to start a fresh quiz round.",
			"play.goHub": "Go to Arena Hub",
			"play.retrySubmit": "Retry Submit",
			"result.accuracy": "Accuracy",
			"result.totalScore": "Score",
			"result.playAgain": "Play Again",
			"result.tryAnother": "Try Another Arena",
			"result.shareWhatsapp": "Share on WhatsApp",
			"result.viewLeaderboard": "Leaderboard",
			"result.correct": "Correct",
			"result.wrong": "Wrong",
			"result.skipped": "Skipped",
			"result.timeTaken": "Time",
			"result.starRating": "Your Rating",
			"result.privacyTitle": "Player Account & Data Note",
			"result.privacyBody": "Your quiz attempts, scores, and progress are saved safely to your player account for future reference.",
			"result.ctaTitle": "Ready for Real-Life Adventure?",
			"result.ctaDesc": "Experience Ziplines, Giant Swings, Climbing Walls & Agro-Tourism with Starline Adventures, Nagpur.",
			"result.ctaBtn": "Book Your Adventure / Contact Starline",
			"result.reviewTitle": "Answer Review & Explanations",
			"result.explanation": "Explanation:",
			"result.waMessage": "I scored {score}/{total} ({pct}%) in {arena} on Starline Quiz Arena! Play now: {url}",
			"mp.title": "Live Multiplayer Quiz Rooms",
			"mp.sub": "Play together with friends, classmates, or resort tables using a 6-character code.",
			"mp.statusConnected": "Connected · Live Sync",
			"mp.statusConnecting": "Connecting to Room...",
			"mp.statusReconnecting": "Reconnecting ({attempt}/3)...",
			"mp.statusFailed": "Live Connection Unavailable",
			"mp.copyCode": "Copy Code: {code}",
			"mp.copied": "Copied!",
			"mp.shareRoom": "Share Invite",
			"mp.playersInLobby": "Players in Lobby ({count})",
			"mp.waitingHost": "Waiting for host {host} to start the match...",
			"mp.startMatch": "Start Match Now ({count} Ready)",
			"mp.fallbackTitle": "Having trouble connecting live?",
			"mp.fallbackDesc": "WebSocket live sync could not connect on this network. You can retry or switch instantly to Solo Mode with the same arena!",
			"mp.playSoloFallback": "Switch to Solo Mode",
			"mp.retryWs": "Retry Live Connection",
			"mp.leaveRoom": "Leave Room",
			"footer.tagline": "Learn. Play. Explore. Win. Interactive school, resort, agro-tourism, adventure park & entertainment quizzes by Starline Adventures, Nagpur.",
			"footer.privacy": "Verified player accounts keep your quiz scores, streaks, and badges saved safely.",
			"common.retry": "Retry",
			"common.loading": "Loading..."
		},
		hi: {
			"nav.hub": "हब",
			"nav.multiplayer": "मल्टीप्लेयर",
			"nav.tournaments": "टूर्नामेंट",
			"nav.venues": "स्थान व QR",
			"nav.leaderboard": "लीडरबोर्ड",
			"nav.signIn": "साइन इन",
			"nav.starlineSite": "स्टारलाइन साइट",
			"nav.backStarline": "स्टारलाइन एडवेंचर्स पर वापस जाएं",
			"nav.soundOn": "आवाज़ चालू",
			"nav.soundOff": "आवाज़ बंद",
			"nav.themeLight": "लाइट मोड",
			"nav.themeDark": "डार्क मोड",
			"nav.menu": "मेनू",
			"hub.badge": "स्टारलाइन एडवेंचर्स · सीखें. खेलें. जानें. जीतें.",
			"hub.titlePrefix": "मज़ेदार क्विज़ खेलें",
			"hub.titleHighlight": "स्कूल, रिसॉर्ट और एडवेंचर पार्क के लिए",
			"hub.subtitle": "6 एरीना में {count}+ सत्यापित प्रश्न। बिना लॉगिन के क्विक प्ले शुरू करें या दोस्तों के साथ लाइव खेलें!",
			"hub.playNow": "अभी खेलें",
			"hub.startingQuick": "क्विक प्ले शुरू हो रहा है...",
			"hub.quickPlayHint": "क्विक प्ले · लॉगिन ज़रूरी नहीं",
			"hub.joinMultiplayer": "लाइव मल्टीप्लेयर",
			"hub.qrMode": "वेन्यू QR प्ले",
			"hub.quickPickLabel": "तुरंत खेलने के लिए एरीना चुनें:",
			"hub.arenasHeading": "अपना गेमिंग एरीना चुनें",
			"hub.arenasSub": "तुरंत राउंड शुरू करने के लिए किसी भी एरीना पर टैप करें।",
			"hub.enterArena": "एरीना खेलें",
			"hub.paused": "रुका हुआ",
			"hub.questionsCount": "{count} प्रश्न",
			"hub.modesHeading": "खेलने के तरीके",
			"hub.eduHeading": "स्कूल एरीना: कक्षा 5 से 10",
			"hub.eduSub": "हर कक्षा के लिए महाराष्ट्र बोर्ड पाठ्यक्रम के 100 सत्यापित प्रश्न।",
			"hub.venuesHeading": "पार्टनर रिसॉर्ट, फार्म और पार्क में खेलें",
			"hub.openPortal": "वेन्यू पोर्टल खोलें",
			"hub.champions": "सर्वकालिक चैंपियन",
			"hub.fullLeaderboard": "पूरा लीडरबोर्ड",
			"hub.tournamentsTitle": "टूर्नामेंट व फेयर प्ले",
			"hub.retry": "फिर से प्रयास करें",
			"hub.loadError": "क्विज़ एरीना लोड नहीं हो सका। इंटरनेट जांचें और फिर कोशिश करें।",
			"hub.privacyBanner": "बच्चों के लिए सुरक्षित क्विक प्ले: बिना व्यक्तिगत डेटा या साइन-अप के खेलें।",
			"arena.short.education": "कक्षा 5–10 के लिए गणित, विज्ञान, इतिहास व कंप्यूटर।",
			"arena.short.resort-hotel": "प्रसिद्ध पर्यटन स्थल, भोजन, होटल व यात्रा प्रश्न।",
			"arena.short.agro-tourism": "खेती, फसलें, पशु-पक्षी व प्रकृति से जुड़े प्रश्न।",
			"arena.short.adventure-park": "ज़िपलाइन, क्लाइम्बिंग वॉल, सुरक्षा व उपकरण ज्ञान।",
			"arena.short.general-knowledge": "भारत, विश्व, अंतरिक्ष, विज्ञान और विश्व रिकॉर्ड।",
			"arena.short.fun-entertainment": "इमोजी, लोगो, पहेलियाँ, फिल्में व खेल क्विज़।",
			"cat.allArenas": "सभी 6 एरीना",
			"cat.backVenue": "{venue} पर वापस जाएं",
			"cat.venueWelcome": "{venue} में आपका स्वागत है!",
			"cat.venueInstantPlay": "अभी 10 प्रश्नों का क्विक गेम खेलें",
			"cat.hostMultiplayer": "मल्टीप्लेयर रूम बनाएं",
			"cat.selectClass": "1. कक्षा और बोर्ड चुनें",
			"cat.topicFilter": "विषय चुनें",
			"cat.difficulty": "कठिनाई स्तर",
			"cat.mixedDifficulty": "मिश्रित स्तर",
			"cat.chooseMode": "गेम मोड चुनें",
			"cat.questionCount": "प्रश्नों की संख्या",
			"cat.readyTitle": "खेलने के लिए तैयार",
			"cat.startQuiz": "अभी खेलें",
			"cat.starting": "क्विज़ शुरू हो रहा है...",
			"cat.guestNick": "निकनेम (वैकल्पिक, कोई व्यक्तिगत जानकारी नहीं)",
			"cat.guestPlaceholder": "जैसे, टीम एक्सप्लोरर",
			"play.questionOf": "प्रश्न {current}/{total}",
			"play.score": "स्कोर",
			"play.soundOn": "आवाज़ चालू",
			"play.soundOff": "आवाज़ बंद",
			"play.finishEarly": "समाप्त करें",
			"play.checking": "उत्तर जांचा जा रहा है...",
			"play.correctTitle": "सही जवाब! +1 अंक",
			"play.wrongTitle": "गलत जवाब — ऊपर सही उत्तर देखें",
			"play.timeUpTitle": "समय समाप्त! ऊपर सही उत्तर देखें",
			"play.nextQuestion": "अगला प्रश्न",
			"play.viewResults": "परिणाम देखें",
			"play.selectHint": "अपना उत्तर लॉक करने के लिए विकल्प चुनें (सही पर +1, कोई नेगेटिव मार्किंग नहीं)।",
			"play.noSession": "कोई सक्रिय क्विज़ नहीं मिला",
			"play.noSessionDesc": "नया क्विज़ शुरू करने के लिए हब से कोई एरीना चुनें।",
			"play.goHub": "एरीना हब पर जाएं",
			"play.retrySubmit": "फिर से सबमिट करें",
			"result.accuracy": "सटीकता",
			"result.totalScore": "स्कोर",
			"result.playAgain": "फिर से खेलें",
			"result.tryAnother": "दूसरा एरीना चुनें",
			"result.shareWhatsapp": "WhatsApp पर शेयर करें",
			"result.viewLeaderboard": "लीडरबोर्ड",
			"result.correct": "सही",
			"result.wrong": "गलत",
			"result.skipped": "छूटे",
			"result.timeTaken": "समय",
			"result.starRating": "आपकी रेटिंग",
			"result.privacyTitle": "बच्चों के लिए गोपनीयता सूचना",
			"result.privacyBody": "गेस्ट या क्विक प्ले के दौरान बच्चों से कोई व्यक्तिगत डेटा एकत्र नहीं किया जाता है।",
			"result.ctaTitle": "असली एडवेंचर के लिए तैयार हैं?",
			"result.ctaDesc": "स्टारलाइन एडवेंचर्स (नागपुर) के साथ ज़िपलाइन, जायंट स्विंग, क्लाइम्बिंग वॉल और एग्रो-टूरिज्म का अनुभव लें।",
			"result.ctaBtn": "अपना एडवेंचर बुक करें / स्टारलाइन से संपर्क करें",
			"result.reviewTitle": "उत्तर समीक्षा और व्याख्या",
			"result.explanation": "व्याख्या:",
			"result.waMessage": "मैंने Starline Quiz Arena के {arena} में {score}/{total} ({pct}%) स्कोर किया! अभी खेलें: {url}",
			"mp.title": "लाइव मल्टीप्लेयर क्विज़ रूम",
			"mp.sub": "6-अक्षर के रूम कोड से दोस्तों, सहपाठियों या परिवार के साथ लाइव खेलें।",
			"mp.statusConnected": "कनेक्टेड · लाइव सिंक",
			"mp.statusConnecting": "रूम से जुड़ रहे हैं...",
			"mp.statusReconnecting": "पुनः जुड़ रहे हैं ({attempt}/3)...",
			"mp.statusFailed": "लाइव कनेक्शन उपलब्ध नहीं है",
			"mp.copyCode": "कोड कॉपी करें: {code}",
			"mp.copied": "कॉपी हो गया!",
			"mp.shareRoom": "आमंत्रण शेयर करें",
			"mp.playersInLobby": "लॉबी में खिलाड़ी ({count})",
			"mp.waitingHost": "होस्ट {host} द्वारा मैच शुरू करने की प्रतीक्षा...",
			"mp.startMatch": "मैच शुरू करें ({count} तैयार)",
			"mp.fallbackTitle": "लाइव कनेक्शन में समस्या आ रही है?",
			"mp.fallbackDesc": "इस नेटवर्क पर लाइव WebSocket जुड़ नहीं सका। आप पुनः प्रयास कर सकते हैं या इसी एरीना में सोलो मोड खेल सकते हैं!",
			"mp.playSoloFallback": "सोलो मोड में खेलें",
			"mp.retryWs": "फिर से लाइव जुड़ें",
			"mp.leaveRoom": "रूम छोड़ें",
			"footer.tagline": "सीखें. खेलें. जानें. जीतें. स्टारलाइन एडवेंचर्स, नागपुर द्वारा स्कूल, रिसॉर्ट, एग्रो-टूरिज्म व एडवेंचर क्विज़।",
			"footer.privacy": "गेस्ट क्विक प्ले में बच्चों से कोई व्यक्तिगत डेटा नहीं लिया जाता।",
			"common.retry": "पुनः प्रयास करें",
			"common.loading": "लोड हो रहा है..."
		},
		mr: {
			"nav.hub": "हब",
			"nav.multiplayer": "मल्टीप्लेअर",
			"nav.tournaments": "स्पर्धा",
			"nav.venues": "ठिकाणे व QR",
			"nav.leaderboard": "लीडरबोर्ड",
			"nav.signIn": "साइन इन",
			"nav.starlineSite": "स्टारलाइन साइट",
			"nav.backStarline": "स्टारलाइन अ‍ॅडव्हेंचर्सवर परत जा",
			"nav.soundOn": "आवाज चालू",
			"nav.soundOff": "आवाज बंद",
			"nav.themeLight": "लाइट मोड",
			"nav.themeDark": "डार्क मोड",
			"nav.menu": "मेनू",
			"hub.badge": "स्टारलाइन अ‍ॅडव्हेंचर्स · शिका. खेळा. शोधा. जिंका.",
			"hub.titlePrefix": "मजेदार क्विझ खेळा",
			"hub.titleHighlight": "शाळा, रिसॉर्ट्स आणि अ‍ॅडव्हेंचर पार्क्ससाठी",
			"hub.subtitle": "६ अरेनामध्ये {count}+ अचूक प्रश्न. लॉगिनशिवाय क्विक प्ले सुरू करा किंवा मित्रांसोबत लाइव्ह खेळा!",
			"hub.playNow": "आता खेळा",
			"hub.startingQuick": "क्विक प्ले सुरू होत आहे...",
			"hub.quickPlayHint": "क्विक प्ले · लॉगिन आवश्यक नाही",
			"hub.joinMultiplayer": "लाइव्ह मल्टीप्लेअर",
			"hub.qrMode": "ठिकाण QR प्ले",
			"hub.quickPickLabel": "झटपट खेळण्यासाठी अरेना निवडा:",
			"hub.arenasHeading": "तुमचा गेमिंग अरेना निवडा",
			"hub.arenasSub": "झटपट फेरी सुरू करण्यासाठी कोणत्याही अरेनावर टॅप करा.",
			"hub.enterArena": "अरेना खेळा",
			"hub.paused": "थांबवले",
			"hub.questionsCount": "{count} प्रश्न",
			"hub.modesHeading": "खेळण्याचे प्रकार",
			"hub.eduHeading": "शालेय अरेना: इयत्ता ५ ते १०",
			"hub.eduSub": "प्रत्येक इयत्तेसाठी महाराष्ट्र बोर्ड अभ्यासक्रमाचे १०० प्रश्न.",
			"hub.venuesHeading": "पार्टनर रिसॉर्ट्स, फार्म्स व पार्क्समध्ये खेळा",
			"hub.openPortal": "पोर्टल उघडा",
			"hub.champions": "सर्वकालीन विजेते",
			"hub.fullLeaderboard": "संपूर्ण लीडरबोर्ड",
			"hub.tournamentsTitle": "स्पर्धा व फेअर प्ले",
			"hub.retry": "पुन्हा प्रयत्न करा",
			"hub.loadError": "क्विझ अरेना लोड होऊ शकला नाही. इंटरनेट तपासा आणि पुन्हा प्रयत्न करा.",
			"hub.privacyBanner": "मुलांसाठी सुरक्षित क्विक प्ले: कोणतीही वैयक्तिक माहिती न देता खेळा.",
			"arena.short.education": "इयत्ता ५–१० साठी गणित, विज्ञान, इतिहास व संगणक.",
			"arena.short.resort-hotel": "प्रसिद्ध पर्यटन स्थळे, खाद्यसंस्कृती व प्रवास ज्ञान.",
			"arena.short.agro-tourism": "शेती, पिके, प्राणी, पक्षी व निसर्ग माहिती.",
			"arena.short.adventure-park": "झिपलाइन, क्लाइंबिंग वॉल, सुरक्षा व उपकरणे.",
			"arena.short.general-knowledge": "भारत, जग, अंतराळ, विज्ञान आणि जागतिक विक्रम.",
			"arena.short.fun-entertainment": "इमोजी, लोगो, कोडी, चित्रपट आणि क्रीडा प्रश्न.",
			"cat.allArenas": "सर्व ६ अरेना",
			"cat.backVenue": "{venue} वर परत जा",
			"cat.venueWelcome": "{venue} मध्ये आपले स्वागत आहे!",
			"cat.venueInstantPlay": "१० प्रश्नांचा झटपट गेम खेळा",
			"cat.hostMultiplayer": "मल्टीप्लेअर रूम तयार करा",
			"cat.selectClass": "१. इयत्ता व बोर्ड निवडा",
			"cat.topicFilter": "विषय निवडा",
			"cat.difficulty": "काठिण्य पातळी",
			"cat.mixedDifficulty": "मिश्र पातळी",
			"cat.chooseMode": "गेम मोड निवडा",
			"cat.questionCount": "प्रश्नांची संख्या",
			"cat.readyTitle": "खेळण्यासाठी तयार",
			"cat.startQuiz": "आता खेळा",
			"cat.starting": "क्विझ सुरू होत आहे...",
			"cat.guestNick": "टोपणनाव (ऐच्छिक, कोणतीही वैयक्तिक माहिती नको)",
			"cat.guestPlaceholder": "उदा. टीम सह्याद्री",
			"play.questionOf": "प्र.{current}/{total}",
			"play.score": "गुण",
			"play.soundOn": "आवाज चालू",
			"play.soundOff": "आवाज बंद",
			"play.finishEarly": "पूर्ण करा",
			"play.checking": "उत्तर तपासत आहे...",
			"play.correctTitle": "बरोबर उत्तर! +१ गुण",
			"play.wrongTitle": "चूक — वर योग्य उत्तर पहा",
			"play.timeUpTitle": "वेळ संपली! वर योग्य उत्तर पहा",
			"play.nextQuestion": "पुढील प्रश्न",
			"play.viewResults": "निकाल पहा",
			"play.selectHint": "उत्तर लॉक करण्यासाठी पर्याय निवडा (बरोबर उत्तरास +१ गुण, निगेटिव्ह मार्किंग नाही).",
			"play.noSession": "सक्रिय क्विझ आढळला नाही",
			"play.noSessionDesc": "नवीन क्विझ सुरू करण्यासाठी हबवरून अरेना निवडा.",
			"play.goHub": "अरेना हबवर जा",
			"play.retrySubmit": "पुन्हा सबमिट करा",
			"result.accuracy": "अचूकता",
			"result.totalScore": "गुण",
			"result.playAgain": "पुन्हा खेळा",
			"result.tryAnother": "दुसरा अरेना निवडा",
			"result.shareWhatsapp": "WhatsApp वर शेअर करा",
			"result.viewLeaderboard": "लीडरबोर्ड",
			"result.correct": "बरोबर",
			"result.wrong": "चूक",
			"result.skipped": "सोडलेले",
			"result.timeTaken": "वेळ",
			"result.starRating": "तुमची रेटिंग",
			"result.privacyTitle": "मुलांसाठी गोपनीयता सूचना",
			"result.privacyBody": "क्विक प्ले किंवा गेस्ट मोडमध्ये मुलांकडून कोणतीही वैयक्तिक माहिती गोळा केली जात नाही.",
			"result.ctaTitle": "प्रत्यक्ष अ‍ॅडव्हेंचरसाठी तयार आहात?",
			"result.ctaDesc": "स्टारलाइन अ‍ॅडव्हेंचर्स (नागपूर) सोबत झिपलाइन, जायंट स्विंग, क्लाइंबिंग वॉल आणि अ‍ॅग्रो-टुरिझमचा अनुभव घ्या.",
			"result.ctaBtn": "तुमचे अ‍ॅडव्हेंचर बुक करा / स्टारलाइनशी संपर्क साधा",
			"result.reviewTitle": "उत्तरांचे पुनरावलोकन व स्पष्टीकरण",
			"result.explanation": "स्पष्टीकरण:",
			"result.waMessage": "मी Starline Quiz Arena मधील {arena} मध्ये {score}/{total} ({pct}%) गुण मिळवले! तुम्हीही खेळा: {url}",
			"mp.title": "लाइव्ह मल्टीप्लेअर क्विझ रूम्स",
			"mp.sub": "६-अक्षरी कोड वापरून मित्र, वर्गसोबती किंवा कुटुंबासोबत लाइव्ह खेळा.",
			"mp.statusConnected": "कनेक्टेड · लाइव्ह सिंक",
			"mp.statusConnecting": "रूमशी जोडत आहे...",
			"mp.statusReconnecting": "पुन्हा जोडत आहे ({attempt}/3)...",
			"mp.statusFailed": "लाइव्ह कनेक्शन उपलब्ध नाही",
			"mp.copyCode": "कोड कॉपी करा: {code}",
			"mp.copied": "कॉपी झाले!",
			"mp.shareRoom": "आमंत्रण शेअर करा",
			"mp.playersInLobby": "लॉबीमधील खेळाडू ({count})",
			"mp.waitingHost": "होस्ट {host} सामना सुरू करण्याची वाट पाहत आहे...",
			"mp.startMatch": "सामना सुरू करा ({count} तयार)",
			"mp.fallbackTitle": "लाइव्ह कनेक्शनमध्ये अडचण येत आहे का?",
			"mp.fallbackDesc": "या नेटवर्कवर WebSocket जोडता आले नाही. तुम्ही पुन्हा प्रयत्न करू शकता किंवा याच अरेनामध्ये सोलो मोड खेळू शकता!",
			"mp.playSoloFallback": "सोलो मोडमध्ये खेळा",
			"mp.retryWs": "पुन्हा लाइव्ह जोडा",
			"mp.leaveRoom": "रूम सोडा",
			"footer.tagline": "शिका. खेळा. शोधा. जिंका. स्टारलाइन अ‍ॅडव्हेंचर्स, नागपूर तर्फे शाळा, रिसॉर्ट्स, अ‍ॅग्रो-टुरिझम व अ‍ॅडव्हेंचर क्विझ.",
			"footer.privacy": "गेस्ट क्विक प्लेमध्ये मुलांकडून कोणताही वैयक्तिक डेटा घेतला जात नाही.",
			"common.retry": "पुन्हा प्रयत्न करा",
			"common.loading": "लोड होत आहे..."
		}
	};
	LanguageContext = (0, import_react$9.createContext)(null);
}));
// node_modules/lucide-react/dist/esm/shared/src/utils/toKebabCase.mjs
var toKebabCase;
var init_toKebabCase = __esmMin((() => {
	toKebabCase = (value) => (value.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
}));
// node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs
function toLucideIconData(iconName, iconNode, aliases = []) {
	if (iconNode == null) throw new Error("[lucide]: iconNode is required when icon name is used");
	return {
		name: toKebabCase(iconName),
		size: 24,
		node: iconNode,
		...aliases.length > 0 ? { aliases } : {}
	};
}
var init_toLucideIconData = __esmMin((() => {
	init_toKebabCase();
}));
// node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs
var toCamelCase;
var init_toCamelCase = __esmMin((() => {
	toCamelCase = (string) => {
		let out = "";
		let upperNext = false;
		for (const ch of string) {
			if (ch === "-" || ch === "_" || ch <= " ") {
				upperNext = out.length > 0;
				continue;
			}
			if (out.length === 0) out += ch.toLowerCase();
			else out += upperNext ? ch.toUpperCase() : ch;
			upperNext = false;
		}
		return out;
	};
}));
// node_modules/lucide-react/dist/esm/shared/src/utils/toPascalCase.mjs
var toPascalCase;
var init_toPascalCase = __esmMin((() => {
	init_toCamelCase();
	toPascalCase = (string) => {
		const camelCase = toCamelCase(string);
		return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
	};
}));
// node_modules/lucide-react/dist/esm/shared/src/utils/mergeClasses.mjs
var mergeClasses;
var init_mergeClasses = __esmMin((() => {
	mergeClasses = (...classes) => {
		const tokens = /* @__PURE__ */ new Set();
		for (const cls of classes) {
			if (typeof cls !== "string") continue;
			for (const token of cls.split(/\s+/)) if (token) tokens.add(token);
		}
		return [...tokens].join(" ");
	};
}));
// node_modules/lucide-react/dist/esm/shared/src/build/defaultAttributes.mjs
var defaultAttributes;
var init_defaultAttributes = __esmMin((() => {
	defaultAttributes = {
		xmlns: "http://www.w3.org/2000/svg",
		width: 24,
		height: 24,
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		"stroke-width": 2,
		"stroke-linecap": "round",
		"stroke-linejoin": "round"
	};
}));
// node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconNode.mjs
function isDefined(value) {
	return value !== null && value !== void 0;
}
function buildLucideIconNode(icon, params = {}) {
	const attributeNames = params.attributeNames ?? {};
	const getAttributeName = (attributeName) => attributeNames[attributeName] ?? attributeName;
	const viewBoxWidth = icon.size ?? icon.width ?? defaultAttributes["width"];
	const viewBoxHeight = icon.size ?? icon.height ?? defaultAttributes["height"];
	const aliasClassNames = icon.aliases?.filter((alias) => typeof alias === "string" && alias.trim() !== "").map((alias) => `lucide-${alias}`) ?? [];
	const iconClassNames = [...icon.name ? [`lucide-${icon.name}`] : [], ...aliasClassNames];
	const classNamesFromClassName = params.className?.split(" ").filter(Boolean) ?? [];
	const className = params.includeDefaultClasses === false ? mergeClasses(...classNamesFromClassName) : mergeClasses("lucide", ...iconClassNames, ...classNamesFromClassName);
	let calculatedStrokeWidth = params.strokeWidth ?? defaultAttributes["stroke-width"];
	if (params.absoluteStrokeWidth) {
		const scaled = Number(calculatedStrokeWidth) * Number(icon.size ?? icon.width ?? defaultAttributes["width"]) / Number(params.size ?? params.width ?? defaultAttributes["width"]);
		if (Number.isFinite(scaled)) calculatedStrokeWidth = scaled;
	}
	return [
		"svg",
		{
			...Object.entries(defaultAttributes).reduce((attrs, [attrName, value]) => {
				attrs[getAttributeName(attrName)] = value;
				return attrs;
			}, {}),
			..."color" in params && params.color && { [getAttributeName("stroke")]: params.color },
			..."size" in params && isDefined(params.size) && {
				[getAttributeName("width")]: params.size,
				[getAttributeName("height")]: params.size
			},
			..."width" in params && isDefined(params.width) && { [getAttributeName("width")]: params.width },
			..."height" in params && isDefined(params.height) && { [getAttributeName("height")]: params.height },
			[getAttributeName("stroke-width")]: calculatedStrokeWidth,
			...className && { [getAttributeName("class")]: className },
			[getAttributeName("viewBox")]: `0 0 ${viewBoxWidth} ${viewBoxHeight}`,
			...params.hasA11yProp === false ? { [getAttributeName("aria-hidden")]: "true" } : {},
			..."attributes" in params && params.attributes
		},
		icon.node.map((child) => {
			const [name, attrs, children] = child;
			const nextAttrs = params.nonScalingStroke ? {
				[getAttributeName("vector-effect")]: "non-scaling-stroke",
				...attrs
			} : attrs;
			return children ? [
				name,
				nextAttrs,
				children
			] : [name, nextAttrs];
		})
	];
}
var init_buildLucideIconNode = __esmMin((() => {
	init_defaultAttributes();
	init_mergeClasses();
}));
// node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconForReact.mjs
function buildLucideIconForReact(icon, params = {}) {
	return buildLucideIconNode(icon, {
		...params,
		attributeNames: {
			...params.attributeNames,
			class: "className",
			"stroke-width": "strokeWidth",
			"stroke-linecap": "strokeLinecap",
			"stroke-linejoin": "strokeLinejoin",
			"vector-effect": "vectorEffect"
		}
	});
}
var init_buildLucideIconForReact = __esmMin((() => {
	init_buildLucideIconNode();
}));
// node_modules/lucide-react/dist/esm/shared/src/utils/hasA11yProp.mjs
var hasA11yProp;
var init_hasA11yProp = __esmMin((() => {
	hasA11yProp = (props) => {
		if (props == null || typeof props !== "object") return false;
		for (const prop in props) if (Object.prototype.hasOwnProperty.call(props, prop) && (prop.startsWith("aria-") || prop === "role" || prop === "title") && props[prop] != null) return true;
		return false;
	};
}));
// node_modules/lucide-react/dist/esm/context.mjs
var import_react$8, LucideContext, useLucideContext;
var init_context = __esmMin((() => {
	import_react$8 = /* @__PURE__ */ __toESM(require_react(), 1);
	LucideContext = (0, import_react$8.createContext)({});
	useLucideContext = () => (0, import_react$8.useContext)(LucideContext);
}));
// node_modules/lucide-react/dist/esm/Icon.mjs
var import_react$7, Icon;
var init_Icon = __esmMin((() => {
	import_react$7 = /* @__PURE__ */ __toESM(require_react(), 1);
	init_mergeClasses();
	init_buildLucideIconForReact();
	init_hasA11yProp();
	init_context();
	Icon = (0, import_react$7.forwardRef)(({ color, size, width, height, strokeWidth, absoluteStrokeWidth, nonScalingStroke, className = "", children, iconNode = [], icon = {
		node: iconNode,
		aliases: [],
		size: 24
	}, ...rest }, ref) => {
		/**
		* @license lucide-react v1.89.0 - ISC
		*
		* This source code is licensed under the ISC license.
		* See the LICENSE file in the root directory of this source tree.
		*/
		const { size: contextSize = 24, strokeWidth: contextStrokeWidth = 2, absoluteStrokeWidth: contextAbsoluteStrokeWidth = false, nonScalingStroke: contextNonScalingStroke = false, color: contextColor = "currentColor", className: contextClass = "" } = useLucideContext() ?? {};
		const hasAccessibleProp = hasA11yProp(rest);
		const [name, svgAttributes, builtIconNode = []] = buildLucideIconForReact(icon, {
			color: color ?? contextColor,
			width: width ?? size ?? contextSize,
			height: height ?? size ?? contextSize,
			strokeWidth: strokeWidth ?? contextStrokeWidth,
			absoluteStrokeWidth: absoluteStrokeWidth ?? contextAbsoluteStrokeWidth,
			nonScalingStroke: nonScalingStroke ?? contextNonScalingStroke,
			className: mergeClasses(contextClass, className),
			hasA11yProp: hasAccessibleProp,
			attributes: rest
		});
		return (0, import_react$7.createElement)(name, {
			ref,
			...svgAttributes
		}, [...builtIconNode.map(([tag, attrs]) => (0, import_react$7.createElement)(tag, attrs)), ...Array.isArray(children) ? children : [children]]);
	});
}));
// node_modules/lucide-react/dist/esm/createLucideIcon.mjs
function createLucideIcon(iconDataOrName, iconNode = [], aliases = []) {
	const iconData = typeof iconDataOrName === "string" ? toLucideIconData(iconDataOrName, iconNode, aliases) : iconDataOrName;
	const Component = (0, import_react$6.forwardRef)(({ className, ...props }, ref) => (0, import_react$6.createElement)(Icon, {
		ref,
		icon: iconData,
		className,
		...props
	}));
	if (iconData.name) Component.displayName = toPascalCase(iconData.name);
	return Component;
}
var import_react$6;
var init_createLucideIcon = __esmMin((() => {
	import_react$6 = /* @__PURE__ */ __toESM(require_react(), 1);
	init_toLucideIconData();
	init_toPascalCase();
	init_Icon();
}));
// node_modules/lucide-react/dist/esm/icons/arrow-left.mjs
var __iconData$63, ArrowLeft;
var init_arrow_left = __esmMin((() => {
	init_createLucideIcon();
	__iconData$63 = {
		name: "arrow-left",
		size: 24,
		node: [["path", {
			d: "m12 19-7-7 7-7",
			key: "1l729n"
		}], ["path", {
			d: "M19 12H5",
			key: "x3x0zl"
		}]]
	};
	__iconData$63.node;
	ArrowLeft = createLucideIcon(__iconData$63);
}));
// node_modules/lucide-react/dist/esm/icons/arrow-right.mjs
var __iconData$62, ArrowRight;
var init_arrow_right = __esmMin((() => {
	init_createLucideIcon();
	__iconData$62 = {
		name: "arrow-right",
		size: 24,
		node: [["path", {
			d: "M5 12h14",
			key: "1ays0h"
		}], ["path", {
			d: "m12 5 7 7-7 7",
			key: "xquz4c"
		}]]
	};
	__iconData$62.node;
	ArrowRight = createLucideIcon(__iconData$62);
}));
// node_modules/lucide-react/dist/esm/icons/award.mjs
var __iconData$61, Award;
var init_award = __esmMin((() => {
	init_createLucideIcon();
	__iconData$61 = {
		name: "award",
		size: 24,
		node: [["path", {
			d: "m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526",
			key: "1yiouv"
		}], ["circle", {
			cx: "12",
			cy: "8",
			r: "6",
			key: "1vp47v"
		}]]
	};
	__iconData$61.node;
	Award = createLucideIcon(__iconData$61);
}));
// node_modules/lucide-react/dist/esm/icons/book-open.mjs
var __iconData$60, BookOpen;
var init_book_open = __esmMin((() => {
	init_createLucideIcon();
	__iconData$60 = {
		name: "book-open",
		size: 24,
		node: [["path", {
			d: "M12 5v16",
			key: "1f6ucr"
		}], ["path", {
			d: "M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z",
			key: "1hjely"
		}]]
	};
	__iconData$60.node;
	BookOpen = createLucideIcon(__iconData$60);
}));
// node_modules/lucide-react/dist/esm/icons/brain.mjs
var __iconData$59, Brain;
var init_brain = __esmMin((() => {
	init_createLucideIcon();
	__iconData$59 = {
		name: "brain",
		size: 24,
		node: [
			["path", {
				d: "M12 18V5",
				key: "adv99a"
			}],
			["path", {
				d: "M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4",
				key: "1e3is1"
			}],
			["path", {
				d: "M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294",
				key: "8yzyd4"
			}],
			["path", {
				d: "M17.996 5.125a4 4 0 0 1 2.526 5.77",
				key: "s06k2q"
			}],
			["path", {
				d: "M18 18a4 4 0 0 0 2-7.465",
				key: "152b8r"
			}],
			["path", {
				d: "M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517",
				key: "1nnhda"
			}],
			["path", {
				d: "M6 18a4 4 0 0 1-2-7.465",
				key: "1rafy3"
			}],
			["path", {
				d: "M6.004 5.125a4 4 0 0 0-2.526 5.77",
				key: "1ts0zl"
			}]
		]
	};
	__iconData$59.node;
	Brain = createLucideIcon(__iconData$59);
}));
// node_modules/lucide-react/dist/esm/icons/calendar.mjs
var __iconData$58, Calendar;
var init_calendar = __esmMin((() => {
	init_createLucideIcon();
	__iconData$58 = {
		name: "calendar",
		size: 24,
		node: [
			["path", {
				d: "M8 2v3",
				key: "1ioesn"
			}],
			["path", {
				d: "M16 2v3",
				key: "otl347"
			}],
			["rect", {
				x: "3",
				y: "3",
				width: "18",
				height: "18",
				rx: "2",
				key: "h1oib"
			}],
			["path", {
				d: "M3 9h18",
				key: "1pudct"
			}]
		]
	};
	__iconData$58.node;
	Calendar = createLucideIcon(__iconData$58);
}));
// node_modules/lucide-react/dist/esm/icons/chart-column.mjs
var __iconData$57, ChartColumn;
var init_chart_column = __esmMin((() => {
	init_createLucideIcon();
	__iconData$57 = {
		name: "chart-column",
		size: 24,
		node: [
			["path", {
				d: "M3 3v16a2 2 0 0 0 2 2h16",
				key: "c24i48"
			}],
			["path", {
				d: "M18 17V9",
				key: "2bz60n"
			}],
			["path", {
				d: "M13 17V5",
				key: "1frdt8"
			}],
			["path", {
				d: "M8 17v-3",
				key: "17ska0"
			}]
		],
		aliases: ["bar-chart-3"]
	};
	__iconData$57.node;
	ChartColumn = createLucideIcon(__iconData$57);
}));
// node_modules/lucide-react/dist/esm/icons/chevron-down.mjs
var __iconData$56, ChevronDown;
var init_chevron_down = __esmMin((() => {
	init_createLucideIcon();
	__iconData$56 = {
		name: "chevron-down",
		size: 24,
		node: [["path", {
			d: "m6 9 6 6 6-6",
			key: "qrunsl"
		}]]
	};
	__iconData$56.node;
	ChevronDown = createLucideIcon(__iconData$56);
}));
// node_modules/lucide-react/dist/esm/icons/chevron-up.mjs
var __iconData$55, ChevronUp;
var init_chevron_up = __esmMin((() => {
	init_createLucideIcon();
	__iconData$55 = {
		name: "chevron-up",
		size: 24,
		node: [["path", {
			d: "m18 15-6-6-6 6",
			key: "153udz"
		}]]
	};
	__iconData$55.node;
	ChevronUp = createLucideIcon(__iconData$55);
}));
// node_modules/lucide-react/dist/esm/icons/circle-check.mjs
var __iconData$54, CircleCheck;
var init_circle_check = __esmMin((() => {
	init_createLucideIcon();
	__iconData$54 = {
		name: "circle-check",
		size: 24,
		node: [["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}], ["path", {
			d: "m16 9-5.5 5.5L8 12",
			key: "xofnsj"
		}]],
		aliases: ["check-circle-2"]
	};
	__iconData$54.node;
	CircleCheck = createLucideIcon(__iconData$54);
}));
// node_modules/lucide-react/dist/esm/icons/circle-exclamation-point.mjs
var __iconData$53, CircleExclamationPoint;
var init_circle_exclamation_point = __esmMin((() => {
	init_createLucideIcon();
	__iconData$53 = {
		name: "circle-exclamation-point",
		size: 24,
		node: [
			["circle", {
				cx: "12",
				cy: "12",
				r: "10",
				key: "1mglay"
			}],
			["line", {
				x1: "12",
				x2: "12",
				y1: "8",
				y2: "12",
				key: "1pkeuh"
			}],
			["line", {
				x1: "12",
				x2: "12.01",
				y1: "16",
				y2: "16",
				key: "4dfq90"
			}]
		],
		aliases: ["alert-circle", "circle-alert"]
	};
	__iconData$53.node;
	CircleExclamationPoint = createLucideIcon(__iconData$53);
}));
// node_modules/lucide-react/dist/esm/icons/circle-minus.mjs
var __iconData$52, CircleMinus;
var init_circle_minus = __esmMin((() => {
	init_createLucideIcon();
	__iconData$52 = {
		name: "circle-minus",
		size: 24,
		node: [["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}], ["path", {
			d: "M8 12h8",
			key: "1wcyev"
		}]],
		aliases: ["minus-circle"]
	};
	__iconData$52.node;
	CircleMinus = createLucideIcon(__iconData$52);
}));
// node_modules/lucide-react/dist/esm/icons/circle-x.mjs
var __iconData$51, CircleX;
var init_circle_x = __esmMin((() => {
	init_createLucideIcon();
	__iconData$51 = {
		name: "circle-x",
		size: 24,
		node: [
			["circle", {
				cx: "12",
				cy: "12",
				r: "10",
				key: "1mglay"
			}],
			["path", {
				d: "m15 9-6 6",
				key: "1uzhvr"
			}],
			["path", {
				d: "m9 9 6 6",
				key: "z0biqf"
			}]
		],
		aliases: ["x-circle"]
	};
	__iconData$51.node;
	CircleX = createLucideIcon(__iconData$51);
}));
// node_modules/lucide-react/dist/esm/icons/clock.mjs
var __iconData$50, Clock;
var init_clock = __esmMin((() => {
	init_createLucideIcon();
	__iconData$50 = {
		name: "clock",
		size: 24,
		node: [["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}], ["path", {
			d: "M12 6v6l4 2",
			key: "mmk7yg"
		}]]
	};
	__iconData$50.node;
	Clock = createLucideIcon(__iconData$50);
}));
// node_modules/lucide-react/dist/esm/icons/compass.mjs
var __iconData$49, Compass;
var init_compass = __esmMin((() => {
	init_createLucideIcon();
	__iconData$49 = {
		name: "compass",
		size: 24,
		node: [["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}], ["path", {
			d: "m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z",
			key: "9ktpf1"
		}]]
	};
	__iconData$49.node;
	Compass = createLucideIcon(__iconData$49);
}));
// node_modules/lucide-react/dist/esm/icons/copy.mjs
var __iconData$48, Copy;
var init_copy = __esmMin((() => {
	init_createLucideIcon();
	__iconData$48 = {
		name: "copy",
		size: 24,
		node: [["rect", {
			width: "14",
			height: "14",
			x: "8",
			y: "8",
			rx: "2",
			ry: "2",
			key: "17jyea"
		}], ["path", {
			d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
			key: "zix9uf"
		}]]
	};
	__iconData$48.node;
	Copy = createLucideIcon(__iconData$48);
}));
// node_modules/lucide-react/dist/esm/icons/cpu.mjs
var __iconData$47, Cpu;
var init_cpu = __esmMin((() => {
	init_createLucideIcon();
	__iconData$47 = {
		name: "cpu",
		size: 24,
		node: [
			["path", {
				d: "M12 20v2",
				key: "1lh1kg"
			}],
			["path", {
				d: "M12 2v2",
				key: "tus03m"
			}],
			["path", {
				d: "M17 20v2",
				key: "1rnc9c"
			}],
			["path", {
				d: "M17 2v2",
				key: "11trls"
			}],
			["path", {
				d: "M2 12h2",
				key: "1t8f8n"
			}],
			["path", {
				d: "M2 17h2",
				key: "7oei6x"
			}],
			["path", {
				d: "M2 7h2",
				key: "asdhe0"
			}],
			["path", {
				d: "M20 12h2",
				key: "1q8mjw"
			}],
			["path", {
				d: "M20 17h2",
				key: "1fpfkl"
			}],
			["path", {
				d: "M20 7h2",
				key: "1o8tra"
			}],
			["path", {
				d: "M7 20v2",
				key: "4gnj0m"
			}],
			["path", {
				d: "M7 2v2",
				key: "1i4yhu"
			}],
			["rect", {
				x: "4",
				y: "4",
				width: "16",
				height: "16",
				rx: "2",
				key: "1vbyd7"
			}],
			["rect", {
				x: "8",
				y: "8",
				width: "8",
				height: "8",
				rx: "1",
				key: "z9xiuo"
			}]
		]
	};
	__iconData$47.node;
	Cpu = createLucideIcon(__iconData$47);
}));
// node_modules/lucide-react/dist/esm/icons/download.mjs
var __iconData$46, Download;
var init_download = __esmMin((() => {
	init_createLucideIcon();
	__iconData$46 = {
		name: "download",
		size: 24,
		node: [
			["path", {
				d: "M12 15V3",
				key: "m9g1x1"
			}],
			["path", {
				d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
				key: "ih7n3h"
			}],
			["path", {
				d: "m7 10 5 5 5-5",
				key: "brsn70"
			}]
		]
	};
	__iconData$46.node;
	Download = createLucideIcon(__iconData$46);
}));
// node_modules/lucide-react/dist/esm/icons/eye-off.mjs
var __iconData$45, EyeOff;
var init_eye_off = __esmMin((() => {
	init_createLucideIcon();
	__iconData$45 = {
		name: "eye-off",
		size: 24,
		node: [
			["path", {
				d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49",
				key: "sschsj"
			}],
			["path", {
				d: "M14.084 14.158a3 3 0 0 1-4.242-4.242",
				key: "151rxh"
			}],
			["path", {
				d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
				key: "13bj9a"
			}],
			["path", {
				d: "m2 2 20 20",
				key: "1ooewy"
			}]
		]
	};
	__iconData$45.node;
	EyeOff = createLucideIcon(__iconData$45);
}));
// node_modules/lucide-react/dist/esm/icons/eye.mjs
var __iconData$44, Eye;
var init_eye = __esmMin((() => {
	init_createLucideIcon();
	__iconData$44 = {
		name: "eye",
		size: 24,
		node: [["path", {
			d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
			key: "1nclc0"
		}], ["circle", {
			cx: "12",
			cy: "12",
			r: "3",
			key: "1v7zrd"
		}]]
	};
	__iconData$44.node;
	Eye = createLucideIcon(__iconData$44);
}));
// node_modules/lucide-react/dist/esm/icons/flame.mjs
var __iconData$43, Flame;
var init_flame = __esmMin((() => {
	init_createLucideIcon();
	__iconData$43 = {
		name: "flame",
		size: 24,
		node: [["path", {
			d: "M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4",
			key: "1slcih"
		}]]
	};
	__iconData$43.node;
	Flame = createLucideIcon(__iconData$43);
}));
// node_modules/lucide-react/dist/esm/icons/gamepad-2.mjs
var __iconData$42, Gamepad2;
var init_gamepad_2 = __esmMin((() => {
	init_createLucideIcon();
	__iconData$42 = {
		name: "gamepad-2",
		size: 24,
		node: [
			["line", {
				x1: "6",
				x2: "10",
				y1: "11",
				y2: "11",
				key: "1gktln"
			}],
			["line", {
				x1: "8",
				x2: "8",
				y1: "9",
				y2: "13",
				key: "qnk9ow"
			}],
			["line", {
				x1: "15",
				x2: "15.01",
				y1: "12",
				y2: "12",
				key: "krot7o"
			}],
			["line", {
				x1: "18",
				x2: "18.01",
				y1: "10",
				y2: "10",
				key: "1lcuu1"
			}],
			["path", {
				d: "M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258q-.01-.075-.017-.151A4 4 0 0 0 17.32 5",
				key: "lku51s"
			}]
		]
	};
	__iconData$42.node;
	Gamepad2 = createLucideIcon(__iconData$42);
}));
// node_modules/lucide-react/dist/esm/icons/gauge.mjs
var __iconData$41, Gauge;
var init_gauge = __esmMin((() => {
	init_createLucideIcon();
	__iconData$41 = {
		name: "gauge",
		size: 24,
		node: [["path", {
			d: "m12 14 4-4",
			key: "9kzdfg"
		}], ["path", {
			d: "M3.34 19a10 10 0 1 1 17.32 0",
			key: "19p75a"
		}]]
	};
	__iconData$41.node;
	Gauge = createLucideIcon(__iconData$41);
}));
// node_modules/lucide-react/dist/esm/icons/globe.mjs
var __iconData$40, Globe;
var init_globe = __esmMin((() => {
	init_createLucideIcon();
	__iconData$40 = {
		name: "globe",
		size: 24,
		node: [
			["circle", {
				cx: "12",
				cy: "12",
				r: "10",
				key: "1mglay"
			}],
			["path", {
				d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20",
				key: "13o1zl"
			}],
			["path", {
				d: "M2 12h20",
				key: "9i4pu4"
			}]
		]
	};
	__iconData$40.node;
	Globe = createLucideIcon(__iconData$40);
}));
// node_modules/lucide-react/dist/esm/icons/graduation-cap.mjs
var __iconData$39, GraduationCap;
var init_graduation_cap = __esmMin((() => {
	init_createLucideIcon();
	__iconData$39 = {
		name: "graduation-cap",
		size: 24,
		node: [
			["path", {
				d: "M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z",
				key: "j76jl0"
			}],
			["path", {
				d: "M22 10v6",
				key: "1lu8f3"
			}],
			["path", {
				d: "M6 12.5V16a6 3 0 0 0 12 0v-3.5",
				key: "1r8lef"
			}]
		]
	};
	__iconData$39.node;
	GraduationCap = createLucideIcon(__iconData$39);
}));
// node_modules/lucide-react/dist/esm/icons/hotel.mjs
var __iconData$38, Hotel;
var init_hotel = __esmMin((() => {
	init_createLucideIcon();
	__iconData$38 = {
		name: "hotel",
		size: 24,
		node: [
			["path", {
				d: "M10 22v-6.57",
				key: "1wmca3"
			}],
			["path", {
				d: "M12 11h.01",
				key: "z322tv"
			}],
			["path", {
				d: "M12 7h.01",
				key: "1ivr5q"
			}],
			["path", {
				d: "M14 15.43V22",
				key: "1q2vjd"
			}],
			["path", {
				d: "M15 16a5 5 0 0 0-6 0",
				key: "o9wqvi"
			}],
			["path", {
				d: "M16 11h.01",
				key: "xkw8gn"
			}],
			["path", {
				d: "M16 7h.01",
				key: "1kdx03"
			}],
			["path", {
				d: "M8 11h.01",
				key: "1dfujw"
			}],
			["path", {
				d: "M8 7h.01",
				key: "1vti4s"
			}],
			["rect", {
				x: "4",
				y: "2",
				width: "16",
				height: "20",
				rx: "2",
				key: "1uxh74"
			}]
		]
	};
	__iconData$38.node;
	Hotel = createLucideIcon(__iconData$38);
}));
// node_modules/lucide-react/dist/esm/icons/image-off.mjs
var __iconData$37, ImageOff;
var init_image_off = __esmMin((() => {
	init_createLucideIcon();
	__iconData$37 = {
		name: "image-off",
		size: 24,
		node: [
			["line", {
				x1: "2",
				x2: "22",
				y1: "2",
				y2: "22",
				key: "a6p6uj"
			}],
			["path", {
				d: "M10.41 10.41a2 2 0 1 1-2.83-2.83",
				key: "1bzlo9"
			}],
			["line", {
				x1: "13.5",
				x2: "6",
				y1: "13.5",
				y2: "21",
				key: "1q0aeu"
			}],
			["line", {
				x1: "18",
				x2: "21",
				y1: "12",
				y2: "15",
				key: "5mozeu"
			}],
			["path", {
				d: "M3.59 3.59A2 2 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59",
				key: "1eqs72"
			}],
			["path", {
				d: "M21 15V5a2 2 0 0 0-2-2H9",
				key: "43el77"
			}]
		]
	};
	__iconData$37.node;
	ImageOff = createLucideIcon(__iconData$37);
}));
// node_modules/lucide-react/dist/esm/icons/image.mjs
var __iconData$36, Image;
var init_image = __esmMin((() => {
	init_createLucideIcon();
	__iconData$36 = {
		name: "image",
		size: 24,
		node: [
			["rect", {
				width: "18",
				height: "18",
				x: "3",
				y: "3",
				rx: "2",
				ry: "2",
				key: "1m3agn"
			}],
			["circle", {
				cx: "9",
				cy: "9",
				r: "2",
				key: "af1f0g"
			}],
			["path", {
				d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21",
				key: "1xmnt7"
			}]
		]
	};
	__iconData$36.node;
	Image = createLucideIcon(__iconData$36);
}));
// node_modules/lucide-react/dist/esm/icons/key-round.mjs
var __iconData$35, KeyRound;
var init_key_round = __esmMin((() => {
	init_createLucideIcon();
	__iconData$35 = {
		name: "key-round",
		size: 24,
		node: [["path", {
			d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",
			key: "1s6t7t"
		}], ["circle", {
			cx: "16.5",
			cy: "7.5",
			r: ".5",
			fill: "currentColor",
			key: "w0ekpg"
		}]]
	};
	__iconData$35.node;
	KeyRound = createLucideIcon(__iconData$35);
}));
// node_modules/lucide-react/dist/esm/icons/layers.mjs
var __iconData$34, Layers;
var init_layers = __esmMin((() => {
	init_createLucideIcon();
	__iconData$34 = {
		name: "layers",
		size: 24,
		node: [
			["path", {
				d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
				key: "zw3jo"
			}],
			["path", {
				d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
				key: "1wduqc"
			}],
			["path", {
				d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
				key: "kqbvx6"
			}]
		],
		aliases: ["layers-3"]
	};
	__iconData$34.node;
	Layers = createLucideIcon(__iconData$34);
}));
// node_modules/lucide-react/dist/esm/icons/lock.mjs
var __iconData$33, Lock;
var init_lock = __esmMin((() => {
	init_createLucideIcon();
	__iconData$33 = {
		name: "lock",
		size: 24,
		node: [["rect", {
			width: "18",
			height: "11",
			x: "3",
			y: "11",
			rx: "2",
			ry: "2",
			key: "1w4ew1"
		}], ["path", {
			d: "M7 11V7a5 5 0 0 1 10 0v4",
			key: "fwvmzm"
		}]]
	};
	__iconData$33.node;
	Lock = createLucideIcon(__iconData$33);
}));
// node_modules/lucide-react/dist/esm/icons/log-out.mjs
var __iconData$32, LogOut;
var init_log_out = __esmMin((() => {
	init_createLucideIcon();
	__iconData$32 = {
		name: "log-out",
		size: 24,
		node: [
			["path", {
				d: "m16 17 5-5-5-5",
				key: "1bji2h"
			}],
			["path", {
				d: "M21 12H9",
				key: "dn1m92"
			}],
			["path", {
				d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",
				key: "1uf3rs"
			}]
		]
	};
	__iconData$32.node;
	LogOut = createLucideIcon(__iconData$32);
}));
// node_modules/lucide-react/dist/esm/icons/mail.mjs
var __iconData$31, Mail;
var init_mail = __esmMin((() => {
	init_createLucideIcon();
	__iconData$31 = {
		name: "mail",
		size: 24,
		node: [["path", {
			d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7",
			key: "132q7q"
		}], ["rect", {
			x: "2",
			y: "4",
			width: "20",
			height: "16",
			rx: "2",
			key: "izxlao"
		}]]
	};
	__iconData$31.node;
	Mail = createLucideIcon(__iconData$31);
}));
// node_modules/lucide-react/dist/esm/icons/map-pin.mjs
var __iconData$30, MapPin;
var init_map_pin = __esmMin((() => {
	init_createLucideIcon();
	__iconData$30 = {
		name: "map-pin",
		size: 24,
		node: [["path", {
			d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0",
			key: "1r0f0z"
		}], ["circle", {
			cx: "12",
			cy: "10",
			r: "3",
			key: "ilqhr7"
		}]]
	};
	__iconData$30.node;
	MapPin = createLucideIcon(__iconData$30);
}));
// node_modules/lucide-react/dist/esm/icons/medal.mjs
var __iconData$29, Medal;
var init_medal = __esmMin((() => {
	init_createLucideIcon();
	__iconData$29 = {
		name: "medal",
		size: 24,
		node: [
			["path", {
				d: "M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15",
				key: "143lza"
			}],
			["path", {
				d: "M11 12 5.12 2.2",
				key: "qhuxz6"
			}],
			["path", {
				d: "m13 12 5.88-9.8",
				key: "hbye0f"
			}],
			["path", {
				d: "M8 7h8",
				key: "i86dvs"
			}],
			["circle", {
				cx: "12",
				cy: "17",
				r: "5",
				key: "qbz8iq"
			}],
			["path", {
				d: "M12 18v-2h-.5",
				key: "fawc4q"
			}]
		]
	};
	__iconData$29.node;
	Medal = createLucideIcon(__iconData$29);
}));
// node_modules/lucide-react/dist/esm/icons/menu.mjs
var __iconData$28, Menu;
var init_menu = __esmMin((() => {
	init_createLucideIcon();
	__iconData$28 = {
		name: "menu",
		size: 24,
		node: [
			["path", {
				d: "M4 5h16",
				key: "1tepv9"
			}],
			["path", {
				d: "M4 12h16",
				key: "1lakjw"
			}],
			["path", {
				d: "M4 19h16",
				key: "1djgab"
			}]
		]
	};
	__iconData$28.node;
	Menu = createLucideIcon(__iconData$28);
}));
// node_modules/lucide-react/dist/esm/icons/mountain.mjs
var __iconData$27, Mountain;
var init_mountain = __esmMin((() => {
	init_createLucideIcon();
	__iconData$27 = {
		name: "mountain",
		size: 24,
		node: [["path", {
			d: "m8 3 4 8 5-5 5 15H2z",
			key: "11dvnv"
		}]]
	};
	__iconData$27.node;
	Mountain = createLucideIcon(__iconData$27);
}));
// node_modules/lucide-react/dist/esm/icons/pencil.mjs
var __iconData$26, Pencil;
var init_pencil = __esmMin((() => {
	init_createLucideIcon();
	__iconData$26 = {
		name: "pencil",
		size: 24,
		node: [["path", {
			d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
			key: "1a8usu"
		}], ["path", {
			d: "m15 5 4 4",
			key: "1mk7zo"
		}]]
	};
	__iconData$26.node;
	Pencil = createLucideIcon(__iconData$26);
}));
// node_modules/lucide-react/dist/esm/icons/play.mjs
var __iconData$25, Play;
var init_play = __esmMin((() => {
	init_createLucideIcon();
	__iconData$25 = {
		name: "play",
		size: 24,
		node: [["path", {
			d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
			key: "10ikf1"
		}]]
	};
	__iconData$25.node;
	Play = createLucideIcon(__iconData$25);
}));
// node_modules/lucide-react/dist/esm/icons/plus.mjs
var __iconData$24, Plus;
var init_plus = __esmMin((() => {
	init_createLucideIcon();
	__iconData$24 = {
		name: "plus",
		size: 24,
		node: [["path", {
			d: "M5 12h14",
			key: "1ays0h"
		}], ["path", {
			d: "M12 5v14",
			key: "s699le"
		}]]
	};
	__iconData$24.node;
	Plus = createLucideIcon(__iconData$24);
}));
// node_modules/lucide-react/dist/esm/icons/qr-code.mjs
var __iconData$23, QrCode;
var init_qr_code = __esmMin((() => {
	init_createLucideIcon();
	__iconData$23 = {
		name: "qr-code",
		size: 24,
		node: [
			["rect", {
				width: "5",
				height: "5",
				x: "3",
				y: "3",
				rx: "1",
				key: "1tu5fj"
			}],
			["rect", {
				width: "5",
				height: "5",
				x: "16",
				y: "3",
				rx: "1",
				key: "1v8r4q"
			}],
			["rect", {
				width: "5",
				height: "5",
				x: "3",
				y: "16",
				rx: "1",
				key: "1x03jg"
			}],
			["path", {
				d: "M21 16h-3a2 2 0 0 0-2 2v3",
				key: "177gqh"
			}],
			["path", {
				d: "M21 21v.01",
				key: "ents32"
			}],
			["path", {
				d: "M12 7v3a2 2 0 0 1-2 2H7",
				key: "8crl2c"
			}],
			["path", {
				d: "M3 12h.01",
				key: "nlz23k"
			}],
			["path", {
				d: "M12 3h.01",
				key: "n36tog"
			}],
			["path", {
				d: "M12 16v.01",
				key: "133mhm"
			}],
			["path", {
				d: "M16 12h1",
				key: "1slzba"
			}],
			["path", {
				d: "M21 12v.01",
				key: "1lwtk9"
			}],
			["path", {
				d: "M12 21v-1",
				key: "1880an"
			}]
		]
	};
	__iconData$23.node;
	QrCode = createLucideIcon(__iconData$23);
}));
// node_modules/lucide-react/dist/esm/icons/radio.mjs
var __iconData$22, Radio;
var init_radio = __esmMin((() => {
	init_createLucideIcon();
	__iconData$22 = {
		name: "radio",
		size: 24,
		node: [
			["path", {
				d: "M16.247 7.761a6 6 0 0 1 0 8.478",
				key: "1fwjs5"
			}],
			["path", {
				d: "M19.075 4.933a10 10 0 0 1 0 14.134",
				key: "ehdyv1"
			}],
			["path", {
				d: "M4.925 19.067a10 10 0 0 1 0-14.134",
				key: "1q22gi"
			}],
			["path", {
				d: "M7.753 16.239a6 6 0 0 1 0-8.478",
				key: "r2q7qm"
			}],
			["circle", {
				cx: "12",
				cy: "12",
				r: "2",
				key: "1c9p78"
			}]
		]
	};
	__iconData$22.node;
	Radio = createLucideIcon(__iconData$22);
}));
// node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs
var __iconData$21, RefreshCw;
var init_refresh_cw = __esmMin((() => {
	init_createLucideIcon();
	__iconData$21 = {
		name: "refresh-cw",
		size: 24,
		node: [
			["path", {
				d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",
				key: "v9h5vc"
			}],
			["path", {
				d: "M21 3v5h-5",
				key: "1q7to0"
			}],
			["path", {
				d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",
				key: "3uifl3"
			}],
			["path", {
				d: "M8 16H3v5",
				key: "1cv678"
			}]
		]
	};
	__iconData$21.node;
	RefreshCw = createLucideIcon(__iconData$21);
}));
// node_modules/lucide-react/dist/esm/icons/rotate-ccw.mjs
var __iconData$20, RotateCcw;
var init_rotate_ccw = __esmMin((() => {
	init_createLucideIcon();
	__iconData$20 = {
		name: "rotate-ccw",
		size: 24,
		node: [["path", {
			d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
			key: "1357e3"
		}], ["path", {
			d: "M3 3v5h5",
			key: "1xhq8a"
		}]]
	};
	__iconData$20.node;
	RotateCcw = createLucideIcon(__iconData$20);
}));
// node_modules/lucide-react/dist/esm/icons/save.mjs
var __iconData$19, Save;
var init_save = __esmMin((() => {
	init_createLucideIcon();
	__iconData$19 = {
		name: "save",
		size: 24,
		node: [
			["path", {
				d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
				key: "1c8476"
			}],
			["path", {
				d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7",
				key: "1ydtos"
			}],
			["path", {
				d: "M7 3v4a1 1 0 0 0 1 1h7",
				key: "t51u73"
			}]
		]
	};
	__iconData$19.node;
	Save = createLucideIcon(__iconData$19);
}));
// node_modules/lucide-react/dist/esm/icons/search.mjs
var __iconData$18, Search;
var init_search = __esmMin((() => {
	init_createLucideIcon();
	__iconData$18 = {
		name: "search",
		size: 24,
		node: [["path", {
			d: "m21 21-4.34-4.34",
			key: "14j7rj"
		}], ["circle", {
			cx: "11",
			cy: "11",
			r: "8",
			key: "4ej97u"
		}]]
	};
	__iconData$18.node;
	Search = createLucideIcon(__iconData$18);
}));
// node_modules/lucide-react/dist/esm/icons/settings.mjs
var __iconData$17, Settings;
var init_settings = __esmMin((() => {
	init_createLucideIcon();
	__iconData$17 = {
		name: "settings",
		size: 24,
		node: [["path", {
			d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915",
			key: "1i5ecw"
		}], ["circle", {
			cx: "12",
			cy: "12",
			r: "3",
			key: "1v7zrd"
		}]]
	};
	__iconData$17.node;
	Settings = createLucideIcon(__iconData$17);
}));
// node_modules/lucide-react/dist/esm/icons/share-2.mjs
var __iconData$16, Share2;
var init_share_2 = __esmMin((() => {
	init_createLucideIcon();
	__iconData$16 = {
		name: "share-2",
		size: 24,
		node: [
			["circle", {
				cx: "18",
				cy: "5",
				r: "3",
				key: "gq8acd"
			}],
			["circle", {
				cx: "6",
				cy: "12",
				r: "3",
				key: "w7nqdw"
			}],
			["circle", {
				cx: "18",
				cy: "19",
				r: "3",
				key: "1xt0gg"
			}],
			["line", {
				x1: "8.59",
				x2: "15.42",
				y1: "13.51",
				y2: "17.49",
				key: "47mynk"
			}],
			["line", {
				x1: "15.41",
				x2: "8.59",
				y1: "6.51",
				y2: "10.49",
				key: "1n3mei"
			}]
		]
	};
	__iconData$16.node;
	Share2 = createLucideIcon(__iconData$16);
}));
// node_modules/lucide-react/dist/esm/icons/shield-check.mjs
var __iconData$15, ShieldCheck;
var init_shield_check = __esmMin((() => {
	init_createLucideIcon();
	__iconData$15 = {
		name: "shield-check",
		size: 24,
		node: [["path", {
			d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
			key: "oel41y"
		}], ["path", {
			d: "m9 12 2 2 4-4",
			key: "dzmm74"
		}]]
	};
	__iconData$15.node;
	ShieldCheck = createLucideIcon(__iconData$15);
}));
// node_modules/lucide-react/dist/esm/icons/shield-exclamation-point.mjs
var __iconData$14, ShieldExclamationPoint;
var init_shield_exclamation_point = __esmMin((() => {
	init_createLucideIcon();
	__iconData$14 = {
		name: "shield-exclamation-point",
		size: 24,
		node: [
			["path", {
				d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
				key: "oel41y"
			}],
			["path", {
				d: "M12 8v4",
				key: "1got3b"
			}],
			["path", {
				d: "M12 16h.01",
				key: "1drbdi"
			}]
		],
		aliases: ["shield-alert"]
	};
	__iconData$14.node;
	ShieldExclamationPoint = createLucideIcon(__iconData$14);
}));
// node_modules/lucide-react/dist/esm/icons/sparkles.mjs
var __iconData$13, Sparkles;
var init_sparkles = __esmMin((() => {
	init_createLucideIcon();
	__iconData$13 = {
		name: "sparkles",
		size: 24,
		node: [
			["path", {
				d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
				key: "1s2grr"
			}],
			["path", {
				d: "M20 2v4",
				key: "1rf3ol"
			}],
			["path", {
				d: "M22 4h-4",
				key: "gwowj6"
			}],
			["circle", {
				cx: "4",
				cy: "20",
				r: "2",
				key: "6kqj1y"
			}]
		],
		aliases: ["stars"]
	};
	__iconData$13.node;
	Sparkles = createLucideIcon(__iconData$13);
}));
// node_modules/lucide-react/dist/esm/icons/sprout.mjs
var __iconData$12, Sprout;
var init_sprout = __esmMin((() => {
	init_createLucideIcon();
	__iconData$12 = {
		name: "sprout",
		size: 24,
		node: [
			["path", {
				d: "M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3",
				key: "139s4v"
			}],
			["path", {
				d: "M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4",
				key: "1dlkgp"
			}],
			["path", {
				d: "M5 21h14",
				key: "11awu3"
			}]
		]
	};
	__iconData$12.node;
	Sprout = createLucideIcon(__iconData$12);
}));
// node_modules/lucide-react/dist/esm/icons/star.mjs
var __iconData$11, Star;
var init_star = __esmMin((() => {
	init_createLucideIcon();
	__iconData$11 = {
		name: "star",
		size: 24,
		node: [["path", {
			d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z",
			key: "1ijqcx"
		}]]
	};
	__iconData$11.node;
	Star = createLucideIcon(__iconData$11);
}));
// node_modules/lucide-react/dist/esm/icons/trash.mjs
var __iconData$10, Trash;
var init_trash = __esmMin((() => {
	init_createLucideIcon();
	__iconData$10 = {
		name: "trash",
		size: 24,
		node: [
			["path", {
				d: "M10 11v6",
				key: "nco0om"
			}],
			["path", {
				d: "M14 11v6",
				key: "outv1u"
			}],
			["path", {
				d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
				key: "miytrc"
			}],
			["path", {
				d: "M3 6h18",
				key: "d0wm0j"
			}],
			["path", {
				d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
				key: "e791ji"
			}]
		],
		aliases: ["trash-2"]
	};
	__iconData$10.node;
	Trash = createLucideIcon(__iconData$10);
}));
// node_modules/lucide-react/dist/esm/icons/triangle-exclamation-point.mjs
var __iconData$9, TriangleExclamationPoint;
var init_triangle_exclamation_point = __esmMin((() => {
	init_createLucideIcon();
	__iconData$9 = {
		name: "triangle-exclamation-point",
		size: 24,
		node: [
			["path", {
				d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
				key: "wmoenq"
			}],
			["path", {
				d: "M12 9v4",
				key: "juzpu7"
			}],
			["path", {
				d: "M12 17h.01",
				key: "p32p05"
			}]
		],
		aliases: ["alert-triangle", "triangle-alert"]
	};
	__iconData$9.node;
	TriangleExclamationPoint = createLucideIcon(__iconData$9);
}));
// node_modules/lucide-react/dist/esm/icons/trophy.mjs
var __iconData$8, Trophy;
var init_trophy = __esmMin((() => {
	init_createLucideIcon();
	__iconData$8 = {
		name: "trophy",
		size: 24,
		node: [
			["path", {
				d: "M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2",
				key: "pwuv1l"
			}],
			["path", {
				d: "M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2",
				key: "1y54w1"
			}],
			["path", {
				d: "M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3",
				key: "e30mpu"
			}],
			["path", {
				d: "M4 22h16",
				key: "57wxv0"
			}],
			["path", {
				d: "M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z",
				key: "1mhfuq"
			}],
			["path", {
				d: "M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3",
				key: "i0yafy"
			}]
		]
	};
	__iconData$8.node;
	Trophy = createLucideIcon(__iconData$8);
}));
// node_modules/lucide-react/dist/esm/icons/upload.mjs
var __iconData$7, Upload;
var init_upload = __esmMin((() => {
	init_createLucideIcon();
	__iconData$7 = {
		name: "upload",
		size: 24,
		node: [
			["path", {
				d: "M12 3v12",
				key: "1x0j5s"
			}],
			["path", {
				d: "m17 8-5-5-5 5",
				key: "7q97r8"
			}],
			["path", {
				d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
				key: "ih7n3h"
			}]
		]
	};
	__iconData$7.node;
	Upload = createLucideIcon(__iconData$7);
}));
// node_modules/lucide-react/dist/esm/icons/user.mjs
var __iconData$6, User;
var init_user = __esmMin((() => {
	init_createLucideIcon();
	__iconData$6 = {
		name: "user",
		size: 24,
		node: [["path", {
			d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2",
			key: "975kel"
		}], ["circle", {
			cx: "12",
			cy: "7",
			r: "4",
			key: "17ys0d"
		}]]
	};
	__iconData$6.node;
	User = createLucideIcon(__iconData$6);
}));
// node_modules/lucide-react/dist/esm/icons/users.mjs
var __iconData$5, Users;
var init_users = __esmMin((() => {
	init_createLucideIcon();
	__iconData$5 = {
		name: "users",
		size: 24,
		node: [
			["path", {
				d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
				key: "1yyitq"
			}],
			["path", {
				d: "M16 3.128a4 4 0 0 1 0 7.744",
				key: "16gr8j"
			}],
			["path", {
				d: "M22 21v-2a4 4 0 0 0-3-3.87",
				key: "kshegd"
			}],
			["circle", {
				cx: "9",
				cy: "7",
				r: "4",
				key: "nufk8"
			}]
		]
	};
	__iconData$5.node;
	Users = createLucideIcon(__iconData$5);
}));
// node_modules/lucide-react/dist/esm/icons/volume-2.mjs
var __iconData$4, Volume2;
var init_volume_2 = __esmMin((() => {
	init_createLucideIcon();
	__iconData$4 = {
		name: "volume-2",
		size: 24,
		node: [
			["path", {
				d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",
				key: "uqj9uw"
			}],
			["path", {
				d: "M16 9a5 5 0 0 1 0 6",
				key: "1q6k2b"
			}],
			["path", {
				d: "M19.364 18.364a9 9 0 0 0 0-12.728",
				key: "ijwkga"
			}]
		]
	};
	__iconData$4.node;
	Volume2 = createLucideIcon(__iconData$4);
}));
// node_modules/lucide-react/dist/esm/icons/volume-x.mjs
var __iconData$3, VolumeX;
var init_volume_x = __esmMin((() => {
	init_createLucideIcon();
	__iconData$3 = {
		name: "volume-x",
		size: 24,
		node: [
			["path", {
				d: "M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z",
				key: "1p7khw"
			}],
			["path", {
				d: "m16.5 14.5 5-5",
				key: "cul3yw"
			}],
			["path", {
				d: "m16.5 9.5 5 5",
				key: "1akey5"
			}]
		]
	};
	__iconData$3.node;
	VolumeX = createLucideIcon(__iconData$3);
}));
// node_modules/lucide-react/dist/esm/icons/wifi-off.mjs
var __iconData$2, WifiOff;
var init_wifi_off = __esmMin((() => {
	init_createLucideIcon();
	__iconData$2 = {
		name: "wifi-off",
		size: 24,
		node: [
			["path", {
				d: "M12 20h.01",
				key: "zekei9"
			}],
			["path", {
				d: "M8.5 16.429a5 5 0 0 1 7 0",
				key: "1bycff"
			}],
			["path", {
				d: "M5 12.859a10 10 0 0 1 5.17-2.69",
				key: "1dl1wf"
			}],
			["path", {
				d: "M19 12.859a10 10 0 0 0-2.007-1.523",
				key: "4k23kn"
			}],
			["path", {
				d: "M2 8.82a15 15 0 0 1 4.177-2.643",
				key: "1grhjp"
			}],
			["path", {
				d: "M22 8.82a15 15 0 0 0-11.288-3.764",
				key: "z3jwby"
			}],
			["path", {
				d: "m2 2 20 20",
				key: "1ooewy"
			}]
		]
	};
	__iconData$2.node;
	WifiOff = createLucideIcon(__iconData$2);
}));
// node_modules/lucide-react/dist/esm/icons/wifi.mjs
var __iconData$1, Wifi;
var init_wifi = __esmMin((() => {
	init_createLucideIcon();
	__iconData$1 = {
		name: "wifi",
		size: 24,
		node: [
			["path", {
				d: "M12 20h.01",
				key: "zekei9"
			}],
			["path", {
				d: "M2 8.82a15 15 0 0 1 20 0",
				key: "dnpr2z"
			}],
			["path", {
				d: "M5 12.859a10 10 0 0 1 14 0",
				key: "1x1e6c"
			}],
			["path", {
				d: "M8.5 16.429a5 5 0 0 1 7 0",
				key: "1bycff"
			}]
		]
	};
	__iconData$1.node;
	Wifi = createLucideIcon(__iconData$1);
}));
// node_modules/lucide-react/dist/esm/icons/x.mjs
var __iconData, X;
var init_x = __esmMin((() => {
	init_createLucideIcon();
	__iconData = {
		name: "x",
		size: 24,
		node: [["path", {
			d: "M18 6 6 18",
			key: "1bl5f8"
		}], ["path", {
			d: "m6 6 12 12",
			key: "d8bk6v"
		}]]
	};
	__iconData.node;
	X = createLucideIcon(__iconData);
}));
// node_modules/lucide-react/dist/esm/lucide-react.mjs
var init_lucide_react = __esmMin((() => {
	init_createLucideIcon();
	init_arrow_left();
	init_arrow_right();
	init_award();
	init_book_open();
	init_brain();
	init_calendar();
	init_chart_column();
	init_chevron_down();
	init_chevron_up();
	init_circle_check();
	init_circle_exclamation_point();
	init_circle_minus();
	init_circle_x();
	init_clock();
	init_compass();
	init_copy();
	init_cpu();
	init_download();
	init_eye_off();
	init_eye();
	init_flame();
	init_gamepad_2();
	init_gauge();
	init_globe();
	init_graduation_cap();
	init_hotel();
	init_image_off();
	init_image();
	init_key_round();
	init_layers();
	init_lock();
	init_log_out();
	init_mail();
	init_map_pin();
	init_medal();
	init_menu();
	init_mountain();
	init_pencil();
	init_play();
	init_plus();
	init_qr_code();
	init_radio();
	init_refresh_cw();
	init_rotate_ccw();
	init_save();
	init_search();
	init_settings();
	init_share_2();
	init_shield_check();
	init_shield_exclamation_point();
	init_sparkles();
	init_sprout();
	init_star();
	init_trash();
	init_triangle_exclamation_point();
	init_trophy();
	init_upload();
	init_user();
	init_users();
	init_volume_2();
	init_volume_x();
	init_wifi_off();
	init_wifi();
	init_x();
	init_context();
	init_Icon();
}));
// quiz-arena-src/src/components/Navbar.tsx
function Navbar() {
	const { user, profile, isAdmin, adminRole } = useAuth();
	const { t } = useLanguage();
	const [mobileOpen, setMobileOpen] = (0, import_react$5.useState)(false);
	const navLinkClass = ({ isActive }) => `whitespace-nowrap shrink-0 min-h-[48px] inline-flex items-center px-3 text-sm font-semibold rounded-xl transition-colors ${isActive ? "text-[#B84B06] dark:text-[#FDBA74] bg-[#FFEBD6]/80 dark:bg-[#E8771F]/20" : "text-neutral-800 dark:text-neutral-200 hover:text-[#B84B06] dark:hover:text-[#FDBA74]"}`;
	return /* @__PURE__ */ (0, import_jsx_runtime$5.jsxs)("header", {
		className: "sticky top-0 z-40 border-b border-neutral-200/90 dark:border-neutral-800 bg-white/95 dark:bg-[#1A1A1A]/95 backdrop-blur-md",
		children: [/* @__PURE__ */ (0, import_jsx_runtime$5.jsxs)("div", {
			className: "max-w-7xl mx-auto px-3 sm:px-6 min-h-[64px] flex items-center justify-between gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime$5.jsxs)("div", {
					className: "flex items-center gap-2.5 min-w-0 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(Link, {
						to: "/",
						className: "flex items-center gap-2 group shrink-0 min-h-[48px]",
						"aria-label": "Quiz Arena Home",
						children: /* @__PURE__ */ (0, import_jsx_runtime$5.jsxs)("div", {
							className: "leading-tight",
							children: [/* @__PURE__ */ (0, import_jsx_runtime$5.jsxs)("div", {
								className: "font-display font-extrabold text-sm sm:text-lg tracking-tight text-[#1A1A1A] dark:text-white whitespace-nowrap",
								children: ["QUIZ ", /* @__PURE__ */ (0, import_jsx_runtime$5.jsx)("span", {
									className: "text-[#B84B06] dark:text-[#FB923C]",
									children: "ARENA"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime$5.jsx)("div", {
								className: "text-[11px] font-medium text-neutral-600 dark:text-neutral-400 hidden sm:block whitespace-nowrap",
								children: "Starline Adventures"
							})]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime$5.jsxs)("a", {
						href: "/",
						className: "hidden xl:inline-flex items-center gap-1 min-h-[48px] text-xs font-semibold text-neutral-600 hover:text-[#B84B06] dark:text-neutral-300 dark:hover:text-[#FDBA74] pl-3 border-l border-neutral-200 dark:border-neutral-700 whitespace-nowrap shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }), t("nav.starlineSite")]
					})]
				}),
				user && /* @__PURE__ */ (0, import_jsx_runtime$5.jsxs)("nav", {
					className: "hidden lg:flex items-center gap-1",
					"aria-label": "Primary Quiz Arena Navigation",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(NavLink, {
							to: "/",
							end: true,
							className: navLinkClass,
							children: t("nav.hub")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(NavLink, {
							to: "/multiplayer",
							className: navLinkClass,
							children: t("nav.multiplayer")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(NavLink, {
							to: "/tournaments",
							className: navLinkClass,
							children: t("nav.tournaments")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(NavLink, {
							to: "/venues",
							className: navLinkClass,
							children: t("nav.venues")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(NavLink, {
							to: "/leaderboard",
							className: navLinkClass,
							children: t("nav.leaderboard")
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime$5.jsxs)("div", {
					className: "flex items-center gap-1.5 sm:gap-2 shrink-0",
					children: [
						isAdmin && /* @__PURE__ */ (0, import_jsx_runtime$5.jsxs)(Link, {
							to: "/admin",
							className: "hidden md:inline-flex items-center gap-1.5 min-h-[48px] px-3 rounded-xl border border-[#B84B06]/40 bg-[#FFEBD6]/60 dark:bg-[#E8771F]/20 text-[#1A1A1A] dark:text-[#FFEBD6] text-xs font-bold hover:border-[#B84B06] transition-colors whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(ShieldCheck, { className: "w-4 h-4 text-[#B84B06] dark:text-[#FB923C]" }), adminRole === "venue" ? "Venue Admin" : "Admin"]
						}),
						user ? /* @__PURE__ */ (0, import_jsx_runtime$5.jsxs)(Link, {
							to: "/profile",
							className: "hidden sm:inline-flex items-center gap-2 min-h-[48px] px-3.5 rounded-xl bg-[#1A1A1A] dark:bg-white text-white dark:text-[#1A1A1A] text-sm font-semibold hover:bg-[#B84B06] dark:hover:bg-[#FDBA74] transition-colors whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(User, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime$5.jsx)("span", {
								className: "max-w-[110px] truncate",
								children: profile?.displayName || user.displayName || "Player"
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime$5.jsxs)("a", {
							href: "/",
							className: "xl:hidden inline-flex items-center gap-1.5 min-h-[48px] px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:border-[#B84B06] transition-colors whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }), t("nav.starlineSite")]
						}),
						user && /* @__PURE__ */ (0, import_jsx_runtime$5.jsx)("button", {
							type: "button",
							onClick: () => setMobileOpen((v) => !v),
							"aria-label": t("nav.menu"),
							"aria-expanded": mobileOpen,
							className: "lg:hidden w-12 h-12 rounded-xl border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-800 dark:text-neutral-100 cursor-pointer",
							children: mobileOpen ? /* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(X, { className: "w-5 h-5" }) : /* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(Menu, { className: "w-5 h-5" })
						})
					]
				})
			]
		}), user && mobileOpen && /* @__PURE__ */ (0, import_jsx_runtime$5.jsxs)("div", {
			className: "lg:hidden border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1A1A1A] px-3 py-3 space-y-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(NavLink, {
					to: "/",
					end: true,
					onClick: () => setMobileOpen(false),
					className: ({ isActive }) => `flex items-center min-h-[48px] px-3 rounded-xl text-sm font-semibold ${isActive ? "bg-[#FFEBD6]/80 dark:bg-[#E8771F]/20 text-[#B84B06] dark:text-[#FDBA74]" : "text-neutral-800 dark:text-neutral-200"}`,
					children: t("nav.hub")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(NavLink, {
					to: "/multiplayer",
					onClick: () => setMobileOpen(false),
					className: ({ isActive }) => `flex items-center min-h-[48px] px-3 rounded-xl text-sm font-semibold ${isActive ? "bg-[#FFEBD6]/80 dark:bg-[#E8771F]/20 text-[#B84B06] dark:text-[#FDBA74]" : "text-neutral-800 dark:text-neutral-200"}`,
					children: t("nav.multiplayer")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(NavLink, {
					to: "/tournaments",
					onClick: () => setMobileOpen(false),
					className: ({ isActive }) => `flex items-center min-h-[48px] px-3 rounded-xl text-sm font-semibold ${isActive ? "bg-[#FFEBD6]/80 dark:bg-[#E8771F]/20 text-[#B84B06] dark:text-[#FDBA74]" : "text-neutral-800 dark:text-neutral-200"}`,
					children: t("nav.tournaments")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(NavLink, {
					to: "/venues",
					onClick: () => setMobileOpen(false),
					className: ({ isActive }) => `flex items-center min-h-[48px] px-3 rounded-xl text-sm font-semibold ${isActive ? "bg-[#FFEBD6]/80 dark:bg-[#E8771F]/20 text-[#B84B06] dark:text-[#FDBA74]" : "text-neutral-800 dark:text-neutral-200"}`,
					children: t("nav.venues")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(NavLink, {
					to: "/leaderboard",
					onClick: () => setMobileOpen(false),
					className: ({ isActive }) => `flex items-center min-h-[48px] px-3 rounded-xl text-sm font-semibold ${isActive ? "bg-[#FFEBD6]/80 dark:bg-[#E8771F]/20 text-[#B84B06] dark:text-[#FDBA74]" : "text-neutral-800 dark:text-neutral-200"}`,
					children: t("nav.leaderboard")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(NavLink, {
					to: "/profile",
					onClick: () => setMobileOpen(false),
					className: ({ isActive }) => `flex items-center min-h-[48px] px-3 rounded-xl text-sm font-semibold ${isActive ? "bg-[#FFEBD6]/80 dark:bg-[#E8771F]/20 text-[#B84B06] dark:text-[#FDBA74]" : "text-neutral-800 dark:text-neutral-200"}`,
					children: profile?.displayName || "Player"
				}),
				isAdmin && /* @__PURE__ */ (0, import_jsx_runtime$5.jsxs)(NavLink, {
					to: "/admin",
					onClick: () => setMobileOpen(false),
					className: ({ isActive }) => `flex items-center gap-2 min-h-[48px] px-3 rounded-xl text-sm font-semibold ${isActive ? "bg-[#FFEBD6]/80 dark:bg-[#E8771F]/20 text-[#B84B06] dark:text-[#FDBA74]" : "text-neutral-800 dark:text-neutral-200"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(ShieldCheck, { className: "w-4 h-4" }), "Admin Dashboard"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime$5.jsxs)("a", {
					href: "/",
					className: "flex items-center gap-2 min-h-[48px] px-3 rounded-xl text-sm font-semibold text-neutral-600 dark:text-neutral-300 border-t border-neutral-100 dark:border-neutral-800 mt-2 pt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime$5.jsx)(ArrowLeft, { className: "w-4 h-4" }), t("nav.backStarline")]
				})
			]
		})]
	});
}
var import_react$5, import_jsx_runtime$5;
var init_Navbar = __esmMin((() => {
	import_react$5 = /* @__PURE__ */ __toESM(require_react());
	init_dist();
	init_lucide_react();
	init_AuthContext();
	init_LanguageContext();
	import_jsx_runtime$5 = require_jsx_runtime();
}));
// quiz-arena-src/src/components/Footer.tsx
function Footer() {
	const { t } = useLanguage();
	return /* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("footer", {
		className: "border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141414] mt-12",
		children: /* @__PURE__ */ (0, import_jsx_runtime$4.jsxs)("div", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 py-10",
			children: [/* @__PURE__ */ (0, import_jsx_runtime$4.jsxs)("div", {
				className: "grid grid-cols-1 md:grid-cols-4 gap-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime$4.jsxs)("div", {
						className: "md:col-span-1 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime$4.jsxs)("div", {
								className: "font-display font-extrabold text-lg text-[#1A1A1A] dark:text-white",
								children: ["QUIZ ", /* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("span", {
									className: "text-[#B84B06] dark:text-[#FB923C]",
									children: "ARENA"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("p", {
								className: "text-sm text-neutral-700 dark:text-neutral-300",
								children: t("footer.tagline")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$4.jsxs)("div", {
								className: "inline-flex items-start gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-2.5 text-xs text-emerald-900 dark:text-emerald-200 font-medium",
								children: [/* @__PURE__ */ (0, import_jsx_runtime$4.jsx)(ShieldCheck, { className: "w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("span", { children: t("footer.privacy") })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime$4.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("h3", {
						className: "text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-2",
						children: t("hub.arenasHeading")
					}), /* @__PURE__ */ (0, import_jsx_runtime$4.jsxs)("ul", {
						className: "space-y-1 text-sm font-medium text-neutral-700 dark:text-neutral-300",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime$4.jsx)(Link, {
								to: "/education",
								className: "inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]",
								children: "Education Arena (Class 5–10)"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime$4.jsx)(Link, {
								to: "/resort-hotel",
								className: "inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]",
								children: "Resort & Hotel Arena"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime$4.jsx)(Link, {
								to: "/agro-tourism",
								className: "inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]",
								children: "Agro Tourism Arena"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime$4.jsx)(Link, {
								to: "/adventure-park",
								className: "inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]",
								children: "Adventure Park Arena"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime$4.jsx)(Link, {
								to: "/general-knowledge",
								className: "inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]",
								children: "General Knowledge Arena"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime$4.jsx)(Link, {
								to: "/fun-entertainment",
								className: "inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]",
								children: "Fun & Entertainment"
							}) })
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime$4.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("h3", {
						className: "text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-2",
						children: t("hub.modesHeading")
					}), /* @__PURE__ */ (0, import_jsx_runtime$4.jsxs)("ul", {
						className: "space-y-1 text-sm font-medium text-neutral-700 dark:text-neutral-300",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime$4.jsx)(Link, {
								to: "/multiplayer",
								className: "inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]",
								children: t("nav.multiplayer")
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime$4.jsx)(Link, {
								to: "/tournaments",
								className: "inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]",
								children: t("nav.tournaments")
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime$4.jsx)(Link, {
								to: "/venues",
								className: "inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]",
								children: t("nav.venues")
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime$4.jsx)(Link, {
								to: "/leaderboard",
								className: "inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]",
								children: t("nav.leaderboard")
							}) })
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime$4.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("h3", {
						className: "text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-2",
						children: "Starline Adventures"
					}), /* @__PURE__ */ (0, import_jsx_runtime$4.jsxs)("ul", {
						className: "space-y-1 text-sm font-medium text-neutral-700 dark:text-neutral-300",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime$4.jsx)(Link, {
								to: "/profile",
								className: "inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]",
								children: "Player Profile & Badges"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime$4.jsx)(Link, {
								to: "/admin",
								className: "inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]",
								children: "Admin & Venue Console"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("a", {
								href: "/",
								className: "inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]",
								children: "Starline Adventures Home"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("a", {
								href: "/contact.html",
								className: "inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74] font-bold text-[#B84B06] dark:text-[#FB923C]",
								children: t("result.ctaBtn")
							}) })
						]
					})] })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime$4.jsxs)("div", {
				className: "mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-neutral-600 dark:text-neutral-400",
				children: [/* @__PURE__ */ (0, import_jsx_runtime$4.jsxs)("span", { children: [
					"© ",
					(/* @__PURE__ */ new Date()).getFullYear(),
					" Starline Adventures Pvt Ltd, Nagpur. All rights reserved."
				] }), /* @__PURE__ */ (0, import_jsx_runtime$4.jsx)("span", { children: "Adventure safety quizzes provide general awareness only and do not replace professional training or operator briefings." })]
			})]
		})
	});
}
var import_jsx_runtime$4;
var init_Footer = __esmMin((() => {
	require_react();
	init_dist();
	init_lucide_react();
	init_LanguageContext();
	import_jsx_runtime$4 = require_jsx_runtime();
}));
// quiz-arena-src/src/components/CategoryIcon.tsx
function CategoryIcon({ iconName, className = "w-6 h-6" }) {
	switch (iconName) {
		case "GraduationCap": return /* @__PURE__ */ (0, import_jsx_runtime$3.jsx)(GraduationCap, { className });
		case "Hotel": return /* @__PURE__ */ (0, import_jsx_runtime$3.jsx)(Hotel, { className });
		case "Sprout": return /* @__PURE__ */ (0, import_jsx_runtime$3.jsx)(Sprout, { className });
		case "Compass": return /* @__PURE__ */ (0, import_jsx_runtime$3.jsx)(Compass, { className });
		case "Globe": return /* @__PURE__ */ (0, import_jsx_runtime$3.jsx)(Globe, { className });
		case "Gamepad2": return /* @__PURE__ */ (0, import_jsx_runtime$3.jsx)(Gamepad2, { className });
		case "Trophy": return /* @__PURE__ */ (0, import_jsx_runtime$3.jsx)(Trophy, { className });
		case "Brain": return /* @__PURE__ */ (0, import_jsx_runtime$3.jsx)(Brain, { className });
		case "Mountain": return /* @__PURE__ */ (0, import_jsx_runtime$3.jsx)(Mountain, { className });
		case "Cpu": return /* @__PURE__ */ (0, import_jsx_runtime$3.jsx)(Cpu, { className });
		case "QrCode": return /* @__PURE__ */ (0, import_jsx_runtime$3.jsx)(QrCode, { className });
		case "Users": return /* @__PURE__ */ (0, import_jsx_runtime$3.jsx)(Users, { className });
		default: return /* @__PURE__ */ (0, import_jsx_runtime$3.jsx)(Sparkles, { className });
	}
}
var import_jsx_runtime$3;
var init_CategoryIcon = __esmMin((() => {
	require_react();
	init_lucide_react();
	import_jsx_runtime$3 = require_jsx_runtime();
}));
// quiz-arena-src/src/pages/HubPage.tsx
function HubPage() {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const { user, profile, getIdToken } = useAuth();
	const { playClick } = useSound();
	const { t } = useLanguage();
	const [catalog, setCatalog] = (0, import_react$2.useState)(null);
	const [topPlayers, setTopPlayers] = (0, import_react$2.useState)([]);
	const [loading, setLoading] = (0, import_react$2.useState)(true);
	const [loadError, setLoadError] = (0, import_react$2.useState)(null);
	const [quickArena, setQuickArena] = (0, import_react$2.useState)("fun-entertainment");
	const [launchingQuick, setLaunchingQuick] = (0, import_react$2.useState)(false);
	const [quickError, setQuickError] = (0, import_react$2.useState)(null);
	const venueParam = searchParams.get("venue");
	const loadHubData = (0, import_react$2.useCallback)(async () => {
		setLoading(true);
		setLoadError(null);
		try {
			const [catRes, lbRes, fsLb] = await Promise.all([
				fetchCatalog(),
				fetchLeaderboard({
					period: "all-time",
					classLevel: "all"
				}).catch(() => ({ entries: [] })),
				fetchFirestoreLeaderboard(10).catch(() => [])
			]);
			setCatalog(catRes);
			const mergedMap = /* @__PURE__ */ new Map();
			for (const e of [...lbRes.entries || [], ...fsLb]) {
				const prev = mergedMap.get(e.uid);
				if (!prev || e.totalPoints > prev.totalPoints) mergedMap.set(e.uid, e);
			}
			const ranked = Array.from(mergedMap.values()).sort((a, b) => b.points - a.points || b.bestScore - a.bestScore).slice(0, 6).map((e, idx) => ({
				...e,
				rank: idx + 1
			}));
			setTopPlayers(ranked);
		} catch (err) {
			setLoadError(err instanceof Error ? err.message : t("hub.loadError"));
		} finally {
			setLoading(false);
		}
	}, [t]);
	(0, import_react$2.useEffect)(() => {
		document.title = "Quiz Arena – Starline Adventures | Learn. Play. Explore. Win.";
		loadHubData();
	}, [loadHubData]);
	(0, import_react$2.useEffect)(() => {
		if (!venueParam) return;
		const venues = catalog?.venues || [];
		const target = resolveVenueTarget(venueParam, venues);
		const isKnownBuiltIn = Boolean(target.venue) || [
			"resort1",
			"resort",
			"agro1",
			"agro",
			"park1",
			"adventure1",
			"school1",
			"school"
		].includes(venueParam.trim().toLowerCase());
		if (catalog || isKnownBuiltIn) navigate(`/${target.categorySlug}?venue=${encodeURIComponent(target.venueId)}`, { replace: true });
	}, [
		venueParam,
		catalog,
		navigate
	]);
	const handleQuickPlay = async (arenaOverride) => {
		playClick();
		setLaunchingQuick(true);
		setQuickError(null);
		const chosenArena = arenaOverride || quickArena || "fun-entertainment";
		try {
			const token = user ? await getIdToken() : null;
			const session = await startQuiz({
				category: chosenArena,
				classLevel: chosenArena === "education" ? profile?.selectedClass || 8 : void 0,
				mode: "timed",
				count: 10
			}, token);
			try {
				sessionStorage.setItem("starline_active_quiz", JSON.stringify(session));
			} catch {}
			navigate("/play", { state: { session } });
		} catch (err) {
			setQuickError(err instanceof Error ? err.message : t("hub.loadError"));
		} finally {
			setLaunchingQuick(false);
		}
	};
	if (venueParam) return /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
		className: "max-w-lg mx-auto py-16 text-center space-y-4",
		role: "status",
		"aria-live": "polite",
		children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", { className: "w-12 h-12 rounded-full border-4 border-[#B84B06] border-t-transparent animate-spin mx-auto" }), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("p", {
			className: "font-display text-lg font-bold text-[#1A1A1A] dark:text-white",
			children: t("common.loading")
		})]
	});
	const categories = catalog?.categories || [];
	const eduClasses = catalog?.educationClasses || [];
	const venues = catalog?.venues || [];
	const gameModes = catalog?.gameModes || [];
	const tournaments = (catalog?.tournaments || []).slice(0, 2);
	return /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
		className: "space-y-10 sm:space-y-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("section", {
				className: "relative overflow-hidden rounded-3xl bg-[#1A1A1A] text-white p-5 sm:p-10 border border-neutral-800 shadow-lg",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", { className: "absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#E8771F]/20 blur-3xl pointer-events-none" }),
					/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", { className: "absolute -left-24 -bottom-24 w-72 h-72 rounded-full bg-[#FF4500]/15 blur-3xl pointer-events-none" }),
					/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
						className: "relative grid grid-cols-1 lg:grid-cols-12 gap-7 items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
							className: "lg:col-span-8 space-y-4 sm:space-y-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
									className: "text-xs font-bold uppercase tracking-[0.16em] text-[#FDBA74]",
									children: t("hub.badge")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("h1", {
									className: "font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.1]",
									children: [
										t("hub.titlePrefix"),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("span", {
											className: "text-[#FB923C]",
											children: t("hub.titleHighlight")
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("p", {
									className: "text-sm sm:text-lg text-neutral-200 max-w-2xl leading-relaxed",
									children: t("hub.subtitle", { count: (catalog?.totalQuestions || 1100).toLocaleString() })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
									className: "space-y-2 pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
										className: "text-xs font-semibold text-neutral-300",
										children: t("hub.quickPickLabel")
									}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
										className: "flex flex-wrap gap-2",
										children: (categories.length > 0 ? categories.map((c) => ({
											id: c.id,
											label: c.name.replace(" Arena", "")
										})) : QUICK_ARENA_FALLBACKS).map((item) => {
											const active = quickArena === item.id;
											return /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("button", {
												type: "button",
												onClick: () => {
													playClick();
													setQuickArena(item.id);
												},
												className: `min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${active ? "bg-[#FFEBD6] text-[#1A1A1A] border-[#FFEBD6]" : "bg-white/10 text-neutral-100 border-white/20 hover:border-[#FB923C]"}`,
												children: item.label
											}, item.id);
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
									className: "flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("button", {
										type: "button",
										disabled: launchingQuick,
										onClick: () => void handleQuickPlay(),
										className: "w-full sm:w-auto min-h-[56px] inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-2xl bg-[#E8771F] hover:bg-[#FF5A1F] text-[#1A1A1A] font-display font-extrabold text-lg transition-transform active:scale-[0.99] shadow-lg cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(Play, { className: "w-5 h-5 fill-current" }), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("span", { children: launchingQuick ? t("hub.startingQuick") : t("hub.playNow") })]
									}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)(Link, {
											to: "/multiplayer",
											onClick: () => playClick(),
											className: "min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-colors border border-white/20",
											children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(Radio, { className: "w-4 h-4 text-[#FDBA74]" }), t("hub.joinMultiplayer")]
										}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)(Link, {
											to: "/venues",
											onClick: () => playClick(),
											className: "min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#FDBA74] hover:text-white font-semibold text-sm border border-white/15",
											children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(QrCode, { className: "w-4 h-4" }), t("hub.qrMode")]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2 text-xs text-emerald-300 font-medium pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(ShieldCheck, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("span", { children: [
										t("hub.quickPlayHint"),
										" · ",
										t("hub.privacyBanner")
									] })]
								}),
								quickError && /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
									role: "alert",
									className: "p-3 rounded-xl bg-red-950/70 border border-red-400/50 text-xs text-red-100 flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("span", { children: quickError }), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("button", {
										type: "button",
										onClick: () => void handleQuickPlay(),
										className: "min-h-[40px] px-3 py-1 rounded-lg bg-white text-[#1A1A1A] font-bold shrink-0 cursor-pointer",
										children: t("common.retry")
									})]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
							className: "lg:col-span-4 grid grid-cols-2 gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
									className: "rounded-2xl bg-white/10 border border-white/15 p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
											className: "text-xs font-semibold text-neutral-300",
											children: "Verified Bank"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
											className: "mt-1 font-mono text-2xl sm:text-3xl font-bold text-[#FB923C] tabular-nums",
											children: catalog?.totalQuestions || 1100
										}),
										/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
											className: "mt-1 text-xs text-neutral-200",
											children: t("hub.questionsCount", { count: "" }).trim()
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
									className: "rounded-2xl bg-white/10 border border-white/15 p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
											className: "text-xs font-semibold text-neutral-300",
											children: "Gaming Zones"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
											className: "mt-1 font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums",
											children: categories.length || 6
										}),
										/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
											className: "mt-1 text-xs text-neutral-200",
											children: "Ages 5–13 & Family"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
									className: "rounded-2xl bg-white/10 border border-white/15 p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
											className: "text-xs font-semibold text-neutral-300",
											children: "Daily Challenge"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
											className: "mt-1 font-mono text-lg sm:text-xl font-bold text-emerald-300 tabular-nums",
											children: catalog?.dailyDateKey || "IST Live"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
											className: "mt-1 text-xs text-neutral-200",
											children: profile?.dailyStreak ? `${profile.dailyStreak}-Day Streak` : "Midnight IST"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
									className: "rounded-2xl bg-white/10 border border-white/15 p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
											className: "text-xs font-semibold text-neutral-300",
											children: "Your Points"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
											className: "mt-1 font-mono text-2xl sm:text-3xl font-bold text-[#FDBA74] tabular-nums",
											children: profile?.totalPoints ?? 0
										}),
										/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
											className: "mt-1 text-xs text-neutral-200",
											children: [profile?.quizzesCompleted ?? 0, " Games"]
										})
									]
								})
							]
						})]
					})
				]
			}),
			loadError && /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
				role: "alert",
				className: "rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(CircleExclamationPoint, { className: "w-6 h-6 text-red-600 dark:text-red-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("p", {
						className: "font-display font-bold text-base text-red-900 dark:text-red-100",
						children: t("hub.loadError")
					}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("p", {
						className: "text-xs text-red-700 dark:text-red-300 mt-0.5",
						children: loadError
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("button", {
					type: "button",
					onClick: () => void loadHubData(),
					className: "min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-sm font-bold cursor-pointer shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(RefreshCw, { className: "w-4 h-4" }), t("hub.retry")]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("section", {
				"aria-labelledby": "arenas-heading",
				children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
					className: "flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("h2", {
						id: "arenas-heading",
						className: "font-display text-2xl sm:text-3xl font-bold text-[#1A1A1A] dark:text-white",
						children: t("hub.arenasHeading")
					}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("p", {
						className: "text-sm text-neutral-700 dark:text-neutral-300 mt-1",
						children: t("hub.arenasSub")
					})] }), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)(Link, {
						to: "/leaderboard",
						className: "min-h-[48px] text-sm font-bold text-[#B84B06] dark:text-[#FB923C] hover:underline inline-flex items-center gap-1",
						children: [t("hub.fullLeaderboard"), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(ArrowRight, { className: "w-4 h-4" })]
					})]
				}), loading ? /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
					className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5",
					children: Array.from({ length: 6 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", { className: "h-72 rounded-2xl bg-neutral-200/70 dark:bg-neutral-800/60 animate-pulse" }, i))
				}) : /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
					className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5",
					children: categories.map((cat) => {
						const shortDescKey = `arena.short.${cat.id}`;
						const translatedShort = t(shortDescKey);
						const shortDesc = translatedShort !== shortDescKey ? translatedShort : cat.description;
						return /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)(Link, {
							to: `/${cat.slug}`,
							onClick: () => playClick(),
							"aria-label": `${cat.name} — ${t("hub.questionsCount", { count: cat.questionCount })}`,
							className: `group rounded-2xl border-2 overflow-hidden transition-all flex flex-col justify-between bg-white dark:bg-[#222222] ${cat.published ? "border-neutral-200 dark:border-neutral-800 hover:border-[#B84B06] dark:hover:border-[#FB923C] hover:shadow-md" : "border-neutral-200 dark:border-neutral-800 opacity-65"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", { children: [cat.heroImage && /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
								className: "aspect-video w-full overflow-hidden relative bg-neutral-900",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("img", {
										src: cat.heroImage,
										alt: cat.heroImageAlt || `${cat.name} – Quiz Arena`,
										loading: "lazy",
										decoding: "async",
										referrerPolicy: "no-referrer",
										onError: (e) => {
											const img = e.currentTarget;
											if (img.dataset.fallbackApplied === "true") return;
											img.dataset.fallbackApplied = "true";
											if (cat.fallbackImage) img.src = cat.fallbackImage;
										},
										className: "w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-300"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", { className: "absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10 pointer-events-none" }),
									/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
										className: "absolute bottom-3 left-4 right-4 flex items-center justify-between text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
											className: "w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg border-2 border-white/25",
											style: { backgroundColor: cat.accentColor || "#B84B06" },
											children: /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(CategoryIcon, {
												iconName: cat.icon,
												className: "w-7 h-7"
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("span", {
											className: "font-mono text-xs font-bold bg-black/75 px-3 py-1.5 rounded-lg tabular-nums border border-white/15",
											children: t("hub.questionsCount", { count: cat.questionCount })
										})]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
								className: "p-5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
										className: "text-xs font-bold text-[#B84B06] dark:text-[#FDBA74]",
										children: cat.tagline
									}),
									/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("h3", {
										className: "mt-1 font-display text-xl font-bold text-[#1A1A1A] dark:text-white group-hover:text-[#B84B06] dark:group-hover:text-[#FDBA74] transition-colors",
										children: cat.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("p", {
										className: "mt-1.5 text-sm text-neutral-700 dark:text-neutral-200 leading-relaxed",
										children: shortDesc
									})
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
								className: "px-5 min-h-[52px] border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-sm font-bold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("span", {
									className: "text-xs font-medium text-neutral-600 dark:text-neutral-300 truncate max-w-[180px]",
									children: cat.subtopics.slice(0, 2).join(" · ")
								}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("span", {
									className: "text-[#B84B06] dark:text-[#FB923C] inline-flex items-center gap-1.5 shrink-0",
									children: [cat.published ? t("hub.enterArena") : t("hub.paused"), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(ArrowRight, { className: "w-4 h-4 group-hover:translate-x-0.5 transition-transform" })]
								})]
							})]
						}, cat.id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("section", {
				className: "rounded-3xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
					className: "flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("h2", {
						className: "font-display text-2xl font-bold text-[#1A1A1A] dark:text-white",
						children: t("hub.modesHeading")
					}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("p", {
						className: "text-sm text-neutral-700 dark:text-neutral-300 mt-1",
						children: "Practice, Timed, 12s Rapid Fire, Picture Quizzes, Family pass-and-play & Live Multiplayer."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)(Link, {
						to: "/tournaments",
						className: "min-h-[48px] text-sm font-bold text-[#B84B06] dark:text-[#FB923C] hover:underline inline-flex items-center gap-1",
						children: [t("nav.tournaments"), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(ArrowRight, { className: "w-4 h-4" })]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
					children: gameModes.map((gm) => {
						const target = gm.id === "multiplayer" ? "/multiplayer" : gm.id === "tournament" ? "/tournaments" : gm.id === "full" ? "/education" : `/fun-entertainment?mode=${gm.id}`;
						return /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)(Link, {
							to: target,
							className: "min-h-[120px] rounded-2xl border border-neutral-200 dark:border-neutral-800 hover:border-[#B84B06] dark:hover:border-[#FB923C] p-4 transition-colors flex flex-col justify-between bg-neutral-50/80 dark:bg-[#1A1A1A]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("span", {
									className: "font-display font-bold text-base text-[#1A1A1A] dark:text-white",
									children: gm.name
								}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("span", {
									className: "font-mono text-xs font-bold text-[#B84B06] dark:text-[#FB923C] tabular-nums",
									children: gm.timed ? `${gm.defaultSecondsPerQuestion}s/Q` : "Untimed"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("p", {
								className: "mt-1.5 text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed",
								children: gm.description
							})] }), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
								className: "mt-3 text-xs font-bold text-[#B84B06] dark:text-[#FB923C] inline-flex items-center gap-1",
								children: [
									t("hub.playNow"),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(ArrowRight, { className: "w-3.5 h-3.5" })
								]
							})]
						}, gm.id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("section", {
				className: "rounded-3xl bg-[#FFEBD6]/65 dark:bg-[#222222] border border-[#E8771F]/30 dark:border-neutral-800 p-5 sm:p-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
					className: "flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
							className: "inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9A3D04] dark:text-[#FDBA74]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(BookOpen, { className: "w-4 h-4" }), "Maharashtra State Board · CBSE Ready"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("h2", {
							className: "font-display text-2xl font-bold text-[#1A1A1A] dark:text-white mt-1",
							children: t("hub.eduHeading")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("p", {
							className: "text-sm text-neutral-800 dark:text-neutral-300 mt-1",
							children: t("hub.eduSub")
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)(Link, {
						to: "/education",
						className: "min-h-[48px] inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1A1A1A] dark:bg-[#B84B06] text-white text-sm font-bold hover:bg-[#B84B06] transition-colors shrink-0 self-start",
						children: [t("hub.enterArena"), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(ArrowRight, { className: "w-4 h-4" })]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
					className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3",
					children: (eduClasses.length > 0 ? eduClasses : [
						5,
						6,
						7,
						8,
						9,
						10
					].map((cls) => ({
						classLevel: cls,
						label: `Class ${cls}`,
						totalQuestions: 100,
						published: true,
						subjects: {}
					}))).map((item) => /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)(Link, {
						to: `/education?class=${item.classLevel}`,
						className: "min-h-[88px] rounded-2xl bg-white dark:bg-[#1A1A1A] border border-neutral-200 dark:border-neutral-800 hover:border-[#B84B06] p-4 transition-all group flex flex-col justify-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
							className: "font-display text-lg font-extrabold text-[#1A1A1A] dark:text-white group-hover:text-[#B84B06] dark:group-hover:text-[#FDBA74]",
							children: item.label
						}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
							className: "mt-1 font-mono text-xs font-bold text-[#B84B06] dark:text-[#FB923C] tabular-nums",
							children: t("hub.questionsCount", { count: item.totalQuestions })
						})]
					}, item.classLevel))
				})]
			}),
			venues.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("section", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
					className: "flex flex-col sm:flex-row sm:items-end justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
						className: "text-xs font-bold uppercase tracking-wider text-[#B84B06] dark:text-[#FDBA74] flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(QrCode, { className: "w-4 h-4" }), t("hub.qrMode")]
					}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("h2", {
						className: "font-display text-2xl font-bold text-[#1A1A1A] dark:text-white mt-1",
						children: t("hub.venuesHeading")
					})] }), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)(Link, {
						to: "/venues",
						className: "min-h-[48px] text-sm font-bold text-[#B84B06] dark:text-[#FB923C] hover:underline inline-flex items-center gap-1",
						children: [
							t("nav.venues"),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(ArrowRight, { className: "w-4 h-4" })
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4",
					children: venues.map((v) => /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)(Link, {
						to: `/venue/${v.slug}`,
						className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 hover:border-[#B84B06] p-5 transition-all flex flex-col justify-between gap-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("img", {
									src: v.logoUrl,
									alt: v.name,
									loading: "lazy",
									decoding: "async",
									referrerPolicy: "no-referrer",
									className: "w-12 h-12 rounded-xl object-cover border border-neutral-200 dark:border-neutral-700 shrink-0"
								}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
										className: "text-[11px] font-bold uppercase tracking-wider text-[#B84B06] dark:text-[#FDBA74]",
										children: v.type.replace("-", " ")
									}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("h3", {
										className: "font-display font-bold text-base text-[#1A1A1A] dark:text-white truncate",
										children: v.name
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
								className: "text-xs text-neutral-600 dark:text-neutral-300 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(MapPin, { className: "w-3.5 h-3.5 shrink-0 text-[#B84B06] dark:text-[#FB923C]" }), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("span", {
									className: "truncate",
									children: v.location
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
								className: "text-xs font-bold text-[#B84B06] dark:text-[#FB923C] flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-neutral-800",
								children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("span", { children: t("hub.openPortal") }), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(ArrowRight, { className: "w-4 h-4" })]
							})
						]
					}, v.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("section", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
					className: "lg:col-span-7 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
						className: "flex items-center justify-between mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(Trophy, { className: "w-5 h-5 text-[#B84B06] dark:text-[#FB923C]" }), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("h2", {
								className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white",
								children: t("hub.champions")
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)(Link, {
							to: "/leaderboard",
							className: "min-h-[44px] inline-flex items-center text-xs font-bold text-[#B84B06] dark:text-[#FB923C] hover:underline",
							children: [t("hub.fullLeaderboard"), " →"]
						})]
					}), topPlayers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
						className: "py-8 text-center rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-dashed border-neutral-200 dark:border-neutral-800 px-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(Users, { className: "w-8 h-8 text-[#B84B06] dark:text-[#FB923C] mx-auto mb-2" }),
							/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("p", {
								className: "text-sm font-semibold text-[#1A1A1A] dark:text-white",
								children: "Be the First Verified Champion"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("p", {
								className: "text-xs text-neutral-600 dark:text-neutral-300 mt-1",
								children: "Complete any quiz or multiplayer match to record verified points on the live board."
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
						className: "divide-y divide-neutral-100 dark:divide-neutral-800",
						children: topPlayers.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
							className: "py-3 flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
								className: "flex items-center gap-3 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("span", {
									className: `w-8 h-8 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${entry.rank === 1 ? "bg-[#B84B06] text-white" : "bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200"}`,
									children: ["#", entry.rank]
								}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
										className: "text-sm font-semibold text-[#1A1A1A] dark:text-white truncate",
										children: entry.displayName
									}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
										className: "text-xs text-neutral-600 dark:text-neutral-400 truncate",
										children: [
											entry.schoolName ? `${entry.schoolName} · ` : "",
											"Class ",
											entry.selectedClass,
											" · ",
											entry.quizzesCompleted,
											" quizzes"
										]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
								className: "font-mono text-sm font-bold text-[#B84B06] dark:text-[#FB923C] tabular-nums shrink-0",
								children: [entry.points, " pts"]
							})]
						}, entry.uid))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
					className: "lg:col-span-5 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 flex flex-col justify-between space-y-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
							className: "flex items-center justify-between mb-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(Flame, { className: "w-5 h-5 text-[#B84B06] dark:text-[#FB923C]" }), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("h2", {
									className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white",
									children: t("hub.tournamentsTitle")
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)(Link, {
								to: "/tournaments",
								className: "min-h-[44px] inline-flex items-center text-xs font-bold text-[#B84B06] dark:text-[#FB923C] hover:underline",
								children: [t("nav.tournaments"), " →"]
							})]
						}),
						tournaments.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
							className: "space-y-2.5 mb-4",
							children: tournaments.map((tour) => /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)(Link, {
								to: "/tournaments",
								className: "block p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-[#B84B06] transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("div", {
									className: "flex items-center justify-between text-xs font-bold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("span", {
										className: "text-[#B84B06] dark:text-[#FB923C] uppercase",
										children: tour.status
									}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("span", {
										className: "font-mono text-neutral-600 dark:text-neutral-300 tabular-nums",
										children: [tour.questionCount, " Qs"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("div", {
									className: "font-display font-bold text-sm text-[#1A1A1A] dark:text-white mt-0.5",
									children: tour.title
								})]
							}, tour.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("ul", {
							className: "space-y-2.5 text-xs text-neutral-700 dark:text-neutral-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("li", {
								className: "flex items-start gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(CircleCheck, { className: "w-4 h-4 text-[#B84B06] dark:text-[#FB923C] mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("span", { children: "Server-locked sessions & WebSocket timing prevent score tampering." })]
							}), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)("li", {
								className: "flex items-start gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(Calendar, { className: "w-4 h-4 text-[#B84B06] dark:text-[#FB923C] mt-0.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime$2.jsx)("span", { children: "Build Daily IST Streaks and earn 8 verified achievement badges." })]
							})]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime$2.jsxs)(Link, {
						to: "/profile",
						className: "w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-[#B84B06] text-[#B84B06] dark:border-[#FB923C] dark:text-[#FB923C] hover:bg-[#B84B06] hover:text-white dark:hover:bg-[#FB923C] dark:hover:text-[#1A1A1A] font-bold text-sm transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime$2.jsx)(Award, { className: "w-4 h-4" }), user ? "View My Badges & Streaks" : t("nav.signIn")]
					})]
				})]
			})
		]
	});
}
var import_react$2, import_jsx_runtime$2, QUICK_ARENA_FALLBACKS;
var init_HubPage = __esmMin((() => {
	import_react$2 = /* @__PURE__ */ __toESM(require_react());
	init_dist();
	init_lucide_react();
	init_quizApi();
	init_firestoreQuizStore();
	init_CategoryIcon();
	init_AuthContext();
	init_SoundContext();
	init_LanguageContext();
	import_jsx_runtime$2 = require_jsx_runtime();
	QUICK_ARENA_FALLBACKS = [
		{
			id: "fun-entertainment",
			label: "Fun & Games"
		},
		{
			id: "general-knowledge",
			label: "General Knowledge"
		},
		{
			id: "adventure-park",
			label: "Adventure Park"
		},
		{
			id: "agro-tourism",
			label: "Agro Tourism"
		},
		{
			id: "resort-hotel",
			label: "Resort & Hotel"
		},
		{
			id: "education",
			label: "Class 5–10"
		}
	];
}));
// \0vite/preload-helper.js
var scriptRel, assetsURL, seen, failedCssLinks, isCssPreloadUrl, preloadOnce, __vitePreload;
var init_preload_helper = __esmMin((() => {
	scriptRel = "modulepreload";
	assetsURL = function(dep) {
		return "/quiz-arena/" + dep;
	};
	seen = {};
	failedCssLinks = {};
	isCssPreloadUrl = function isCssPreloadUrl(url) {
		return url.pathname.endsWith(".css");
	};
	preloadOnce = function preloadOnce(seen, href, preload) {
		if (href in seen) return seen[href];
		const promise = preload();
		if (!promise) {
			seen[href] = void 0;
			return;
		}
		const preloadPromise = promise.then(() => {
			seen[href] = void 0;
		}, (err) => {
			delete seen[href];
			throw err;
		});
		seen[href] = preloadPromise;
		return preloadPromise;
	};
	__vitePreload = function preload(baseModule, deps, importerUrl) {
		let promise = Promise.resolve();
		if (deps && deps.length > 0) {
			let preloadedHrefs;
			const cspNonceMeta = document.querySelector("meta[property=csp-nonce]");
			const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
			function allSettled(promises) {
				return Promise.all(promises.map((p) => Promise.resolve(p).then((value) => ({
					status: "fulfilled",
					value
				}), (reason) => ({
					status: "rejected",
					reason
				}))));
			}
			function importMetaResolve(specifier) {
				if (import.meta.resolve) return new URL(import.meta.resolve(specifier));
				return new URL(
					specifier,
					/** #__KEEP__ */
					import.meta.url
				);
			}
			promise = allSettled(deps.map((depString) => {
				depString = assetsURL(depString, importerUrl);
				const dep = importMetaResolve(depString);
				const isCss = isCssPreloadUrl(dep);
				return preloadOnce(seen, dep.href, () => {
					if (preloadedHrefs === void 0) {
						preloadedHrefs = {
							all: /* @__PURE__ */ new Set(),
							styles: /* @__PURE__ */ new Set()
						};
						const links = document.getElementsByTagName("link");
						for (let i = links.length - 1; i >= 0; i--) {
							const link = links[i];
							preloadedHrefs.all.add(link.href);
							if (link.rel === "stylesheet") preloadedHrefs.styles.add(link.href);
						}
					}
					const preloadedHrefSet = isCss ? preloadedHrefs.styles : preloadedHrefs.all;
					const failedCssLink = isCss ? failedCssLinks[dep.href] : void 0;
					if (!failedCssLink && preloadedHrefSet.has(dep.href)) return;
					const link = document.createElement("link");
					link.rel = isCss ? "stylesheet" : scriptRel;
					if (!isCss) link.as = "script";
					link.crossOrigin = "";
					link.href = dep.href;
					if (cspNonce) link.setAttribute("nonce", cspNonce);
					if (failedCssLink) delete failedCssLinks[dep.href];
					if (failedCssLink?.isConnected) failedCssLink.replaceWith(link);
					else document.head.appendChild(link);
					if (isCss) return new Promise((res, rej) => {
						const handleSettle = (e) => {
							link.removeEventListener("load", handleSettle);
							link.removeEventListener("error", handleSettle);
							if (e.type === "error") {
								failedCssLinks[dep.href] = link;
								rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`));
							} else res(e);
						};
						link.addEventListener("load", handleSettle);
						link.addEventListener("error", handleSettle);
					});
				});
			}).filter((p) => p !== void 0));
		}
		function handlePreloadError(err) {
			const e = new Event("vite:preloadError", { cancelable: true });
			e.payload = err;
			window.dispatchEvent(e);
			if (!e.defaultPrevented) throw err;
		}
		return promise.then((res) => {
			for (const item of res || []) {
				if (item.status !== "rejected") continue;
				handlePreloadError(item.reason);
			}
			return baseModule().catch(handlePreloadError);
		});
	};
}));
// quiz-arena-src/src/App.tsx
function PageSkeleton() {
	const { t } = useLanguage();
	return /* @__PURE__ */ (0, import_jsx_runtime$1.jsxs)("div", {
		className: "max-w-4xl mx-auto py-8 space-y-5",
		role: "status",
		"aria-live": "polite",
		"aria-label": t("common.loading"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)("div", { className: "h-44 rounded-3xl bg-neutral-200/70 dark:bg-neutral-800/70 animate-pulse" }),
			/* @__PURE__ */ (0, import_jsx_runtime$1.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)("div", { className: "h-32 rounded-2xl bg-neutral-200/60 dark:bg-neutral-800/60 animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)("div", { className: "h-32 rounded-2xl bg-neutral-200/60 dark:bg-neutral-800/60 animate-pulse" })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)("p", {
				className: "sr-only",
				children: t("common.loading")
			})
		]
	});
}
function RequireAuth({ children }) {
	const { user, loading, authPending } = useAuth();
	const location = useLocation();
	if (loading || authPending) return /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(PageSkeleton, {});
	if (!user) {
		const targetPath = `${location.pathname}${location.search || ""}`;
		return /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Navigate, {
			to: "/login",
			state: { from: targetPath },
			replace: true
		});
	}
	return children;
}
function PublicAuthOnly({ children }) {
	const { user, loading, authPending } = useAuth();
	const location = useLocation();
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(PageSkeleton, {});
	if (user && !authPending) {
		const rawFrom = location.state?.from;
		const fromPath = typeof rawFrom === "string" && rawFrom.startsWith("/") && !AUTH_ROUTES.has(rawFrom.split("?")[0]) ? rawFrom : "/";
		return /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Navigate, {
			to: fromPath,
			replace: true
		});
	}
	return children;
}
function App() {
	return /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(ErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(LanguageProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(ThemeProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(SoundProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(BrowserRouter, {
		basename: "/quiz-arena",
		children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsxs)("div", {
			className: "min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-[#141414] text-[#1A1A1A] dark:text-white transition-colors overflow-x-clip",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Navbar, {}),
				/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)("main", {
					className: "flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-8",
					children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(import_react$1.Suspense, {
						fallback: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(PageSkeleton, {}),
						children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsxs)(Routes, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/login",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(PublicAuthOnly, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(ProfilePage, { initialTab: "login" }) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/signin",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(PublicAuthOnly, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(ProfilePage, { initialTab: "login" }) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/register",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(PublicAuthOnly, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(ProfilePage, { initialTab: "register" }) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/signup",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(PublicAuthOnly, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(ProfilePage, { initialTab: "register" }) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(HubPage, {}) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/education",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(CategoryPage, { categoryId: "education" }) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/resort-hotel",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(CategoryPage, { categoryId: "resort-hotel" }) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/agro-tourism",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(CategoryPage, { categoryId: "agro-tourism" }) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/adventure-park",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(CategoryPage, { categoryId: "adventure-park" }) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/general-knowledge",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(CategoryPage, { categoryId: "general-knowledge" }) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/fun-entertainment",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(CategoryPage, { categoryId: "fun-entertainment" }) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/sports-arena",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Navigate, {
									to: "/fun-entertainment",
									replace: true
								}) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/fun-brain-games",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Navigate, {
									to: "/fun-entertainment",
									replace: true
								}) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/nature-adventure",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Navigate, {
									to: "/adventure-park",
									replace: true
								}) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/technology-zone",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Navigate, {
									to: "/general-knowledge",
									replace: true
								}) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/play",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(QuizPlayPage, {}) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/result",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(ResultPage, {}) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/multiplayer",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(MultiplayerPage, {}) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/multiplayer/:code",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(MultiplayerPage, {}) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/tournaments",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(TournamentsPage, {}) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/venues",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(VenuesPage, {}) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/venue/:slug",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(VenuePlayPage, {}) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/leaderboard",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(LeaderboardPage, {}) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/profile",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(ProfilePage, {}) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "/admin",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(AdminPage, {}) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Route, {
								path: "*",
								element: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Navigate, {
									to: "/",
									replace: true
								}) })
							})
						] })
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)(Footer, {})
			]
		})
	}) }) }) }) }) });
}
var import_react$1, import_jsx_runtime$1, CategoryPage, QuizPlayPage, ResultPage, LeaderboardPage, ProfilePage, AdminPage, MultiplayerPage, TournamentsPage, VenuesPage, VenuePlayPage, AUTH_ROUTES, ErrorBoundary;
var init_App = __esmMin((() => {
	import_react$1 = /* @__PURE__ */ __toESM(require_react());
	init_dist();
	init_ThemeContext();
	init_SoundContext();
	init_AuthContext();
	init_LanguageContext();
	init_Navbar();
	init_Footer();
	init_HubPage();
	import_jsx_runtime$1 = require_jsx_runtime();
	init_preload_helper();
	CategoryPage = (0, import_react$1.lazy)(() => __vitePreload(() => import("./CategoryPage-EVbEutRP.js").then((m) => ({ default: m.CategoryPage })), __vite__mapDeps([0,1,2])));
	QuizPlayPage = (0, import_react$1.lazy)(() => __vitePreload(() => import("./QuizPlayPage-vIXu83Kz.js").then((m) => ({ default: m.QuizPlayPage })), __vite__mapDeps([3,1,2,4])));
	ResultPage = (0, import_react$1.lazy)(() => __vitePreload(() => import("./ResultPage-deuK9jZN.js").then((m) => ({ default: m.ResultPage })), __vite__mapDeps([5,1,2,4])));
	LeaderboardPage = (0, import_react$1.lazy)(() => __vitePreload(() => import("./LeaderboardPage-DUpQBwcQ.js").then((m) => ({ default: m.LeaderboardPage })), __vite__mapDeps([6,1,2])));
	ProfilePage = (0, import_react$1.lazy)(() => __vitePreload(() => import("./ProfilePage-DeFty9wM.js").then((m) => ({ default: m.ProfilePage })), __vite__mapDeps([7,1,2])));
	AdminPage = (0, import_react$1.lazy)(() => __vitePreload(() => import("./AdminPage-kRliSWy1.js").then((m) => ({ default: m.AdminPage })), __vite__mapDeps([8,1,2])));
	MultiplayerPage = (0, import_react$1.lazy)(() => __vitePreload(() => import("./MultiplayerPage-nIV0W-CJ.js").then((m) => ({ default: m.MultiplayerPage })), __vite__mapDeps([9,1,2,4])));
	TournamentsPage = (0, import_react$1.lazy)(() => __vitePreload(() => import("./TournamentsPage-DFekjJDk.js").then((m) => ({ default: m.TournamentsPage })), __vite__mapDeps([10,1,2])));
	VenuesPage = (0, import_react$1.lazy)(() => __vitePreload(() => import("./VenuesPage-CLnzjRpF.js").then((m) => ({ default: m.VenuesPage })), __vite__mapDeps([11,1,2])));
	VenuePlayPage = (0, import_react$1.lazy)(() => __vitePreload(() => import("./VenuePlayPage-Dy8ypEBd.js").then((m) => ({ default: m.VenuePlayPage })), __vite__mapDeps([12,1,2])));
	AUTH_ROUTES = /* @__PURE__ */ new Set([
		"/login",
		"/signin",
		"/register",
		"/signup"
	]);
	ErrorBoundary = class extends import_react$1.Component {
		constructor(props) {
			super(props);
			this.state = {
				hasError: false,
				message: ""
			};
		}
		static getDerivedStateFromError(error) {
			return {
				hasError: true,
				message: error?.message || "Unexpected application error."
			};
		}
		render() {
			if (this.state.hasError) return /* @__PURE__ */ (0, import_jsx_runtime$1.jsx)("div", {
				className: "min-h-screen flex items-center justify-center bg-[#FAFAFA] dark:bg-[#141414] px-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime$1.jsxs)("div", {
					className: "max-w-md w-full rounded-3xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8 text-center space-y-4 shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)("h1", {
							className: "font-display text-2xl font-extrabold text-[#1A1A1A] dark:text-white",
							children: "Something went wrong"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)("p", {
							className: "text-sm text-neutral-600 dark:text-neutral-300",
							children: "We hit a temporary issue while loading Quiz Arena. Please reload to continue."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime$1.jsx)("button", {
							type: "button",
							onClick: () => window.location.reload(),
							className: "min-h-[48px] px-6 py-2.5 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] text-white font-display font-bold text-sm cursor-pointer",
							children: "Reload Quiz Arena"
						})
					]
				})
			});
			return this.props.children;
		}
	};
}));
__esmMin((() => {}));
(/* @__PURE__ */ __commonJSMin((() => {
	var import_react = /* @__PURE__ */ __toESM(require_react());
	var import_client = /* @__PURE__ */ __toESM(require_client());
	init_App();
	var import_jsx_runtime = require_jsx_runtime();
	import_client.createRoot(document.getElementById("root")).render(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.StrictMode, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(App, {}) }));
})))();
export { init_pencil as $, init_award as $t, ShieldCheck as A, fetchMultiplayerRoom as An, Compass as At, RotateCcw as B, startQuiz as Bn, CircleCheck as Bt, init_trash as C, adminUpsertTournament as Cn, init_eye as Ct, init_sparkles as D, fetchAdminOverview as Dn, init_download as Dt, Sparkles as E, createMultiplayerRoom as En, Download as Et, init_settings as F, fetchVenues as Fn, init_circle_x as Ft, init_radio as G, init_chevron_down as Gt, RefreshCw as H, init_SoundContext as Hn, ChevronUp as Ht, Search as I, getQuizWsUrl as In, CircleMinus as It, Plus as J, Calendar as Jt, QrCode as K, ChartColumn as Kt, init_search as L, init_quizApi as Ln, init_circle_minus as Lt, Share2 as M, fetchTournaments as Mn, Clock as Mt, init_share_2 as N, fetchVenueDetail as Nn, init_clock as Nt, ShieldExclamationPoint as O, fetchCatalog as On, Copy as Ot, Settings as P, fetchVenueQr as Pn, CircleX as Pt, Pencil as Q, Award as Qt, Save as R, resolveBackendAssetUrl as Rn, CircleExclamationPoint as Rt, Trash as S, adminUploadMedia as Sn, Eye as St, init_star as T, checkAnswer as Tn, init_eye_off as Tt, init_refresh_cw as U, useSound as Un, init_chevron_up as Ut, init_rotate_ccw as V, submitQuiz as Vn, init_circle_check as Vt, Radio as W, ChevronDown as Wt, Play as X, BookOpen as Xt, init_plus as Y, init_calendar as Yt, init_play as Z, init_book_open as Zt, init_upload as _, adminImportQuestions as _n, init_image_off as _t, init_wifi as a, useLanguage as an, init_mail as at, TriangleExclamationPoint as b, adminUpdateQuestion as bn, Flame as bt, VolumeX as c, getFriendlyAuthError as cn, Lock as ct, init_volume_2 as d, init_firestoreQuizStore as dn, init_layers as dt, ArrowRight as en, Medal as et, Users as f, adminCreateQuestion as fn, KeyRound as ft, Upload as g, adminFetchMedia as gn, ImageOff as gt, init_user as h, adminDeleteVenue as hn, init_image as ht, Wifi as i, init_LanguageContext as in, Mail as it, init_shield_check as j, fetchOpenMultiplayerRooms as jn, init_compass as jt, init_shield_exclamation_point as k, fetchLeaderboard as kn, init_copy as kt, init_volume_x as l, init_authErrors as ln, init_lock as lt, User as m, adminDeleteTournament as mn, Image as mt, init_CategoryIcon as n, ArrowLeft as nn, MapPin as nt, WifiOff as o, init_AuthContext as on, LogOut as ot, init_users as p, adminDeleteQuestion as pn, init_key_round as pt, init_qr_code as q, init_chart_column as qt, init_lucide_react as r, init_arrow_left as rn, init_map_pin as rt, init_wifi_off as s, useAuth as sn, init_log_out as st, CategoryIcon as t, init_arrow_right as tn, init_medal as tt, Volume2 as u, fetchFirestoreLeaderboard as un, Layers as ut, Trophy as v, adminToggleCategory as vn, Gauge as vt, Star as w, adminUpsertVenue as wn, EyeOff as wt, init_triangle_exclamation_point as x, adminUpdateSettings as xn, init_flame as xt, init_trophy as y, adminToggleClass as yn, init_gauge as yt, init_save as z, resolveVenueTarget as zn, init_circle_exclamation_point as zt };
