import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile as updateFirebaseProfile,
  signOut
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { BadgeMeta, QuizProfile, QuizResultRecord } from '../types';
import { fetchMyProfile, updateMyProfile } from '../api/quizApi';

interface AuthContextValue {
  user: User | null;
  profile: QuizProfile | null;
  history: QuizResultRecord[];
  badgesCatalog: BadgeMeta[];
  isAdmin: boolean;
  adminRole: 'platform' | 'venue' | 'none';
  managedVenues: string[];
  loading: boolean;
  getIdToken: () => Promise<string | null>;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerStudent: (name: string, email: string, password: string, selectedClass: number, schoolName?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  saveClassAndName: (displayName: string, selectedClass: number, schoolName?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<QuizProfile | null>(null);
  const [history, setHistory] = useState<QuizResultRecord[]>([]);
  const [badgesCatalog, setBadgesCatalog] = useState<BadgeMeta[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminRole, setAdminRole] = useState<'platform' | 'venue' | 'none'>('none');
  const [managedVenues, setManagedVenues] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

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
      console.warn('Could not sync profile:', err);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        await refreshProfile();
      } else {
        setProfile(null);
        setHistory([]);
        setIsAdmin(false);
        setAdminRole('none');
        setManagedVenues([]);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [refreshProfile]);

  const loginWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
    await refreshProfile();
  };

  const loginWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
    await refreshProfile();
  };

  const registerStudent = async (name: string, email: string, password: string, selectedClass: number, schoolName?: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (cred.user) {
      await updateFirebaseProfile(cred.user, { displayName: name.trim() });
      const token = await cred.user.getIdToken(true);
      await updateMyProfile(token, { displayName: name.trim(), selectedClass, schoolName: schoolName?.trim() || '' });
      await refreshProfile();
    }
  };

  const saveClassAndName = async (displayName: string, selectedClass: number, schoolName?: string) => {
    if (!auth.currentUser) return;
    const token = await auth.currentUser.getIdToken();
    const res = await updateMyProfile(token, { displayName, selectedClass, schoolName });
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
        getIdToken,
        loginWithGoogle,
        loginWithEmail,
        registerStudent,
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
