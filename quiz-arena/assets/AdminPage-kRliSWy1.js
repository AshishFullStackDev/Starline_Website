import { n as __esmMin, r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { h as require_react, i as Link, n as init_dist, t as require_jsx_runtime } from "./vendor-DEp_1eyR.js";
import { A as ShieldCheck, Cn as adminUpsertTournament, Dn as fetchAdminOverview, Et as Download, I as Search, J as Plus, K as QrCode, Kt as ChartColumn, Ln as init_quizApi, P as Settings, Pn as fetchVenueQr, Q as Pencil, S as Trash, Sn as adminUploadMedia, Xt as BookOpen, _n as adminImportQuestions, bn as adminUpdateQuestion, ct as Lock, fn as adminCreateQuestion, g as Upload, gn as adminFetchMedia, hn as adminDeleteVenue, mn as adminDeleteTournament, mt as Image, nt as MapPin, on as init_AuthContext, pn as adminDeleteQuestion, r as init_lucide_react, sn as useAuth, v as Trophy, vn as adminToggleCategory, wn as adminUpsertVenue, xn as adminUpdateSettings, yn as adminToggleClass } from "./index-B-ag0sBC.js";
// quiz-arena-src/src/pages/AdminPage.tsx
function AdminPage() {
	const { user, isAdmin, getIdToken, loginWithGoogle } = useAuth();
	const [adminSecret, setAdminSecret] = (0, import_react.useState)("");
	const [unlockedBySecret, setUnlockedBySecret] = (0, import_react.useState)(false);
	const [tab, setTab] = (0, import_react.useState)("questions");
	const [overview, setOverview] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [statusMsg, setStatusMsg] = (0, import_react.useState)(null);
	const [filterCat, setFilterCat] = (0, import_react.useState)("all");
	const [filterClass, setFilterClass] = (0, import_react.useState)("all");
	const [filterVenue, setFilterVenue] = (0, import_react.useState)("all");
	const [search, setSearch] = (0, import_react.useState)("");
	const [page, setPage] = (0, import_react.useState)(1);
	const [editingQuestion, setEditingQuestion] = (0, import_react.useState)(null);
	const [showQForm, setShowQForm] = (0, import_react.useState)(false);
	const [formCategory, setFormCategory] = (0, import_react.useState)("education");
	const [formClass, setFormClass] = (0, import_react.useState)(8);
	const [formVenueId, setFormVenueId] = (0, import_react.useState)("");
	const [formSubject, setFormSubject] = (0, import_react.useState)("Mathematics");
	const [formTopic, setFormTopic] = (0, import_react.useState)("");
	const [formImageUrl, setFormImageUrl] = (0, import_react.useState)("");
	const [formQuestion, setFormQuestion] = (0, import_react.useState)("");
	const [formOptA, setFormOptA] = (0, import_react.useState)("");
	const [formOptB, setFormOptB] = (0, import_react.useState)("");
	const [formOptC, setFormOptC] = (0, import_react.useState)("");
	const [formOptD, setFormOptD] = (0, import_react.useState)("");
	const [formCorrect, setFormCorrect] = (0, import_react.useState)(0);
	const [formExplanation, setFormExplanation] = (0, import_react.useState)("");
	const [formDifficulty, setFormDifficulty] = (0, import_react.useState)("Medium");
	const [showImport, setShowImport] = (0, import_react.useState)(false);
	const [importFormat, setImportFormat] = (0, import_react.useState)("csv");
	const [importData, setImportData] = (0, import_react.useState)("");
	const [mediaUploaded, setMediaUploaded] = (0, import_react.useState)([]);
	const [mediaBuiltIn, setMediaBuiltIn] = (0, import_react.useState)([]);
	const [mediaLabel, setMediaLabel] = (0, import_react.useState)("");
	const [editingVenue, setEditingVenue] = (0, import_react.useState)(null);
	const [venueAdminEmailsText, setVenueAdminEmailsText] = (0, import_react.useState)("");
	const [qrPreview, setQrPreview] = (0, import_react.useState)(null);
	const [editingTournament, setEditingTournament] = (0, import_react.useState)(null);
	const [settingsDraft, setSettingsDraft] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		document.title = "Admin & Venue Console | Quiz Arena – Starline Adventures";
	}, []);
	const loadOverview = (0, import_react.useCallback)(async () => {
		if (!isAdmin && !unlockedBySecret) return;
		setLoading(true);
		setError(null);
		try {
			const token = user ? await getIdToken() : null;
			const res = await fetchAdminOverview({
				category: filterCat,
				classLevel: filterClass,
				venueId: filterVenue,
				search,
				page,
				limit: 20
			}, token, adminSecret || void 0);
			setOverview(res);
			setSettingsDraft(res.settings);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Admin authorization failed.");
		} finally {
			setLoading(false);
		}
	}, [
		isAdmin,
		unlockedBySecret,
		user,
		getIdToken,
		filterCat,
		filterClass,
		filterVenue,
		search,
		page,
		adminSecret
	]);
	const loadMedia = (0, import_react.useCallback)(async () => {
		if (!isAdmin && !unlockedBySecret) return;
		try {
			const token = user ? await getIdToken() : null;
			const res = await adminFetchMedia(token, adminSecret || void 0);
			setMediaUploaded(res.uploaded || []);
			setMediaBuiltIn(res.builtIn || []);
		} catch {}
	}, [
		isAdmin,
		unlockedBySecret,
		user,
		getIdToken,
		adminSecret
	]);
	(0, import_react.useEffect)(() => {
		loadOverview();
		loadMedia();
	}, [loadOverview, loadMedia]);
	const isPlatformAdmin = overview?.adminRole === "platform";
	const openCreateForm = () => {
		setEditingQuestion(null);
		setFormCategory("education");
		setFormClass(8);
		setFormVenueId(overview?.managedVenueIds?.[0] || "");
		setFormSubject("Mathematics");
		setFormTopic("");
		setFormImageUrl("");
		setFormQuestion("");
		setFormOptA("");
		setFormOptB("");
		setFormOptC("");
		setFormOptD("");
		setFormCorrect(0);
		setFormExplanation("");
		setFormDifficulty("Medium");
		setShowQForm(true);
	};
	const openEditForm = (q) => {
		setEditingQuestion(q);
		setFormCategory(q.category);
		setFormClass(q.classLevel || 8);
		setFormVenueId(q.venueId || "");
		setFormSubject(q.subject);
		setFormTopic(q.topic || "");
		setFormImageUrl(q.imageUrl || "");
		setFormQuestion(q.question);
		setFormOptA(q.options[0] || "");
		setFormOptB(q.options[1] || "");
		setFormOptC(q.options[2] || "");
		setFormOptD(q.options[3] || "");
		setFormCorrect(q.correctAnswer);
		setFormExplanation(q.explanation);
		setFormDifficulty(q.difficulty);
		setShowQForm(true);
	};
	const handleSaveQuestion = async (e) => {
		e.preventDefault();
		setStatusMsg(null);
		setError(null);
		try {
			const token = user ? await getIdToken() : null;
			const payload = {
				category: formCategory,
				board: formCategory === "education" ? "Maharashtra State Board" : void 0,
				classLevel: formCategory === "education" ? formClass : void 0,
				venueId: formVenueId || void 0,
				imageUrl: formImageUrl.trim() || void 0,
				subject: formSubject,
				topic: formTopic || "General",
				question: formQuestion,
				options: [
					formOptA,
					formOptB,
					formOptC,
					formOptD
				],
				correctAnswer: formCorrect,
				explanation: formExplanation,
				difficulty: formDifficulty,
				published: true
			};
			if (editingQuestion) {
				await adminUpdateQuestion(editingQuestion.id, payload, token, adminSecret || void 0);
				setStatusMsg(`Updated question ${editingQuestion.id}.`);
			} else {
				await adminCreateQuestion(payload, token, adminSecret || void 0);
				setStatusMsg("New question added to bank.");
			}
			setShowQForm(false);
			await loadOverview();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to save question.");
		}
	};
	const handleDeleteQuestion = async (id) => {
		setStatusMsg(null);
		setError(null);
		try {
			const token = user ? await getIdToken() : null;
			await adminDeleteQuestion(id, token, adminSecret || void 0);
			setStatusMsg(`Deleted question ${id}.`);
			await loadOverview();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to delete question.");
		}
	};
	const handleBulkImport = async (e) => {
		e.preventDefault();
		setStatusMsg(null);
		setError(null);
		try {
			const token = user ? await getIdToken() : null;
			const res = await adminImportQuestions({
				format: importFormat,
				data: importData,
				defaultVenueId: overview?.managedVenueIds?.[0]
			}, token, adminSecret || void 0);
			setStatusMsg(`Imported ${res.imported} questions (${res.skipped} skipped).`);
			if (res.imported > 0) setImportData("");
			await loadOverview();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Import failed.");
		}
	};
	const handleMediaFileUpload = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		setError(null);
		setStatusMsg(null);
		if (file.size > 2097152) {
			setError("Image must be 2MB or smaller.");
			return;
		}
		const reader = new FileReader();
		reader.onload = async () => {
			try {
				const token = user ? await getIdToken() : null;
				const res = await adminUploadMedia({
					dataUrl: String(reader.result || ""),
					label: mediaLabel.trim() || file.name
				}, token, adminSecret || void 0);
				setMediaLabel("");
				setStatusMsg(`Uploaded media: ${res.media.url}`);
				await loadMedia();
			} catch (err) {
				setError(err instanceof Error ? err.message : "Media upload failed.");
			}
		};
		reader.readAsDataURL(file);
	};
	const handleSaveVenue = async (e) => {
		e.preventDefault();
		if (!editingVenue) return;
		setError(null);
		setStatusMsg(null);
		try {
			const token = user ? await getIdToken() : null;
			const adminEmails = venueAdminEmailsText.split(",").map((s) => s.trim()).filter(Boolean);
			await adminUpsertVenue({
				...editingVenue,
				adminEmails
			}, token, adminSecret || void 0);
			setStatusMsg(`Saved venue "${editingVenue.name}".`);
			setEditingVenue(null);
			await loadOverview();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to save venue.");
		}
	};
	const handleShowVenueQr = async (slug) => {
		try {
			const qr = await fetchVenueQr(slug);
			setQrPreview(qr);
		} catch (err) {
			setError(err instanceof Error ? err.message : "QR generation failed.");
		}
	};
	const handleSaveTournament = async (e) => {
		e.preventDefault();
		if (!editingTournament) return;
		setError(null);
		setStatusMsg(null);
		try {
			const token = user ? await getIdToken() : null;
			await adminUpsertTournament(editingTournament, token, adminSecret || void 0);
			setStatusMsg(`Saved tournament "${editingTournament.title}".`);
			setEditingTournament(null);
			await loadOverview();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to save tournament.");
		}
	};
	const handleSaveSettings = async (e) => {
		e.preventDefault();
		if (!settingsDraft) return;
		setError(null);
		setStatusMsg(null);
		try {
			const token = user ? await getIdToken() : null;
			const res = await adminUpdateSettings(settingsDraft, token, adminSecret || void 0);
			setSettingsDraft(res.settings);
			setStatusMsg("Platform timers, scoring, and badge rules saved.");
			await loadOverview();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to save settings.");
		}
	};
	if (!isAdmin && !unlockedBySecret) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-lg mx-auto rounded-3xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-8 space-y-5 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "w-12 h-12 rounded-2xl bg-[#FFEBD6] text-[#E8771F] flex items-center justify-center mx-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-6 h-6" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-2xl font-extrabold text-[#1A1A1A] dark:text-white",
				children: "Platform & Venue Admin Access"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-neutral-600 dark:text-neutral-400",
				children: "Authorized Starline platform admins and partner venue managers can manage questions, QR portals, media assets, and tournaments."
			}),
			!user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => void loginWithGoogle(),
				className: "w-full py-3 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] text-white font-semibold text-sm cursor-pointer",
				children: "Sign In with Authorized Google Account"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200",
				children: [
					"Signed in as ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: user.email }),
					" (no admin role assigned)."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pt-3 border-t border-neutral-200 dark:border-neutral-800 text-left space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "admin-secret-input",
					className: "block text-xs font-semibold text-neutral-600 dark:text-neutral-300",
					children: "Or unlock with Server Admin Secret:"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "admin-secret-input",
						type: "password",
						value: adminSecret,
						onChange: (e) => setAdminSecret(e.target.value),
						placeholder: "Enter QUIZ_ADMIN_SECRET",
						className: "flex-1 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-sm text-[#1A1A1A] dark:text-white"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setUnlockedBySecret(Boolean(adminSecret.trim())),
						className: "px-4 py-2 rounded-xl bg-[#1A1A1A] dark:bg-[#E8771F] text-white text-xs font-bold cursor-pointer",
						children: "Unlock"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "inline-block text-xs font-semibold text-[#E8771F] hover:underline",
				children: "← Return to Arena Hub"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl bg-[#1A1A1A] text-white p-6 sm:p-8 border border-neutral-800 flex flex-col md:flex-row md:items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs font-bold uppercase tracking-wider text-[#FFEBD6] flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-[#E8771F]" }), overview?.adminRole === "venue" ? "Venue Administrator Console" : "Platform Administrator Console"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-3xl font-extrabold mt-1",
						children: "Control Center"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-neutral-400 mt-1",
						children: [user?.email ? `Authenticated as ${user.email}` : "Unlocked via server admin secret", overview?.adminRole === "venue" ? ` · Managed Venues: ${overview.managedVenueIds.join(", ")}` : ""]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 sm:grid-cols-4 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-white/5 border border-white/10 px-4 py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-neutral-400",
								children: "Questions"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-mono text-xl font-bold text-[#E8771F] tabular-nums",
								children: overview?.stats.totalQuestions ?? 0
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-white/5 border border-white/10 px-4 py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-neutral-400",
								children: "Venues"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-mono text-xl font-bold text-emerald-400 tabular-nums",
								children: overview?.stats.totalVenues ?? 0
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-white/5 border border-white/10 px-4 py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-neutral-400",
								children: "Tournaments"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-mono text-xl font-bold text-white tabular-nums",
								children: overview?.stats.totalTournaments ?? 0
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-white/5 border border-white/10 px-4 py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-neutral-400",
								children: "Attempts"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-mono text-xl font-bold text-[#FFEBD6] tabular-nums",
								children: overview?.stats.totalResults ?? 0
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					[
						"questions",
						"Questions & Import",
						BookOpen
					],
					[
						"media",
						"Media Library",
						Image
					],
					[
						"venues",
						"Venues & QR Codes",
						MapPin
					],
					[
						"tournaments",
						"Tournaments",
						Trophy
					],
					[
						"settings",
						"Arenas, Settings & Analytics",
						Settings
					]
				].map(([id, label, Icon]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setTab(id),
					className: `inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${tab === id ? "bg-[#E8771F] border-[#E8771F] text-white" : "bg-white dark:bg-[#222222] border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200 hover:border-[#E8771F]"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4" }), label]
				}, id))
			}),
			statusMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-sm text-emerald-800 dark:text-emerald-300 font-medium",
				children: statusMsg
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300 font-medium",
				children: error
			}),
			tab === "questions" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col lg:flex-row lg:items-center justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: filterCat,
									onChange: (e) => {
										setFilterCat(e.target.value);
										setPage(1);
									},
									className: "rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-semibold text-[#1A1A1A] dark:text-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "all",
										children: "All Arenas"
									}), (overview?.categories || []).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: c.id,
										children: c.name
									}, c.id))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: filterClass,
									onChange: (e) => {
										setFilterClass(e.target.value);
										setPage(1);
									},
									className: "rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-semibold text-[#1A1A1A] dark:text-white",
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
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: filterVenue,
									onChange: (e) => {
										setFilterVenue(e.target.value);
										setPage(1);
									},
									className: "rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-semibold text-[#1A1A1A] dark:text-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "all",
										children: "All Venues"
									}), (overview?.venues || []).map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: v.id,
										children: v.name
									}, v.id))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-neutral-400 absolute left-3 top-2.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: search,
										onChange: (e) => {
											setSearch(e.target.value);
											setPage(1);
										},
										placeholder: "Search ID, question...",
										className: "pl-9 pr-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] text-xs text-[#1A1A1A] dark:text-white w-52"
									})]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setShowImport((v) => !v),
								className: "inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-bold cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-4 h-4 text-[#E8771F]" }), "Bulk Import"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: openCreateForm,
								className: "inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] text-white text-xs font-bold cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), "Add Question"]
							})]
						})]
					}),
					showImport && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleBulkImport,
						className: "rounded-2xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 p-5 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-display font-bold text-base",
									children: "Bulk CSV / JSON Importer"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowImport(false),
									className: "text-xs text-neutral-500 cursor-pointer",
									children: "Close"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-4 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center gap-1.5 cursor-pointer font-semibold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "radio",
											checked: importFormat === "csv",
											onChange: () => setImportFormat("csv")
										}), " CSV"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center gap-1.5 cursor-pointer font-semibold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "radio",
											checked: importFormat === "json",
											onChange: () => setImportFormat("json")
										}), " JSON"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "file",
										accept: ".csv,.json",
										onChange: (e) => {
											const file = e.target.files?.[0];
											if (!file) return;
											setImportFormat(file.name.endsWith(".json") ? "json" : "csv");
											const reader = new FileReader();
											reader.onload = () => setImportData(String(reader.result || ""));
											reader.readAsText(file);
										}
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								required: true,
								rows: 6,
								value: importData,
								onChange: (e) => setImportData(e.target.value),
								placeholder: "category,classLevel,subject,topic,question,optionA,optionB,optionC,optionD,correctAnswer,explanation,difficulty",
								className: "w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] p-3 font-mono text-xs"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "px-4 py-2 rounded-xl bg-[#E8771F] text-white text-xs font-bold cursor-pointer",
								children: "Validate & Import Batch"
							})
						]
					}),
					showQForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSaveQuestion,
						className: "rounded-2xl border border-[#E8771F]/40 bg-[#FFEBD6]/30 dark:bg-neutral-900 p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-display font-bold text-lg",
									children: editingQuestion ? `Edit Question: ${editingQuestion.id}` : "Add New Question"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowQForm(false),
									className: "text-xs font-semibold text-neutral-500 cursor-pointer",
									children: "Cancel"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-semibold mb-1",
										children: "Arena"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: formCategory,
										onChange: (e) => setFormCategory(e.target.value),
										className: "w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs",
										children: (overview?.categories || []).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: c.id,
											children: c.name
										}, c.id))
									})] }),
									formCategory === "education" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-semibold mb-1",
										children: "Class (5–10)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: formClass,
										onChange: (e) => setFormClass(Number(e.target.value)),
										className: "w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs",
										children: [
											5,
											6,
											7,
											8,
											9,
											10
										].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: c,
											children: ["Class ", c]
										}, c))
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-semibold mb-1",
										children: "Subject / Subtopic"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										value: formSubject,
										onChange: (e) => setFormSubject(e.target.value),
										className: "w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-semibold mb-1",
										children: "Difficulty"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: formDifficulty,
										onChange: (e) => setFormDifficulty(e.target.value),
										className: "w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Easy",
												children: "Easy"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Medium",
												children: "Medium"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Hard",
												children: "Hard"
											})
										]
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-semibold mb-1",
										children: "Topic Tag"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: formTopic,
										onChange: (e) => setFormTopic(e.target.value),
										placeholder: "e.g., Landmarks",
										className: "w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-semibold mb-1",
										children: "Optional Venue Tag"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: formVenueId,
										onChange: (e) => setFormVenueId(e.target.value),
										className: "w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs",
										children: [isPlatformAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "Global (All Venues)"
										}), (overview?.venues || []).map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: v.id,
											children: v.name
										}, v.id))]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-semibold mb-1",
										children: "Image URL (optional)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: formImageUrl,
										onChange: (e) => setFormImageUrl(e.target.value),
										placeholder: "/images/... or /api/quiz/media/...",
										className: "w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-semibold mb-1",
								children: "Question Text"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								required: true,
								rows: 2,
								value: formQuestion,
								onChange: (e) => setFormQuestion(e.target.value),
								className: "w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-sm"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										placeholder: "Option A",
										value: formOptA,
										onChange: (e) => setFormOptA(e.target.value),
										className: "rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										placeholder: "Option B",
										value: formOptB,
										onChange: (e) => setFormOptB(e.target.value),
										className: "rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										placeholder: "Option C",
										value: formOptC,
										onChange: (e) => setFormOptC(e.target.value),
										className: "rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										placeholder: "Option D",
										value: formOptD,
										onChange: (e) => setFormOptD(e.target.value),
										className: "rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold mb-1",
									children: "Correct Answer"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: formCorrect,
									onChange: (e) => setFormCorrect(Number(e.target.value)),
									className: "w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 0,
											children: "Option A (1st)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 1,
											children: "Option B (2nd)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 2,
											children: "Option C (3rd)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 3,
											children: "Option D (4th)"
										})
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-semibold mb-1",
									children: "Explanation"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									value: formExplanation,
									onChange: (e) => setFormExplanation(e.target.value),
									className: "w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "px-5 py-2.5 rounded-xl bg-[#E8771F] text-white text-xs font-bold cursor-pointer",
								children: editingQuestion ? "Update Question" : "Save New Question"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3",
						children: loading && !overview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-32 rounded-xl bg-neutral-100 dark:bg-neutral-800 animate-pulse" }) : (overview?.questions || []).map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-start justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1 min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs font-mono text-neutral-500 dark:text-neutral-400",
										children: [
											q.id,
											" · ",
											q.category,
											q.classLevel ? ` · C${q.classLevel}` : "",
											q.venueId ? ` · Venue:${q.venueId}` : "",
											" · ",
											q.subject,
											" · ",
											q.difficulty
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-sm font-semibold text-[#1A1A1A] dark:text-white",
										children: q.question
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-emerald-600 dark:text-emerald-400",
										children: ["Answer: ", q.options[q.correctAnswer]]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => openEditForm(q),
									className: "p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:border-[#E8771F] cursor-pointer",
									"aria-label": `Edit ${q.id}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "w-4 h-4" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void handleDeleteQuestion(q.id),
									className: "p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:border-red-500 text-red-600 cursor-pointer",
									"aria-label": `Delete ${q.id}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash, { className: "w-4 h-4" })
								})]
							})]
						}, q.id))
					}),
					overview?.pagination && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-xs pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-neutral-500 tabular-nums",
							children: [
								"Page ",
								overview.pagination.page,
								" of ",
								overview.pagination.totalPages,
								" (",
								overview.pagination.total,
								" matching)"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: page <= 1,
								onClick: () => setPage((p) => Math.max(1, p - 1)),
								className: "px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 disabled:opacity-40 cursor-pointer",
								children: "Prev"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: page >= overview.pagination.totalPages,
								onClick: () => setPage((p) => p + 1),
								className: "px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 disabled:opacity-40 cursor-pointer",
								children: "Next"
							})]
						})]
					})
				]
			}),
			tab === "media" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-neutral-100 dark:border-neutral-800 pb-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white",
							children: "Quiz Media & Visual Bank"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-neutral-500 mt-1",
							children: "Upload custom PNG, JPEG, or WEBP visuals (max 2MB) or copy built-in Starline photo URLs for Picture Quizzes and Venue Logos."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: mediaLabel,
								onChange: (e) => setMediaLabel(e.target.value),
								placeholder: "Label (optional)",
								className: "rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "px-4 py-2 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-3.5 h-3.5" }),
									"Upload Image",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "file",
										accept: "image/png,image/jpeg,image/webp",
										onChange: (e) => void handleMediaFileUpload(e),
										className: "hidden"
									})
								]
							})]
						})]
					}),
					mediaUploaded.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-xs font-bold uppercase tracking-wider text-neutral-500",
							children: [
								"Uploaded Assets (",
								mediaUploaded.length,
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3",
							children: mediaUploaded.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden bg-neutral-50 dark:bg-neutral-900",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: m.url,
									alt: m.label,
									referrerPolicy: "no-referrer",
									className: "w-full h-24 object-cover"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2 space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] font-semibold truncate",
										children: m.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											navigator.clipboard?.writeText(m.url).catch(() => {});
											setStatusMsg(`Copied URL: ${m.url}`);
										},
										className: "text-[11px] font-bold text-[#E8771F] cursor-pointer",
										children: "Copy URL"
									})]
								})]
							}, m.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-xs font-bold uppercase tracking-wider text-neutral-500",
							children: [
								"Starline Built-In Gallery (",
								mediaBuiltIn.length,
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3",
							children: mediaBuiltIn.slice(0, 24).map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden bg-neutral-50 dark:bg-neutral-900",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: m.url,
									alt: m.label,
									referrerPolicy: "no-referrer",
									className: "w-full h-24 object-cover"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2 space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] font-semibold truncate",
										children: m.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											navigator.clipboard?.writeText(m.url).catch(() => {});
											setStatusMsg(`Copied URL: ${m.url}`);
										},
										className: "text-[11px] font-bold text-[#E8771F] cursor-pointer",
										children: "Copy URL"
									})]
								})]
							}, m.id))
						})]
					})
				]
			}),
			tab === "venues" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "space-y-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white",
								children: "Partner Venues & Scannable QR Portals"
							}), isPlatformAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setEditingVenue({
										name: "",
										slug: "",
										type: "resort",
										location: "",
										welcomeMessage: "",
										accentColor: "#E8771F",
										logoUrl: "/images/logo/logo.jpeg",
										linkedCategories: ["resort-hotel", "fun-entertainment"],
										guestPlayEnabled: true,
										published: true
									});
									setVenueAdminEmailsText("");
								},
								className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E8771F] text-white text-xs font-bold cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), " Add Venue"]
							})]
						}),
						editingVenue && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSaveVenue,
							className: "rounded-2xl border border-[#E8771F]/40 bg-[#FFEBD6]/25 dark:bg-neutral-900 p-5 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-display font-bold text-base",
										children: editingVenue.id ? `Edit Venue: ${editingVenue.name}` : "Create Partner Venue"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setEditingVenue(null),
										className: "text-xs text-neutral-500 cursor-pointer",
										children: "Cancel"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											required: true,
											placeholder: "Venue Name",
											value: editingVenue.name || "",
											onChange: (e) => setEditingVenue({
												...editingVenue,
												name: e.target.value
											}),
											className: "rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											placeholder: "URL Slug (e.g. kokan-resort)",
											value: editingVenue.slug || "",
											disabled: Boolean(editingVenue.id),
											onChange: (e) => setEditingVenue({
												...editingVenue,
												slug: e.target.value
											}),
											className: "rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs disabled:opacity-60"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: editingVenue.type || "resort",
											onChange: (e) => setEditingVenue({
												...editingVenue,
												type: e.target.value
											}),
											className: "rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "resort",
													children: "Resort / Hotel"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "agro-tourism",
													children: "Agro-Tourism Farm"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "adventure-park",
													children: "Adventure Park"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "school",
													children: "School Campus"
												})
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											placeholder: "Location",
											value: editingVenue.location || "",
											onChange: (e) => setEditingVenue({
												...editingVenue,
												location: e.target.value
											}),
											className: "rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											placeholder: "Logo URL (/images/...)",
											value: editingVenue.logoUrl || "",
											onChange: (e) => setEditingVenue({
												...editingVenue,
												logoUrl: e.target.value
											}),
											className: "rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											placeholder: "Accent Hex (#E8771F)",
											value: editingVenue.accentColor || "#E8771F",
											onChange: (e) => setEditingVenue({
												...editingVenue,
												accentColor: e.target.value
											}),
											className: "rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-mono"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									rows: 2,
									placeholder: "Welcome message shown to guests after scanning QR",
									value: editingVenue.welcomeMessage || "",
									onChange: (e) => setEditingVenue({
										...editingVenue,
										welcomeMessage: e.target.value
									}),
									className: "w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
								}),
								isPlatformAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									placeholder: "Venue Admin Emails (comma-separated)",
									value: venueAdminEmailsText,
									onChange: (e) => setVenueAdminEmailsText(e.target.value),
									className: "w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									className: "px-4 py-2 rounded-xl bg-[#E8771F] text-white text-xs font-bold cursor-pointer",
									children: "Save Venue"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 md:grid-cols-2 gap-4",
							children: (overview?.venues || []).map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[11px] font-bold uppercase text-[#E8771F]",
											children: v.type.replace("-", " ")
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-display font-bold text-base text-[#1A1A1A] dark:text-white",
											children: v.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs text-neutral-500",
											children: v.location
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => void handleShowVenueQr(v.slug),
												className: "px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "w-3.5 h-3.5 text-[#E8771F]" }), " QR"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													setEditingVenue(v);
													setVenueAdminEmailsText((v.adminEmails || []).join(", "));
												},
												className: "p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer",
												"aria-label": `Edit ${v.name}`,
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "w-3.5 h-3.5" })
											}),
											isPlatformAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: async () => {
													const token = user ? await getIdToken() : null;
													await adminDeleteVenue(v.id, token, adminSecret || void 0);
													setStatusMsg(`Deleted venue ${v.name}`);
													await loadOverview();
												},
												className: "p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-red-600 cursor-pointer",
												"aria-label": `Delete ${v.name}`,
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash, { className: "w-3.5 h-3.5" })
											})
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] text-neutral-500",
									children: ["Portal URL: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: `/venue/${v.slug}`,
										className: "text-[#E8771F] underline",
										children: ["/quiz-arena/venue/", v.slug]
									})]
								})]
							}, v.id))
						}),
						qrPreview && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-[#E8771F]/40 bg-white dark:bg-[#1A1A1A] p-6 flex flex-col sm:flex-row items-center gap-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-40 h-40 bg-white p-2 rounded-xl border border-neutral-200 shrink-0 [&>svg]:w-full [&>svg]:h-full",
								dangerouslySetInnerHTML: { __html: qrPreview.svg }
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-display font-bold text-lg text-[#1A1A1A] dark:text-white",
										children: ["QR Poster: ", qrPreview.venueName]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-mono text-neutral-500 break-all",
										children: qrPreview.targetUrl
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-2 pt-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
											href: qrPreview.pngDataUrl,
											download: `${qrPreview.slug}-qr.png`,
											className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E8771F] text-white text-xs font-bold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-4 h-4" }), " Download High-Res PNG"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setQrPreview(null),
											className: "px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold cursor-pointer",
											children: "Close Preview"
										})]
									})
								]
							})]
						})
					]
				})
			}),
			tab === "tournaments" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white",
							children: "Tournaments & Cups Management"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setEditingTournament({
								title: "",
								description: "",
								category: "adventure-park",
								venueId: overview?.managedVenueIds?.[0] || "",
								questionCount: 15,
								secondsPerQuestion: 25,
								status: "live",
								published: true
							}),
							className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E8771F] text-white text-xs font-bold cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), " Create Tournament"]
						})]
					}),
					editingTournament && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSaveTournament,
						className: "rounded-2xl border border-[#E8771F]/40 bg-[#FFEBD6]/25 dark:bg-neutral-900 p-5 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-display font-bold text-base",
									children: editingTournament.id ? "Edit Tournament" : "New Tournament"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setEditingTournament(null),
									className: "text-xs text-neutral-500 cursor-pointer",
									children: "Cancel"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										placeholder: "Tournament Title",
										value: editingTournament.title || "",
										onChange: (e) => setEditingTournament({
											...editingTournament,
											title: e.target.value
										}),
										className: "rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: editingTournament.category || "adventure-park",
										onChange: (e) => setEditingTournament({
											...editingTournament,
											category: e.target.value
										}),
										className: "rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs",
										children: (overview?.categories || []).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: c.id,
											children: c.name
										}, c.id))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: editingTournament.status || "live",
										onChange: (e) => setEditingTournament({
											...editingTournament,
											status: e.target.value
										}),
										className: "rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "live",
												children: "Live"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "upcoming",
												children: "Upcoming"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "ended",
												children: "Ended"
											})
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 5,
										max: 100,
										value: editingTournament.questionCount || 15,
										onChange: (e) => setEditingTournament({
											...editingTournament,
											questionCount: Number(e.target.value)
										}),
										placeholder: "Questions",
										className: "rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 8,
										max: 120,
										value: editingTournament.secondsPerQuestion || 25,
										onChange: (e) => setEditingTournament({
											...editingTournament,
											secondsPerQuestion: Number(e.target.value)
										}),
										placeholder: "Seconds/Q",
										className: "rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: editingTournament.venueId || "",
										onChange: (e) => setEditingTournament({
											...editingTournament,
											venueId: e.target.value || null
										}),
										className: "rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs",
										children: [isPlatformAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "Global Event"
										}), (overview?.venues || []).map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: v.id,
											children: v.name
										}, v.id))]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								rows: 2,
								placeholder: "Description",
								value: editingTournament.description || "",
								onChange: (e) => setEditingTournament({
									...editingTournament,
									description: e.target.value
								}),
								className: "w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "px-4 py-2 rounded-xl bg-[#E8771F] text-white text-xs font-bold cursor-pointer",
								children: "Save Tournament"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3",
						children: (overview?.tournaments || []).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-bold uppercase text-[#E8771F]",
									children: [
										t.status,
										" · ",
										t.category
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-display font-bold text-base text-[#1A1A1A] dark:text-white",
									children: t.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-neutral-500",
									children: [
										t.questionCount,
										" Qs · ",
										t.secondsPerQuestion,
										"s/Q · ",
										t.participantCount || 0,
										" participants"
									]
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setEditingTournament(t),
									className: "p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer",
									"aria-label": `Edit ${t.title}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "w-4 h-4" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: async () => {
										const token = user ? await getIdToken() : null;
										await adminDeleteTournament(t.id, token, adminSecret || void 0);
										setStatusMsg(`Deleted tournament ${t.title}`);
										await loadOverview();
									},
									className: "p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 text-red-600 cursor-pointer",
									"aria-label": `Delete ${t.title}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash, { className: "w-4 h-4" })
								})]
							})]
						}, t.id))
					})
				]
			}),
			tab === "settings" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "w-5 h-5 text-[#E8771F]" }), "Participation by Gaming Arena"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3",
							children: (overview?.categories || []).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs font-semibold text-neutral-500 truncate",
										children: c.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-mono text-2xl font-bold text-[#E8771F] mt-1 tabular-nums",
										children: overview?.analytics?.categoryBreakdown?.[c.id] || 0
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-neutral-400",
										children: "plays recorded"
									})
								]
							}, c.id))
						})]
					}),
					isPlatformAdmin && settingsDraft && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSaveSettings,
						className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white",
								children: "Global Mode Timers, Scoring & Badge Rules"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3",
								children: Object.entries(settingsDraft.timers).map(([modeKey, sec]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-semibold capitalize mb-1",
									children: [modeKey.replace("-", " "), " (s)"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: 5,
									max: 180,
									value: sec,
									onChange: (e) => setSettingsDraft({
										...settingsDraft,
										timers: {
											...settingsDraft.timers,
											[modeKey]: Number(e.target.value)
										}
									}),
									className: "w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-mono"
								})] }, modeKey))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-neutral-100 dark:border-neutral-800",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-semibold mb-1",
										children: "Points per Correct"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 1,
										max: 10,
										value: settingsDraft.pointsPerCorrect,
										onChange: (e) => setSettingsDraft({
											...settingsDraft,
											pointsPerCorrect: Number(e.target.value)
										}),
										className: "w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-mono"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-semibold mb-1",
										children: "Quiz Master Min Quizzes"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 1,
										max: 50,
										value: settingsDraft.badgeRules.quizMasterMinQuizzes,
										onChange: (e) => setSettingsDraft({
											...settingsDraft,
											badgeRules: {
												...settingsDraft.badgeRules,
												quizMasterMinQuizzes: Number(e.target.value)
											}
										}),
										className: "w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-mono"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-semibold mb-1",
										children: "Knowledge Expert Pts"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 10,
										max: 5e3,
										value: settingsDraft.badgeRules.knowledgeExpertPoints,
										onChange: (e) => setSettingsDraft({
											...settingsDraft,
											badgeRules: {
												...settingsDraft.badgeRules,
												knowledgeExpertPoints: Number(e.target.value)
											}
										}),
										className: "w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-mono"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-semibold mb-1",
										children: "Daily Streak Target (d)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 2,
										max: 30,
										value: settingsDraft.badgeRules.dailyStreakTarget,
										onChange: (e) => setSettingsDraft({
											...settingsDraft,
											badgeRules: {
												...settingsDraft.badgeRules,
												dailyStreakTarget: Number(e.target.value)
											}
										}),
										className: "w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-mono"
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "px-5 py-2.5 rounded-xl bg-[#E8771F] text-white text-xs font-bold cursor-pointer",
								children: "Save Platform Settings"
							})
						]
					}),
					isPlatformAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 lg:grid-cols-2 gap-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display text-lg font-bold",
								children: "Arena Publication Status"
							}), (overview?.categories || []).map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-sm font-bold",
									children: cat.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-neutral-500",
									children: [cat.questionCount, " questions"]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: async () => {
										const token = user ? await getIdToken() : null;
										await adminToggleCategory(cat.id, { published: !cat.published }, token, adminSecret || void 0);
										await loadOverview();
									},
									className: `px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${cat.published ? "bg-emerald-600 text-white" : "bg-neutral-200 dark:bg-neutral-700"}`,
									children: cat.published ? "Published" : "Paused"
								})]
							}, cat.id))]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display text-lg font-bold",
								children: "Education Arena Class Banks"
							}), [
								5,
								6,
								7,
								8,
								9,
								10
							].map((cls) => {
								const pub = overview?.classPublished?.[String(cls)] !== false;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-sm font-bold",
										children: [
											"Class ",
											cls,
											" (Maharashtra Board)"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: async () => {
											const token = user ? await getIdToken() : null;
											await adminToggleClass(cls, !pub, token, adminSecret || void 0);
											await loadOverview();
										},
										className: `px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${pub ? "bg-emerald-600 text-white" : "bg-neutral-200 dark:bg-neutral-700"}`,
										children: pub ? "Published" : "Paused"
									})]
								}, cls);
							})]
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
	init_AuthContext();
	import_jsx_runtime = require_jsx_runtime();
}))();
export { AdminPage };
