import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { useTheme } from '../lib/theme';
import { useEffect, useRef, useState } from 'react';
import VipBadge from './VipBadge';

export default function Navbar() {
  const location = useLocation();
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [displayXp, setDisplayXp] = useState(user?.xpTotal || 0);
  const [isShimmering, setIsShimmering] = useState(false);
  const prevXpRef = useRef(user?.xpTotal || 0);

  useEffect(() => {
    const currentXp = user?.xpTotal || 0;
    if (currentXp !== prevXpRef.current && currentXp > 0) {
      setIsShimmering(true);
      const startXp = prevXpRef.current;
      const endXp = currentXp;
      const duration = 600;
      const startTime = performance.now();

      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOut = 1 - Math.pow(1 - progress, 3);
        setDisplayXp(Math.round(startXp + (endXp - startXp) * easeOut));

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setTimeout(() => setIsShimmering(false), 900);
        }
      };

      requestAnimationFrame(animate);
      prevXpRef.current = currentXp;
    }
  }, [user?.xpTotal]);

  const isActive = (path: string) => location.pathname === path;

  const xpThreshold = user?.worldLevel === 'A' ? 500 : user?.worldLevel === 'B' ? 1500 : Infinity;
  const xpPercent = Math.min((displayXp) / xpThreshold * 100, 100);

  return (
    <header className="sticky top-0 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border-b border-zinc-100 dark:border-zinc-800 z-30">
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .shimmer-animate {
          background-size: 200% 100%;
          animation: shimmer 1.5s ease-in-out infinite;
        }
      `}</style>
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <span className="text-white text-sm font-bold">学</span>
            </div>
            <span className="font-semibold text-zinc-900 dark:text-zinc-100 hidden sm:block">Chinese Listening Lab</span>
          </Link>

          <nav className="flex items-center gap-1">
            <Link
              to="/dashboard"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
                isActive('/dashboard')
                  ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              Dashboard
            </Link>
            <Link
              to="/profile"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
                isActive('/profile')
                  ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              Profile
            </Link>
            {!user?.isVip && (
              <Link
                to="/vip"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 ${
                  isActive('/vip')
                    ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300'
                    : 'text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20'
                }`}
              >
                VIP
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-24 h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden relative">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${isShimmering ? 'shimmer-animate' : ''}`}
                  style={{
                    width: `${xpPercent}%`,
                    background: isShimmering
                      ? 'linear-gradient(90deg, #6366f1 0%, #818cf8 25%, #6366f1 50%, #818cf8 75%, #6366f1 100%)'
                      : 'linear-gradient(90deg, #6366f1, #4f46e5)'
                  }}
                />
              </div>
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{displayXp.toLocaleString()} XP</span>
            </div>

            <div className="flex items-center gap-1.5">
              {user?.isVip && <VipBadge size="sm" />}
              <Link
                to="/profile"
                className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center hover:bg-indigo-200 dark:hover:bg-indigo-900 transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
              >
                <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                  {(user?.displayName || 'U').charAt(0).toUpperCase()}
                </span>
              </Link>
            </div>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? (
                <svg className="w-5 h-5 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}