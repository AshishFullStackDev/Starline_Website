import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { SoundProvider } from './context/SoundContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HubPage } from './pages/HubPage';
import { CategoryPage } from './pages/CategoryPage';
import { QuizPlayPage } from './pages/QuizPlayPage';
import { ResultPage } from './pages/ResultPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';
import { MultiplayerPage } from './pages/MultiplayerPage';
import { TournamentsPage } from './pages/TournamentsPage';
import { VenuesPage } from './pages/VenuesPage';
import { VenuePlayPage } from './pages/VenuePlayPage';

const AUTH_ROUTES = new Set(['/login', '/signin', '/register', '/signup']);

function AuthLoadingScreen() {
  return (
    <div className="max-w-md mx-auto py-16 text-center space-y-3" role="status" aria-live="polite">
      <div className="w-10 h-10 rounded-full border-3 border-[#E8771F] border-t-transparent animate-spin mx-auto" />
      <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
        Loading Quiz Arena...
      </p>
    </div>
  );
}

function RequireAuth({ children }: { children: React.ReactElement }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <AuthLoadingScreen />;
  }

  if (!user) {
    const fromPath = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to="/login" replace state={{ from: fromPath }} />;
  }

  return children;
}

function PublicAuthOnly({ children }: { children: React.ReactElement }) {
  const { user, loading, authPending } = useAuth();
  const location = useLocation();

  if (loading) {
    return <AuthLoadingScreen />;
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
    <ThemeProvider>
      <SoundProvider>
        <AuthProvider>
          <BrowserRouter basename="/quiz-arena">
            <div className="min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-[#141414] text-[#1A1A1A] dark:text-white transition-colors">
              <Navbar />
              <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
                <Routes>
                  {/* Authentication Routes (Default Entry for Unauthenticated Users) */}
                  <Route path="/login" element={<PublicAuthOnly><ProfilePage initialTab="login" /></PublicAuthOnly>} />
                  <Route path="/signin" element={<PublicAuthOnly><ProfilePage initialTab="login" /></PublicAuthOnly>} />
                  <Route path="/register" element={<PublicAuthOnly><ProfilePage initialTab="register" /></PublicAuthOnly>} />
                  <Route path="/signup" element={<PublicAuthOnly><ProfilePage initialTab="register" /></PublicAuthOnly>} />

                  {/* Protected Quiz Arena Hub & 6 Major Gaming Arenas */}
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

                  {/* Rankings, Account & Admin */}
                  <Route path="/leaderboard" element={<RequireAuth><LeaderboardPage /></RequireAuth>} />
                  <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
                  <Route path="/admin" element={<RequireAuth><AdminPage /></RequireAuth>} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </BrowserRouter>
        </AuthProvider>
      </SoundProvider>
    </ThemeProvider>
  );
}

export default App;
