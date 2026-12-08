const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const QRCode = require('qrcode');
const {
  SUPPORTED_BOARDS,
  GAME_MODES,
  QUIZ_CATEGORIES,
  QUIZ_CATEGORY_ALIASES,
  resolveCategoryId,
  BASE_QUESTIONS
} = require('./quiz-data');

const ROOT_DIR = path.resolve(__dirname, '..');
const SECURE_STORE_DIR = path.join(ROOT_DIR, '.secure_store');
const QUIZ_STORE_FILE = path.join(SECURE_STORE_DIR, 'quiz_arena_store.json');
const QUIZ_MEDIA_DIR = path.join(SECURE_STORE_DIR, 'quiz_media');

const PLATFORM_ADMIN_EMAILS = new Set([
  'ashishnaik1386@gmail.com',
  'starlineadventure@gmail.com',
  'starlineadventuresales@gmail.com'
]);

const SESSION_SECRET = process.env.QUIZ_SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const BADGE_CATALOG = [
  { id: 'first_quiz', name: 'First Game', description: 'Completed your first verified quiz in Quiz Arena', icon: 'Sparkles' },
  { id: 'quiz_master', name: 'Quiz Master', description: 'Maintained 85%+ accuracy across 5 or more verified games', icon: 'Crown' },
  { id: 'brain_champion', name: 'Brain Champion', description: 'Scored 90%+ in Fun & Entertainment or General Knowledge', icon: 'Brain' },
  { id: 'adventure_explorer', name: 'Adventure Explorer', description: 'Completed quizzes across 3 or more gaming arenas', icon: 'Compass' },
  { id: 'knowledge_expert', name: 'Knowledge Expert', description: 'Earned 150+ cumulative Quiz Arena points', icon: 'BookOpen' },
  { id: 'daily_streak', name: 'Daily Streak', description: 'Completed Daily Challenges on 3+ consecutive IST days', icon: 'Flame' },
  { id: 'perfect_score', name: 'Perfectionist', description: 'Achieved 100% accuracy in a quiz of 5+ questions', icon: 'Target' },
  { id: 'centurion', name: 'Centurion', description: 'Completed a 100-question Full Test marathon', icon: 'Award' }
];

const DEFAULT_SETTINGS = {
  timers: {
    practice: 45,
    timed: 25,
    'rapid-fire': 12,
    'picture-quiz': 30,
    'daily-challenge': 25,
    'family-challenge': 30,
    multiplayer: 20,
    tournament: 25,
    full: 30
  },
  pointsPerCorrect: 1,
  rapidFireBonus: 0,
  allowGuestPlay: true,
  badgeRules: {
    quizMasterMinQuizzes: 5,
    knowledgeExpertPoints: 150,
    dailyStreakTarget: 3
  },
  updatedAt: '2026-01-01T00:00:00.000Z'
};

const SEED_VENUES = [
  {
    id: 'grand-machal-resort',
    slug: 'grand-machal-resort',
    name: 'Grand Machal Hill Resort & Spa',
    type: 'resort',
    location: 'Raigad & Konkan Hills, Maharashtra',
    welcomeMessage: 'Welcome guests! Scan table QR codes to challenge your family on World Travel, Hospitality, Landmarks & Evening Trivia.',
    accentColor: '#0EA5E9',
    logoUrl: '/images/projects/grand_machal.jpg',
    linkedCategories: ['resort-hotel', 'fun-entertainment', 'general-knowledge'],
    guestPlayEnabled: true,
    published: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'srushti-agro-farm',
    slug: 'srushti-agro-farm',
    name: 'Srushti Agro-Tourism & Orchard Farm',
    type: 'agro-tourism',
    location: 'Sahyadri Farm Belt, Maharashtra',
    welcomeMessage: 'Explore Indian Farming, Organic Orchards, Farm Animals & Rural Heritage right from the farm pavilion!',
    accentColor: '#16A34A',
    logoUrl: '/images/projects/srushti_farm.png',
    linkedCategories: ['agro-tourism', 'fun-entertainment', 'general-knowledge'],
    guestPlayEnabled: true,
    published: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'flying-kokan-park',
    slug: 'flying-kokan-park',
    name: 'Flying Kokan Coastal Adventure Park',
    type: 'adventure-park',
    location: 'Devgad, Sindhudurg, Konkan Coast',
    welcomeMessage: 'Test your Zipline, Climbing Wall & Adventure Safety knowledge before or after conquering the Konkan coastal aerial rides!',
    accentColor: '#FF4500',
    logoUrl: '/images/projects/flying_kokan.jpeg',
    linkedCategories: ['adventure-park', 'resort-hotel', 'fun-entertainment'],
    guestPlayEnabled: true,
    published: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'maharashtra-scholars-cup',
    slug: 'maharashtra-scholars-cup',
    name: 'Starline School Scholars Arena',
    type: 'school',
    location: 'Maharashtra State Board Campus Network',
    welcomeMessage: 'Campus Challenge Portal for Classes 5 to 10 across Mathematics, Science, English, History, Geography & Computer Science.',
    accentColor: '#E8771F',
    logoUrl: '/images/logo/logo.jpeg',
    linkedCategories: ['education', 'general-knowledge', 'fun-entertainment'],
    guestPlayEnabled: true,
    published: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z'
  }
];

const SEED_TOURNAMENTS = [
  {
    id: 'konkan-adventure-cup',
    title: 'Konkan Coastal Adventure Cup',
    description: '15-question rapid-paced challenge on Ziplines, Climbing Gear, Rope Courses & Coastal Adventure Safety.',
    category: 'adventure-park',
    venueId: 'flying-kokan-park',
    questionCount: 15,
    secondsPerQuestion: 20,
    status: 'live',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    published: true,
    updatedAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'resort-family-nights',
    title: 'Weekend Resort Family Showdown',
    description: 'Interactive hospitality, world travel, landmark & riddle competition for resort guests and families.',
    category: 'resort-hotel',
    venueId: 'grand-machal-resort',
    questionCount: 15,
    secondsPerQuestion: 25,
    status: 'live',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    published: true,
    updatedAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'agro-harvest-festival',
    title: 'Agro Harvest & Nature Championship',
    description: 'Orchard crops, organic soil, rural traditions & wildlife challenge hosted with Srushti Agro Farm.',
    category: 'agro-tourism',
    venueId: 'srushti-agro-farm',
    questionCount: 15,
    secondsPerQuestion: 25,
    status: 'live',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    published: true,
    updatedAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'maharashtra-scholars-trophy',
    title: 'Maharashtra Board Inter-School Cup',
    description: 'Open 20-question championship across Maths, Science & GK for Class 5–10 students.',
    category: 'education',
    venueId: 'maharashtra-scholars-cup',
    questionCount: 20,
    secondsPerQuestion: 25,
    status: 'upcoming',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    published: true,
    updatedAt: '2026-01-01T00:00:00.000Z'
  }
];

const DEFAULT_STORE = {
  customQuestions: {},
  deletedQuestionIds: [],
  categoryOverrides: {},
  classPublished: { 5: true, 6: true, 7: true, 8: true, 9: true, 10: true },
  profiles: {},
  results: [],
  leaderboard: {},
  categoryLeaderboards: {},
  venueLeaderboards: {},
  venues: {},
  venueAdmins: {},
  tournaments: {},
  tournamentStandings: {},
  mediaRegistry: [],
  settings: DEFAULT_SETTINGS,
  dailyCompletions: {},
  submittedSessionIds: []
};

let cachedFirebaseConfig = null;
function getFirebaseConfig() {
  if (cachedFirebaseConfig) return cachedFirebaseConfig;
  try {
    const p = path.join(ROOT_DIR, 'firebase-applet-config.json');
    if (fs.existsSync(p)) {
      cachedFirebaseConfig = JSON.parse(fs.readFileSync(p, 'utf8'));
    }
  } catch (e) {
    console.warn('[Quiz Service]: Could not read firebase-applet-config.json:', e.message);
  }
  return cachedFirebaseConfig;
}

let adminAuthInstance = null;
function getAdminAuth() {
  if (adminAuthInstance) return adminAuthInstance;
  try {
    const admin = require('firebase-admin');
    const fbCfg = getFirebaseConfig();
    if (!admin.apps || admin.apps.length === 0) {
      admin.initializeApp({
        projectId: (fbCfg && fbCfg.projectId) || 'starline-website-f2f87'
      });
    }
    const { getAuth } = require('firebase-admin/auth');
    adminAuthInstance = getAuth();
    return adminAuthInstance;
  } catch (e) {
    return null;
  }
}

function readStore() {
  try {
    if (!fs.existsSync(SECURE_STORE_DIR)) {
      fs.mkdirSync(SECURE_STORE_DIR, { mode: 0o700, recursive: true });
    }
    if (!fs.existsSync(QUIZ_MEDIA_DIR)) {
      fs.mkdirSync(QUIZ_MEDIA_DIR, { mode: 0o700, recursive: true });
    }
    if (!fs.existsSync(QUIZ_STORE_FILE)) {
      const initStore = JSON.parse(JSON.stringify(DEFAULT_STORE));
      for (const v of SEED_VENUES) initStore.venues[v.id] = v;
      for (const t of SEED_TOURNAMENTS) initStore.tournaments[t.id] = t;
      fs.writeFileSync(QUIZ_STORE_FILE, JSON.stringify(initStore, null, 2), { encoding: 'utf8', mode: 0o600 });
      return initStore;
    }
    const raw = fs.readFileSync(QUIZ_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw || '{}');

    // Ensure seed venues & tournaments are merged cleanly if missing
    const venuesMap = { ...(parsed.venues || {}) };
    for (const v of SEED_VENUES) {
      if (!venuesMap[v.id]) venuesMap[v.id] = v;
    }
    const tournamentsMap = { ...(parsed.tournaments || {}) };
    for (const t of SEED_TOURNAMENTS) {
      if (!tournamentsMap[t.id]) tournamentsMap[t.id] = t;
    }

    return {
      customQuestions: parsed.customQuestions || {},
      deletedQuestionIds: Array.isArray(parsed.deletedQuestionIds) ? parsed.deletedQuestionIds : [],
      categoryOverrides: parsed.categoryOverrides || {},
      classPublished: { ...DEFAULT_STORE.classPublished, ...(parsed.classPublished || {}) },
      profiles: parsed.profiles || {},
      results: Array.isArray(parsed.results) ? parsed.results : [],
      leaderboard: parsed.leaderboard || {},
      categoryLeaderboards: parsed.categoryLeaderboards || {},
      venueLeaderboards: parsed.venueLeaderboards || {},
      venues: venuesMap,
      venueAdmins: parsed.venueAdmins || {},
      tournaments: tournamentsMap,
      tournamentStandings: parsed.tournamentStandings || {},
      mediaRegistry: Array.isArray(parsed.mediaRegistry) ? parsed.mediaRegistry : [],
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings || {}),
        timers: { ...DEFAULT_SETTINGS.timers, ...(parsed.settings?.timers || {}) },
        badgeRules: { ...DEFAULT_SETTINGS.badgeRules, ...(parsed.settings?.badgeRules || {}) }
      },
      dailyCompletions: parsed.dailyCompletions || {},
      submittedSessionIds: Array.isArray(parsed.submittedSessionIds) ? parsed.submittedSessionIds : []
    };
  } catch (err) {
    console.error('[Quiz Store Read Error]:', err.message);
    return JSON.parse(JSON.stringify(DEFAULT_STORE));
  }
}

function writeStore(store) {
  try {
    if (!fs.existsSync(SECURE_STORE_DIR)) {
      fs.mkdirSync(SECURE_STORE_DIR, { mode: 0o700, recursive: true });
    }
    if (Array.isArray(store.results) && store.results.length > 3500) {
      store.results = store.results.slice(0, 3500);
    }
    if (Array.isArray(store.submittedSessionIds) && store.submittedSessionIds.length > 6000) {
      store.submittedSessionIds = store.submittedSessionIds.slice(-6000);
    }
    fs.writeFileSync(QUIZ_STORE_FILE, JSON.stringify(store, null, 2), { encoding: 'utf8', mode: 0o600 });
  } catch (err) {
    console.error('[Quiz Store Write Error]:', err.message);
  }
}

function getIstDateKeys(now = new Date()) {
  const istStr = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const [yyyy, mm, dd] = istStr.split('-').map(Number);
  const istDate = new Date(Date.UTC(yyyy, mm - 1, dd));
  const yesterdayDate = new Date(istDate.getTime() - 86400000);
  const yesterdayStr = yesterdayDate.toISOString().slice(0, 10);

  const temp = new Date(istDate.getTime());
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((temp - yearStart) / 86400000) + 1) / 7);

  return {
    dailyKey: istStr,
    yesterdayKey: yesterdayStr,
    weeklyKey: `${temp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`,
    monthlyKey: `${yyyy}-${String(mm).padStart(2, '0')}`
  };
}

function sanitizeText(val, maxLen = 500) {
  if (val === null || val === undefined) return '';
  return String(val).replace(/[<>]/g, '').trim().slice(0, maxLen);
}

function isVisualQuestion(q) {
  return Boolean(q.imageUrl || q.visualType === 'picture' || q.visualType === 'logo' || q.visualType === 'spot-diff' || q.visualType === 'emoji');
}

function getAllActiveQuestions(store = readStore(), includeUnpublished = false) {
  const deletedSet = new Set(store.deletedQuestionIds || []);
  const overrides = store.customQuestions || {};
  const mergedMap = new Map();

  for (const baseQ of BASE_QUESTIONS) {
    if (deletedSet.has(baseQ.id)) continue;
    mergedMap.set(baseQ.id, { ...baseQ, published: baseQ.published !== false });
  }

  for (const [id, customQ] of Object.entries(overrides)) {
    if (deletedSet.has(id)) continue;
    if (customQ && typeof customQ === 'object') {
      const cat = resolveCategoryId(customQ.category);
      mergedMap.set(id, { ...customQ, category: cat, published: customQ.published !== false });
    }
  }

  let list = Array.from(mergedMap.values());
  if (!includeUnpublished) {
    list = list.filter((q) => {
      if (q.published === false) return false;
      const catOverride = store.categoryOverrides[q.category];
      if (catOverride && catOverride.published === false) return false;
      if (q.category === 'education' && store.classPublished && store.classPublished[String(q.classLevel)] === false) {
        return false;
      }
      return true;
    });
  }
  return list;
}

function getEffectiveCategories(store = readStore()) {
  const activeQuestions = getAllActiveQuestions(store, true);
  return QUIZ_CATEGORIES.map((cat) => {
    const ov = store.categoryOverrides[cat.id] || {};
    const catQuestions = activeQuestions.filter((q) => q.category === cat.id && q.published !== false);
    const subtopicCounts = {};
    let visualCount = 0;
    for (const q of catQuestions) {
      subtopicCounts[q.subject] = (subtopicCounts[q.subject] || 0) + 1;
      if (isVisualQuestion(q)) visualCount++;
    }
    return {
      ...cat,
      name: ov.name || cat.name,
      tagline: ov.tagline || cat.tagline,
      description: ov.description || cat.description,
      published: typeof ov.published === 'boolean' ? ov.published : cat.published,
      questionCount: catQuestions.length,
      visualCount,
      subtopicCounts
    };
  });
}

function getPublicVenuesList(store = readStore(), includeUnpublished = false) {
  return Object.values(store.venues || {})
    .filter((v) => includeUnpublished || v.published !== false)
    .map((v) => ({
      id: v.id,
      slug: v.slug,
      name: v.name,
      type: v.type,
      location: v.location,
      welcomeMessage: v.welcomeMessage || '',
      accentColor: v.accentColor || '#E8771F',
      logoUrl: v.logoUrl || '/images/logo/logo.jpeg',
      linkedCategories: Array.isArray(v.linkedCategories) ? v.linkedCategories : ['fun-entertainment'],
      guestPlayEnabled: v.guestPlayEnabled !== false,
      published: v.published !== false,
      createdAt: v.createdAt,
      updatedAt: v.updatedAt
    }));
}

function getPublicTournamentsList(store = readStore(), includeUnpublished = false) {
  const standings = store.tournamentStandings || {};
  return Object.values(store.tournaments || {})
    .filter((t) => includeUnpublished || t.published !== false)
    .map((t) => {
      const list = Object.values(standings[t.id] || {});
      return {
        ...t,
        participantCount: list.length
      };
    });
}

function getCatalogPayload() {
  const store = readStore();
  const categories = getEffectiveCategories(store);
  const allQuestions = getAllActiveQuestions(store, true);
  const publishedQuestions = allQuestions.filter((q) => q.published !== false);

  const classes = [5, 6, 7, 8, 9, 10].map((cls) => {
    const classQs = publishedQuestions.filter((q) => q.category === 'education' && Number(q.classLevel) === cls);
    const subjects = {};
    for (const q of classQs) {
      subjects[q.subject] = (subjects[q.subject] || 0) + 1;
    }
    return {
      classLevel: cls,
      label: `Class ${cls}`,
      board: 'Maharashtra State Board',
      published: store.classPublished[String(cls)] !== false,
      totalQuestions: classQs.length,
      subjects
    };
  });

  const keys = getIstDateKeys();

  return {
    ok: true,
    categories,
    categoryAliases: QUIZ_CATEGORY_ALIASES,
    gameModes: GAME_MODES,
    boards: SUPPORTED_BOARDS,
    educationClasses: classes,
    badgesCatalog: BADGE_CATALOG,
    venues: getPublicVenuesList(store, false),
    tournaments: getPublicTournamentsList(store, false),
    settings: store.settings || DEFAULT_SETTINGS,
    dailyDateKey: keys.dailyKey,
    totalQuestions: publishedQuestions.length,
    totalVisualQuestions: publishedQuestions.filter(isVisualQuestion).length
  };
}

function signSessionPayload(payload) {
  const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  if (!data || !sig) return null;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
  } catch (e) {
    return null;
  }
}

async function verifyFirebaseIdToken(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const idToken = authHeader.slice(7).trim();
  if (!idToken || idToken.length > 4096) return null;

  try {
    const authSdk = getAdminAuth();
    if (authSdk) {
      const decoded = await authSdk.verifyIdToken(idToken);
      if (decoded && decoded.uid) {
        return {
          uid: decoded.uid,
          email: (decoded.email || '').toLowerCase(),
          emailVerified: Boolean(decoded.email_verified),
          displayName: decoded.name || decoded.displayName || (decoded.email ? decoded.email.split('@')[0] : 'Player')
        };
      }
    }
  } catch (sdkErr) {
    // fallback
  }

  const fbCfg = getFirebaseConfig();
  if (fbCfg && fbCfg.apiKey) {
    try {
      const lookupRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${fbCfg.apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken })
      });
      if (lookupRes.ok) {
        const json = await lookupRes.json();
        const user = json && Array.isArray(json.users) ? json.users[0] : null;
        if (user && user.localId) {
          return {
            uid: user.localId,
            email: (user.email || '').toLowerCase(),
            emailVerified: Boolean(user.emailVerified),
            displayName: user.displayName || (user.email ? user.email.split('@')[0] : 'Player')
          };
        }
      }
    } catch (restErr) {
      console.warn('[Quiz Auth Lookup]:', restErr.message);
    }
  }
  return null;
}

function getAdminScope(req, decodedUser, store = readStore()) {
  const envAdminSecret = (process.env.QUIZ_ADMIN_SECRET || process.env.ADMIN_API_SECRET || '').trim();
  const headerSecret = String(req.headers['x-admin-secret'] || '').trim();
  if (envAdminSecret && headerSecret) {
    const a = Buffer.from(headerSecret);
    const b = Buffer.from(envAdminSecret);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return { role: 'platform', managedVenueIds: [], email: 'admin-secret' };
    }
  }
  if (decodedUser && decodedUser.email && decodedUser.emailVerified) {
    const emailLower = decodedUser.email.toLowerCase();
    if (PLATFORM_ADMIN_EMAILS.has(emailLower)) {
      return { role: 'platform', managedVenueIds: [], email: emailLower };
    }
    const managed = [];
    for (const [venueId, emails] of Object.entries(store.venueAdmins || {})) {
      if (Array.isArray(emails) && emails.some((e) => String(e).toLowerCase() === emailLower)) {
        managed.push(venueId);
      }
    }
    if (managed.length > 0) {
      return { role: 'venue', managedVenueIds: managed, email: emailLower };
    }
  }
  return { role: 'none', managedVenueIds: [], email: '' };
}

function isAdminUser(req, decodedUser, store = readStore()) {
  const scope = getAdminScope(req, decodedUser, store);
  return scope.role === 'platform' || scope.role === 'venue';
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function deterministicSortBySeed(items, seedStr) {
  return [...items]
    .map((item) => ({
      item,
      hash: crypto.createHash('sha256').update(`${seedStr}:${item.id}`).digest('hex')
    }))
    .sort((a, b) => a.hash.localeCompare(b.hash))
    .map((entry) => entry.item);
}

function buildQuestionPool(store, options) {
  const {
    category = 'education',
    classLevel,
    board = 'Maharashtra State Board',
    subject = 'all',
    difficulty = 'all',
    mode = 'timed',
    venueId = ''
  } = options;

  let activePool = getAllActiveQuestions(store, false);

  // If venueId supplied, prefer venue-custom questions OR questions across venue's linkedCategories
  let venueObj = null;
  if (venueId) {
    venueObj = store.venues[venueId] || null;
  }

  activePool = activePool.filter((q) => {
    if (mode === 'picture-quiz' && !isVisualQuestion(q)) {
      return false;
    }

    if (venueObj) {
      if (q.venueId === venueObj.id) {
        // venue custom question passes category check when category matches or category==='all'
        if (category !== 'all' && q.category !== category) return false;
      } else if (category === 'all') {
        const linked = Array.isArray(venueObj.linkedCategories) ? venueObj.linkedCategories : [];
        if (linked.length > 0 && !linked.includes(q.category)) return false;
      } else if (q.category !== category) {
        return false;
      }
    } else if (category !== 'all' && q.category !== category) {
      return false;
    }

    if (q.category === 'education' && category === 'education') {
      const parsedClass = Number(classLevel) || 5;
      if (Number(q.classLevel) !== parsedClass) return false;
      if (board && q.board && q.board.toLowerCase() !== String(board).toLowerCase()) return false;
    }

    if (subject && subject !== 'all' && q.subject.toLowerCase() !== String(subject).toLowerCase()) {
      return false;
    }
    if (difficulty && difficulty !== 'all' && q.difficulty.toLowerCase() !== String(difficulty).toLowerCase()) {
      return false;
    }
    return true;
  });

  // Sort venue-custom questions first if playing at a venue, while keeping shuffled variety
  if (venueObj) {
    const venueSpecific = shuffleArray(activePool.filter((q) => q.venueId === venueObj.id));
    const generalPool = shuffleArray(activePool.filter((q) => q.venueId !== venueObj.id));
    return [...venueSpecific, ...generalPool];
  }

  return activePool;
}

function sanitizeQuestionsForClient(list) {
  return list.map((q, index) => ({
    index: index + 1,
    id: q.id,
    category: q.category,
    board: q.board || undefined,
    classLevel: q.classLevel || undefined,
    subject: q.subject,
    topic: q.topic || '',
    question: q.question,
    options: q.options,
    difficulty: q.difficulty,
    ...(q.venueId ? { venueId: q.venueId } : {}),
    ...(q.imageUrl ? { imageUrl: q.imageUrl } : {}),
    ...(q.visualType ? { visualType: q.visualType } : {}),
    ...(q.visualKey ? { visualKey: q.visualKey } : {}),
    ...(q.memorySequence ? { memorySequence: q.memorySequence } : {})
  }));
}

async function startQuizSession(req, res) {
  try {
    const decodedUser = await verifyFirebaseIdToken(req);
    const body = req.body || {};
    const store = readStore();

    if (store.settings?.allowGuestPlay === false && !decodedUser) {
      return res.status(401).json({ ok: false, error: 'Guest play is currently paused. Please sign in to start a quiz.' });
    }

    let rawCategory = body.category || 'education';
    const VENUE_ALIASES = {
      resort1: 'grand-machal-resort',
      resort: 'grand-machal-resort',
      'grand-machal': 'grand-machal-resort',
      agro1: 'srushti-agro-farm',
      agro: 'srushti-agro-farm',
      srushti: 'srushti-agro-farm',
      park1: 'flying-kokan-park',
      adventure1: 'flying-kokan-park',
      'flying-kokan': 'flying-kokan-park',
      school1: 'maharashtra-scholars-cup',
      school: 'maharashtra-scholars-cup'
    };
    const rawVenueId = sanitizeText(body.venueId || '', 64);
    let venueId = VENUE_ALIASES[rawVenueId.toLowerCase()] || rawVenueId;
    let tournamentId = sanitizeText(body.tournamentId || '', 64);
    let mode = sanitizeText(body.mode || 'timed', 32).toLowerCase();
    let targetCount = Number(body.count) || 10;
    let customSeconds = null;

    let tournamentObj = null;
    if (tournamentId) {
      tournamentObj = store.tournaments[tournamentId];
      if (!tournamentObj || tournamentObj.published === false) {
        return res.status(404).json({ ok: false, error: 'Tournament not found or unavailable.' });
      }
      if (tournamentObj.status === 'ended') {
        return res.status(403).json({ ok: false, error: 'This tournament has already concluded.' });
      }
      rawCategory = tournamentObj.category;
      venueId = tournamentObj.venueId || venueId;
      targetCount = Number(tournamentObj.questionCount) || 15;
      customSeconds = Number(tournamentObj.secondsPerQuestion) || null;
      mode = 'tournament';
    }

    let venueObj = null;
    if (venueId) {
      const candidate = Object.values(store.venues || {}).find(
        (v) => v.id.toLowerCase() === venueId.toLowerCase() || v.slug.toLowerCase() === venueId.toLowerCase()
      );
      if (candidate && candidate.published !== false) {
        venueObj = candidate;
        venueId = candidate.id;
      } else if (!candidate) {
        // Gracefully ignore unknown ad-hoc QR tags instead of blocking gameplay
        venueId = '';
      } else {
        return res.status(404).json({ ok: false, error: 'Venue not found or currently inactive.' });
      }
    }

    const category = rawCategory === 'all' ? 'all' : resolveCategoryId(rawCategory);
    const categories = getEffectiveCategories(store);
    let catMeta = null;

    if (category !== 'all') {
      catMeta = categories.find((c) => c.id === category);
      if (!catMeta) {
        return res.status(404).json({ ok: false, error: 'Quiz arena not found.' });
      }
      if (!catMeta.published) {
        return res.status(403).json({ ok: false, error: 'This quiz arena is currently unpublished by an administrator.' });
      }
    }

    let parsedClass = null;
    if (category === 'education') {
      parsedClass = Number(body.classLevel) || 5;
      if (parsedClass < 5 || parsedClass > 10) {
        return res.status(400).json({ ok: false, error: 'Please select a valid class between Class 5 and Class 10.' });
      }
      if (store.classPublished[String(parsedClass)] === false) {
        return res.status(403).json({ ok: false, error: `Class ${parsedClass} question bank is currently paused.` });
      }
    }

    const validModes = ['practice', 'timed', 'full', 'rapid-fire', 'picture-quiz', 'daily-challenge', 'family-challenge', 'tournament'];
    const normalizedMode = validModes.includes(mode) ? mode : 'timed';
    const difficulty = sanitizeText(body.difficulty || 'all', 16);
    const subject = sanitizeText(body.subject || 'all', 80);
    const board = sanitizeText(body.board || 'Maharashtra State Board', 64);

    let activePool = buildQuestionPool(store, {
      category,
      classLevel: parsedClass,
      board,
      subject,
      difficulty,
      mode: normalizedMode,
      venueId
    });

    if (activePool.length === 0) {
      return res.status(404).json({ ok: false, error: 'No published questions match your selected filters yet.' });
    }

    const keys = getIstDateKeys();
    let selectedQuestions = [];

    if (normalizedMode === 'daily-challenge') {
      targetCount = Math.min(10, activePool.length);
      selectedQuestions = deterministicSortBySeed(activePool, `daily:${keys.dailyKey}:${category}`).slice(0, targetCount);
    } else if (normalizedMode === 'full') {
      targetCount = Math.min(100, activePool.length);
      selectedQuestions = shuffleArray(activePool).slice(0, targetCount);
    } else {
      targetCount = Math.max(1, Math.min(targetCount, activePool.length, 100));
      selectedQuestions = (venueObj ? activePool : shuffleArray(activePool)).slice(0, targetCount);
    }

    // Optional family-challenge participant list
    let familyPlayers = [];
    if (normalizedMode === 'family-challenge' && Array.isArray(body.players)) {
      familyPlayers = body.players
        .map((p) => sanitizeText(p, 40))
        .filter(Boolean)
        .slice(0, 6);
    }

    const timers = store.settings?.timers || DEFAULT_SETTINGS.timers;
    const perQuestionSeconds = customSeconds || Number(timers[normalizedMode]) || 25;
    const totalTimeLimitSeconds = selectedQuestions.length * perQuestionSeconds;

    const guestName = sanitizeText(body.guestName || '', 60);
    const playerDisplayName = decodedUser
      ? decodedUser.displayName
      : (guestName || 'Guest Challenger');

    const sessionId = `qs_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;
    const now = Date.now();

    const tokenPayload = {
      sessionId,
      uid: decodedUser ? decodedUser.uid : 'guest',
      displayName: playerDisplayName,
      category,
      classLevel: parsedClass,
      subject: subject || 'all',
      difficulty: difficulty || 'all',
      mode: normalizedMode,
      venueId: venueId || null,
      tournamentId: tournamentId || null,
      dailyDateKey: normalizedMode === 'daily-challenge' ? keys.dailyKey : null,
      familyPlayers,
      questionIds: selectedQuestions.map((q) => q.id),
      startedAt: now,
      expiresAt: now + (4 * 60 * 60 * 1000)
    };

    const quizSessionToken = signSessionPayload(tokenPayload);
    const sanitizedQuestions = sanitizeQuestionsForClient(selectedQuestions);

    return res.json({
      ok: true,
      sessionId,
      quizSessionToken,
      category,
      categoryName: catMeta ? catMeta.name : (venueObj ? venueObj.name : 'Visual All-Arena'),
      classLevel: parsedClass,
      subject: subject || 'all',
      difficulty: difficulty || 'all',
      mode: normalizedMode,
      venueId: venueId || null,
      venueName: venueObj ? venueObj.name : null,
      tournamentId: tournamentId || null,
      tournamentTitle: tournamentObj ? tournamentObj.title : null,
      dailyDateKey: tokenPayload.dailyDateKey,
      familyPlayers,
      totalQuestions: sanitizedQuestions.length,
      perQuestionSeconds,
      totalTimeLimitSeconds,
      questions: sanitizedQuestions
    });
  } catch (err) {
    console.error('[Quiz Start Error]:', err);
    return res.status(500).json({ ok: false, error: 'Failed to start quiz session.' });
  }
}

function getPerformanceLevel(percentage) {
  if (percentage >= 90) return 'Outstanding Mastery';
  if (percentage >= 75) return 'Strong Performance';
  if (percentage >= 50) return 'Good Effort';
  return 'Keep Practicing';
}

function computeBadges({ profile, totalQuestions, percentage, mode, category, playedCategories, resultsHistory, settings }) {
  const existing = new Set(Array.isArray(profile.badges) ? profile.badges : []);
  const newlyUnlocked = [];
  const rules = settings?.badgeRules || DEFAULT_SETTINGS.badgeRules;

  function grant(badgeId) {
    if (!existing.has(badgeId)) {
      existing.add(badgeId);
      newlyUnlocked.push(badgeId);
    }
  }

  grant('first_quiz');
  if (percentage === 100 && totalQuestions >= 5) grant('perfect_score');
  if (totalQuestions >= 100) grant('centurion');
  if (playedCategories.size >= 3) grant('adventure_explorer');
  if ((profile.totalPoints || 0) >= (rules.knowledgeExpertPoints || 150)) grant('knowledge_expert');
  if ((category === 'fun-entertainment' || category === 'general-knowledge') && percentage >= 90 && totalQuestions >= 10) {
    grant('brain_champion');
  }
  if ((profile.dailyStreak || 0) >= (rules.dailyStreakTarget || 3)) {
    grant('daily_streak');
  }
  const highAccuracyCount = (resultsHistory || []).filter((r) => (r.percentage || 0) >= 85).length;
  if (highAccuracyCount >= (rules.quizMasterMinQuizzes || 5)) {
    grant('quiz_master');
  }
  if (mode === 'daily-challenge' && percentage >= 80 && (profile.dailyStreak || 0) >= 3) {
    grant('daily_streak');
  }

  return {
    badges: Array.from(existing).slice(0, 30),
    newlyUnlocked
  };
}

function updateLeaderboardBucket(bucket, keyId, uid, displayName, selectedClass, schoolName, score, bestScore, totalCompletedDelta, keys, nowIso, extra = {}) {
  const prev = bucket[keyId] || {};
  bucket[keyId] = {
    uid,
    displayName,
    selectedClass: selectedClass || 8,
    ...(schoolName ? { schoolName } : prev.schoolName ? { schoolName: prev.schoolName } : {}),
    ...(extra.category ? { category: extra.category } : {}),
    ...(extra.venueId ? { venueId: extra.venueId } : {}),
    totalPoints: (prev.totalPoints || 0) + score,
    dailyPoints: (prev.dailyKey === keys.dailyKey ? (prev.dailyPoints || 0) : 0) + score,
    dailyKey: keys.dailyKey,
    weeklyPoints: (prev.weeklyKey === keys.weeklyKey ? (prev.weeklyPoints || 0) : 0) + score,
    weeklyKey: keys.weeklyKey,
    monthlyPoints: (prev.monthlyKey === keys.monthlyKey ? (prev.monthlyPoints || 0) : 0) + score,
    monthlyKey: keys.monthlyKey,
    bestScore: Math.max(prev.bestScore || 0, bestScore),
    quizzesCompleted: (prev.quizzesCompleted || 0) + totalCompletedDelta,
    updatedAt: nowIso
  };
}

async function checkQuizAnswer(req, res) {
  try {
    const { quizSessionToken, questionId, optionIndex } = req.body || {};
    const session = verifySessionToken(quizSessionToken);
    if (!session) {
      return res.status(400).json({ ok: false, error: 'Invalid or tampered quiz session token.' });
    }
    if (Date.now() > Number(session.expiresAt || 0)) {
      return res.status(400).json({ ok: false, error: 'Quiz session has expired.' });
    }
    const cleanQId = sanitizeText(questionId || '', 80);
    if (!cleanQId || !Array.isArray(session.questionIds) || !session.questionIds.includes(cleanQId)) {
      return res.status(404).json({ ok: false, error: 'Question not part of this session.' });
    }
    const store = readStore();
    const q = getAllActiveQuestions(store, true).find((item) => item.id === cleanQId);
    if (!q) {
      return res.status(404).json({ ok: false, error: 'Question not found.' });
    }
    const selected = typeof optionIndex === 'number' && optionIndex >= 0 && optionIndex <= 3 ? optionIndex : null;
    return res.json({
      ok: true,
      questionId: q.id,
      isCorrect: selected !== null && selected === q.correctAnswer,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation || ''
    });
  } catch (err) {
    console.error('[Quiz Check Error]:', err);
    return res.status(500).json({ ok: false, error: 'Failed to verify answer.' });
  }
}

async function submitQuizSession(req, res) {
  try {
    const decodedUser = await verifyFirebaseIdToken(req);
    const { quizSessionToken, answers = {}, timeTakenSeconds, familyScores = null, guestDisplayName } = req.body || {};

    const session = verifySessionToken(quizSessionToken);
    if (!session) {
      return res.status(400).json({ ok: false, error: 'Invalid or tampered quiz session token.' });
    }
    if (Date.now() > Number(session.expiresAt || 0)) {
      return res.status(400).json({ ok: false, error: 'Quiz session has expired.' });
    }

    const store = readStore();
    if (store.submittedSessionIds.includes(session.sessionId)) {
      return res.status(409).json({ ok: false, error: 'This quiz attempt has already been submitted.' });
    }

    if (session.uid !== 'guest' && (!decodedUser || decodedUser.uid !== session.uid)) {
      return res.status(403).json({ ok: false, error: 'Session user mismatch. Please re-authenticate and try again.' });
    }

    const allQuestionsMap = new Map();
    for (const q of getAllActiveQuestions(store, true)) {
      allQuestionsMap.set(q.id, q);
    }

    let attempted = 0;
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;

    const review = [];
    for (const qId of session.questionIds) {
      const q = allQuestionsMap.get(qId);
      if (!q) continue;

      const rawChoice = answers && Object.prototype.hasOwnProperty.call(answers, qId) ? answers[qId] : null;
      const selectedAnswer = (typeof rawChoice === 'number' && rawChoice >= 0 && rawChoice <= 3) ? rawChoice : null;
      const isCorrect = selectedAnswer !== null && selectedAnswer === q.correctAnswer;

      if (selectedAnswer === null) {
        unanswered++;
      } else {
        attempted++;
        if (isCorrect) correct++;
        else incorrect++;
      }

      review.push({
        id: q.id,
        category: q.category,
        subject: q.subject,
        topic: q.topic || '',
        difficulty: q.difficulty,
        question: q.question,
        options: q.options,
        selectedAnswer,
        correctAnswer: q.correctAnswer,
        isCorrect,
        explanation: q.explanation,
        ...(q.imageUrl ? { imageUrl: q.imageUrl } : {}),
        ...(q.visualType ? { visualType: q.visualType } : {}),
        ...(q.visualKey ? { visualKey: q.visualKey } : {}),
        ...(q.memorySequence ? { memorySequence: q.memorySequence } : {})
      });
    }

    const ptsPerCorrect = Number(store.settings?.pointsPerCorrect) || 1;
    const rapidBonus = session.mode === 'rapid-fire' ? (Number(store.settings?.rapidFireBonus) || 0) : 0;
    const totalQuestions = review.length || session.questionIds.length;
    const score = correct * (ptsPerCorrect + rapidBonus);
    const percentage = totalQuestions > 0 ? Math.round((correct / totalQuestions) * 100) : 0;
    const performanceLevel = getPerformanceLevel(percentage);

    const serverElapsed = Math.max(1, Math.round((Date.now() - Number(session.startedAt || Date.now())) / 1000));
    const clientElapsed = Number(timeTakenSeconds);
    const verifiedTimeTaken = (Number.isFinite(clientElapsed) && clientElapsed >= 1 && clientElapsed <= serverElapsed + 20)
      ? Math.round(clientElapsed)
      : serverElapsed;

    store.submittedSessionIds.push(session.sessionId);

    let savedToLeaderboard = false;
    let newlyUnlockedBadges = [];
    let updatedProfile = null;
    const nowIso = new Date().toISOString();
    const resultId = `res_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const keys = getIstDateKeys();

    const resolvedDisplayName = decodedUser
      ? sanitizeText(decodedUser.displayName, 80)
      : sanitizeText(guestDisplayName || session.displayName || 'Guest Challenger', 80);

    const resultRecord = {
      id: resultId,
      uid: decodedUser ? decodedUser.uid : 'guest',
      displayName: resolvedDisplayName,
      category: session.category,
      classLevel: session.classLevel || null,
      subject: session.subject || 'all',
      difficulty: session.difficulty || 'all',
      mode: session.mode,
      venueId: session.venueId || null,
      tournamentId: session.tournamentId || null,
      totalQuestions,
      attempted,
      correct,
      incorrect,
      unanswered,
      score,
      percentage,
      timeTakenSeconds: verifiedTimeTaken,
      performanceLevel,
      createdAt: nowIso
    };

    if (decodedUser && decodedUser.uid) {
      const uid = decodedUser.uid;
      const existingProfile = store.profiles[uid] || {
        uid,
        displayName: resolvedDisplayName || 'Player',
        email: decodedUser.email || '',
        selectedClass: session.classLevel || 8,
        schoolName: '',
        totalPoints: 0,
        bestScore: 0,
        bestPercentage: 0,
        quizzesCompleted: 0,
        dailyStreak: 0,
        lastDailyDate: '',
        badges: [],
        role: PLATFORM_ADMIN_EMAILS.has((decodedUser.email || '').toLowerCase()) ? 'admin' : 'student',
        createdAt: nowIso,
        updatedAt: nowIso
      };

      let nextStreak = Number(existingProfile.dailyStreak || 0);
      let nextLastDaily = existingProfile.lastDailyDate || '';
      if (session.mode === 'daily-challenge' && session.dailyDateKey) {
        if (nextLastDaily !== session.dailyDateKey) {
          nextStreak = nextLastDaily === keys.yesterdayKey ? (nextStreak + 1) : 1;
          nextLastDaily = session.dailyDateKey;
        }
      }

      const nextProfile = {
        ...existingProfile,
        displayName: existingProfile.displayName || resolvedDisplayName || 'Player',
        email: decodedUser.email || existingProfile.email || '',
        totalPoints: (existingProfile.totalPoints || 0) + score,
        bestScore: Math.max(existingProfile.bestScore || 0, score),
        bestPercentage: Math.max(existingProfile.bestPercentage || 0, percentage),
        quizzesCompleted: (existingProfile.quizzesCompleted || 0) + 1,
        dailyStreak: nextStreak,
        lastDailyDate: nextLastDaily,
        updatedAt: nowIso
      };

      const userResults = store.results.filter((r) => r.uid === uid);
      userResults.unshift(resultRecord);
      const playedCategories = new Set(userResults.map((r) => r.category));

      const badgeEval = computeBadges({
        profile: nextProfile,
        totalQuestions,
        percentage,
        mode: session.mode,
        category: session.category,
        playedCategories,
        resultsHistory: userResults,
        settings: store.settings
      });
      nextProfile.badges = badgeEval.badges;
      newlyUnlockedBadges = badgeEval.newlyUnlocked;

      store.profiles[uid] = nextProfile;
      updatedProfile = nextProfile;
      resultRecord.displayName = nextProfile.displayName;
      store.results.unshift(resultRecord);

      // Update Overall, Category, and Venue leaderboards
      updateLeaderboardBucket(
        store.leaderboard, uid, uid, nextProfile.displayName,
        nextProfile.selectedClass, nextProfile.schoolName,
        score, score, 1, keys, nowIso
      );

      if (session.category && session.category !== 'all') {
        if (!store.categoryLeaderboards[session.category]) store.categoryLeaderboards[session.category] = {};
        updateLeaderboardBucket(
          store.categoryLeaderboards[session.category], uid, uid, nextProfile.displayName,
          nextProfile.selectedClass, nextProfile.schoolName,
          score, score, 1, keys, nowIso, { category: session.category }
        );
      }

      if (session.venueId) {
        if (!store.venueLeaderboards[session.venueId]) store.venueLeaderboards[session.venueId] = {};
        updateLeaderboardBucket(
          store.venueLeaderboards[session.venueId], uid, uid, nextProfile.displayName,
          nextProfile.selectedClass, nextProfile.schoolName,
          score, score, 1, keys, nowIso, { venueId: session.venueId }
        );
      }

      if (session.tournamentId) {
        if (!store.tournamentStandings[session.tournamentId]) store.tournamentStandings[session.tournamentId] = {};
        const prevT = store.tournamentStandings[session.tournamentId][uid];
        if (!prevT || score > prevT.score || (score === prevT.score && verifiedTimeTaken < prevT.timeTakenSeconds)) {
          store.tournamentStandings[session.tournamentId][uid] = {
            uid,
            displayName: nextProfile.displayName,
            score,
            percentage,
            timeTakenSeconds: verifiedTimeTaken,
            updatedAt: nowIso
          };
        }
      }

      savedToLeaderboard = true;
    } else if (session.venueId && score > 0) {
      // Guest scoring at a Venue QR session is saved cleanly under venue leaderboard (anonymized guest id)
      const guestLbId = `gst_${crypto.createHash('sha1').update(`${resolvedDisplayName}:${session.venueId}`).digest('hex').slice(0, 12)}`;
      if (!store.venueLeaderboards[session.venueId]) store.venueLeaderboards[session.venueId] = {};
      updateLeaderboardBucket(
        store.venueLeaderboards[session.venueId], guestLbId, guestLbId, resolvedDisplayName,
        null, '', score, score, 1, keys, nowIso, { venueId: session.venueId }
      );
      if (session.tournamentId) {
        if (!store.tournamentStandings[session.tournamentId]) store.tournamentStandings[session.tournamentId] = {};
        const prevT = store.tournamentStandings[session.tournamentId][guestLbId];
        if (!prevT || score > prevT.score) {
          store.tournamentStandings[session.tournamentId][guestLbId] = {
            uid: guestLbId,
            displayName: resolvedDisplayName,
            score,
            percentage,
            timeTakenSeconds: verifiedTimeTaken,
            updatedAt: nowIso
          };
        }
      }
      store.results.unshift(resultRecord);
      savedToLeaderboard = true;
    }

    writeStore(store);

    return res.json({
      ok: true,
      result: resultRecord,
      review,
      savedToLeaderboard,
      newlyUnlockedBadges,
      profile: updatedProfile,
      familyScores: Array.isArray(familyScores) ? familyScores : undefined
    });
  } catch (err) {
    console.error('[Quiz Submit Error]:', err);
    return res.status(500).json({ ok: false, error: 'Failed to grade and record quiz attempt.' });
  }
}

function recordVerifiedMultiplayerMatch({ roomCode, category, venueId, players, startedAt }) {
  try {
    const store = readStore();
    const keys = getIstDateKeys();
    const nowIso = new Date().toISOString();
    const elapsed = Math.max(1, Math.round((Date.now() - startedAt) / 1000));

    for (const p of players) {
      const uid = p.uid || `mp_${p.id}`;
      const score = Number(p.score || 0);
      const totalQ = Number(p.totalQuestions || 10);
      const pct = totalQ > 0 ? Math.round((p.correctCount / totalQ) * 100) : 0;

      store.results.unshift({
        id: `res_mp_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
        uid,
        displayName: sanitizeText(p.name, 80),
        category: category || 'fun-entertainment',
        classLevel: null,
        subject: 'Multiplayer Live',
        mode: 'multiplayer',
        venueId: venueId || null,
        roomCode,
        totalQuestions: totalQ,
        attempted: p.answeredCount || 0,
        correct: p.correctCount || 0,
        incorrect: Math.max(0, (p.answeredCount || 0) - (p.correctCount || 0)),
        unanswered: Math.max(0, totalQ - (p.answeredCount || 0)),
        score,
        percentage: pct,
        timeTakenSeconds: elapsed,
        performanceLevel: getPerformanceLevel(pct),
        createdAt: nowIso
      });

      if (p.uid && store.profiles[p.uid]) {
        const prof = store.profiles[p.uid];
        prof.totalPoints = (prof.totalPoints || 0) + score;
        prof.bestScore = Math.max(prof.bestScore || 0, score);
        prof.bestPercentage = Math.max(prof.bestPercentage || 0, pct);
        prof.quizzesCompleted = (prof.quizzesCompleted || 0) + 1;
        prof.updatedAt = nowIso;
        updateLeaderboardBucket(store.leaderboard, p.uid, p.uid, prof.displayName, prof.selectedClass, prof.schoolName, score, score, 1, keys, nowIso);
      }

      if (venueId) {
        if (!store.venueLeaderboards[venueId]) store.venueLeaderboards[venueId] = {};
        updateLeaderboardBucket(store.venueLeaderboards[venueId], uid, uid, sanitizeText(p.name, 80), null, '', score, score, 1, keys, nowIso, { venueId });
      }
    }
    writeStore(store);
  } catch (e) {
    console.warn('[Multiplayer Match Record Error]:', e.message);
  }
}

function getLeaderboard(req, res) {
  try {
    const period = String(req.query.period || 'all-time').toLowerCase();
    const classFilter = req.query.classLevel && req.query.classLevel !== 'all' ? Number(req.query.classLevel) : null;
    const categoryFilter = req.query.category && req.query.category !== 'all' ? resolveCategoryId(req.query.category) : null;
    const venueFilter = req.query.venueId && req.query.venueId !== 'all' ? sanitizeText(req.query.venueId, 64) : null;
    const schoolFilter = req.query.school && req.query.school !== 'all' ? sanitizeText(req.query.school, 120).toLowerCase() : null;

    const store = readStore();
    const keys = getIstDateKeys();

    let sourceBucket = store.leaderboard || {};
    if (venueFilter) {
      sourceBucket = (store.venueLeaderboards && store.venueLeaderboards[venueFilter]) || {};
    } else if (categoryFilter) {
      sourceBucket = (store.categoryLeaderboards && store.categoryLeaderboards[categoryFilter]) || {};
    }

    const entries = Object.values(sourceBucket);

    const ranked = entries
      .filter((entry) => {
        if (classFilter && Number(entry.selectedClass) !== classFilter) return false;
        if (schoolFilter && String(entry.schoolName || '').toLowerCase() !== schoolFilter) return false;
        if (period === 'daily') return entry.dailyKey === keys.dailyKey && (entry.dailyPoints || 0) > 0;
        if (period === 'weekly') return entry.weeklyKey === keys.weeklyKey && (entry.weeklyPoints || 0) > 0;
        if (period === 'monthly') return entry.monthlyKey === keys.monthlyKey && (entry.monthlyPoints || 0) > 0;
        return (entry.totalPoints || 0) > 0 || (entry.quizzesCompleted || 0) > 0;
      })
      .map((entry) => {
        let points = entry.totalPoints || 0;
        if (period === 'daily') points = entry.dailyKey === keys.dailyKey ? (entry.dailyPoints || 0) : 0;
        else if (period === 'weekly') points = entry.weeklyKey === keys.weeklyKey ? (entry.weeklyPoints || 0) : 0;
        else if (period === 'monthly') points = entry.monthlyKey === keys.monthlyKey ? (entry.monthlyPoints || 0) : 0;

        return {
          uid: entry.uid,
          displayName: entry.displayName,
          selectedClass: entry.selectedClass || 8,
          schoolName: entry.schoolName || '',
          category: entry.category || categoryFilter || null,
          venueId: entry.venueId || venueFilter || null,
          points,
          totalPoints: entry.totalPoints || 0,
          bestScore: entry.bestScore || 0,
          quizzesCompleted: entry.quizzesCompleted || 0,
          updatedAt: entry.updatedAt
        };
      })
      .sort((a, b) => (b.points - a.points) || (b.bestScore - a.bestScore) || (a.quizzesCompleted - b.quizzesCompleted))
      .slice(0, 100)
      .map((entry, idx) => ({ ...entry, rank: idx + 1 }));

    const schoolsSet = Array.from(new Set(
      Object.values(store.leaderboard || {}).map((e) => e.schoolName).filter(Boolean)
    )).sort();

    return res.json({
      ok: true,
      period,
      category: categoryFilter || 'all',
      venueId: venueFilter || 'all',
      schools: schoolsSet,
      dateKeys: keys,
      count: ranked.length,
      entries: ranked
    });
  } catch (err) {
    console.error('[Leaderboard Error]:', err);
    return res.status(500).json({ ok: false, error: 'Failed to load leaderboard.' });
  }
}

async function getProfile(req, res) {
  try {
    const decodedUser = await verifyFirebaseIdToken(req);
    if (!decodedUser) {
      return res.status(401).json({ ok: false, error: 'Authentication required.' });
    }

    const store = readStore();
    const uid = decodedUser.uid;
    const nowIso = new Date().toISOString();
    const scope = getAdminScope(req, decodedUser, store);

    let profile = store.profiles[uid];
    if (!profile) {
      profile = {
        uid,
        displayName: sanitizeText(decodedUser.displayName, 80) || 'Player',
        email: decodedUser.email || '',
        selectedClass: 8,
        schoolName: '',
        totalPoints: 0,
        bestScore: 0,
        bestPercentage: 0,
        quizzesCompleted: 0,
        dailyStreak: 0,
        lastDailyDate: '',
        badges: [],
        managedVenues: scope.managedVenueIds,
        role: scope.role === 'platform' ? 'admin' : (scope.role === 'venue' ? 'venue_admin' : 'student'),
        createdAt: nowIso,
        updatedAt: nowIso
      };
      store.profiles[uid] = profile;
      writeStore(store);
    } else {
      profile.managedVenues = scope.managedVenueIds;
      if (scope.role === 'platform') profile.role = 'admin';
      else if (scope.role === 'venue') profile.role = 'venue_admin';
    }

    const history = (store.results || []).filter((r) => r.uid === uid).slice(0, 60);
    return res.json({
      ok: true,
      profile,
      isAdmin: scope.role === 'platform' || scope.role === 'venue',
      adminRole: scope.role,
      managedVenues: scope.managedVenueIds,
      badgesCatalog: BADGE_CATALOG,
      history
    });
  } catch (err) {
    console.error('[Get Profile Error]:', err);
    return res.status(500).json({ ok: false, error: 'Failed to load profile.' });
  }
}

async function updateProfile(req, res) {
  try {
    const decodedUser = await verifyFirebaseIdToken(req);
    if (!decodedUser) {
      return res.status(401).json({ ok: false, error: 'Authentication required.' });
    }

    const { displayName, selectedClass, schoolName } = req.body || {};
    const cleanName = sanitizeText(displayName, 80);
    const cleanSchool = schoolName !== undefined ? sanitizeText(schoolName, 120) : undefined;
    const cls = Number(selectedClass);

    if (cleanName && (cleanName.length < 2 || cleanName.length > 80)) {
      return res.status(400).json({ ok: false, error: 'Display name must be between 2 and 80 characters.' });
    }
    if (selectedClass !== undefined && (!Number.isInteger(cls) || cls < 5 || cls > 10)) {
      return res.status(400).json({ ok: false, error: 'Selected class must be between Class 5 and Class 10.' });
    }

    const store = readStore();
    const uid = decodedUser.uid;
    const nowIso = new Date().toISOString();
    const scope = getAdminScope(req, decodedUser, store);

    const existing = store.profiles[uid] || {
      uid,
      displayName: cleanName || sanitizeText(decodedUser.displayName, 80) || 'Player',
      email: decodedUser.email || '',
      selectedClass: Number.isInteger(cls) ? cls : 8,
      schoolName: cleanSchool || '',
      totalPoints: 0,
      bestScore: 0,
      bestPercentage: 0,
      quizzesCompleted: 0,
      dailyStreak: 0,
      lastDailyDate: '',
      badges: [],
      managedVenues: scope.managedVenueIds,
      role: scope.role === 'platform' ? 'admin' : (scope.role === 'venue' ? 'venue_admin' : 'student'),
      createdAt: nowIso,
      updatedAt: nowIso
    };

    if (cleanName) existing.displayName = cleanName;
    if (Number.isInteger(cls)) existing.selectedClass = cls;
    if (cleanSchool !== undefined) existing.schoolName = cleanSchool;
    existing.updatedAt = nowIso;

    store.profiles[uid] = existing;
    if (store.leaderboard[uid]) {
      store.leaderboard[uid].displayName = existing.displayName;
      store.leaderboard[uid].selectedClass = existing.selectedClass;
      if (cleanSchool !== undefined) store.leaderboard[uid].schoolName = cleanSchool;
      store.leaderboard[uid].updatedAt = nowIso;
    }

    writeStore(store);
    return res.json({ ok: true, profile: existing });
  } catch (err) {
    console.error('[Update Profile Error]:', err);
    return res.status(500).json({ ok: false, error: 'Failed to update profile.' });
  }
}

// ============================================================
// VENUES & TOURNAMENTS PUBLIC HANDLERS
// ============================================================
function getVenuesEndpoint(req, res) {
  const store = readStore();
  return res.json({
    ok: true,
    venues: getPublicVenuesList(store, false)
  });
}

function getVenueDetailEndpoint(req, res) {
  const VENUE_ALIASES = {
    resort1: 'grand-machal-resort',
    resort: 'grand-machal-resort',
    'grand-machal': 'grand-machal-resort',
    agro1: 'srushti-agro-farm',
    agro: 'srushti-agro-farm',
    srushti: 'srushti-agro-farm',
    park1: 'flying-kokan-park',
    adventure1: 'flying-kokan-park',
    'flying-kokan': 'flying-kokan-park',
    school1: 'maharashtra-scholars-cup',
    school: 'maharashtra-scholars-cup'
  };
  const rawSlug = sanitizeText(req.params.slug, 64).toLowerCase();
  const slug = VENUE_ALIASES[rawSlug] || rawSlug;
  const store = readStore();
  const venue = Object.values(store.venues || {}).find(
    (v) => v.slug.toLowerCase() === slug || v.id.toLowerCase() === slug
  );
  if (!venue || venue.published === false) {
    return res.status(404).json({ ok: false, error: 'Venue not found.' });
  }

  const venueLb = Object.values((store.venueLeaderboards && store.venueLeaderboards[venue.id]) || {})
    .sort((a, b) => (b.totalPoints - a.totalPoints) || (b.bestScore - a.bestScore))
    .slice(0, 30)
    .map((entry, idx) => ({ ...entry, rank: idx + 1 }));

  const venueTournaments = getPublicTournamentsList(store, false).filter((t) => t.venueId === venue.id);
  const venueCustomQCount = getAllActiveQuestions(store, false).filter((q) => q.venueId === venue.id).length;

  return res.json({
    ok: true,
    venue: {
      id: venue.id,
      slug: venue.slug,
      name: venue.name,
      type: venue.type,
      location: venue.location,
      welcomeMessage: venue.welcomeMessage,
      accentColor: venue.accentColor,
      logoUrl: venue.logoUrl,
      linkedCategories: venue.linkedCategories,
      guestPlayEnabled: venue.guestPlayEnabled !== false,
      customQuestionCount: venueCustomQCount
    },
    leaderboard: venueLb,
    tournaments: venueTournaments
  });
}

async function getVenueQrEndpoint(req, res) {
  try {
    const slug = sanitizeText(req.params.slug, 64).toLowerCase();
    const store = readStore();
    const venue = Object.values(store.venues || {}).find(
      (v) => v.slug.toLowerCase() === slug || v.id.toLowerCase() === slug
    );
    if (!venue) {
      return res.status(404).json({ ok: false, error: 'Venue not found.' });
    }

    const host = req.get('host');
    const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
    const baseOrigin = host ? `${proto}://${host}` : 'https://starlineadventure.com';
    const targetUrl = `${baseOrigin}/quiz-arena/venue/${venue.slug}`;

    const svg = await QRCode.toString(targetUrl, {
      type: 'svg',
      margin: 2,
      width: 280,
      color: { dark: '#1A1A1A', light: '#FFFFFF' }
    });
    const pngDataUrl = await QRCode.toDataURL(targetUrl, {
      margin: 2,
      width: 512,
      color: { dark: '#1A1A1A', light: '#FFFFFF' }
    });

    return res.json({
      ok: true,
      slug: venue.slug,
      venueName: venue.name,
      targetUrl,
      svg,
      pngDataUrl
    });
  } catch (err) {
    console.error('[QR Error]:', err);
    return res.status(500).json({ ok: false, error: 'Failed to generate venue QR code.' });
  }
}

function getTournamentsEndpoint(req, res) {
  const store = readStore();
  const tournaments = getPublicTournamentsList(store, false);
  const standingsMap = store.tournamentStandings || {};
  const enriched = tournaments.map((t) => ({
    ...t,
    leaderboard: Object.values(standingsMap[t.id] || {})
      .sort((a, b) => (b.score - a.score) || (a.timeTakenSeconds - b.timeTakenSeconds))
      .slice(0, 25)
      .map((row, idx) => ({ ...row, rank: idx + 1 }))
  }));
  return res.json({ ok: true, tournaments: enriched });
}

// ============================================================
// ROLE-BASED ADMIN HANDLERS (PLATFORM ADMIN & VENUE ADMIN)
// ============================================================
async function requireQuizAdmin(req, res, next) {
  const decodedUser = await verifyFirebaseIdToken(req);
  const store = readStore();
  const scope = getAdminScope(req, decodedUser, store);
  if (scope.role === 'none') {
    return res.status(403).json({
      ok: false,
      error: 'Administrator or Venue Manager authorization required.'
    });
  }
  req.quizAdminUser = decodedUser;
  req.quizAdminScope = scope;
  next();
}

function requirePlatformAdminOnly(req, res, next) {
  if (!req.quizAdminScope || req.quizAdminScope.role !== 'platform') {
    return res.status(403).json({
      ok: false,
      error: 'Platform Administrator authorization required for global operations.'
    });
  }
  next();
}

function validateQuestionPayload(body, existingId = null) {
  const category = resolveCategoryId(sanitizeText(body.category, 64));
  const validCategories = new Set(QUIZ_CATEGORIES.map((c) => c.id));
  if (!validCategories.has(category)) {
    return { valid: false, error: `Invalid arena "${category}".` };
  }

  let classLevel = body.classLevel !== undefined && body.classLevel !== '' && body.classLevel !== null ? Number(body.classLevel) : undefined;
  if (category === 'education') {
    if (!Number.isInteger(classLevel) || classLevel < 5 || classLevel > 10) {
      return { valid: false, error: 'Education Arena questions require classLevel 5–10.' };
    }
  } else {
    classLevel = undefined;
  }

  const subject = sanitizeText(body.subject, 80);
  if (!subject) return { valid: false, error: 'Topic / Subject is required.' };

  const topic = sanitizeText(body.topic || 'General', 120);
  const question = sanitizeText(body.question, 600);
  if (!question || question.length < 5) return { valid: false, error: 'Question text must be at least 5 characters.' };

  const rawOptions = Array.isArray(body.options)
    ? body.options
    : [body.optionA, body.optionB, body.optionC, body.optionD];
  const options = rawOptions.map((o) => sanitizeText(o, 250)).filter(Boolean);
  if (options.length !== 4) {
    return { valid: false, error: 'Exactly 4 non-empty options are required.' };
  }

  const correctAnswer = Number(body.correctAnswer);
  if (!Number.isInteger(correctAnswer) || correctAnswer < 0 || correctAnswer > 3) {
    return { valid: false, error: 'correctAnswer must be 0, 1, 2, or 3.' };
  }

  const explanation = sanitizeText(body.explanation, 600);
  if (!explanation || explanation.length < 4) {
    return { valid: false, error: 'A short explanation is required.' };
  }

  const difficulty = ['Easy', 'Medium', 'Hard'].includes(body.difficulty) ? body.difficulty : 'Medium';
  const board = category === 'education' ? sanitizeText(body.board || 'Maharashtra State Board', 64) : undefined;
  const venueId = body.venueId ? sanitizeText(body.venueId, 64) : undefined;

  let imageUrl = body.imageUrl ? String(body.imageUrl).trim().slice(0, 500) : undefined;
  if (imageUrl && !imageUrl.startsWith('/images/') && !imageUrl.startsWith('/api/quiz/media/') && !/^https:\/\//i.test(imageUrl)) {
    return { valid: false, error: 'imageUrl must start with /images/, /api/quiz/media/, or https://.' };
  }

  const visualType = body.visualType && ['picture', 'logo', 'memory', 'emoji', 'spot-diff'].includes(body.visualType)
    ? body.visualType
    : undefined;
  const visualKey = body.visualKey ? sanitizeText(body.visualKey, 80) : undefined;
  const id = existingId || sanitizeText(body.id, 128) || `adm-${category.slice(0, 3)}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

  return {
    valid: true,
    question: {
      id,
      category,
      ...(board ? { board } : {}),
      ...(classLevel ? { classLevel } : {}),
      ...(venueId ? { venueId } : {}),
      ...(imageUrl ? { imageUrl } : {}),
      ...(visualType ? { visualType } : {}),
      ...(visualKey ? { visualKey } : {}),
      subject,
      topic,
      question,
      options,
      correctAnswer,
      explanation,
      difficulty,
      published: body.published !== false,
      createdAt: body.createdAt || new Date().toISOString()
    }
  };
}

function getAdminOverview(req, res) {
  try {
    const store = readStore();
    const scope = req.quizAdminScope;
    const isPlatform = scope.role === 'platform';
    const categories = getEffectiveCategories(store);
    let allQuestions = getAllActiveQuestions(store, true);

    if (!isPlatform) {
      allQuestions = allQuestions.filter((q) => q.venueId && scope.managedVenueIds.includes(q.venueId));
    }

    const filterCat = req.query.category && req.query.category !== 'all' ? resolveCategoryId(req.query.category) : null;
    const filterClass = req.query.classLevel && req.query.classLevel !== 'all' ? Number(req.query.classLevel) : null;
    const filterSubject = req.query.subject && req.query.subject !== 'all' ? String(req.query.subject).toLowerCase() : null;
    const filterVenue = req.query.venueId && req.query.venueId !== 'all' ? String(req.query.venueId) : null;
    const search = req.query.search ? String(req.query.search).toLowerCase().trim() : '';
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(10, Number(req.query.limit) || 25));

    const filtered = allQuestions.filter((q) => {
      if (filterCat && q.category !== filterCat) return false;
      if (filterClass && Number(q.classLevel) !== filterClass) return false;
      if (filterSubject && q.subject.toLowerCase() !== filterSubject) return false;
      if (filterVenue && q.venueId !== filterVenue) return false;
      if (search && !q.question.toLowerCase().includes(search) && !q.id.toLowerCase().includes(search) && !q.topic.toLowerCase().includes(search)) {
        return false;
      }
      return true;
    });

    const totalFiltered = filtered.length;
    const startIdx = (page - 1) * limit;
    const paginatedQuestions = filtered.slice(startIdx, startIdx + limit);

    const allVenues = getPublicVenuesList(store, true).map((v) => ({
      ...v,
      adminEmails: (store.venueAdmins && store.venueAdmins[v.id]) || []
    }));
    const scopedVenues = isPlatform
      ? allVenues
      : allVenues.filter((v) => scope.managedVenueIds.includes(v.id));

    const allTournaments = getPublicTournamentsList(store, true);
    const scopedTournaments = isPlatform
      ? allTournaments
      : allTournaments.filter((t) => t.venueId && scope.managedVenueIds.includes(t.venueId));

    const users = isPlatform
      ? Object.values(store.profiles || {}).sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0))
      : [];

    const recentResults = (store.results || [])
      .filter((r) => isPlatform || (r.venueId && scope.managedVenueIds.includes(r.venueId)))
      .slice(0, 60);

    const leaderboardEntries = isPlatform
      ? Object.values(store.leaderboard || {}).sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0)).slice(0, 50)
      : Object.values((store.venueLeaderboards[scope.managedVenueIds[0]] || {})).sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0)).slice(0, 50);

    // Participation analytics by arena
    const categoryBreakdown = {};
    for (const r of (store.results || [])) {
      if (!isPlatform && (!r.venueId || !scope.managedVenueIds.includes(r.venueId))) continue;
      categoryBreakdown[r.category] = (categoryBreakdown[r.category] || 0) + 1;
    }

    return res.json({
      ok: true,
      adminRole: scope.role,
      managedVenueIds: scope.managedVenueIds,
      stats: {
        totalQuestions: allQuestions.length,
        publishedQuestions: allQuestions.filter((q) => q.published !== false).length,
        totalUsers: isPlatform ? users.length : recentResults.length,
        totalResults: recentResults.length,
        totalVenues: scopedVenues.length,
        totalTournaments: scopedTournaments.length
      },
      analytics: { categoryBreakdown },
      categories,
      classPublished: store.classPublished,
      settings: store.settings || DEFAULT_SETTINGS,
      venues: scopedVenues,
      tournaments: scopedTournaments,
      questions: paginatedQuestions,
      pagination: {
        page,
        limit,
        total: totalFiltered,
        totalPages: Math.max(1, Math.ceil(totalFiltered / limit))
      },
      users,
      recentResults,
      leaderboardEntries
    });
  } catch (err) {
    console.error('[Admin Overview Error]:', err);
    return res.status(500).json({ ok: false, error: 'Failed to load admin overview.' });
  }
}

function adminCreateQuestion(req, res) {
  const scope = req.quizAdminScope;
  const payload = { ...(req.body || {}) };
  if (scope.role === 'venue') {
    const requestedVenue = sanitizeText(payload.venueId || scope.managedVenueIds[0], 64);
    if (!scope.managedVenueIds.includes(requestedVenue)) {
      return res.status(403).json({ ok: false, error: 'Venue administrators can only create questions for their assigned venues.' });
    }
    payload.venueId = requestedVenue;
  }

  const validation = validateQuestionPayload(payload);
  if (!validation.valid) {
    return res.status(400).json({ ok: false, error: validation.error });
  }
  const store = readStore();
  store.deletedQuestionIds = store.deletedQuestionIds.filter((x) => x !== validation.question.id);
  store.customQuestions[validation.question.id] = validation.question;
  writeStore(store);
  return res.status(201).json({ ok: true, question: validation.question });
}

function adminUpdateQuestion(req, res) {
  const scope = req.quizAdminScope;
  const id = sanitizeText(req.params.id, 128);
  if (!id) return res.status(400).json({ ok: false, error: 'Missing question ID.' });

  const store = readStore();
  const existing = getAllActiveQuestions(store, true).find((q) => q.id === id);
  if (scope.role === 'venue') {
    if (!existing || !scope.managedVenueIds.includes(existing.venueId || '')) {
      return res.status(403).json({ ok: false, error: 'You may only edit questions belonging to your managed venues.' });
    }
  }

  const payload = { ...(req.body || {}) };
  if (scope.role === 'venue') payload.venueId = existing.venueId;

  const validation = validateQuestionPayload(payload, id);
  if (!validation.valid) {
    return res.status(400).json({ ok: false, error: validation.error });
  }
  store.deletedQuestionIds = store.deletedQuestionIds.filter((x) => x !== id);
  store.customQuestions[id] = validation.question;
  writeStore(store);
  return res.json({ ok: true, question: validation.question });
}

function adminDeleteQuestion(req, res) {
  const scope = req.quizAdminScope;
  const id = sanitizeText(req.params.id, 128);
  if (!id) return res.status(400).json({ ok: false, error: 'Missing question ID.' });

  const store = readStore();
  if (scope.role === 'venue') {
    const existing = getAllActiveQuestions(store, true).find((q) => q.id === id);
    if (!existing || !scope.managedVenueIds.includes(existing.venueId || '')) {
      return res.status(403).json({ ok: false, error: 'You may only delete questions belonging to your managed venues.' });
    }
  }

  delete store.customQuestions[id];
  if (!store.deletedQuestionIds.includes(id)) {
    store.deletedQuestionIds.push(id);
  }
  writeStore(store);
  return res.json({ ok: true, deletedId: id });
}

function parseCsvRows(csvText) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some(Boolean)) rows.push(row);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim().toLowerCase());
  return rows.slice(1).map((vals) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = vals[idx] !== undefined ? vals[idx] : '';
    });
    return {
      id: obj.id || undefined,
      category: obj.category || 'education',
      board: obj.board || 'Maharashtra State Board',
      classLevel: obj.classlevel || obj.class || undefined,
      venueId: obj.venueid || obj.venue || undefined,
      imageUrl: obj.imageurl || obj.image || undefined,
      subject: obj.subject || '',
      topic: obj.topic || 'General',
      question: obj.question || '',
      options: obj.options
        ? obj.options.split('|').map((s) => s.trim())
        : [obj.optiona || obj.option1, obj.optionb || obj.option2, obj.optionc || obj.option3, obj.optiond || obj.option4],
      correctAnswer: Number(obj.correctanswer ?? obj.correct ?? 0),
      explanation: obj.explanation || '',
      difficulty: obj.difficulty || 'Medium'
    };
  });
}

function adminImportQuestions(req, res) {
  try {
    const scope = req.quizAdminScope;
    const { format = 'json', data, defaultVenueId } = req.body || {};
    let records = [];

    if (format === 'csv' || typeof data === 'string') {
      const rawText = typeof data === 'string' ? data : '';
      if (format === 'json') {
        const parsed = JSON.parse(rawText);
        records = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.questions) ? parsed.questions : []);
      } else {
        records = parseCsvRows(rawText);
      }
    } else if (Array.isArray(data)) {
      records = data;
    }

    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ ok: false, error: 'No valid question records found in import payload.' });
    }
    if (records.length > 500) {
      return res.status(400).json({ ok: false, error: 'Maximum 500 questions allowed per import batch.' });
    }

    const store = readStore();
    let imported = 0;
    const errors = [];

    records.forEach((rec, index) => {
      const item = { ...rec };
      if (scope.role === 'venue') {
        const targetVenue = sanitizeText(item.venueId || defaultVenueId || scope.managedVenueIds[0], 64);
        if (!scope.managedVenueIds.includes(targetVenue)) {
          errors.push({ row: index + 1, error: 'Unauthorized venueId for venue administrator.' });
          return;
        }
        item.venueId = targetVenue;
      } else if (!item.venueId && defaultVenueId) {
        item.venueId = sanitizeText(defaultVenueId, 64);
      }

      const check = validateQuestionPayload(item);
      if (!check.valid) {
        errors.push({ row: index + 1, error: check.error });
        return;
      }
      store.deletedQuestionIds = store.deletedQuestionIds.filter((x) => x !== check.question.id);
      store.customQuestions[check.question.id] = check.question;
      imported++;
    });

    writeStore(store);
    return res.json({
      ok: true,
      imported,
      skipped: errors.length,
      errors: errors.slice(0, 20)
    });
  } catch (err) {
    return res.status(400).json({ ok: false, error: 'Failed to parse import data: ' + err.message });
  }
}

function adminUpdateCategory(req, res) {
  const id = sanitizeText(req.params.id, 64);
  const exists = QUIZ_CATEGORIES.some((c) => c.id === id);
  if (!exists) return res.status(404).json({ ok: false, error: 'Category not found.' });

  const store = readStore();
  const prev = store.categoryOverrides[id] || {};
  const { name, tagline, description, published } = req.body || {};
  store.categoryOverrides[id] = {
    ...prev,
    ...(name !== undefined ? { name: sanitizeText(name, 80) } : {}),
    ...(tagline !== undefined ? { tagline: sanitizeText(tagline, 120) } : {}),
    ...(description !== undefined ? { description: sanitizeText(description, 500) } : {}),
    ...(typeof published === 'boolean' ? { published } : {})
  };
  writeStore(store);
  return res.json({ ok: true, categories: getEffectiveCategories(store) });
}

function adminToggleClassPublished(req, res) {
  const cls = Number(req.params.classLevel);
  if (!Number.isInteger(cls) || cls < 5 || cls > 10) {
    return res.status(400).json({ ok: false, error: 'Class level must be between 5 and 10.' });
  }
  const { published } = req.body || {};
  if (typeof published !== 'boolean') {
    return res.status(400).json({ ok: false, error: 'Boolean "published" flag required.' });
  }

  const store = readStore();
  store.classPublished[String(cls)] = published;
  writeStore(store);
  return res.json({ ok: true, classPublished: store.classPublished });
}

// Settings management (Platform Admin only)
function adminGetSettings(req, res) {
  const store = readStore();
  return res.json({ ok: true, settings: store.settings || DEFAULT_SETTINGS });
}

function adminUpdateSettings(req, res) {
  const body = req.body || {};
  const store = readStore();
  const prev = store.settings || DEFAULT_SETTINGS;

  const nextTimers = { ...prev.timers };
  if (body.timers && typeof body.timers === 'object') {
    for (const [k, v] of Object.entries(body.timers)) {
      if (Object.prototype.hasOwnProperty.call(DEFAULT_SETTINGS.timers, k)) {
        const secs = Math.max(5, Math.min(180, Number(v) || DEFAULT_SETTINGS.timers[k]));
        nextTimers[k] = secs;
      }
    }
  }

  const nextBadgeRules = {
    quizMasterMinQuizzes: Math.max(1, Math.min(50, Number(body.badgeRules?.quizMasterMinQuizzes ?? prev.badgeRules.quizMasterMinQuizzes))),
    knowledgeExpertPoints: Math.max(10, Math.min(5000, Number(body.badgeRules?.knowledgeExpertPoints ?? prev.badgeRules.knowledgeExpertPoints))),
    dailyStreakTarget: Math.max(2, Math.min(30, Number(body.badgeRules?.dailyStreakTarget ?? prev.badgeRules.dailyStreakTarget)))
  };

  store.settings = {
    timers: nextTimers,
    pointsPerCorrect: Math.max(1, Math.min(10, Number(body.pointsPerCorrect ?? prev.pointsPerCorrect))),
    rapidFireBonus: Math.max(0, Math.min(5, Number(body.rapidFireBonus ?? prev.rapidFireBonus))),
    allowGuestPlay: typeof body.allowGuestPlay === 'boolean' ? body.allowGuestPlay : prev.allowGuestPlay,
    badgeRules: nextBadgeRules,
    updatedAt: new Date().toISOString()
  };

  writeStore(store);
  return res.json({ ok: true, settings: store.settings });
}

// Venue CRUD (Platform creates/deletes; Venue Admin can edit branding for assigned venue)
function adminUpsertVenue(req, res) {
  const scope = req.quizAdminScope;
  const body = req.body || {};
  const rawSlug = sanitizeText(body.slug || body.id || body.name, 64)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const id = sanitizeText(req.params.id || body.id || rawSlug, 64);
  if (!id) return res.status(400).json({ ok: false, error: 'Venue slug/ID is required.' });

  if (scope.role === 'venue' && !scope.managedVenueIds.includes(id)) {
    return res.status(403).json({ ok: false, error: 'You are not authorized to modify this venue.' });
  }

  const name = sanitizeText(body.name, 120);
  if (!name) return res.status(400).json({ ok: false, error: 'Venue name is required.' });

  const type = ['resort', 'agro-tourism', 'adventure-park', 'school'].includes(body.type) ? body.type : 'resort';
  const location = sanitizeText(body.location || 'India', 120);
  const welcomeMessage = sanitizeText(body.welcomeMessage || '', 400);
  const accentColor = /^#[0-9a-fA-F]{6}$/.test(String(body.accentColor || '')) ? body.accentColor : '#E8771F';
  const logoUrl = body.logoUrl && (String(body.logoUrl).startsWith('/images/') || String(body.logoUrl).startsWith('/api/quiz/media/') || /^https:\/\//i.test(String(body.logoUrl)))
    ? String(body.logoUrl).trim().slice(0, 500)
    : '/images/logo/logo.jpeg';

  const validCatSet = new Set(QUIZ_CATEGORIES.map((c) => c.id));
  const linkedCategories = Array.isArray(body.linkedCategories)
    ? body.linkedCategories.map(resolveCategoryId).filter((c) => validCatSet.has(c))
    : ['resort-hotel', 'fun-entertainment'];

  const store = readStore();
  const prev = store.venues[id];
  const nowIso = new Date().toISOString();

  store.venues[id] = {
    id,
    slug: rawSlug || id,
    name,
    type,
    location,
    welcomeMessage,
    accentColor,
    logoUrl,
    linkedCategories: linkedCategories.length > 0 ? linkedCategories : ['fun-entertainment'],
    guestPlayEnabled: body.guestPlayEnabled !== false,
    published: body.published !== false,
    createdAt: prev?.createdAt || nowIso,
    updatedAt: nowIso
  };

  // Platform admin only can assign venueAdmin emails
  if (scope.role === 'platform' && Array.isArray(body.adminEmails)) {
    store.venueAdmins[id] = body.adminEmails
      .map((e) => sanitizeText(e, 120).toLowerCase())
      .filter((e) => e.includes('@'))
      .slice(0, 10);
  }

  writeStore(store);
  return res.json({
    ok: true,
    venue: {
      ...store.venues[id],
      adminEmails: store.venueAdmins[id] || []
    }
  });
}

function adminDeleteVenue(req, res) {
  const id = sanitizeText(req.params.id, 64);
  const store = readStore();
  if (!store.venues[id]) return res.status(404).json({ ok: false, error: 'Venue not found.' });
  delete store.venues[id];
  delete store.venueAdmins[id];
  writeStore(store);
  return res.json({ ok: true, deletedId: id });
}

// Tournament CRUD
function adminUpsertTournament(req, res) {
  const scope = req.quizAdminScope;
  const body = req.body || {};
  const id = sanitizeText(req.params.id || body.id, 64)
    || `trn-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;

  const title = sanitizeText(body.title, 120);
  if (!title) return res.status(400).json({ ok: false, error: 'Tournament title is required.' });

  const category = resolveCategoryId(sanitizeText(body.category || 'fun-entertainment', 64));
  if (!QUIZ_CATEGORIES.some((c) => c.id === category)) {
    return res.status(400).json({ ok: false, error: 'Invalid category.' });
  }

  let venueId = body.venueId ? sanitizeText(body.venueId, 64) : '';
  if (scope.role === 'venue') {
    venueId = venueId || scope.managedVenueIds[0];
    if (!scope.managedVenueIds.includes(venueId)) {
      return res.status(403).json({ ok: false, error: 'Venue administrators can only manage tournaments for their assigned venues.' });
    }
  }

  const store = readStore();
  store.tournaments[id] = {
    id,
    title,
    description: sanitizeText(body.description || '', 500),
    category,
    venueId: venueId || null,
    questionCount: Math.max(5, Math.min(100, Number(body.questionCount) || 15)),
    secondsPerQuestion: Math.max(8, Math.min(120, Number(body.secondsPerQuestion) || 25)),
    status: ['upcoming', 'live', 'ended'].includes(body.status) ? body.status : 'live',
    startDate: sanitizeText(body.startDate || '', 32),
    endDate: sanitizeText(body.endDate || '', 32),
    published: body.published !== false,
    updatedAt: new Date().toISOString()
  };

  writeStore(store);
  return res.json({ ok: true, tournament: store.tournaments[id] });
}

function adminDeleteTournament(req, res) {
  const scope = req.quizAdminScope;
  const id = sanitizeText(req.params.id, 64);
  const store = readStore();
  const existing = store.tournaments[id];
  if (!existing) return res.status(404).json({ ok: false, error: 'Tournament not found.' });
  if (scope.role === 'venue' && (!existing.venueId || !scope.managedVenueIds.includes(existing.venueId))) {
    return res.status(403).json({ ok: false, error: 'Not authorized to delete this tournament.' });
  }
  delete store.tournaments[id];
  writeStore(store);
  return res.json({ ok: true, deletedId: id });
}

// Media Upload & Gallery (Base64 image saved securely in .secure_store/quiz_media)
const ALLOWED_MEDIA_MIME = new Map([
  ['image/png', { ext: 'png', check: (buf) => buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 }],
  ['image/jpeg', { ext: 'jpg', check: (buf) => buf.length > 4 && buf[0] === 0xFF && buf[1] === 0xD8 }],
  ['image/webp', { ext: 'webp', check: (buf) => buf.length > 12 && buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP' }]
]);

function adminListMedia(req, res) {
  const store = readStore();
  const builtIn = [];

  for (const sub of ['activities', 'equipment', 'projects']) {
    const dir = path.join(ROOT_DIR, 'images', sub);
    if (fs.existsSync(dir)) {
      const files = fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
      for (const f of files) {
        builtIn.push({
          id: `builtin-${sub}-${f}`,
          label: `${sub}/${f}`,
          url: `/images/${sub}/${encodeURIComponent(f)}`,
          source: 'starline'
        });
      }
    }
  }

  return res.json({
    ok: true,
    uploaded: store.mediaRegistry || [],
    builtIn
  });
}

function adminUploadMedia(req, res) {
  try {
    const { dataUrl, label = 'Uploaded Quiz Image' } = req.body || {};
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
      return res.status(400).json({ ok: false, error: 'Valid base64 PNG, JPG, or WEBP image dataUrl required.' });
    }

    const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      return res.status(400).json({ ok: false, error: 'Unsupported image MIME format (PNG, JPEG, WEBP supported).' });
    }

    const mime = match[1];
    const spec = ALLOWED_MEDIA_MIME.get(mime);
    const buffer = Buffer.from(match[2], 'base64');

    if (buffer.length > 2 * 1024 * 1024) {
      return res.status(400).json({ ok: false, error: 'Image size exceeds 2MB limit.' });
    }
    if (!spec || !spec.check(buffer)) {
      return res.status(400).json({ ok: false, error: 'Image file header did not match declared image format.' });
    }

    if (!fs.existsSync(QUIZ_MEDIA_DIR)) {
      fs.mkdirSync(QUIZ_MEDIA_DIR, { mode: 0o700, recursive: true });
    }

    const filename = `qm_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${spec.ext}`;
    const fullPath = path.join(QUIZ_MEDIA_DIR, filename);
    fs.writeFileSync(fullPath, buffer, { mode: 0o600 });

    const mediaObj = {
      id: filename,
      filename,
      label: sanitizeText(label, 120) || filename,
      url: `/api/quiz/media/${filename}`,
      mime,
      sizeBytes: buffer.length,
      createdAt: new Date().toISOString()
    };

    const store = readStore();
    store.mediaRegistry = [mediaObj, ...(store.mediaRegistry || [])].slice(0, 200);
    writeStore(store);

    return res.status(201).json({ ok: true, media: mediaObj });
  } catch (err) {
    console.error('[Media Upload Error]:', err);
    return res.status(500).json({ ok: false, error: 'Failed to store uploaded media.' });
  }
}

function serveQuizMedia(req, res) {
  const filename = String(req.params.filename || '').trim();
  if (!/^[a-zA-Z0-9_.-]+$/.test(filename) || filename.includes('..')) {
    return res.status(400).json({ ok: false, error: 'Invalid media filename.' });
  }
  const safePath = path.resolve(QUIZ_MEDIA_DIR, filename);
  if (!safePath.startsWith(QUIZ_MEDIA_DIR + path.sep) || !fs.existsSync(safePath)) {
    return res.status(404).json({ ok: false, error: 'Media not found.' });
  }
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.sendFile(safePath);
}

module.exports = {
  readStore,
  writeStore,
  getAllActiveQuestions,
  buildQuestionPool,
  sanitizeQuestionsForClient,
  verifyFirebaseIdToken,
  sanitizeText,
  shuffleArray,
  recordVerifiedMultiplayerMatch,
  getCatalogPayload,
  startQuizSession,
  checkQuizAnswer,
  submitQuizSession,
  getLeaderboard,
  getProfile,
  updateProfile,
  getVenuesEndpoint,
  getVenueDetailEndpoint,
  getVenueQrEndpoint,
  getTournamentsEndpoint,
  requireQuizAdmin,
  requirePlatformAdminOnly,
  getAdminOverview,
  adminCreateQuestion,
  adminUpdateQuestion,
  adminDeleteQuestion,
  adminImportQuestions,
  adminUpdateCategory,
  adminToggleClassPublished,
  adminGetSettings,
  adminUpdateSettings,
  adminUpsertVenue,
  adminDeleteVenue,
  adminUpsertTournament,
  adminDeleteTournament,
  adminListMedia,
  adminUploadMedia,
  serveQuizMedia
};
