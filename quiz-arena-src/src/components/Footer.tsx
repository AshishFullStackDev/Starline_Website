import React from 'react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141414] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <div className="font-display font-extrabold text-lg text-[#1A1A1A] dark:text-white">
              QUIZ <span className="text-[#E8771F]">ARENA</span>
            </div>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
              Learn. Play. Explore. Win. Interactive school, resort, agro-tourism, adventure park, and entertainment gaming by Starline Adventures.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-3">
              Gaming Arenas
            </h3>
            <ul className="space-y-2 text-sm font-medium text-neutral-700 dark:text-neutral-300">
              <li><Link to="/education" className="hover:text-[#E8771F]">Education Arena (Class 5–10)</Link></li>
              <li><Link to="/resort-hotel" className="hover:text-[#E8771F]">Resort &amp; Hotel Arena</Link></li>
              <li><Link to="/agro-tourism" className="hover:text-[#E8771F]">Agro Tourism Arena</Link></li>
              <li><Link to="/adventure-park" className="hover:text-[#E8771F]">Adventure Park Arena</Link></li>
              <li><Link to="/general-knowledge" className="hover:text-[#E8771F]">General Knowledge Arena</Link></li>
              <li><Link to="/fun-entertainment" className="hover:text-[#E8771F]">Fun &amp; Entertainment</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-3">
              Play Modes &amp; Venues
            </h3>
            <ul className="space-y-2 text-sm font-medium text-neutral-700 dark:text-neutral-300">
              <li><Link to="/multiplayer" className="hover:text-[#E8771F]">Live Multiplayer Rooms</Link></li>
              <li><Link to="/tournaments" className="hover:text-[#E8771F]">Tournaments &amp; Cups</Link></li>
              <li><Link to="/venues" className="hover:text-[#E8771F]">Partner Venues &amp; QR Play</Link></li>
              <li><Link to="/leaderboard" className="hover:text-[#E8771F]">Global &amp; Venue Rankings</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-3">
              Starline Adventures
            </h3>
            <ul className="space-y-2 text-sm font-medium text-neutral-700 dark:text-neutral-300">
              <li><Link to="/profile" className="hover:text-[#E8771F]">Player Profile &amp; Badges</Link></li>
              <li><Link to="/admin" className="hover:text-[#E8771F]">Admin &amp; Venue Console</Link></li>
              <li><a href="/" className="hover:text-[#E8771F]">Starline Adventures Home</a></li>
              <li><a href="/contact.html" className="hover:text-[#E8771F]">Partner Your Venue</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-neutral-500 dark:text-neutral-400">
          <span>&copy; {new Date().getFullYear()} Starline Adventures Pvt Ltd. All rights reserved.</span>
          <span>Adventure safety quizzes provide general awareness only and do not replace professional training or operator briefings.</span>
        </div>
      </div>
    </footer>
  );
}
