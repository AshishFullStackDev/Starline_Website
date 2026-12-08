import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { LeaderboardEntry, QuizProfile, QuizResultRecord } from '../types';

function clampText(val: unknown, maxLen: number, fallback = ''): string {
  const clean = typeof val === 'string' ? val.trim() : '';
  return (clean || fallback).slice(0, maxLen);
}

function resolveSafeDisplayName(name: unknown, email?: string | null): string {
  const clean = typeof name === 'string' ? name.trim().slice(0, 80) : '';
  if (clean.length >= 2) return clean;
  const emailPrefix = email ? email.split('@')[0].trim().slice(0, 80) : '';
  if (emailPrefix.length >= 2) return emailPrefix;
  return 'Explorer';
}

function clampClass(val: unknown): number {
  const n = Number(val);
  return Number.isInteger(n) && n >= 5 && n <= 10 ? n : 8;
}

function sanitizeDocId(rawId: string, fallbackPrefix = 'rec'): string {
  const cleaned = String(rawId || '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  if (cleaned.length > 0) return cleaned;
  return `${fallbackPrefix}_${Date.now()}`;
}

export function getIstDateKeysClient(now = new Date()): {
  dailyKey: string;
  yesterdayKey: string;
  weeklyKey: string;
  monthlyKey: string;
} {
  const istMs = now.getTime() + 5.5 * 60 * 60 * 1000;
  const ist = new Date(istMs);
  const dailyKey = ist.toISOString().slice(0, 10);
  const yesterday = new Date(istMs - 24 * 60 * 60 * 1000);
  const yesterdayKey = yesterday.toISOString().slice(0, 10);
  const monthlyKey = dailyKey.slice(0, 7);

  const d = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  const weeklyKey = `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;

  return { dailyKey, yesterdayKey, weeklyKey, monthlyKey };
}

export async function syncUserAndProfileOnAuth(
  fbUser: User,
  options?: {
    displayName?: string;
    selectedClass?: number;
    schoolName?: string;
    updateProfileInfo?: boolean;
  }
): Promise<QuizProfile | null> {
  const uid = sanitizeDocId(fbUser.uid, 'usr');
  const nowIso = new Date().toISOString();
  const safeName = resolveSafeDisplayName(options?.displayName ?? fbUser.displayName, fbUser.email);
  const safeEmail = clampText(fbUser.email, 120, 'player@starline.local');
  const safeClass = clampClass(options?.selectedClass);
  const safeSchool = clampText(options?.schoolName, 120);

  // 1. Sync /users/{uid} record
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);
  let userSnap;
  try {
    userSnap = await getDoc(userRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }

  if (!userSnap.exists()) {
    const newUserDoc: Record<string, unknown> = {
      uid,
      email: safeEmail,
      displayName: safeName,
      role: 'student',
      selectedClass: safeClass,
      lastLoginAt: nowIso,
      createdAt: nowIso,
      updatedAt: nowIso,
      ...(fbUser.photoURL ? { photoURL: clampText(fbUser.photoURL, 500) } : {}),
      ...(safeSchool ? { schoolName: safeSchool } : {}),
    };
    try {
      await setDoc(userRef, newUserDoc);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, userPath);
    }
  } else {
    const existingData = userSnap.data() as Record<string, unknown>;
    const userUpdate: Record<string, unknown> = {
      lastLoginAt: nowIso,
      updatedAt: nowIso,
    };
    if (options?.updateProfileInfo) {
      userUpdate.displayName = safeName;
      userUpdate.selectedClass = safeClass;
      userUpdate.schoolName = safeSchool;
    } else if (!existingData.displayName && safeName) {
      userUpdate.displayName = safeName;
    }
    if (fbUser.photoURL && !existingData.photoURL) {
      userUpdate.photoURL = clampText(fbUser.photoURL, 500);
    }
    try {
      await updateDoc(userRef, userUpdate);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, userPath);
    }
  }

  // 2. Sync /quiz_profiles/{uid} record
  const profilePath = `quiz_profiles/${uid}`;
  const profileRef = doc(db, 'quiz_profiles', uid);
  let profileSnap;
  try {
    profileSnap = await getDoc(profileRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, profilePath);
  }

  if (!profileSnap.exists()) {
    const initialProfile: QuizProfile = {
      uid,
      displayName: safeName,
      ...(fbUser.email ? { email: safeEmail } : {}),
      selectedClass: safeClass,
      schoolName: safeSchool,
      totalPoints: 0,
      bestScore: 0,
      bestPercentage: 0,
      quizzesCompleted: 0,
      dailyStreak: 0,
      lastDailyDate: '',
      lastPlayedAt: '',
      badges: [],
      playedCategories: [],
      managedVenues: [],
      role: 'student',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    try {
      await setDoc(profileRef, initialProfile);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, profilePath);
    }
    return initialProfile;
  }

  const currentProfile = profileSnap.data() as QuizProfile;
  if (options?.updateProfileInfo) {
    const profilePatch: Record<string, unknown> = {
      displayName: safeName,
      selectedClass: safeClass,
      schoolName: safeSchool,
      updatedAt: nowIso,
    };
    try {
      await updateDoc(profileRef, profilePatch);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, profilePath);
    }

    // Keep leaderboard display metadata synchronized if leaderboard entry exists
    const lbPath = `leaderboard_entries/${uid}`;
    const lbRef = doc(db, 'leaderboard_entries', uid);
    let lbSnap;
    try {
      lbSnap = await getDoc(lbRef);
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, lbPath);
    }
    if (lbSnap.exists()) {
      try {
        await updateDoc(lbRef, {
          displayName: safeName,
          selectedClass: safeClass,
          schoolName: safeSchool,
          updatedAt: nowIso,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, lbPath);
      }
    }

    return {
      ...currentProfile,
      displayName: safeName,
      selectedClass: safeClass,
      schoolName: safeSchool,
      updatedAt: nowIso,
    };
  }

  return currentProfile;
}

export async function fetchUserFirestoreData(uid: string): Promise<{
  profile: QuizProfile | null;
  history: QuizResultRecord[];
}> {
  const safeUid = sanitizeDocId(uid, 'usr');
  const profilePath = `quiz_profiles/${safeUid}`;
  let profile: QuizProfile | null = null;
  try {
    const snap = await getDoc(doc(db, 'quiz_profiles', safeUid));
    if (snap.exists()) {
      profile = snap.data() as QuizProfile;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, profilePath);
  }

  const resultsPath = 'quiz_results';
  let history: QuizResultRecord[] = [];
  try {
    const q = query(
      collection(db, resultsPath),
      where('uid', '==', safeUid),
      limit(50)
    );
    const qs = await getDocs(q);
    history = qs.docs
      .map((d) => d.data() as QuizResultRecord)
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, resultsPath);
  }

  return { profile, history };
}

export async function saveQuizAttemptToFirestore(
  fbUser: User,
  rawResult: QuizResultRecord,
  options?: {
    profileFromServer?: QuizProfile | null;
    newBadges?: string[];
  }
): Promise<QuizProfile> {
  const uid = sanitizeDocId(fbUser.uid, 'usr');
  const resultId = sanitizeDocId(rawResult.id, 'res');
  const nowIso = new Date().toISOString();
  const keys = getIstDateKeysClient();
  const safeName = resolveSafeDisplayName(
    options?.profileFromServer?.displayName || rawResult.displayName || fbUser.displayName,
    fbUser.email
  );

  // 1. Ensure player profile exists before recording attempt
  const profilePath = `quiz_profiles/${uid}`;
  const profileRef = doc(db, 'quiz_profiles', uid);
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
      schoolName: options?.profileFromServer?.schoolName || '',
    });
    try {
      profileSnap = await getDoc(profileRef);
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, profilePath);
    }
  }

  const existingProfile = (profileSnap.data() as QuizProfile) || {
    uid,
    displayName: safeName,
    selectedClass: 8,
    schoolName: '',
    totalPoints: 0,
    bestScore: 0,
    bestPercentage: 0,
    quizzesCompleted: 0,
    dailyStreak: 0,
    lastDailyDate: '',
    lastPlayedAt: '',
    badges: [],
    playedCategories: [],
    role: 'student' as const,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  // 2. Persist immutable quiz attempt document in /quiz_results/{resultId}
  const safeTotalQuestions = Math.max(1, Math.min(200, Math.round(Number(rawResult.totalQuestions) || 10)));
  const safeAttempted = Math.max(0, Math.min(200, Math.round(Number(rawResult.attempted) || 0)));
  const safeCorrect = Math.max(0, Math.min(200, Math.round(Number(rawResult.correct) || 0)));
  const safeIncorrect = Math.max(0, Math.min(200, Math.round(Number(rawResult.incorrect) || 0)));
  const safeUnanswered = Math.max(0, Math.min(200, Math.round(Number(rawResult.unanswered) || 0)));
  const safeScore = Math.max(0, Math.min(200, Math.round(Number(rawResult.score) || 0)));
  const safePercentage = Math.max(0, Math.min(100, Math.round(Number(rawResult.percentage) || 0)));
  const safeTimeSeconds = Math.max(1, Math.min(86400, Math.round(Number(rawResult.timeTakenSeconds) || 1)));
  const safeCategory = clampText(rawResult.category, 64, 'general-knowledge');

  const resultDoc: Record<string, unknown> = {
    id: resultId,
    uid,
    displayName: resolveSafeDisplayName(existingProfile.displayName || safeName, fbUser.email),
    category: safeCategory,
    subject: clampText(rawResult.subject, 80, 'all'),
    difficulty: clampText(rawResult.difficulty, 16, 'all'),
    mode: clampText(rawResult.mode, 32, 'timed'),
    totalQuestions: safeTotalQuestions,
    attempted: safeAttempted,
    correct: safeCorrect,
    incorrect: safeIncorrect,
    unanswered: safeUnanswered,
    score: safeScore,
    percentage: safePercentage,
    timeTakenSeconds: safeTimeSeconds,
    performanceLevel: clampText(rawResult.performanceLevel, 40, 'Good Effort'),
    createdAt: clampText(rawResult.createdAt, 64, nowIso),
  };

  if (typeof rawResult.classLevel === 'number' && rawResult.classLevel >= 5 && rawResult.classLevel <= 10) {
    resultDoc.classLevel = rawResult.classLevel;
  }
  if (rawResult.venueId) {
    resultDoc.venueId = clampText(rawResult.venueId, 64);
  }
  if (rawResult.tournamentId) {
    resultDoc.tournamentId = clampText(rawResult.tournamentId, 64);
  }
  if (rawResult.roomCode) {
    resultDoc.roomCode = clampText(rawResult.roomCode, 16);
  }

  const resultPath = `quiz_results/${resultId}`;
  try {
    const existingResult = await getDoc(doc(db, 'quiz_results', resultId));
    if (existingResult.exists()) {
      return existingProfile;
    }
    await setDoc(doc(db, 'quiz_results', resultId), resultDoc);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, resultPath);
  }

  // 3. Update player progress in /quiz_profiles/{uid}
  const existingPlayedCats = Array.isArray(existingProfile.playedCategories) ? existingProfile.playedCategories : [];
  const mergedPlayedCats = Array.from(new Set([...existingPlayedCats, safeCategory])).slice(0, 10);

  const serverBadges = Array.isArray(options?.profileFromServer?.badges) ? options!.profileFromServer!.badges : [];
  const extraBadges = Array.isArray(options?.newBadges) ? options!.newBadges : [];
  const existingBadges = Array.isArray(existingProfile.badges) ? existingProfile.badges : [];
  const mergedBadges = Array.from(new Set([...existingBadges, ...serverBadges, ...extraBadges, 'first_quiz'])).slice(0, 30);

  let nextDailyStreak = Number(existingProfile.dailyStreak || 0);
  let nextLastDaily = existingProfile.lastDailyDate || '';
  if (rawResult.mode === 'daily-challenge') {
    if (nextLastDaily !== keys.dailyKey) {
      nextDailyStreak = nextLastDaily === keys.yesterdayKey ? nextDailyStreak + 1 : 1;
      nextLastDaily = keys.dailyKey;
    }
  }
  if (typeof options?.profileFromServer?.dailyStreak === 'number') {
    nextDailyStreak = Math.max(nextDailyStreak, options.profileFromServer.dailyStreak);
  }

  const nextTotalPoints = Math.min(1000000, Math.max(0, Number(existingProfile.totalPoints || 0) + safeScore));
  const nextBestScore = Math.max(Number(existingProfile.bestScore || 0), safeScore);
  const nextBestPct = Math.max(Number(existingProfile.bestPercentage || 0), safePercentage);
  const nextCompleted = Math.min(100000, Number(existingProfile.quizzesCompleted || 0) + 1);

  const progressPatch: Record<string, unknown> = {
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
    updatedAt: nowIso,
  };

  try {
    await updateDoc(profileRef, progressPatch);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, profilePath);
  }

  // 4. Upsert /leaderboard_entries/{uid} (zero-PII public rankings)
  const lbPath = `leaderboard_entries/${uid}`;
  const lbRef = doc(db, 'leaderboard_entries', uid);
  let lbSnap;
  try {
    lbSnap = await getDoc(lbRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, lbPath);
  }

  const prevLb = lbSnap.exists() ? (lbSnap.data() as Record<string, unknown>) : null;
  const nextDailyPoints =
    prevLb && prevLb.dailyKey === keys.dailyKey ? Number(prevLb.dailyPoints || 0) + safeScore : safeScore;
  const nextWeeklyPoints =
    prevLb && prevLb.weeklyKey === keys.weeklyKey ? Number(prevLb.weeklyPoints || 0) + safeScore : safeScore;
  const nextMonthlyPoints =
    prevLb && prevLb.monthlyKey === keys.monthlyKey ? Number(prevLb.monthlyPoints || 0) + safeScore : safeScore;

  const lbPayload: Record<string, unknown> = {
    uid,
    displayName: resolveSafeDisplayName(existingProfile.displayName || safeName, fbUser.email),
    selectedClass: clampClass(existingProfile.selectedClass),
    schoolName: clampText(existingProfile.schoolName, 120),
    category: safeCategory,
    ...(rawResult.venueId ? { venueId: clampText(rawResult.venueId, 64) } : {}),
    totalPoints: prevLb ? Math.min(1000000, Number(prevLb.totalPoints || 0) + safeScore) : nextTotalPoints,
    dailyPoints: Math.min(100000, nextDailyPoints),
    dailyKey: keys.dailyKey,
    weeklyPoints: Math.min(1000000, nextWeeklyPoints),
    weeklyKey: keys.weeklyKey,
    monthlyPoints: Math.min(1000000, nextMonthlyPoints),
    monthlyKey: keys.monthlyKey,
    bestScore: prevLb ? Math.max(Number(prevLb.bestScore || 0), safeScore) : nextBestScore,
    quizzesCompleted: prevLb ? Math.min(100000, Number(prevLb.quizzesCompleted || 0) + 1) : nextCompleted,
    updatedAt: nowIso,
  };

  try {
    if (!lbSnap.exists()) {
      await setDoc(lbRef, lbPayload);
    } else {
      const { uid: _omitUid, ...lbUpdatePatch } = lbPayload;
      void _omitUid;
      await updateDoc(lbRef, lbUpdatePatch);
    }
  } catch (err) {
    handleFirestoreError(err, prevLb ? OperationType.UPDATE : OperationType.CREATE, lbPath);
  }

  return {
    ...existingProfile,
    ...progressPatch,
  } as QuizProfile;
}

export async function fetchFirestoreLeaderboard(maxRows = 100): Promise<LeaderboardEntry[]> {
  const path = 'leaderboard_entries';
  try {
    const q = query(
      collection(db, path),
      orderBy('totalPoints', 'desc'),
      limit(Math.max(1, Math.min(100, maxRows)))
    );
    const snap = await getDocs(q);
    return snap.docs.map((d, idx) => {
      const row = d.data() as Record<string, unknown>;
      return {
        rank: idx + 1,
        uid: String(row.uid || d.id),
        displayName: String(row.displayName || 'Player'),
        selectedClass: Number(row.selectedClass || 8),
        schoolName: typeof row.schoolName === 'string' ? row.schoolName : '',
        category: typeof row.category === 'string' ? row.category : null,
        venueId: typeof row.venueId === 'string' ? row.venueId : null,
        points: Number(row.totalPoints || 0),
        totalPoints: Number(row.totalPoints || 0),
        bestScore: Number(row.bestScore || 0),
        quizzesCompleted: Number(row.quizzesCompleted || 0),
        updatedAt: String(row.updatedAt || ''),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}
