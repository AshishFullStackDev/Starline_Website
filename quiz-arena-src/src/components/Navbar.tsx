import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Menu,
  X,
  Sun,
  Moon,
  ArrowLeft,
  ShieldCheck,
  User,
  Volume2,
  VolumeX
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useSound } from '../context/SoundContext';

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user, profile, isAdmin, adminRole } = useAuth();
  const { muted, toggleMute } = useSound();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap shrink-0 px-3 py-2 text-sm font-semibold rounded-lg transition-colors ${
      isActive
        ? 'text-[#E8771F] bg-[#FFEBD6]/70 dark:bg-[#E8771F]/15'
        : 'text-neutral-700 dark:text-neutral-200 hover:text-[#E8771F] dark:hover:text-[#E8771F]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/80 dark:border-neutral-800 bg-white/95 dark:bg-[#1A1A1A]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left Zone: Brand Wordmark + Return to Starline */}
        <div className="flex items-center gap-3 min-w-0 shrink-0">
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <img
              src="/images/logo/logo.jpeg"
              alt="Starline Adventures"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-xl object-cover border border-neutral-200 dark:border-neutral-700"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
            <div className="leading-tight">
              <div className="font-display font-extrabold text-base sm:text-lg tracking-tight text-[#1A1A1A] dark:text-white whitespace-nowrap">
                QUIZ <span className="text-[#E8771F]">ARENA</span>
              </div>
              <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 hidden sm:block whitespace-nowrap">
                Starline Adventures
              </div>
            </div>
          </Link>
          <a
            href="/"
            className="hidden xl:inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-[#E8771F] dark:text-neutral-400 pl-3 border-l border-neutral-200 dark:border-neutral-700 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Starline Site
          </a>
        </div>

        {/* Center Zone: Clean Single-Line Navigation */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Quiz Arena Navigation">
          <NavLink to="/" end className={navLinkClass}>
            Hub
          </NavLink>
          <NavLink to="/multiplayer" className={navLinkClass}>
            Multiplayer
          </NavLink>
          <NavLink to="/tournaments" className={navLinkClass}>
            Tournaments
          </NavLink>
          <NavLink to="/venues" className={navLinkClass}>
            Venues &amp; QR
          </NavLink>
          <NavLink to="/leaderboard" className={navLinkClass}>
            Leaderboard
          </NavLink>
        </nav>

        {/* Right Zone: Sound, Theme, Admin/Profile CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute quiz sound effects' : 'Mute quiz sound effects'}
            title={muted ? 'Unmute SFX' : 'Mute SFX'}
            className="w-9 h-9 rounded-lg border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-700 dark:text-neutral-200 hover:border-[#E8771F] hover:text-[#E8771F] transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="w-9 h-9 rounded-lg border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-700 dark:text-neutral-200 hover:border-[#E8771F] hover:text-[#E8771F] transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {isAdmin && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E8771F]/40 bg-[#FFEBD6]/50 dark:bg-[#E8771F]/15 text-[#1A1A1A] dark:text-[#FFEBD6] text-xs font-bold hover:border-[#E8771F] transition-colors whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#E8771F]" />
              {adminRole === 'venue' ? 'Venue Admin' : 'Admin'}
            </Link>
          )}

          {user ? (
            <Link
              to="/profile"
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#1A1A1A] dark:bg-white text-white dark:text-[#1A1A1A] text-sm font-semibold hover:bg-[#E8771F] dark:hover:bg-[#E8771F] dark:hover:text-white transition-colors whitespace-nowrap"
            >
              <User className="w-4 h-4" />
              <span className="max-w-[110px] truncate">{profile?.displayName || user.displayName || 'Player'}</span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E8771F] hover:bg-[#FF4500] text-white text-sm font-semibold transition-colors whitespace-nowrap shadow-sm"
            >
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="lg:hidden w-9 h-9 rounded-lg border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-700 dark:text-neutral-200 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1A1A1A] px-4 py-3 space-y-1">
          <NavLink to="/" end onClick={() => setMobileOpen(false)} className={({ isActive }) => `block px-3 py-2.5 rounded-lg text-sm font-semibold ${isActive ? 'bg-[#FFEBD6]/60 text-[#E8771F]' : 'text-neutral-700 dark:text-neutral-200'}`}>
            Arena Hub (6 Zones)
          </NavLink>
          <NavLink to="/multiplayer" onClick={() => setMobileOpen(false)} className={({ isActive }) => `block px-3 py-2.5 rounded-lg text-sm font-semibold ${isActive ? 'bg-[#FFEBD6]/60 text-[#E8771F]' : 'text-neutral-700 dark:text-neutral-200'}`}>
            Live Multiplayer Rooms
          </NavLink>
          <NavLink to="/tournaments" onClick={() => setMobileOpen(false)} className={({ isActive }) => `block px-3 py-2.5 rounded-lg text-sm font-semibold ${isActive ? 'bg-[#FFEBD6]/60 text-[#E8771F]' : 'text-neutral-700 dark:text-neutral-200'}`}>
            Tournaments
          </NavLink>
          <NavLink to="/venues" onClick={() => setMobileOpen(false)} className={({ isActive }) => `block px-3 py-2.5 rounded-lg text-sm font-semibold ${isActive ? 'bg-[#FFEBD6]/60 text-[#E8771F]' : 'text-neutral-700 dark:text-neutral-200'}`}>
            Venues &amp; QR Play
          </NavLink>
          <NavLink to="/leaderboard" onClick={() => setMobileOpen(false)} className={({ isActive }) => `block px-3 py-2.5 rounded-lg text-sm font-semibold ${isActive ? 'bg-[#FFEBD6]/60 text-[#E8771F]' : 'text-neutral-700 dark:text-neutral-200'}`}>
            Leaderboard
          </NavLink>
          <NavLink to={user ? '/profile' : '/login'} onClick={() => setMobileOpen(false)} className={({ isActive }) => `block px-3 py-2.5 rounded-lg text-sm font-semibold ${isActive ? 'bg-[#FFEBD6]/60 text-[#E8771F]' : 'text-neutral-700 dark:text-neutral-200'}`}>
            {user ? `Profile (${profile?.displayName || 'Player'})` : 'Player Sign In / Register'}
          </NavLink>
          <NavLink to="/admin" onClick={() => setMobileOpen(false)} className={({ isActive }) => `flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold ${isActive ? 'bg-[#FFEBD6]/60 text-[#E8771F]' : 'text-neutral-700 dark:text-neutral-200'}`}>
            <ShieldCheck className="w-4 h-4" />
            Admin Dashboard
          </NavLink>
          <a href="/" className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-500 dark:text-neutral-400 border-t border-neutral-100 dark:border-neutral-800 mt-2 pt-3">
            <ArrowLeft className="w-4 h-4" />
            Back to Starline Adventures
          </a>
        </div>
      )}
    </header>
  );
}
