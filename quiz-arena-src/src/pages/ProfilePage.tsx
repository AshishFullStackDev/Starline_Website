import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  KeyRound,
  LogOut,
  Mail,
  Save,
  ShieldCheck,
  Trophy,
  User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getFriendlyAuthError } from '../utils/authErrors';

export function ProfilePage({ initialTab = 'login' }: { initialTab?: 'login' | 'register' }) {
  const {
    user,
    profile,
    history,
    badgesCatalog,
    isAdmin,
    adminRole,
    loading,
    authNoticeError,
    authNoticeErrorCode,
    clearAuthNoticeError,
    loginWithGoogle,
    loginWithGoogleRedirect,
    loginWithEmail,
    registerStudent,
    resetPassword,
    logout,
    saveClassAndName,
  } = useAuth();

  const [searchParams] = useSearchParams();
  const queryTab = searchParams.get('tab');
  const resolvedTab: 'login' | 'register' =
    queryTab === 'register' || queryTab === 'signup'
      ? 'register'
      : queryTab === 'login' || queryTab === 'signin'
      ? 'login'
      : initialTab;

  const [authTab, setAuthTab] = useState<'login' | 'register' | 'reset'>(resolvedTab);
  const [nameInput, setNameInput] = useState('');
  const [schoolInput, setSchoolInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [regClass, setRegClass] = useState<number>(8);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authErrorCode, setAuthErrorCode] = useState<string>('');
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [editName, setEditName] = useState('');
  const [editSchool, setEditSchool] = useState('');
  const [editClass, setEditClass] = useState<number>(8);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    setAuthTab(resolvedTab);
    setAuthError(null);
    setAuthErrorCode('');
    setResetNotice(null);
    clearAuthNoticeError();
  }, [resolvedTab, clearAuthNoticeError]);

  useEffect(() => {
    if (authNoticeError) {
      setAuthError(authNoticeError);
      setAuthErrorCode(authNoticeErrorCode || '');
    }
  }, [authNoticeError, authNoticeErrorCode]);

  useEffect(() => {
    document.title = 'Player Profile & Streaks | Quiz Arena – Starline Adventures';
  }, []);

  useEffect(() => {
    if (profile) {
      setEditName(profile.displayName || '');
      setEditSchool(profile.schoolName || '');
      setEditClass(profile.selectedClass || 8);
    }
  }, [profile]);

  const switchAuthTab = (nextTab: 'login' | 'register' | 'reset') => {
    setAuthTab(nextTab);
    setAuthError(null);
    setAuthErrorCode('');
    setResetNotice(null);
    clearAuthNoticeError();
  };

  const handleGoogle = async () => {
    setAuthError(null);
    setAuthErrorCode('');
    setResetNotice(null);
    clearAuthNoticeError();
    setBusy(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      const friendly = getFriendlyAuthError(err, 'google');
      setAuthError(friendly.message);
      setAuthErrorCode(friendly.code);
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleRedirect = async () => {
    setAuthError(null);
    setAuthErrorCode('');
    setResetNotice(null);
    clearAuthNoticeError();
    setBusy(true);
    try {
      await loginWithGoogleRedirect();
    } catch (err) {
      const friendly = getFriendlyAuthError(err, 'google');
      setAuthError(friendly.message);
      setAuthErrorCode(friendly.code);
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthErrorCode('');
    setResetNotice(null);
    clearAuthNoticeError();
    setBusy(true);
    try {
      if (authTab === 'login') {
        await loginWithEmail(emailInput, passwordInput);
      } else if (authTab === 'register') {
        if (nameInput.trim().length < 2) {
          throw new Error('Please enter your full name or nickname (min 2 characters).');
        }
        await registerStudent(nameInput, emailInput, passwordInput, regClass, schoolInput);
      }
    } catch (err) {
      const friendly = getFriendlyAuthError(err, authTab === 'register' ? 'register' : 'login');
      setAuthError(friendly.message);
      setAuthErrorCode(friendly.code);
    } finally {
      setBusy(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthErrorCode('');
    setResetNotice(null);
    clearAuthNoticeError();
    setBusy(true);
    try {
      await resetPassword(emailInput);
      setResetNotice(
        `Password reset email sent to ${emailInput.trim()}. Please check your inbox and spam folder for the reset link. (If you originally registered with Google, use "Continue with Google" above.)`
      );
    } catch (err) {
      const friendly = getFriendlyAuthError(err, 'reset');
      setAuthError(friendly.message);
      setAuthErrorCode(friendly.code);
    } finally {
      setBusy(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);
    setBusy(true);
    try {
      await saveClassAndName(editName, editClass, editSchool);
      setSaveMessage('Profile updated successfully.');
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : 'Could not update profile.');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <div className="h-64 rounded-2xl bg-neutral-100 dark:bg-neutral-800 animate-pulse max-w-4xl mx-auto" />;
  }

  if (!user) {
    const showLoginHelpers =
      authErrorCode === 'auth/invalid-credential' ||
      authErrorCode === 'auth/invalid-login-credentials' ||
      authErrorCode === 'auth/wrong-password' ||
      authErrorCode === 'auth/user-not-found' ||
      authErrorCode === 'auth/account-exists-with-different-credential';
    const showRedirectFallback = authErrorCode === 'auth/popup-blocked';

    return (
      <div className="max-w-lg mx-auto rounded-3xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#FFEBD6] text-[#B84B06] flex items-center justify-center mx-auto">
            {authTab === 'reset' ? <KeyRound className="w-6 h-6" /> : <User className="w-6 h-6" />}
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#B84B06] dark:text-[#FDBA74]">
            Starline Adventures · Quiz Arena
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1A1A1A] dark:text-white">
            {authTab === 'reset'
              ? 'Reset Your Password'
              : authTab === 'register'
              ? 'Create Player Account'
              : 'Sign In to Play Quiz Arena'}
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-300">
            {authTab === 'reset'
              ? 'Enter your registered email address and Firebase will send you a secure password reset link.'
              : 'Sign in or sign up to unlock all 6 Quiz Arenas, Multiplayer Battles & Tournaments. Your scores, attempts, and progress are automatically saved.'}
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={handleGoogle}
          className="w-full min-h-[48px] py-3 px-4 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:border-[#B84B06] bg-white dark:bg-[#1A1A1A] text-[#1A1A1A] dark:text-white font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
        >
          <span className="w-5 h-5 rounded-full bg-[#E8771F] text-white text-xs font-bold flex items-center justify-center">G</span>
          Continue with Google
        </button>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-neutral-200 dark:border-neutral-700" />
          <span className="px-3 text-xs font-semibold text-neutral-500 uppercase">or Email</span>
          <div className="flex-grow border-t border-neutral-200 dark:border-neutral-700" />
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900">
          <button
            type="button"
            onClick={() => switchAuthTab('login')}
            className={`min-h-[48px] py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              authTab === 'login' || authTab === 'reset'
                ? 'bg-white dark:bg-[#222222] text-[#B84B06] dark:text-[#FB923C] shadow-sm'
                : 'text-neutral-700 dark:text-neutral-300'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => switchAuthTab('register')}
            className={`min-h-[48px] py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              authTab === 'register' ? 'bg-white dark:bg-[#222222] text-[#B84B06] dark:text-[#FB923C] shadow-sm' : 'text-neutral-700 dark:text-neutral-300'
            }`}
          >
            Sign Up
          </button>
        </div>

        {authTab === 'reset' ? (
          <form onSubmit={handleResetSubmit} className="space-y-4">
            <div>
              <label htmlFor="reset-email" className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                Account Email Address
              </label>
              <input
                id="reset-email"
                type="email"
                required
                autoComplete="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="player@example.com"
                className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
              />
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 space-y-1">
                <p>{authError}</p>
                {authErrorCode && (
                  <p className="text-[11px] font-mono opacity-80">Error code: {authErrorCode}</p>
                )}
              </div>
            )}

            {resetNotice && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-2">
                <Mail className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{resetNotice}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[48px] py-3 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] text-white font-display font-bold text-sm transition-colors cursor-pointer"
            >
              {busy ? 'Sending Reset Link...' : 'Send Password Reset Email'}
            </button>

            <button
              type="button"
              onClick={() => switchAuthTab('login')}
              className="w-full py-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-[#E8771F] cursor-pointer"
            >
              ← Back to Sign In
            </button>
          </form>
        ) : (
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            {authTab === 'register' && (
              <>
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Display Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    minLength={2}
                    autoComplete="name"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="e.g., Aarav Patil"
                    className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="reg-class" className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Class Selection
                    </label>
                    <select
                      id="reg-class"
                      value={regClass}
                      onChange={(e) => setRegClass(Number(e.target.value))}
                      className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
                    >
                      {[5, 6, 7, 8, 9, 10].map((cls) => (
                        <option key={cls} value={cls}>Class {cls}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="reg-school" className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      School (Optional)
                    </label>
                    <input
                      id="reg-school"
                      type="text"
                      value={schoolInput}
                      onChange={(e) => setSchoolInput(e.target.value)}
                      placeholder="e.g., Fergusson High"
                      className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="player@example.com"
                className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="auth-password" className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Password
                </label>
                {authTab === 'login' && (
                  <button
                    type="button"
                    onClick={() => switchAuthTab('reset')}
                    className="text-xs font-semibold text-[#E8771F] hover:text-[#FF4500] cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={authTab === 'login' ? 'current-password' : 'new-password'}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3.5 py-2.5 pr-10 text-sm text-[#1A1A1A] dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 space-y-2">
                <p>{authError}</p>
                {authErrorCode && (
                  <p className="text-[11px] font-mono opacity-80">Error code: {authErrorCode}</p>
                )}
                {(showLoginHelpers || showRedirectFallback) && (
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {showRedirectFallback && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleGoogleRedirect()}
                        className="font-bold underline hover:text-red-900 dark:hover:text-red-100 cursor-pointer"
                      >
                        Try Google Redirect Sign-In
                      </button>
                    )}
                    {showLoginHelpers && (
                      <>
                        {authTab !== 'login' && (
                          <button
                            type="button"
                            onClick={() => switchAuthTab('login')}
                            className="font-bold underline hover:text-red-900 dark:hover:text-red-100 cursor-pointer"
                          >
                            Sign In with Email
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => switchAuthTab('reset')}
                          className="font-bold underline hover:text-red-900 dark:hover:text-red-100 cursor-pointer"
                        >
                          Reset Password
                        </button>
                        {authErrorCode !== 'auth/account-exists-with-different-credential' && (
                          <button
                            type="button"
                            onClick={() => switchAuthTab('register')}
                            className="font-bold underline hover:text-red-900 dark:hover:text-red-100 cursor-pointer"
                          >
                            Create New Account
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[48px] py-3 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] text-white font-display font-bold text-sm transition-colors cursor-pointer"
            >
              {busy ? 'Please wait...' : authTab === 'login' ? 'Sign In' : 'Create Player Account'}
            </button>
          </form>
        )}
      </div>
    );
  }

  const earnedBadges = new Set(profile?.badges || []);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header Summary */}
      <section className="rounded-3xl bg-[#1A1A1A] text-white p-6 sm:p-8 border border-neutral-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#FFEBD6]">
            Verified Player Profile · Class {profile?.selectedClass || 8}
            {profile?.schoolName ? ` · ${profile.schoolName}` : ''}
          </div>
          <h1 className="font-display text-3xl font-extrabold mt-1">
            {profile?.displayName || user.displayName || 'Player'}
          </h1>
          <p className="text-sm text-neutral-400 mt-1">{user.email}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E8771F] text-white text-xs font-bold"
              >
                <ShieldCheck className="w-4 h-4" />
                {adminRole === 'venue' ? 'Open Venue Admin Console' : 'Open Admin Console'}
              </Link>
            )}
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-center">
            <div className="text-xs text-neutral-400">Total Points</div>
            <div className="font-mono text-2xl font-extrabold text-[#E8771F] mt-1 tabular-nums">
              {profile?.totalPoints ?? 0}
            </div>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-center">
            <div className="text-xs text-neutral-400">Best Score</div>
            <div className="font-mono text-2xl font-extrabold text-white mt-1 tabular-nums">
              {profile?.bestScore ?? 0}
            </div>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-center">
            <div className="text-xs text-neutral-400">Quizzes</div>
            <div className="font-mono text-2xl font-extrabold text-[#FFEBD6] mt-1 tabular-nums">
              {profile?.quizzesCompleted ?? 0}
            </div>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-center">
            <div className="text-xs text-neutral-400 flex items-center justify-center gap-1">
              <Flame className="w-3.5 h-3.5 text-[#FF4500]" /> Streak
            </div>
            <div className="font-mono text-2xl font-extrabold text-emerald-400 mt-1 tabular-nums">
              {profile?.dailyStreak ?? 0}d
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile Settings */}
        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6">
          <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white mb-4">
            Edit Profile, School &amp; Class
          </h2>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <label htmlFor="edit-name" className="block text-xs font-semibold text-neutral-600 dark:text-neutral-300 mb-1">
                Display Name
              </label>
              <input
                id="edit-name"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="edit-school" className="block text-xs font-semibold text-neutral-600 dark:text-neutral-300 mb-1">
                School / Organization Name
              </label>
              <input
                id="edit-school"
                type="text"
                maxLength={100}
                value={editSchool}
                onChange={(e) => setEditSchool(e.target.value)}
                placeholder="Optional school name for School Leaderboard"
                className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="edit-class" className="block text-xs font-semibold text-neutral-600 dark:text-neutral-300 mb-1">
                Active School Class
              </label>
              <select
                id="edit-class"
                value={editClass}
                onChange={(e) => setEditClass(Number(e.target.value))}
                className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-[#1A1A1A] dark:text-white"
              >
                {[5, 6, 7, 8, 9, 10].map((cls) => (
                  <option key={cls} value={cls}>Class {cls} (Maharashtra Board)</option>
                ))}
              </select>
            </div>

            {saveMessage && (
              <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {saveMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] text-white text-sm font-semibold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Changes
            </button>
          </form>
        </section>

        {/* Achievement Badges */}
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-[#E8771F]" />
              Achievement Badges
            </h2>
            <span className="font-mono text-xs font-bold text-[#E8771F] tabular-nums">
              {earnedBadges.size} / {badgesCatalog.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {badgesCatalog.map((b) => {
              const unlocked = earnedBadges.has(b.id);
              return (
                <div
                  key={b.id}
                  className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                    unlocked
                      ? 'border-[#E8771F] bg-[#FFEBD6]/45 dark:bg-[#E8771F]/15'
                      : 'border-neutral-200 dark:border-neutral-800 opacity-55'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    unlocked ? 'bg-[#E8771F] text-white' : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-500'
                  }`}>
                    {unlocked ? <CheckCircle2 className="w-4 h-4" /> : <Trophy className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#1A1A1A] dark:text-white">{b.name}</div>
                    <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">{b.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Previous Quiz History */}
      <section className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 overflow-hidden">
        <div className="p-6 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
            Previous Quiz History
          </h2>
          <Link to="/" className="text-xs font-semibold text-[#E8771F] hover:underline">
            Play Another Arena →
          </Link>
        </div>

        {history.length === 0 ? (
          <div className="p-8 text-center text-sm text-neutral-500 dark:text-neutral-400">
            No completed quizzes recorded on this account yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-neutral-50 dark:bg-neutral-900/40 border-b border-neutral-200 dark:border-neutral-800 text-xs uppercase text-neutral-500 dark:text-neutral-400">
                  <th className="py-3 px-5">Date</th>
                  <th className="py-3 px-5">Arena</th>
                  <th className="py-3 px-5">Mode</th>
                  <th className="py-3 px-5">Score</th>
                  <th className="py-3 px-5">Accuracy</th>
                  <th className="py-3 px-5">Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {history.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 px-5 text-xs text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
                      {new Date(item.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                    </td>
                    <td className="py-3 px-5 font-semibold text-[#1A1A1A] dark:text-white">
                      {item.category}
                      {item.classLevel ? ` (Class ${item.classLevel})` : ''}
                    </td>
                    <td className="py-3 px-5 capitalize text-neutral-600 dark:text-neutral-300">{item.mode.replace('-', ' ')}</td>
                    <td className="py-3 px-5 font-mono font-bold text-[#E8771F] tabular-nums">
                      {item.score}/{item.totalQuestions}
                    </td>
                    <td className="py-3 px-5 font-mono tabular-nums text-[#1A1A1A] dark:text-white">
                      {item.percentage}%
                    </td>
                    <td className="py-3 px-5 text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                      {item.performanceLevel}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
