import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { SoundProvider } from './context/SoundContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HubPage } from './pages/HubPage';

// Code-split secondary and heavy routes so initial load stays fast on mobile
const CategoryPage = lazy(() => import('./pages/CategoryPage').then((m) => ({ default: m.CategoryPage })));
const QuizPlayPage = lazy(() => import('./pages/QuizPlayPage').then((m) => ({ default: m.QuizPlayPage })));
const ResultPage = lazy(() => import('./pages/ResultPage').then((m) => ({ default: m.ResultPage })));
const LeaderboardPage = lazy(() => import('./pages/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const MultiplayerPage = lazy(() => import('./pages/MultiplayerPage').then((m) => ({ default: m.MultiplayerPage })));
const TournamentsPage = lazy(() => import('./pages/TournamentsPage').then((m) => ({ default: m.TournamentsPage })));
const VenuesPage = lazy(() => import('./pages/VenuesPage').then((m) => ({ default: m.VenuesPage })));
const VenuePlayPage = lazy(() => import('./pages/VenuePlayPage').then((m) => ({ default: m.VenuePlayPage })));

const AUTH_ROUTES = new Set(['/login', '/signin', '/register', '/signup']);

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected application error.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] dark:bg-[#141414] px-4">
          <div className="max-w-md w-full rounded-3xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8 text-center space-y-4 shadow-sm">
            <h1 className="font-display text-2xl font-extrabold text-[#1A1A1A] dark:text-white">
              Something went wrong
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-300">
              We hit a temporary issue while loading Quiz Arena. Please reload to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] text-white font-display font-bold text-sm cursor-pointer"
            >
              Reload Quiz Arena
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function PageSkeleton() {
  const { t } = useLanguage();
  return (
    <div className="max-w-4xl mx-auto py-8 space-y-5" role="status" aria-live="polite" aria-label={t('common.loading')}>
      <div className="h-44 rounded-3xl bg-neutral-200/70 dark:bg-neutral-800/70 animate-pulse" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="h-32 rounded-2xl bg-neutral-200/60 dark:bg-neutral-800/60 animate-pulse" />
        <div className="h-32 rounded-2xl bg-neutral-200/60 dark:bg-neutral-800/60 animate-pulse" />
      </div>
      <p className="sr-only">{t('common.loading')}</p>
    </div>
  );
}

function RequireAuth({ children }: { children: React.ReactElement }) {
  const { user, loading, authPending } = useAuth();
  const location = useLocation();

  if (loading || authPending) {
    return <PageSkeleton />;
  }

  if (!user) {
    const targetPath = `${location.pathname}${location.search || ''}`;
    return <Navigate to="/login" state={{ from: targetPath }} replace />;
  }

  return children;
}

function PublicAuthOnly({ children }: { children: React.ReactElement }) {
  const { user, loading, authPending } = useAuth();
  const location = useLocation();

  if (loading) {
    return <PageSkeleton />;
  }

  if (user && !authPending) {
    const rawFrom = (location.state as { from?: string } | null)?.from;
    const fromPath =
      typeof rawFrom === 'string' && rawFrom.startsWith('/') && !AUTH_ROUTES.has(rawFrom.split('?')[0])
        ? rawFrom
        : '/';
    return <Navigate to={fromPath} replace />;
  }

  return children;
}

export function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <ThemeProvider>
          <SoundProvider>
            <AuthProvider>
              <BrowserRouter basename="/quiz-arena">
                <div className="min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-[#141414] text-[#1A1A1A] dark:text-white transition-colors overflow-x-clip">
                  <Navbar />
                  <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-8">
                    <Suspense fallback={<PageSkeleton />}>
                      <Routes>
                        {/* Login & Sign Up Entry Routes */}
                        <Route path="/login" element={<PublicAuthOnly><ProfilePage initialTab="login" /></PublicAuthOnly>} />
                        <Route path="/signin" element={<PublicAuthOnly><ProfilePage initialTab="login" /></PublicAuthOnly>} />
                        <Route path="/register" element={<PublicAuthOnly><ProfilePage initialTab="register" /></PublicAuthOnly>} />
                        <Route path="/signup" element={<PublicAuthOnly><ProfilePage initialTab="register" /></PublicAuthOnly>} />

                        {/* Authenticated Quiz Arena Hub & 6 Gaming Arenas */}
                        <Route path="/" element={<RequireAuth><HubPage /></RequireAuth>} />
                        <Route path="/education" element={<RequireAuth><CategoryPage categoryId="education" /></RequireAuth>} />
                        <Route path="/resort-hotel" element={<RequireAuth><CategoryPage categoryId="resort-hotel" /></RequireAuth>} />
                        <Route path="/agro-tourism" element={<RequireAuth><CategoryPage categoryId="agro-tourism" /></RequireAuth>} />
                        <Route path="/adventure-park" element={<RequireAuth><CategoryPage categoryId="adventure-park" /></RequireAuth>} />
                        <Route path="/general-knowledge" element={<RequireAuth><CategoryPage categoryId="general-knowledge" /></RequireAuth>} />
                        <Route path="/fun-entertainment" element={<RequireAuth><CategoryPage categoryId="fun-entertainment" /></RequireAuth>} />

                        {/* Legacy Category Slug Redirects */}
                        <Route path="/sports-arena" element={<RequireAuth><Navigate to="/fun-entertainment" replace /></RequireAuth>} />
                        <Route path="/fun-brain-games" element={<RequireAuth><Navigate to="/fun-entertainment" replace /></RequireAuth>} />
                        <Route path="/nature-adventure" element={<RequireAuth><Navigate to="/adventure-park" replace /></RequireAuth>} />
                        <Route path="/technology-zone" element={<RequireAuth><Navigate to="/general-knowledge" replace /></RequireAuth>} />

                        {/* Gameplay, Multiplayer, Tournaments & Venues */}
                        <Route path="/play" element={<RequireAuth><QuizPlayPage /></RequireAuth>} />
                        <Route path="/result" element={<RequireAuth><ResultPage /></RequireAuth>} />
                        <Route path="/multiplayer" element={<RequireAuth><MultiplayerPage /></RequireAuth>} />
                        <Route path="/multiplayer/:code" element={<RequireAuth><MultiplayerPage /></RequireAuth>} />
                        <Route path="/tournaments" element={<RequireAuth><TournamentsPage /></RequireAuth>} />
                        <Route path="/venues" element={<RequireAuth><VenuesPage /></RequireAuth>} />
                        <Route path="/venue/:slug" element={<RequireAuth><VenuePlayPage /></RequireAuth>} />

                        {/* Rankings, Profile & Admin */}
                        <Route path="/leaderboard" element={<RequireAuth><LeaderboardPage /></RequireAuth>} />
                        <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
                        <Route path="/admin" element={<RequireAuth><AdminPage /></RequireAuth>} />
                        <Route path="*" element={<RequireAuth><Navigate to="/" replace /></RequireAuth>} />
                      </Routes>
                    </Suspense>
                  </main>
                  <Footer />
                </div>
              </BrowserRouter>
            </AuthProvider>
          </SoundProvider>
        </ThemeProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}

export default App;
