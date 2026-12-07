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
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase';
import { BadgeMeta, QuizProfile, QuizResultRecord } from '../types';
import { fetchMyProfile, updateMyProfile } from '../api/quizApi';
import { extractFirebaseAuthCode, getFriendlyAuthError, logSafeAuthDiagnostic } from '../utils/authErrors';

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
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function ensureFirestoreQuizProfileExists(fbUser: User): Promise<void> {
  try {
    const profileRef = doc(db, 'quiz_profiles', fbUser.uid);
    const snap = await getDoc(profileRef);
    if (snap.exists()) {
      return;
    }
    const nowIso = new Date().toISOString();
    const fallbackName = fbUser.email ? fbUser.email.split('@')[0] : 'Player';
    const safeName = (fbUser.displayName || fallbackName).trim().slice(0, 80) || 'Player';
    await setDoc(profileRef, {
      uid: fbUser.uid,
      displayName: safeName,
      ...(fbUser.email ? { email: fbUser.email.slice(0, 120) } : {}),
      selectedClass: 8,
      schoolName: '',
      totalPoints: 0,
      bestScore: 0,
      bestPercentage: 0,
      quizzesCompleted: 0,
      dailyStreak: 0,
      lastDailyDate: '',
      badges: [],
      managedVenues: [],
      role: 'student',
      createdAt: nowIso,
      updatedAt: nowIso,
    });
  } catch {
    // Non-blocking: backend quiz profile storage remains authoritative if Firestore rules or offline state block client write
  }
}

async function syncFirestoreQuizProfile(
  fbUser: User,
  displayName: string,
  selectedClass: number,
  schoolName: string
): Promise<void> {
  try {
    const profileRef = doc(db, 'quiz_profiles', fbUser.uid);
    const snap = await getDoc(profileRef);
    const nowIso = new Date().toISOString();
    const safeClass = Number.isInteger(selectedClass) && selectedClass >= 5 && selectedClass <= 10 ? selectedClass : 8;
    const safeName = displayName.trim().slice(0, 80) || 'Player';
    const safeSchool = schoolName.trim().slice(0, 120);

    if (!snap.exists()) {
      await setDoc(profileRef, {
        uid: fbUser.uid,
        displayName: safeName,
        ...(fbUser.email ? { email: fbUser.email.slice(0, 120) } : {}),
        selectedClass: safeClass,
        schoolName: safeSchool,
        totalPoints: 0,
        bestScore: 0,
        bestPercentage: 0,
        quizzesCompleted: 0,
        dailyStreak: 0,
        lastDailyDate: '',
        badges: [],
        managedVenues: [],
        role: 'student',
        createdAt: nowIso,
        updatedAt: nowIso,
      });
    } else {
      await updateDoc(profileRef, {
        displayName: safeName,
        selectedClass: safeClass,
        schoolName: safeSchool,
        updatedAt: nowIso,
      });
    }
  } catch {
    // Non-blocking: backend quiz profile storage remains authoritative if Firestore rules or offline state block client write
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<QuizProfile | null>(null);
  const [history, setHistory] = useState<QuizResultRecord[]>([]);
  const [badgesCatalog, setBadgesCatalog] = useState<BadgeMeta[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminRole, setAdminRole] = useState<'platform' | 'venue' | 'none'>('none');
  const [managedVenues, setManagedVenues] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [authPending, setAuthPending] = useState(false);
  const [authNoticeError, setAuthNoticeError] = useState<string | null>(null);
  const [authNoticeErrorCode, setAuthNoticeErrorCode] = useState<string>('');
  const authFlowActiveRef = useRef(false);

  const clearAuthNoticeError = useCallback(() => {
    setAuthNoticeError(null);
    setAuthNoticeErrorCode('');
  }, []);

  const getIdToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) {
      setProfile(null);
      setHistory([]);
      setIsAdmin(false);
      setAdminRole('none');
      setManagedVenues([]);
      return;
    }
    try {
      const token = await auth.currentUser.getIdToken();
      const data = await fetchMyProfile(token);
      if (data.ok) {
        setProfile(data.profile);
        setHistory(data.history || []);
        setBadgesCatalog(data.badgesCatalog || []);
        setIsAdmin(Boolean(data.isAdmin));
        setAdminRole(data.adminRole || 'none');
        setManagedVenues(data.managedVenues || []);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Profile sync unavailable';
      console.warn('Could not sync profile:', msg);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    void getRedirectResult(auth)
      .then(async (result) => {
        if (!mounted || !result?.user) return;
        await ensureFirestoreQuizProfileExists(result.user);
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
          void refreshProfile();
        }
      } else {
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
        await ensureFirestoreQuizProfileExists(cred.user);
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
      await signInWithEmailAndPassword(auth, cleanEmail, password);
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
      // 1. Create the Firebase Auth account first
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      if (cred.user) {
        // 2. Update Firebase Auth display name
        await updateFirebaseProfile(cred.user, { displayName: cleanName });
        // 3. Save profile on backend and Firestore using the newly created account token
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
        await syncFirestoreQuizProfile(cred.user, cleanName, validClass, cleanSchool);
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
    const token = await auth.currentUser.getIdToken();
    const res = await updateMyProfile(token, { displayName: cleanName, selectedClass, schoolName: cleanSchool });
    if (cleanName && auth.currentUser.displayName !== cleanName) {
      try {
        await updateFirebaseProfile(auth.currentUser, { displayName: cleanName });
      } catch {
        // Non-blocking
      }
    }
    await syncFirestoreQuizProfile(auth.currentUser, cleanName, selectedClass, cleanSchool);
    if (res.ok && res.profile) {
      setProfile(res.profile);
    }
  };

  const logout = async () => {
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
