import { n as __esmMin, r as __toESM } from "./rolldown-runtime-CdJHXlWv.js";
import { h as require_react, i as Link, n as init_dist, p as useSearchParams, t as require_jsx_runtime } from "./vendor-DEp_1eyR.js";
import { A as ShieldCheck, Bt as CircleCheck, Qt as Award, R as Save, St as Eye, bt as Flame, cn as getFriendlyAuthError, ft as KeyRound, it as Mail, ln as init_authErrors, m as User, on as init_AuthContext, ot as LogOut, r as init_lucide_react, sn as useAuth, v as Trophy, wt as EyeOff } from "./index-B-ag0sBC.js";
// quiz-arena-src/src/pages/ProfilePage.tsx
function ProfilePage({ initialTab = "login" }) {
	const { user, profile, history, badgesCatalog, isAdmin, adminRole, loading, authNoticeError, authNoticeErrorCode, clearAuthNoticeError, loginWithGoogle, loginWithGoogleRedirect, loginWithEmail, registerStudent, resetPassword, logout, saveClassAndName } = useAuth();
	const [searchParams] = useSearchParams();
	const queryTab = searchParams.get("tab");
	const resolvedTab = queryTab === "register" || queryTab === "signup" ? "register" : queryTab === "login" || queryTab === "signin" ? "login" : initialTab;
	const [authTab, setAuthTab] = (0, import_react.useState)(resolvedTab);
	const [nameInput, setNameInput] = (0, import_react.useState)("");
	const [schoolInput, setSchoolInput] = (0, import_react.useState)("");
	const [emailInput, setEmailInput] = (0, import_react.useState)("");
	const [passwordInput, setPasswordInput] = (0, import_react.useState)("");
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const [regClass, setRegClass] = (0, import_react.useState)(8);
	const [authError, setAuthError] = (0, import_react.useState)(null);
	const [authErrorCode, setAuthErrorCode] = (0, import_react.useState)("");
	const [resetNotice, setResetNotice] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [editName, setEditName] = (0, import_react.useState)("");
	const [editSchool, setEditSchool] = (0, import_react.useState)("");
	const [editClass, setEditClass] = (0, import_react.useState)(8);
	const [saveMessage, setSaveMessage] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		setAuthTab(resolvedTab);
		setAuthError(null);
		setAuthErrorCode("");
		setResetNotice(null);
		clearAuthNoticeError();
	}, [resolvedTab, clearAuthNoticeError]);
	(0, import_react.useEffect)(() => {
		if (authNoticeError) {
			setAuthError(authNoticeError);
			setAuthErrorCode(authNoticeErrorCode || "");
		}
	}, [authNoticeError, authNoticeErrorCode]);
	(0, import_react.useEffect)(() => {
		document.title = "Player Profile & Streaks | Quiz Arena – Starline Adventures";
	}, []);
	(0, import_react.useEffect)(() => {
		if (profile) {
			setEditName(profile.displayName || "");
			setEditSchool(profile.schoolName || "");
			setEditClass(profile.selectedClass || 8);
		}
	}, [profile]);
	const switchAuthTab = (nextTab) => {
		setAuthTab(nextTab);
		setAuthError(null);
		setAuthErrorCode("");
		setResetNotice(null);
		clearAuthNoticeError();
	};
	const handleGoogle = async () => {
		setAuthError(null);
		setAuthErrorCode("");
		setResetNotice(null);
		clearAuthNoticeError();
		setBusy(true);
		try {
			await loginWithGoogle();
		} catch (err) {
			const friendly = getFriendlyAuthError(err, "google");
			setAuthError(friendly.message);
			setAuthErrorCode(friendly.code);
		} finally {
			setBusy(false);
		}
	};
	const handleGoogleRedirect = async () => {
		setAuthError(null);
		setAuthErrorCode("");
		setResetNotice(null);
		clearAuthNoticeError();
		setBusy(true);
		try {
			await loginWithGoogleRedirect();
		} catch (err) {
			const friendly = getFriendlyAuthError(err, "google");
			setAuthError(friendly.message);
			setAuthErrorCode(friendly.code);
		} finally {
			setBusy(false);
		}
	};
	const handleEmailSubmit = async (e) => {
		e.preventDefault();
		setAuthError(null);
		setAuthErrorCode("");
		setResetNotice(null);
		clearAuthNoticeError();
		setBusy(true);
		try {
			if (authTab === "login") await loginWithEmail(emailInput, passwordInput);
			else if (authTab === "register") {
				if (nameInput.trim().length < 2) throw new Error("Please enter your full name or nickname (min 2 characters).");
				await registerStudent(nameInput, emailInput, passwordInput, regClass, schoolInput);
			}
		} catch (err) {
			const friendly = getFriendlyAuthError(err, authTab === "register" ? "register" : "login");
			setAuthError(friendly.message);
			setAuthErrorCode(friendly.code);
		} finally {
			setBusy(false);
		}
	};
	const handleResetSubmit = async (e) => {
		e.preventDefault();
		setAuthError(null);
		setAuthErrorCode("");
		setResetNotice(null);
		clearAuthNoticeError();
		setBusy(true);
		try {
			await resetPassword(emailInput);
			setResetNotice(`Password reset email sent to ${emailInput.trim()}. Please check your inbox and spam folder for the reset link. (If you originally registered with Google, use "Continue with Google" above.)`);
		} catch (err) {
			const friendly = getFriendlyAuthError(err, "reset");
			setAuthError(friendly.message);
			setAuthErrorCode(friendly.code);
		} finally {
			setBusy(false);
		}
	};
	const handleProfileSave = async (e) => {
		e.preventDefault();
		setSaveMessage(null);
		setBusy(true);
		try {
			await saveClassAndName(editName, editClass, editSchool);
			setSaveMessage("Profile updated successfully.");
		} catch (err) {
			setSaveMessage(err instanceof Error ? err.message : "Could not update profile.");
		} finally {
			setBusy(false);
		}
	};
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 rounded-2xl bg-neutral-100 dark:bg-neutral-800 animate-pulse max-w-4xl mx-auto" });
	if (!user) {
		const showLoginHelpers = authErrorCode === "auth/invalid-credential" || authErrorCode === "auth/invalid-login-credentials" || authErrorCode === "auth/wrong-password" || authErrorCode === "auth/user-not-found" || authErrorCode === "auth/account-exists-with-different-credential";
		const showRedirectFallback = authErrorCode === "auth/popup-blocked";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-lg mx-auto rounded-3xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8 shadow-sm space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-12 h-12 rounded-2xl bg-[#FFEBD6] text-[#B84B06] flex items-center justify-center mx-auto",
							children: authTab === "reset" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "w-6 h-6" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "w-6 h-6" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-bold uppercase tracking-wider text-[#B84B06] dark:text-[#FDBA74]",
							children: "Starline Adventures · Quiz Arena"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-display text-2xl sm:text-3xl font-extrabold text-[#1A1A1A] dark:text-white",
							children: authTab === "reset" ? "Reset Your Password" : authTab === "register" ? "Create Player Account" : "Sign In to Play Quiz Arena"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-neutral-600 dark:text-neutral-300",
							children: authTab === "reset" ? "Enter your registered email address and Firebase will send you a secure password reset link." : "Sign in or sign up to unlock all 6 Quiz Arenas, Multiplayer Battles & Tournaments. Your scores, attempts, and progress are automatically saved."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: busy,
					onClick: handleGoogle,
					className: "w-full min-h-[48px] py-3 px-4 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:border-[#B84B06] bg-white dark:bg-[#1A1A1A] text-[#1A1A1A] dark:text-white font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "w-5 h-5 rounded-full bg-[#E8771F] text-white text-xs font-bold flex items-center justify-center",
						children: "G"
					}), "Continue with Google"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative flex items-center py-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-grow border-t border-neutral-200 dark:border-neutral-700" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "px-3 text-xs font-semibold text-neutral-500 uppercase",
							children: "or Email"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-grow border-t border-neutral-200 dark:border-neutral-700" })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-2 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => switchAuthTab("login"),
						className: `min-h-[48px] py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${authTab === "login" || authTab === "reset" ? "bg-white dark:bg-[#222222] text-[#B84B06] dark:text-[#FB923C] shadow-sm" : "text-neutral-700 dark:text-neutral-300"}`,
						children: "Login"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => switchAuthTab("register"),
						className: `min-h-[48px] py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${authTab === "register" ? "bg-white dark:bg-[#222222] text-[#B84B06] dark:text-[#FB923C] shadow-sm" : "text-neutral-700 dark:text-neutral-300"}`,
						children: "Sign Up"
					})]
				}),
				authTab === "reset" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleResetSubmit,
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "reset-email",
							className: "block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1",
							children: "Account Email Address"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "reset-email",
							type: "email",
							required: true,
							autoComplete: "email",
							value: emailInput,
							onChange: (e) => setEmailInput(e.target.value),
							placeholder: "player@example.com",
							className: "w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
						})] }),
						authError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: authError }), authErrorCode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] font-mono opacity-80",
								children: ["Error code: ", authErrorCode]
							})]
						}),
						resetNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: resetNotice })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: busy,
							className: "w-full min-h-[48px] py-3 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] text-white font-display font-bold text-sm transition-colors cursor-pointer",
							children: busy ? "Sending Reset Link..." : "Send Password Reset Email"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => switchAuthTab("login"),
							className: "w-full py-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-[#E8771F] cursor-pointer",
							children: "← Back to Sign In"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleEmailSubmit,
					className: "space-y-4",
					children: [
						authTab === "register" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "reg-name",
							className: "block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1",
							children: "Display Name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "reg-name",
							type: "text",
							required: true,
							minLength: 2,
							autoComplete: "name",
							value: nameInput,
							onChange: (e) => setNameInput(e.target.value),
							placeholder: "e.g., Aarav Patil",
							className: "w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "reg-class",
								className: "block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1",
								children: "Class Selection"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								id: "reg-class",
								value: regClass,
								onChange: (e) => setRegClass(Number(e.target.value)),
								className: "w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] dark:text-white",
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
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "reg-school",
								className: "block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1",
								children: "School (Optional)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "reg-school",
								type: "text",
								value: schoolInput,
								onChange: (e) => setSchoolInput(e.target.value),
								placeholder: "e.g., Fergusson High",
								className: "w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
							})] })]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "auth-email",
							className: "block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1",
							children: "Email Address"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "auth-email",
							type: "email",
							required: true,
							autoComplete: "email",
							value: emailInput,
							onChange: (e) => setEmailInput(e.target.value),
							placeholder: "player@example.com",
							className: "w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between mb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "auth-password",
								className: "block text-xs font-semibold text-neutral-700 dark:text-neutral-300",
								children: "Password"
							}), authTab === "login" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => switchAuthTab("reset"),
								className: "text-xs font-semibold text-[#E8771F] hover:text-[#FF4500] cursor-pointer",
								children: "Forgot password?"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "auth-password",
								type: showPassword ? "text" : "password",
								required: true,
								minLength: 6,
								autoComplete: authTab === "login" ? "current-password" : "new-password",
								value: passwordInput,
								onChange: (e) => setPasswordInput(e.target.value),
								placeholder: "Minimum 6 characters",
								className: "w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3.5 py-2.5 pr-10 text-sm text-[#1A1A1A] dark:text-white"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowPassword((prev) => !prev),
								"aria-label": showPassword ? "Hide password" : "Show password",
								className: "absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 cursor-pointer",
								children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-4 h-4" })
							})]
						})] }),
						authError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: authError }),
								authErrorCode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] font-mono opacity-80",
									children: ["Error code: ", authErrorCode]
								}),
								(showLoginHelpers || showRedirectFallback) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-3 pt-1",
									children: [showRedirectFallback && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: busy,
										onClick: () => void handleGoogleRedirect(),
										className: "font-bold underline hover:text-red-900 dark:hover:text-red-100 cursor-pointer",
										children: "Try Google Redirect Sign-In"
									}), showLoginHelpers && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										authTab !== "login" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => switchAuthTab("login"),
											className: "font-bold underline hover:text-red-900 dark:hover:text-red-100 cursor-pointer",
											children: "Sign In with Email"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => switchAuthTab("reset"),
											className: "font-bold underline hover:text-red-900 dark:hover:text-red-100 cursor-pointer",
											children: "Reset Password"
										}),
										authErrorCode !== "auth/account-exists-with-different-credential" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => switchAuthTab("register"),
											className: "font-bold underline hover:text-red-900 dark:hover:text-red-100 cursor-pointer",
											children: "Create New Account"
										})
									] })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: busy,
							className: "w-full min-h-[48px] py-3 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] text-white font-display font-bold text-sm transition-colors cursor-pointer",
							children: busy ? "Please wait..." : authTab === "login" ? "Sign In" : "Create Player Account"
						})
					]
				})
			]
		});
	}
	const earnedBadges = new Set(profile?.badges || []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-5xl mx-auto space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-3xl bg-[#1A1A1A] text-white p-6 sm:p-8 border border-neutral-800 flex flex-col md:flex-row md:items-center justify-between gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs font-bold uppercase tracking-wider text-[#FFEBD6]",
						children: [
							"Verified Player Profile · Class ",
							profile?.selectedClass || 8,
							profile?.schoolName ? ` · ${profile.schoolName}` : ""
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-3xl font-extrabold mt-1",
						children: profile?.displayName || user.displayName || "Player"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-neutral-400 mt-1",
						children: user.email
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-wrap items-center gap-3",
						children: [isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/admin",
							className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E8771F] text-white text-xs font-bold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4" }), adminRole === "venue" ? "Open Venue Admin Console" : "Open Admin Console"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void logout(),
							className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "w-4 h-4" }), "Logout"]
						})]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-white/5 border border-white/10 p-4 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-neutral-400",
								children: "Total Points"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-mono text-2xl font-extrabold text-[#E8771F] mt-1 tabular-nums",
								children: profile?.totalPoints ?? 0
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-white/5 border border-white/10 p-4 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-neutral-400",
								children: "Best Score"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-mono text-2xl font-extrabold text-white mt-1 tabular-nums",
								children: profile?.bestScore ?? 0
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-white/5 border border-white/10 p-4 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-neutral-400",
								children: "Quizzes"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-mono text-2xl font-extrabold text-[#FFEBD6] mt-1 tabular-nums",
								children: profile?.quizzesCompleted ?? 0
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-white/5 border border-white/10 p-4 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs text-neutral-400 flex items-center justify-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "w-3.5 h-3.5 text-[#FF4500]" }), " Streak"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-mono text-2xl font-extrabold text-emerald-400 mt-1 tabular-nums",
								children: [profile?.dailyStreak ?? 0, "d"]
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "lg:col-span-5 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white mb-4",
						children: "Edit Profile, School & Class"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleProfileSave,
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "edit-name",
								className: "block text-xs font-semibold text-neutral-600 dark:text-neutral-300 mb-1",
								children: "Display Name"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "edit-name",
								type: "text",
								required: true,
								minLength: 2,
								maxLength: 80,
								value: editName,
								onChange: (e) => setEditName(e.target.value),
								className: "w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "edit-school",
								className: "block text-xs font-semibold text-neutral-600 dark:text-neutral-300 mb-1",
								children: "School / Organization Name"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "edit-school",
								type: "text",
								maxLength: 100,
								value: editSchool,
								onChange: (e) => setEditSchool(e.target.value),
								placeholder: "Optional school name for School Leaderboard",
								className: "w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "edit-class",
								className: "block text-xs font-semibold text-neutral-600 dark:text-neutral-300 mb-1",
								children: "Active School Class"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								id: "edit-class",
								value: editClass,
								onChange: (e) => setEditClass(Number(e.target.value)),
								className: "w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] dark:text-white",
								children: [
									5,
									6,
									7,
									8,
									9,
									10
								].map((cls) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: cls,
									children: [
										"Class ",
										cls,
										" (Maharashtra Board)"
									]
								}, cls))
							})] }),
							saveMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs font-semibold text-emerald-600 dark:text-emerald-400",
								children: saveMessage
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "submit",
								disabled: busy,
								className: "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] text-white text-sm font-semibold cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-4 h-4" }), "Save Changes"]
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "lg:col-span-7 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, { className: "w-5 h-5 text-[#E8771F]" }), "Achievement Badges"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono text-xs font-bold text-[#E8771F] tabular-nums",
							children: [
								earnedBadges.size,
								" / ",
								badgesCatalog.length
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
						children: badgesCatalog.map((b) => {
							const unlocked = earnedBadges.has(b.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `p-3.5 rounded-xl border flex items-start gap-3 ${unlocked ? "border-[#E8771F] bg-[#FFEBD6]/45 dark:bg-[#E8771F]/15" : "border-neutral-200 dark:border-neutral-800 opacity-55"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${unlocked ? "bg-[#E8771F] text-white" : "bg-neutral-200 dark:bg-neutral-800 text-neutral-500"}`,
									children: unlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { className: "w-4 h-4" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-sm font-bold text-[#1A1A1A] dark:text-white",
									children: b.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-neutral-600 dark:text-neutral-400 mt-0.5",
									children: b.description
								})] })]
							}, b.id);
						})
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-6 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-bold text-[#1A1A1A] dark:text-white",
						children: "Previous Quiz History"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "text-xs font-semibold text-[#E8771F] hover:underline",
						children: "Play Another Arena →"
					})]
				}), history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-8 text-center text-sm text-neutral-500 dark:text-neutral-400",
					children: "No completed quizzes recorded on this account yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-left border-collapse text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "bg-neutral-50 dark:bg-neutral-900/40 border-b border-neutral-200 dark:border-neutral-800 text-xs uppercase text-neutral-500 dark:text-neutral-400",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-5",
									children: "Date"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-5",
									children: "Arena"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-5",
									children: "Mode"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-5",
									children: "Score"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-5",
									children: "Accuracy"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-5",
									children: "Level"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
							className: "divide-y divide-neutral-100 dark:divide-neutral-800",
							children: history.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-3 px-5 text-xs text-neutral-500 dark:text-neutral-400 whitespace-nowrap",
									children: new Date(item.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-3 px-5 font-semibold text-[#1A1A1A] dark:text-white",
									children: [item.category, item.classLevel ? ` (Class ${item.classLevel})` : ""]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-3 px-5 capitalize text-neutral-600 dark:text-neutral-300",
									children: item.mode.replace("-", " ")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-3 px-5 font-mono font-bold text-[#E8771F] tabular-nums",
									children: [
										item.score,
										"/",
										item.totalQuestions
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-3 px-5 font-mono tabular-nums text-[#1A1A1A] dark:text-white",
									children: [item.percentage, "%"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-3 px-5 text-xs font-semibold text-neutral-600 dark:text-neutral-300",
									children: item.performanceLevel
								})
							] }, item.id))
						})]
					})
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
	init_AuthContext();
	init_authErrors();
	import_jsx_runtime = require_jsx_runtime();
}))();
export { ProfilePage };
