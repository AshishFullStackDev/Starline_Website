import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { SoundProvider } from './context/SoundContext';
import { AuthProvider } from './context/AuthContext';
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
                  <Route path="/" element={<HubPage />} />
                  {/* 6 Major Gaming Arenas */}
                  <Route path="/education" element={<CategoryPage categoryId="education" />} />
                  <Route path="/resort-hotel" element={<CategoryPage categoryId="resort-hotel" />} />
                  <Route path="/agro-tourism" element={<CategoryPage categoryId="agro-tourism" />} />
                  <Route path="/adventure-park" element={<CategoryPage categoryId="adventure-park" />} />
                  <Route path="/general-knowledge" element={<CategoryPage categoryId="general-knowledge" />} />
                  <Route path="/fun-entertainment" element={<CategoryPage categoryId="fun-entertainment" />} />

                  {/* Legacy Category Slug Redirects */}
                  <Route path="/sports-arena" element={<Navigate to="/fun-entertainment" replace />} />
                  <Route path="/fun-brain-games" element={<Navigate to="/fun-entertainment" replace />} />
                  <Route path="/nature-adventure" element={<Navigate to="/adventure-park" replace />} />
                  <Route path="/technology-zone" element={<Navigate to="/general-knowledge" replace />} />

                  {/* Gameplay, Multiplayer, Tournaments & Venues */}
                  <Route path="/play" element={<QuizPlayPage />} />
                  <Route path="/result" element={<ResultPage />} />
                  <Route path="/multiplayer" element={<MultiplayerPage />} />
                  <Route path="/multiplayer/:code" element={<MultiplayerPage />} />
                  <Route path="/tournaments" element={<TournamentsPage />} />
                  <Route path="/venues" element={<VenuesPage />} />
                  <Route path="/venue/:slug" element={<VenuePlayPage />} />

                  {/* Rankings, Account, Login/Register & Admin */}
                  <Route path="/leaderboard" element={<LeaderboardPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/login" element={<ProfilePage initialTab="login" />} />
                  <Route path="/signin" element={<ProfilePage initialTab="login" />} />
                  <Route path="/register" element={<ProfilePage initialTab="register" />} />
                  <Route path="/signup" element={<ProfilePage initialTab="register" />} />
                  <Route path="/admin" element={<AdminPage />} />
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
