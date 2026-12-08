import {
  AdminOverviewResponse,
  BadgeMeta,
  CatalogResponse,
  DifficultyFilter,
  FamilyPlayerResult,
  LeaderboardEntry,
  LeaderboardPeriod,
  MultiplayerRoomState,
  QuizCategoryMeta,
  QuizMediaItem,
  QuizMode,
  QuizProfile,
  QuizQuestionFull,
  QuizResultRecord,
  QuizSettings,
  StartQuizResponse,
  SubmitQuizResponse,
  TournamentMeta,
  VenueMeta
} from '../types';

const DEFAULT_PRODUCTION_BACKEND_URL = 'https://starline-website.onrender.com';

export function getQuizApiBaseUrl(): string {
  const envBase = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_QUIZ_API_BASE;
  if (envBase && envBase.trim()) {
    return envBase.trim().replace(/\/+$/, '');
  }

  if (typeof window === 'undefined') return '';

  const win = window as unknown as { __STARLINE_BACKEND_URL__?: string };
  if (win.__STARLINE_BACKEND_URL__ && win.__STARLINE_BACKEND_URL__.trim()) {
    return win.__STARLINE_BACKEND_URL__.trim().replace(/\/+$/, '');
  }

  const hostname = (window.location.hostname || '').toLowerCase();
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return window.location.port === '3000' ? '' : 'http://localhost:3000';
  }

  if (
    hostname.endsWith('.run.app') ||
    hostname.endsWith('.googleusercontent.com') ||
    hostname.endsWith('.onrender.com')
  ) {
    return '';
  }

  // Static hosts (GitHub Pages starlineadventure.com, *.github.io, Firebase Hosting)
  return DEFAULT_PRODUCTION_BACKEND_URL;
}

export function resolveApiUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = getQuizApiBaseUrl();
  if (!base) return pathOrUrl;
  const cleanPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${base}${cleanPath}`;
}

export function resolveBackendAssetUrl(url: string): string {
  if (!url) return url;
  if (/^https?:\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) return url;
  if (url.startsWith('/api/')) {
    return resolveApiUrl(url);
  }
  return url;
}

export function getQuizWsUrl(): string {
  const base = getQuizApiBaseUrl();
  if (base) {
    const parsed = new URL(base);
    const proto = parsed.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${parsed.host}/ws/quiz-arena`;
  }
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/ws/quiz-arena`;
}

async function apiJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(resolveApiUrl(url), options);
  const data = await res.json().catch(() => ({ ok: false, error: 'Invalid server response' }));
  if (!res.ok || data.ok === false) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export function fetchCatalog(): Promise<CatalogResponse> {
  return apiJson<CatalogResponse>('/api/quiz/catalog');
}

export function startQuiz(
  params: {
    category: string;
    classLevel?: number;
    board?: string;
    subject?: string;
    difficulty?: DifficultyFilter;
    mode: QuizMode;
    count: number;
    venueId?: string;
    tournamentId?: string;
    players?: string[];
    guestName?: string;
  },
  token?: string | null
): Promise<StartQuizResponse> {
  return apiJson<StartQuizResponse>('/api/quiz/start', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(params),
  });
}

const VENUE_QR_ALIAS_MAP: Record<string, { venueId: string; defaultCategory: string }> = {
  resort1: { venueId: 'grand-machal-resort', defaultCategory: 'resort-hotel' },
  resort: { venueId: 'grand-machal-resort', defaultCategory: 'resort-hotel' },
  'grand-machal': { venueId: 'grand-machal-resort', defaultCategory: 'resort-hotel' },
  'grand-machal-resort': { venueId: 'grand-machal-resort', defaultCategory: 'resort-hotel' },
  agro1: { venueId: 'srushti-agro-farm', defaultCategory: 'agro-tourism' },
  agro: { venueId: 'srushti-agro-farm', defaultCategory: 'agro-tourism' },
  srushti: { venueId: 'srushti-agro-farm', defaultCategory: 'agro-tourism' },
  'srushti-agro-farm': { venueId: 'srushti-agro-farm', defaultCategory: 'agro-tourism' },
  park1: { venueId: 'flying-kokan-park', defaultCategory: 'adventure-park' },
  adventure1: { venueId: 'flying-kokan-park', defaultCategory: 'adventure-park' },
  'flying-kokan': { venueId: 'flying-kokan-park', defaultCategory: 'adventure-park' },
  'flying-kokan-park': { venueId: 'flying-kokan-park', defaultCategory: 'adventure-park' },
  school1: { venueId: 'maharashtra-scholars-cup', defaultCategory: 'education' },
  school: { venueId: 'maharashtra-scholars-cup', defaultCategory: 'education' },
  'maharashtra-scholars-cup': { venueId: 'maharashtra-scholars-cup', defaultCategory: 'education' },
};

export function resolveVenueTarget(rawVenueParam: string, venues: VenueMeta[] = []): { venueId: string; categorySlug: string; venue?: VenueMeta } {
  const clean = rawVenueParam.trim().toLowerCase();
  const alias = VENUE_QR_ALIAS_MAP[clean];
  const targetId = alias ? alias.venueId : rawVenueParam.trim();
  const matched = venues.find((v) => v.id.toLowerCase() === targetId.toLowerCase() || v.slug.toLowerCase() === targetId.toLowerCase());
  if (matched) {
    return {
      venueId: matched.id,
      categorySlug: matched.linkedCategories?.[0] || alias?.defaultCategory || 'resort-hotel',
      venue: matched,
    };
  }
  if (alias) {
    return { venueId: alias.venueId, categorySlug: alias.defaultCategory };
  }
  const fallbackCategory = clean.includes('agro') || clean.includes('farm')
    ? 'agro-tourism'
    : clean.includes('park') || clean.includes('adv') || clean.includes('zip')
    ? 'adventure-park'
    : clean.includes('school') || clean.includes('edu')
    ? 'education'
    : 'resort-hotel';
  return { venueId: rawVenueParam.trim(), categorySlug: fallbackCategory };
}

export function checkAnswer(params: {
  quizSessionToken: string;
  questionId: string;
  optionIndex: number | null;
}): Promise<{
  ok: boolean;
  questionId: string;
  isCorrect: boolean;
  correctAnswer: number;
  explanation: string;
}> {
  return apiJson('/api/quiz/check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
}

export function submitQuiz(
  params: {
    quizSessionToken: string;
    answers: Record<string, number>;
    timeTakenSeconds: number;
    familyScores?: FamilyPlayerResult[];
    guestDisplayName?: string;
  },
  token?: string | null
): Promise<SubmitQuizResponse> {
  return apiJson<SubmitQuizResponse>('/api/quiz/submit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(params),
  });
}

export function fetchLeaderboard(params: {
  period: LeaderboardPeriod;
  classLevel?: string | number;
  category?: string;
  venueId?: string;
  school?: string;
}) {
  const q = new URLSearchParams({
    period: params.period,
    classLevel: String(params.classLevel || 'all'),
    category: params.category || 'all',
    venueId: params.venueId || 'all',
    school: params.school || 'all',
  });
  return apiJson<{
    ok: boolean;
    period: LeaderboardPeriod;
    schools: string[];
    count: number;
    entries: LeaderboardEntry[];
  }>(`/api/quiz/leaderboard?${q.toString()}`);
}

export function fetchVenues() {
  return apiJson<{ ok: boolean; venues: VenueMeta[] }>('/api/quiz/venues');
}

export function fetchVenueDetail(slug: string) {
  return apiJson<{
    ok: boolean;
    venue: VenueMeta;
    leaderboard: LeaderboardEntry[];
    tournaments: TournamentMeta[];
  }>(`/api/quiz/venues/${encodeURIComponent(slug)}`);
}

export function fetchVenueQr(slug: string) {
  return apiJson<{
    ok: boolean;
    slug: string;
    venueName: string;
    targetUrl: string;
    svg: string;
    pngDataUrl: string;
  }>(`/api/quiz/venues/${encodeURIComponent(slug)}/qr`);
}

export function fetchTournaments() {
  return apiJson<{ ok: boolean; tournaments: TournamentMeta[] }>('/api/quiz/tournaments');
}

export function fetchOpenMultiplayerRooms() {
  return apiJson<{
    ok: boolean;
    rooms: Array<{
      code: string;
      hostName: string;
      category: string;
      venueId?: string | null;
      questionCount: number;
      secondsPerQuestion: number;
      playerCount: number;
      createdAt: number;
    }>;
  }>('/api/quiz/multiplayer/rooms');
}

export function createMultiplayerRoom(
  payload: {
    category: string;
    classLevel?: number;
    subject?: string;
    difficulty?: DifficultyFilter;
    venueId?: string;
    count: number;
    secondsPerQuestion?: number;
    hostName: string;
    playerId?: string;
  },
  token?: string | null
) {
  return apiJson<{
    ok: boolean;
    roomCode: string;
    hostPlayerId: string;
    room: MultiplayerRoomState;
  }>('/api/quiz/multiplayer/rooms', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
}

export function fetchMultiplayerRoom(code: string) {
  return apiJson<{ ok: boolean; room: MultiplayerRoomState }>(
    `/api/quiz/multiplayer/rooms/${encodeURIComponent(code)}`
  );
}

export function fetchMyProfile(token: string) {
  return apiJson<{
    ok: boolean;
    profile: QuizProfile;
    isAdmin: boolean;
    adminRole?: 'platform' | 'venue' | 'none';
    managedVenues?: string[];
    badgesCatalog: BadgeMeta[];
    history: QuizResultRecord[];
  }>('/api/quiz/profile', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function updateMyProfile(
  token: string,
  payload: { displayName?: string; selectedClass?: number; schoolName?: string }
) {
  return apiJson<{ ok: boolean; profile: QuizProfile }>('/api/quiz/profile', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

// Admin APIs
function buildAdminHeaders(token?: string | null, adminSecret?: string): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (adminSecret) headers['X-Admin-Secret'] = adminSecret;
  return headers;
}

export function fetchAdminOverview(
  params: {
    category?: string;
    classLevel?: string;
    subject?: string;
    venueId?: string;
    search?: string;
    page?: number;
    limit?: number;
  },
  token?: string | null,
  adminSecret?: string
) {
  const q = new URLSearchParams();
  if (params.category) q.set('category', params.category);
  if (params.classLevel) q.set('classLevel', params.classLevel);
  if (params.subject) q.set('subject', params.subject);
  if (params.venueId) q.set('venueId', params.venueId);
  if (params.search) q.set('search', params.search);
  if (params.page) q.set('page', String(params.page));
  if (params.limit) q.set('limit', String(params.limit));

  return apiJson<AdminOverviewResponse>(`/api/quiz/admin/overview?${q.toString()}`, {
    headers: buildAdminHeaders(token, adminSecret),
  });
}

export function adminCreateQuestion(
  payload: Partial<QuizQuestionFull>,
  token?: string | null,
  adminSecret?: string
) {
  return apiJson<{ ok: boolean; question: QuizQuestionFull }>('/api/quiz/admin/questions', {
    method: 'POST',
    headers: buildAdminHeaders(token, adminSecret),
    body: JSON.stringify(payload),
  });
}

export function adminUpdateQuestion(
  id: string,
  payload: Partial<QuizQuestionFull>,
  token?: string | null,
  adminSecret?: string
) {
  return apiJson<{ ok: boolean; question: QuizQuestionFull }>(`/api/quiz/admin/questions/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: buildAdminHeaders(token, adminSecret),
    body: JSON.stringify(payload),
  });
}

export function adminDeleteQuestion(id: string, token?: string | null, adminSecret?: string) {
  return apiJson<{ ok: boolean; deletedId: string }>(`/api/quiz/admin/questions/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: buildAdminHeaders(token, adminSecret),
  });
}

export function adminImportQuestions(
  payload: { format: 'json' | 'csv'; data: string | unknown[]; defaultVenueId?: string },
  token?: string | null,
  adminSecret?: string
) {
  return apiJson<{ ok: boolean; imported: number; skipped: number; errors: Array<{ row: number; error: string }> }>(
    '/api/quiz/admin/import',
    {
      method: 'POST',
      headers: buildAdminHeaders(token, adminSecret),
      body: JSON.stringify(payload),
    }
  );
}

export function adminToggleCategory(
  id: string,
  payload: Partial<QuizCategoryMeta>,
  token?: string | null,
  adminSecret?: string
) {
  return apiJson<{ ok: boolean; categories: QuizCategoryMeta[] }>(
    `/api/quiz/admin/categories/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      headers: buildAdminHeaders(token, adminSecret),
      body: JSON.stringify(payload),
    }
  );
}

export function adminToggleClass(
  classLevel: number,
  published: boolean,
  token?: string | null,
  adminSecret?: string
) {
  return apiJson<{ ok: boolean; classPublished: Record<string, boolean> }>(
    `/api/quiz/admin/classes/${classLevel}`,
    {
      method: 'PUT',
      headers: buildAdminHeaders(token, adminSecret),
      body: JSON.stringify({ published }),
    }
  );
}

export function adminUpdateSettings(
  payload: Partial<QuizSettings>,
  token?: string | null,
  adminSecret?: string
) {
  return apiJson<{ ok: boolean; settings: QuizSettings }>('/api/quiz/admin/settings', {
    method: 'PUT',
    headers: buildAdminHeaders(token, adminSecret),
    body: JSON.stringify(payload),
  });
}

export function adminUpsertVenue(
  payload: Partial<VenueMeta>,
  token?: string | null,
  adminSecret?: string
) {
  const isUpdate = Boolean(payload.id);
  const url = isUpdate ? `/api/quiz/admin/venues/${encodeURIComponent(String(payload.id))}` : '/api/quiz/admin/venues';
  return apiJson<{ ok: boolean; venue: VenueMeta }>(url, {
    method: isUpdate ? 'PUT' : 'POST',
    headers: buildAdminHeaders(token, adminSecret),
    body: JSON.stringify(payload),
  });
}

export function adminDeleteVenue(id: string, token?: string | null, adminSecret?: string) {
  return apiJson<{ ok: boolean; deletedId: string }>(`/api/quiz/admin/venues/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: buildAdminHeaders(token, adminSecret),
  });
}

export function adminUpsertTournament(
  payload: Partial<TournamentMeta>,
  token?: string | null,
  adminSecret?: string
) {
  const isUpdate = Boolean(payload.id);
  const url = isUpdate
    ? `/api/quiz/admin/tournaments/${encodeURIComponent(String(payload.id))}`
    : '/api/quiz/admin/tournaments';
  return apiJson<{ ok: boolean; tournament: TournamentMeta }>(url, {
    method: isUpdate ? 'PUT' : 'POST',
    headers: buildAdminHeaders(token, adminSecret),
    body: JSON.stringify(payload),
  });
}

export function adminDeleteTournament(id: string, token?: string | null, adminSecret?: string) {
  return apiJson<{ ok: boolean; deletedId: string }>(`/api/quiz/admin/tournaments/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: buildAdminHeaders(token, adminSecret),
  });
}

export function adminFetchMedia(token?: string | null, adminSecret?: string) {
  return apiJson<{ ok: boolean; uploaded: QuizMediaItem[]; builtIn: QuizMediaItem[] }>('/api/quiz/admin/media', {
    headers: buildAdminHeaders(token, adminSecret),
  });
}

export function adminUploadMedia(
  payload: { dataUrl: string; label: string },
  token?: string | null,
  adminSecret?: string
) {
  return apiJson<{ ok: boolean; media: QuizMediaItem }>('/api/quiz/admin/media', {
    method: 'POST',
    headers: buildAdminHeaders(token, adminSecret),
    body: JSON.stringify(payload),
  });
}
