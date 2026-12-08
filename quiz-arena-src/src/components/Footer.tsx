import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141414] mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1 space-y-3">
            <div className="font-display font-extrabold text-lg text-[#1A1A1A] dark:text-white">
              QUIZ <span className="text-[#B84B06] dark:text-[#FB923C]">ARENA</span>
            </div>
            <p className="text-sm text-neutral-700 dark:text-neutral-300">
              {t('footer.tagline')}
            </p>
            <div className="inline-flex items-start gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-2.5 text-xs text-emerald-900 dark:text-emerald-200 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>{t('footer.privacy')}</span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-2">
              {t('hub.arenasHeading')}
            </h3>
            <ul className="space-y-1 text-sm font-medium text-neutral-700 dark:text-neutral-300">
              <li><Link to="/education" className="inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]">Education Arena (Class 5–10)</Link></li>
              <li><Link to="/resort-hotel" className="inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]">Resort &amp; Hotel Arena</Link></li>
              <li><Link to="/agro-tourism" className="inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]">Agro Tourism Arena</Link></li>
              <li><Link to="/adventure-park" className="inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]">Adventure Park Arena</Link></li>
              <li><Link to="/general-knowledge" className="inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]">General Knowledge Arena</Link></li>
              <li><Link to="/fun-entertainment" className="inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]">Fun &amp; Entertainment</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-2">
              {t('hub.modesHeading')}
            </h3>
            <ul className="space-y-1 text-sm font-medium text-neutral-700 dark:text-neutral-300">
              <li><Link to="/multiplayer" className="inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]">{t('nav.multiplayer')}</Link></li>
              <li><Link to="/tournaments" className="inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]">{t('nav.tournaments')}</Link></li>
              <li><Link to="/venues" className="inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]">{t('nav.venues')}</Link></li>
              <li><Link to="/leaderboard" className="inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]">{t('nav.leaderboard')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-2">
              Starline Adventures
            </h3>
            <ul className="space-y-1 text-sm font-medium text-neutral-700 dark:text-neutral-300">
              <li><Link to="/profile" className="inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]">Player Profile &amp; Badges</Link></li>
              <li><Link to="/admin" className="inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]">Admin &amp; Venue Console</Link></li>
              <li><a href="/" className="inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74]">Starline Adventures Home</a></li>
              <li><a href="/contact.html" className="inline-flex items-center min-h-[40px] hover:text-[#B84B06] dark:hover:text-[#FDBA74] font-bold text-[#B84B06] dark:text-[#FB923C]">{t('result.ctaBtn')}</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-neutral-600 dark:text-neutral-400">
          <span>&copy; {new Date().getFullYear()} Starline Adventures Pvt Ltd, Nagpur. All rights reserved.</span>
          <span>Adventure safety quizzes provide general awareness only and do not replace professional training or operator briefings.</span>
        </div>
      </div>
    </footer>
  );
}
