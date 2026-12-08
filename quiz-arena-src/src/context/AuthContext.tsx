import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile as updateFirebaseProfile,
  signOut
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { BadgeMeta, QuizProfile, QuizResultRecord } from '../types';
import { fetchMyProfile, updateMyProfile } from '../api/quizApi';
import {
  fetchUserFirestoreData,
  saveQuizAttemptToFirestore,
  syncUserAndProfileOnAuth
} from '../services/firestoreQuizStore';
import { extractFirebaseAuthCode, getFriendlyAuthError, logSafeAuthDiagnostic } from '../utils/authErrors';

const DEFAULT_BADGES_CATALOG: BadgeMeta[] = [
  { id: 'first_quiz', name: 'First Game', description: 'Completed your first verified quiz in Quiz Arena', icon: 'Sparkles' },
  { id: 'quiz_master', name: 'Quiz Master', description: 'Maintained 85%+ accuracy across 5 or more verified games', icon: 'Crown' },
  { id: 'brain_champion', name: 'Brain Champion', description: 'Scored 90%+ in Fun & Entertainment or General Knowledge', icon: 'Brain' },
  { id: 'adventure_explorer', name: 'Adventure Explorer', description: 'Completed quizzes across 3 or more gaming arenas', icon: 'Compass' },
  { id: 'knowledge_expert', name: 'Knowledge Expert', description: 'Earned 150+ cumulative Quiz Arena points', icon: 'BookOpen' },
  { id: 'daily_streak', name: 'Daily Streak', description: 'Completed Daily Challenges on 3+ consecutive IST days', icon: 'Flame' },
  { id: 'perfect_score', name: 'Perfectionist', description: 'Achieved 100% accuracy in a quiz of 5+ questions', icon: 'Target' },
  { id: 'centurion', name: 'Centurion', description: 'Completed a 100-question Full Test marathon', icon: 'Award' }
];

function mergeProfiles(
  fsProfile: QuizProfile | null,
  apiProfile: QuizProfile | null
): QuizProfile | null {
  if (!fsProfile && !apiProfile) return null;
  if (!fsProfile) return apiProfile;
  if (!apiProfile) return fsProfile;

  const fsUpdated = String(fsProfile.updatedAt || '');
  const apiUpdated = String(apiProfile.updatedAt || '');
  const newer = fsUpdated >= apiUpdated ? fsProfile : apiProfile;

  return {
    ...apiProfile,
    ...fsProfile,
    displayName: newer.displayName || fsProfile.displayName || apiProfile.displayName,
    selectedClass: newer.selectedClass || fsProfile.selectedClass || apiProfile.selectedClass,
    schoolName: newer.schoolName ?? fsProfile.schoolName ?? apiProfile.schoolName ?? '',
    email: fsProfile.email || apiProfile.email,
    totalPoints: Math.max(Number(fsProfile.totalPoints || 0), Number(apiProfile.totalPoints || 0)),
    bestScore: Math.max(Number(fsProfile.bestScore || 0), Number(apiProfile.bestScore || 0)),
    bestPercentage: Math.max(Number(fsProfile.bestPercentage || 0), Number(apiProfile.bestPercentage || 0)),
    quizzesCompleted: Math.max(Number(fsProfile.quizzesCompleted || 0), Number(apiProfile.quizzesCompleted || 0)),
    dailyStreak: Math.max(Number(fsProfile.dailyStreak || 0), Number(apiProfile.dailyStreak || 0)),
    lastDailyDate:
      String(fsProfile.lastDailyDate || '') >= String(apiProfile.lastDailyDate || '')
        ? fsProfile.lastDailyDate || ''
        : apiProfile.lastDailyDate || '',
    lastPlayedAt:
      String(fsProfile.lastPlayedAt || '') >= String(apiProfile.lastPlayedAt || '')
        ? fsProfile.lastPlayedAt || ''
        : apiProfile.lastPlayedAt || '',
    badges: Array.from(new Set([...(fsProfile.badges || []), ...(apiProfile.badges || [])])),
    playedCategories: Array.from(new Set([...(fsProfile.playedCategories || []), ...(apiProfile.playedCategories || [])])),
    role: apiProfile.role || fsProfile.role || 'student',
    managedVenues: apiProfile.managedVenues || fsProfile.managedVenues || [],
    updatedAt: newer.updatedAt || fsProfile.updatedAt || apiProfile.updatedAt,
  };
}

function mergeHistory(
  fsHistory: QuizResultRecord[],
  apiHistory: QuizResultRecord[]
): QuizResultRecord[] {
  const byId = new Map<string, QuizResultRecord>();
  for (const item of apiHistory) {
    if (item && item.id) byId.set(item.id, item);
  }
  for (const item of fsHistory) {
    if (item && item.id) byId.set(item.id, item);
  }
  return Array.from(byId.values())
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
    .slice(0, 60);
}

interface AuthContextValue {
  user: User | null;
  profile: QuizProfile | null;
  history: QuizResultRecord[];
  badgesCatalog: BadgeMeta[];
  isAdmin: boolean;
  adminRole: 'platform' | 'venue' | 'none';
  managedVenues: string[];
  loading: boolean;
  authPending: boolean;
  authNoticeError: string | null;
  authNoticeErrorCode: string;
  clearAuthNoticeError: () => void;
  getIdToken: () => Promise<string | null>;
  loginWithGoogle: () => Promise<void>;
  loginWithGoogleRedirect: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerStudent: (name: string, email: string, password: string, selectedClass: number, schoolName?: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  saveClassAndName: (displayName: string, selectedClass: number, schoolName?: string) => Promise<void>;
  recordCompletedAttempt: (
    result: QuizResultRecord,
    opts?: { profileFromServer?: QuizProfile | null; newBadges?: string[] }
  ) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<QuizProfile | null>(null);
  const [history, setHistory] = useState<QuizResultRecord[]>([]);
  const [badgesCatalog, setBadgesCatalog] = useState<BadgeMeta[]>(DEFAULT_BADGES_CATALOG);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminRole, setAdminRole] = useState<'platform' | 'venue' | 'none'>('none');
  const [managedVenues, setManagedVenues] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [authPending, setAuthPending] = useState(false);
  const [authNoticeError, setAuthNoticeError] = useState<string | null>(null);
  const [authNoticeErrorCode, setAuthNoticeErrorCode] = useState<string>('');
  const authFlowActiveRef = useRef(false);
  const syncedUidSessionRef = useRef<string | null>(null);

  const clearAuthNoticeError = useCallback(() => {
    setAuthNoticeError(null);
    setAuthNoticeErrorCode('');
  }, []);

  const getIdToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  }, []);

  const refreshProfile = useCallback(async () => {
    const fbUser = auth.currentUser;
    if (!fbUser) {
      setProfile(null);
      setHistory([]);
      setIsAdmin(false);
      setAdminRole('none');
      setManagedVenues([]);
      return;
    }

    // Ensure user & quiz_profile documents exist in Firestore on session resume
    let syncedFsProfile: QuizProfile | null = null;
    if (syncedUidSessionRef.current !== fbUser.uid) {
      syncedUidSessionRef.current = fbUser.uid;
      syncedFsProfile = await syncUserAndProfileOnAuth(fbUser);
    }

    const [apiSettled, fsSettled] = await Promise.allSettled([
      (async () => {
        const token = await fbUser.getIdToken();
        return fetchMyProfile(token);
      })(),
      fetchUserFirestoreData(fbUser.uid),
    ]);

    const apiData = apiSettled.status === 'fulfilled' && apiSettled.value.ok ? apiSettled.value : null;
    if (fsSettled.status === 'rejected') {
      throw fsSettled.reason;
    }
    const fsData = fsSettled.value;

    const mergedProfile = mergeProfiles(fsData.profile || syncedFsProfile, apiData?.profile || null);
    const mergedHistory = mergeHistory(fsData.history || [], apiData?.history || []);

    setProfile(mergedProfile);
    setHistory(mergedHistory);
    if (apiData) {
      setBadgesCatalog(apiData.badgesCatalog?.length ? apiData.badgesCatalog : DEFAULT_BADGES_CATALOG);
      setIsAdmin(Boolean(apiData.isAdmin));
      setAdminRole(apiData.adminRole || 'none');
      setManagedVenues(apiData.managedVenues || []);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    void getRedirectResult(auth)
      .then(async (result) => {
        if (!mounted || !result?.user) return;
        syncedUidSessionRef.current = result.user.uid;
        await syncUserAndProfileOnAuth(result.user);
        await refreshProfile();
      })
      .catch((err) => {
        if (!mounted) return;
        logSafeAuthDiagnostic('google', err);
        const friendly = getFriendlyAuthError(err, 'google');
        setAuthNoticeError(friendly.message);
        setAuthNoticeErrorCode(friendly.code);
      });

    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      setUser(fbUser);
      setLoading(false);
      if (fbUser) {
        if (!authFlowActiveRef.current) {
          void refreshProfile().catch((err) => {
            console.warn('Could not sync profile:', err instanceof Error ? err.message : err);
          });
        }
      } else {
        syncedUidSessionRef.current = null;
        setProfile(null);
        setHistory([]);
        setIsAdmin(false);
        setAdminRole('none');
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
      logSafeAuthDiagnostic('google', err);
      const code = extractFirebaseAuthCode(err);
      if (
        (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') &&
        typeof window !== 'undefined' &&
        window.self === window.top
      ) {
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
      logSafeAuthDiagnostic('google', err);
      throw err;
    } finally {
      authFlowActiveRef.current = false;
      setAuthPending(false);
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      throw new Error('Please enter your email address.');
    }
    if (!password) {
      throw new Error('Please enter your password.');
    }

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
      logSafeAuthDiagnostic('login', err);
      throw err;
    } finally {
      authFlowActiveRef.current = false;
      setAuthPending(false);
    }
  };

  const registerStudent = async (
    name: string,
    email: string,
    password: string,
    selectedClass: number,
    schoolName?: string
  ) => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSchool = schoolName?.trim() || '';
    const validClass = Number.isInteger(selectedClass) && selectedClass >= 5 && selectedClass <= 10 ? selectedClass : 8;

    if (cleanName.length < 2) {
      throw new Error('Please enter your full name or nickname (minimum 2 characters).');
    }
    if (!cleanEmail) {
      throw new Error('Please enter a valid email address.');
    }
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }

    clearAuthNoticeError();
    authFlowActiveRef.current = true;
    setAuthPending(true);
    try {
      // 1. Create the Firebase Auth account
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      if (cred.user) {
        // 2. Update Firebase Auth display name
        await updateFirebaseProfile(cred.user, { displayName: cleanName });
        syncedUidSessionRef.current = cred.user.uid;

        // 3. Persist initial user + profile in Firestore database
        await syncUserAndProfileOnAuth(cred.user, {
          displayName: cleanName,
          selectedClass: validClass,
          schoolName: cleanSchool,
          updateProfileInfo: true,
        });

        // 4. Sync profile on Express quiz backend
        const token = await cred.user.getIdToken(true);
        try {
          const res = await updateMyProfile(token, {
            displayName: cleanName,
            selectedClass: validClass,
            schoolName: cleanSchool,
          });
          if (res.ok && res.profile) {
            setProfile(res.profile);
          }
        } catch (profileErr) {
          const msg = profileErr instanceof Error ? profileErr.message : 'Profile backend sync deferred';
          console.warn('Initial profile sync warning:', msg);
        }

        await refreshProfile();
      }
    } catch (err) {
      logSafeAuthDiagnostic('register', err);
      throw err;
    } finally {
      authFlowActiveRef.current = false;
      setAuthPending(false);
    }
  };

  const resetPassword = async (email: string) => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      throw new Error('Please enter your email address to receive a password reset link.');
    }
    clearAuthNoticeError();
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
    } catch (err) {
      logSafeAuthDiagnostic('reset', err);
      throw err;
    }
  };

  const saveClassAndName = async (displayName: string, selectedClass: number, schoolName?: string) => {
    if (!auth.currentUser) return;
    const cleanName = displayName.trim();
    const cleanSchool = schoolName?.trim() || '';

    const updatedFs = await syncUserAndProfileOnAuth(auth.currentUser, {
      displayName: cleanName,
      selectedClass,
      schoolName: cleanSchool,
      updateProfileInfo: true,
    });

    if (cleanName && auth.currentUser.displayName !== cleanName) {
      try {
        await updateFirebaseProfile(auth.currentUser, { displayName: cleanName });
      } catch {
        // Non-blocking
      }
    }

    try {
      const token = await auth.currentUser.getIdToken();
      const res = await updateMyProfile(token, { displayName: cleanName, selectedClass, schoolName: cleanSchool });
      if (res.ok && res.profile) {
        setProfile(mergeProfiles(updatedFs, res.profile));
        return;
      }
    } catch (err) {
      console.warn('Backend profile update note:', err instanceof Error ? err.message : err);
    }

    if (updatedFs) {
      setProfile(updatedFs);
    }
  };

  const recordCompletedAttempt = useCallback(
    async (
      result: QuizResultRecord,
      opts?: { profileFromServer?: QuizProfile | null; newBadges?: string[] }
    ) => {
      const fbUser = auth.currentUser;
      if (!fbUser) return;
      await saveQuizAttemptToFirestore(fbUser, result, opts);
      await refreshProfile();
    },
    [refreshProfile]
  );

  const logout = async () => {
    syncedUidSessionRef.current = null;
    await signOut(auth);
    setProfile(null);
    setHistory([]);
    setIsAdmin(false);
    setAdminRole('none');
    setManagedVenues([]);
  };

  return (
    <AuthContext.Provider
      value={{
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
        recordCompletedAttempt,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
