export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';
export type DifficultyFilter = 'all' | DifficultyLevel;
export type QuizMode =
  | 'practice'
  | 'timed'
  | 'full'
  | 'rapid-fire'
  | 'picture-quiz'
  | 'daily-challenge'
  | 'family-challenge'
  | 'tournament'
  | 'multiplayer';
export type LeaderboardPeriod = 'daily' | 'weekly' | 'monthly' | 'all-time';
export type VenueType = 'resort' | 'agro-tourism' | 'adventure-park' | 'school';

export interface QuizCategoryMeta {
  id: string;
  slug: string;
  subjectLabel?: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  accentColor: string;
  heroImage?: string;
  fallbackImage?: string;
  heroImageAlt?: string;
  safetyNotice?: string;
  subtopics: string[];
  supportsClasses: boolean;
  supportedCounts: number[];
  published: boolean;
  questionCount: number;
  visualCount?: number;
  subtopicCounts: Record<string, number>;
}

export interface GameModeMeta {
  id: QuizMode;
  name: string;
  tagline: string;
  description: string;
  defaultSecondsPerQuestion: number;
  timed: boolean;
}

export interface BoardMeta {
  id: string;
  name: string;
  status: 'active' | 'extensible';
  classes: number[];
}

export interface EducationClassSummary {
  classLevel: number;
  label: string;
  board: string;
  published: boolean;
  totalQuestions: number;
  subjects: Record<string, number>;
}

export interface BadgeMeta {
  id: string;
  name: string;
  description: string;
  icon?: string;
}

export interface VenueMeta {
  id: string;
  slug: string;
  name: string;
  type: VenueType;
  location: string;
  welcomeMessage: string;
  accentColor: string;
  logoUrl: string;
  linkedCategories: string[];
  guestPlayEnabled: boolean;
  published: boolean;
  customQuestionCount?: number;
  adminEmails?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface TournamentMeta {
  id: string;
  title: string;
  description: string;
  category: string;
  venueId: string | null;
  questionCount: number;
  secondsPerQuestion: number;
  status: 'upcoming' | 'live' | 'ended';
  startDate?: string;
  endDate?: string;
  published: boolean;
  participantCount?: number;
  updatedAt?: string;
  leaderboard?: Array<{
    rank: number;
    uid: string;
    displayName: string;
    score: number;
    percentage: number;
    timeTakenSeconds: number;
  }>;
}

export interface QuizSettings {
  timers: Record<string, number>;
  pointsPerCorrect: number;
  rapidFireBonus: number;
  allowGuestPlay: boolean;
  badgeRules: {
    quizMasterMinQuizzes: number;
    knowledgeExpertPoints: number;
    dailyStreakTarget: number;
  };
  updatedAt?: string;
}

export interface CatalogResponse {
  ok: boolean;
  categories: QuizCategoryMeta[];
  categoryAliases?: Record<string, string>;
  gameModes: GameModeMeta[];
  boards: BoardMeta[];
  educationClasses: EducationClassSummary[];
  badgesCatalog: BadgeMeta[];
  venues: VenueMeta[];
  tournaments: TournamentMeta[];
  settings: QuizSettings;
  dailyDateKey: string;
  totalQuestions: number;
  totalVisualQuestions?: number;
}

export interface QuizQuestionPublic {
  index: number;
  id: string;
  category: string;
  board?: string;
  classLevel?: number;
  subject: string;
  topic: string;
  question: string;
  options: string[];
  difficulty: DifficultyLevel;
  venueId?: string;
  imageUrl?: string;
  visualType?: 'picture' | 'logo' | 'memory' | 'emoji' | 'spot-diff';
  visualKey?: string;
  memorySequence?: string[];
}

export interface QuizQuestionFull {
  id: string;
  category: string;
  board?: string;
  classLevel?: number;
  venueId?: string;
  imageUrl?: string;
  visualType?: 'picture' | 'logo' | 'memory' | 'emoji' | 'spot-diff';
  visualKey?: string;
  subject: string;
  topic: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: DifficultyLevel;
  published: boolean;
  createdAt?: string;
}

export interface StartQuizResponse {
  ok: boolean;
  sessionId: string;
  quizSessionToken: string;
  category: string;
  categoryName: string;
  classLevel: number | null;
  subject: string;
  difficulty?: string;
  mode: QuizMode;
  venueId?: string | null;
  venueName?: string | null;
  tournamentId?: string | null;
  tournamentTitle?: string | null;
  dailyDateKey?: string | null;
  familyPlayers?: string[];
  totalQuestions: number;
  perQuestionSeconds: number;
  totalTimeLimitSeconds: number;
  questions: QuizQuestionPublic[];
}

export interface QuizReviewItem {
  id: string;
  category?: string;
  subject: string;
  topic: string;
  difficulty: DifficultyLevel;
  question: string;
  options: string[];
  selectedAnswer: number | null;
  correctAnswer: number;
  isCorrect: boolean;
  explanation: string;
  imageUrl?: string;
  visualType?: 'picture' | 'logo' | 'memory' | 'emoji' | 'spot-diff';
  visualKey?: string;
  memorySequence?: string[];
}

export interface QuizResultRecord {
  id: string;
  uid: string;
  displayName: string;
  category: string;
  classLevel: number | null;
  subject: string;
  difficulty?: string;
  mode: QuizMode;
  venueId?: string | null;
  tournamentId?: string | null;
  roomCode?: string | null;
  totalQuestions: number;
  attempted: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  score: number;
  percentage: number;
  timeTakenSeconds: number;
  performanceLevel: string;
  createdAt: string;
}

export interface FamilyPlayerResult {
  name: string;
  score: number;
  correct: number;
  answered: number;
}

export interface SubmitQuizResponse {
  ok: boolean;
  result: QuizResultRecord;
  review: QuizReviewItem[];
  savedToLeaderboard: boolean;
  newlyUnlockedBadges: string[];
  profile: QuizProfile | null;
  familyScores?: FamilyPlayerResult[];
}

export interface QuizProfile {
  uid: string;
  displayName: string;
  email?: string;
  selectedClass: number;
  schoolName?: string;
  totalPoints: number;
  bestScore: number;
  bestPercentage: number;
  quizzesCompleted: number;
  dailyStreak?: number;
  lastDailyDate?: string;
  lastPlayedAt?: string;
  badges: string[];
  playedCategories?: string[];
  managedVenues?: string[];
  role: 'student' | 'venue_admin' | 'admin';
  createdAt: string;
  updatedAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  uid: string;
  displayName: string;
  selectedClass: number;
  schoolName?: string;
  category?: string | null;
  venueId?: string | null;
  points: number;
  totalPoints: number;
  bestScore: number;
  quizzesCompleted: number;
  updatedAt: string;
}

export interface MultiplayerPlayer {
  id: string;
  name: string;
  isHost: boolean;
  connected: boolean;
  score: number;
  correctCount: number;
  answeredCount: number;
  answeredCurrent: boolean;
}

export interface MultiplayerRoomState {
  code: string;
  hostPlayerId: string;
  hostName: string;
  category: string;
  venueId?: string | null;
  questionCount: number;
  secondsPerQuestion: number;
  status: 'lobby' | 'active' | 'finished';
  phase: 'waiting' | 'question' | 'reveal' | 'finished';
  currentIndex: number;
  questionStartedAt: number | null;
  questionDeadlineAt: number | null;
  currentQuestion: QuizQuestionPublic | null;
  lastReveal: {
    questionId: string;
    correctAnswer: number;
    explanation: string;
  } | null;
  players: MultiplayerPlayer[];
}

export interface QuizMediaItem {
  id: string;
  filename?: string;
  label: string;
  url: string;
  source?: string;
  mime?: string;
  sizeBytes?: number;
  createdAt?: string;
}

export interface AdminOverviewResponse {
  ok: boolean;
  adminRole: 'platform' | 'venue';
  managedVenueIds: string[];
  stats: {
    totalQuestions: number;
    publishedQuestions: number;
    totalUsers: number;
    totalResults: number;
    totalVenues: number;
    totalTournaments: number;
  };
  analytics: {
    categoryBreakdown: Record<string, number>;
  };
  categories: QuizCategoryMeta[];
  classPublished: Record<string, boolean>;
  settings: QuizSettings;
  venues: VenueMeta[];
  tournaments: TournamentMeta[];
  questions: QuizQuestionFull[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  users: QuizProfile[];
  recentResults: QuizResultRecord[];
  leaderboardEntries: Array<{
    uid: string;
    displayName: string;
    selectedClass: number;
    schoolName?: string;
    totalPoints: number;
    bestScore: number;
    quizzesCompleted: number;
    updatedAt: string;
  }>;
}
