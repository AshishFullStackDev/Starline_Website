import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Menu,
  X,
  ArrowLeft,
  ShieldCheck,
  User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export function Navbar() {
  const { user, profile, isAdmin, adminRole } = useAuth();
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap shrink-0 min-h-[48px] inline-flex items-center px-3 text-sm font-semibold rounded-xl transition-colors ${
      isActive
        ? 'text-[#B84B06] dark:text-[#FDBA74] bg-[#FFEBD6]/80 dark:bg-[#E8771F]/20'
        : 'text-neutral-800 dark:text-neutral-200 hover:text-[#B84B06] dark:hover:text-[#FDBA74]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/90 dark:border-neutral-800 bg-white/95 dark:bg-[#1A1A1A]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 min-h-[64px] flex items-center justify-between gap-2">
        {/* Left Zone: Brand Wordmark + Return to Starline */}
        <div className="flex items-center gap-2.5 min-w-0 shrink-0">
          <Link
            to="/"
            className="flex items-center gap-2 group shrink-0 min-h-[48px]"
            aria-label="Quiz Arena Home"
          >
            <div className="leading-tight">
              <div className="font-display font-extrabold text-sm sm:text-lg tracking-tight text-[#1A1A1A] dark:text-white whitespace-nowrap">
                QUIZ <span className="text-[#B84B06] dark:text-[#FB923C]">ARENA</span>
              </div>
              <div className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400 hidden sm:block whitespace-nowrap">
                Starline Adventures
              </div>
            </div>
          </Link>
          <a
            href="/"
            className="hidden xl:inline-flex items-center gap-1 min-h-[48px] text-xs font-semibold text-neutral-600 hover:text-[#B84B06] dark:text-neutral-300 dark:hover:text-[#FDBA74] pl-3 border-l border-neutral-200 dark:border-neutral-700 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t('nav.starlineSite')}
          </a>
        </div>

        {/* Center Zone: Clean Single-Line Navigation (shown once authenticated) */}
        {user && (
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Quiz Arena Navigation">
            <NavLink to="/" end className={navLinkClass}>
              {t('nav.hub')}
            </NavLink>
            <NavLink to="/multiplayer" className={navLinkClass}>
              {t('nav.multiplayer')}
            </NavLink>
            <NavLink to="/tournaments" className={navLinkClass}>
              {t('nav.tournaments')}
            </NavLink>
            <NavLink to="/venues" className={navLinkClass}>
              {t('nav.venues')}
            </NavLink>
            <NavLink to="/leaderboard" className={navLinkClass}>
              {t('nav.leaderboard')}
            </NavLink>
          </nav>
        )}

        {/* Right Zone: Admin/Profile CTA & Mobile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {isAdmin && (
            <Link
              to="/admin"
              className="hidden md:inline-flex items-center gap-1.5 min-h-[48px] px-3 rounded-xl border border-[#B84B06]/40 bg-[#FFEBD6]/60 dark:bg-[#E8771F]/20 text-[#1A1A1A] dark:text-[#FFEBD6] text-xs font-bold hover:border-[#B84B06] transition-colors whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4 text-[#B84B06] dark:text-[#FB923C]" />
              {adminRole === 'venue' ? 'Venue Admin' : 'Admin'}
            </Link>
          )}

          {user ? (
            <Link
              to="/profile"
              className="hidden sm:inline-flex items-center gap-2 min-h-[48px] px-3.5 rounded-xl bg-[#1A1A1A] dark:bg-white text-white dark:text-[#1A1A1A] text-sm font-semibold hover:bg-[#B84B06] dark:hover:bg-[#FDBA74] transition-colors whitespace-nowrap"
            >
              <User className="w-4 h-4" />
              <span className="max-w-[110px] truncate">{profile?.displayName || user.displayName || 'Player'}</span>
            </Link>
          ) : (
            <a
              href="/"
              className="xl:hidden inline-flex items-center gap-1.5 min-h-[48px] px-3.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:border-[#B84B06] transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {t('nav.starlineSite')}
            </a>
          )}

          {user && (
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={t('nav.menu')}
              aria-expanded={mobileOpen}
              className="lg:hidden w-12 h-12 rounded-xl border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-800 dark:text-neutral-100 cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {user && mobileOpen && (
        <div className="lg:hidden border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#1A1A1A] px-3 py-3 space-y-1">
          <NavLink
            to="/"
            end
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center min-h-[48px] px-3 rounded-xl text-sm font-semibold ${
                isActive ? 'bg-[#FFEBD6]/80 dark:bg-[#E8771F]/20 text-[#B84B06] dark:text-[#FDBA74]' : 'text-neutral-800 dark:text-neutral-200'
              }`
            }
          >
            {t('nav.hub')}
          </NavLink>
          <NavLink
            to="/multiplayer"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center min-h-[48px] px-3 rounded-xl text-sm font-semibold ${
                isActive ? 'bg-[#FFEBD6]/80 dark:bg-[#E8771F]/20 text-[#B84B06] dark:text-[#FDBA74]' : 'text-neutral-800 dark:text-neutral-200'
              }`
            }
          >
            {t('nav.multiplayer')}
          </NavLink>
          <NavLink
            to="/tournaments"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center min-h-[48px] px-3 rounded-xl text-sm font-semibold ${
                isActive ? 'bg-[#FFEBD6]/80 dark:bg-[#E8771F]/20 text-[#B84B06] dark:text-[#FDBA74]' : 'text-neutral-800 dark:text-neutral-200'
              }`
            }
          >
            {t('nav.tournaments')}
          </NavLink>
          <NavLink
            to="/venues"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center min-h-[48px] px-3 rounded-xl text-sm font-semibold ${
                isActive ? 'bg-[#FFEBD6]/80 dark:bg-[#E8771F]/20 text-[#B84B06] dark:text-[#FDBA74]' : 'text-neutral-800 dark:text-neutral-200'
              }`
            }
          >
            {t('nav.venues')}
          </NavLink>
          <NavLink
            to="/leaderboard"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center min-h-[48px] px-3 rounded-xl text-sm font-semibold ${
                isActive ? 'bg-[#FFEBD6]/80 dark:bg-[#E8771F]/20 text-[#B84B06] dark:text-[#FDBA74]' : 'text-neutral-800 dark:text-neutral-200'
              }`
            }
          >
            {t('nav.leaderboard')}
          </NavLink>
          <NavLink
            to="/profile"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center min-h-[48px] px-3 rounded-xl text-sm font-semibold ${
                isActive ? 'bg-[#FFEBD6]/80 dark:bg-[#E8771F]/20 text-[#B84B06] dark:text-[#FDBA74]' : 'text-neutral-800 dark:text-neutral-200'
              }`
            }
          >
            {profile?.displayName || 'Player'}
          </NavLink>
          {isAdmin && (
            <NavLink
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2 min-h-[48px] px-3 rounded-xl text-sm font-semibold ${
                  isActive ? 'bg-[#FFEBD6]/80 dark:bg-[#E8771F]/20 text-[#B84B06] dark:text-[#FDBA74]' : 'text-neutral-800 dark:text-neutral-200'
                }`
              }
            >
              <ShieldCheck className="w-4 h-4" />
              Admin Dashboard
            </NavLink>
          )}
          <a
            href="/"
            className="flex items-center gap-2 min-h-[48px] px-3 rounded-xl text-sm font-semibold text-neutral-600 dark:text-neutral-300 border-t border-neutral-100 dark:border-neutral-800 mt-2 pt-2"
          >
            <ArrowLeft className="w-4 h-4" />
            {t('nav.backStarline')}
          </a>
        </div>
      )}
    </header>
  );
}
