import { useEffect, useState, Fragment, useRef } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { user as userApi, type UserPathResponse } from '../lib/api';
import { useAuth } from '../lib/auth';
import { LessonCardSkeleton } from '../components/Skeleton';
import VipBadge from '../components/VipBadge';
import { useToast } from '../components/Toast';
import WorldUnlockModal from '../components/WorldUnlockModal';
import EnergyBar from '../components/EnergyBar';
import DailyPanel from '../components/DailyPanel';

type LocationState = {
  xpEarned?: number;
  newTotal?: number;
  worldUnlocked?: 'B' | 'C';
} | null;

export default function Dashboard() {
  const { user: authUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const [pathData, setPathData] = useState<UserPathResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [animatingXp, setAnimatingXp] = useState(false);
  const [displayXp, setDisplayXp] = useState(0);
  const [showWorldUnlock, setShowWorldUnlock] = useState<'B' | 'C' | null>(null);
  const [mounted, setMounted] = useState(false);
  const [showDailyPanel, setShowDailyPanel] = useState(false);
  const hasShownUnlockRef = useRef(false);

  useEffect(() => {
    async function fetchPath() {
      try {
        const data = await userApi.path();
        setPathData(data);
        setDisplayXp(data.xpTotal || 0);
      } catch (error) {
        console.error('Failed to fetch path data:', error);
        showToast('error', 'Failed to load lessons. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    fetchPath();
  }, [showToast]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const state = location.state as LocationState;
    if (state?.xpEarned && state?.newTotal) {
      setAnimatingXp(true);
      showToast('success', `+${state.xpEarned} XP earned!`);
      const startXp = state.newTotal - state.xpEarned;
      const endXp = state.newTotal;
      const duration = 800;
      const startTime = performance.now();

      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOut = 1 - Math.pow(1 - progress, 3);
        setDisplayXp(Math.round(startXp + (endXp - startXp) * easeOut));

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setAnimatingXp(false);
        }
      };

      requestAnimationFrame(animate);
    }

    if (state?.worldUnlocked && !hasShownUnlockRef.current) {
      hasShownUnlockRef.current = true;
      setShowWorldUnlock(state.worldUnlocked);
    }
  }, [location.state, showToast]);

  const displayName = authUser?.displayName || 'Demo User';
  const worldLevel = pathData?.currentWorld || 'A';
  const xpThreshold = pathData?.xpForNextWorld ? displayXp + pathData.xpForNextWorld : 500;
  const lessons = pathData?.lessons || [];
  const worldColors = {
    A: "emerald",
    B: "sky",
    C: "violet",
  };
  const color = worldColors[worldLevel as keyof typeof worldColors];

  const worldBadgeClasses = {
    A: "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-800",
    B: "bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-900/40 dark:text-sky-300 dark:border-sky-800",
    C: "bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-900/40 dark:text-violet-300 dark:border-violet-800",
  };

  const worldNodeClasses = {
    A: "bg-emerald-500 dark:bg-emerald-600 border-emerald-600 dark:border-emerald-500 text-white",
    B: "bg-sky-500 dark:bg-sky-600 border-sky-600 dark:border-sky-500 text-white",
    C: "bg-violet-500 dark:bg-violet-600 border-violet-600 dark:border-violet-500 text-white",
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-6">
        <div className="max-w-md mx-auto px-4 space-y-4">
          <div className="flex justify-center">
            <div className="w-12 h-12 border-4 border-indigo-200 dark:border-indigo-800 border-t-indigo-600 rounded-full animate-spin" />
          </div>
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="flex justify-center">
              <LessonCardSkeleton />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <Fragment>
      <Helmet>
        <title>My Lessons - Chinese Listening Lab</title>
        <meta name="description" content="Track your Chinese listening progress, complete lessons, and unlock new worlds." />
      </Helmet>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
        <header className="sticky top-0 bg-white/80 dark:bg-zinc-900/80 backdrop-blur border-b border-zinc-100 dark:border-zinc-800 z-20">
          <div className="max-w-md mx-auto px-4 md:px-6 py-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center">
                  <span className="text-indigo-600 dark:text-indigo-400 font-semibold">
                    {displayName.charAt(0)}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">{displayName}</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">{displayXp.toLocaleString()} XP</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-semibold uppercase tracking-wide ${worldBadgeClasses[worldLevel as keyof typeof worldBadgeClasses]}`}>
                  World {worldLevel}
                </div>
                {authUser?.isVip && <VipBadge size="sm" />}
              </div>
              <EnergyBar onOpenDailyPanel={() => setShowDailyPanel(true)} />
            </div>

            <Link
              to="/profile"
              className="flex items-center gap-3 group"
            >
              <div className="flex-1">
                <div className="h-3 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full group-hover:from-indigo-400 group-hover:to-indigo-500`}
                    style={{ width: `${Math.min((displayXp / xpThreshold) * 100, 100)}%`, transition: animatingXp ? 'none' : 'width 600ms ease-out' }}
                  />
                </div>
              </div>
              <span className="text-sm font-semibold text-zinc-600 dark:text-zinc-400 whitespace-nowrap group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {displayXp} / {xpThreshold} XP
              </span>
            </Link>
          </div>
        </header>

        <main className="max-w-md mx-auto px-4 md:px-6 py-6">
          <div className="flex items-center gap-3 mb-6">
            <div className={`w-1 h-12 bg-${color}-500 dark:bg-${color}-400 rounded-full`} />
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">World {worldLevel}</p>
              <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                {worldLevel === 'A' ? 'Beginner Lessons' : worldLevel === 'B' ? 'Intermediate Lessons' : 'Advanced Lessons'}
              </p>
            </div>
          </div>

          <div className="relative">
            <div className="absolute left-1/2 transform -translate-x-1/2 w-0.5 h-full bg-zinc-200 dark:bg-zinc-800" />

            <div className="space-y-4">
              {lessons.map((lesson, index) => {
                const isCurrentLesson = lesson.isUnlocked && !lesson.isCompleted;
                const delay = `${index * 75}ms`;

                return (
                  <div
                    key={lesson.id}
                    className={`relative flex items-center ${
                      index % 2 === 0 ? "justify-start" : "justify-end"
                    }`}
                    style={{
                      opacity: mounted ? 1 : 0,
                      transform: mounted
                        ? 'translateY(0)'
                        : index % 2 === 0
                          ? 'translateX(-20px)'
                          : 'translateX(20px)',
                      transition: `opacity 400ms ease-out ${delay}, transform 400ms ease-out ${delay}`,
                    }}
                  >
                    <div
                      onClick={() => {
                        if (lesson.isUnlocked) {
                          navigate(`/lesson/${lesson.id}`);
                        }
                      }}
                      className={`
                        relative z-10 flex items-center gap-4 p-4 rounded-2xl border-2 w-full max-w-[280px]
                        transition-all duration-200 ease-out
                        ${lesson.isCompleted
                          ? "bg-white dark:bg-zinc-900 border-emerald-400 dark:border-emerald-600 cursor-pointer hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]"
                          : lesson.isUnlocked
                            ? `${worldNodeClasses[worldLevel as keyof typeof worldNodeClasses]} cursor-pointer hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]`
                            : "bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 cursor-not-allowed opacity-60"
                        }
                      `}
                      role={lesson.isUnlocked ? "button" : undefined}
                      tabIndex={lesson.isUnlocked ? 0 : undefined}
                      onKeyDown={(e) => {
                        if (lesson.isUnlocked && (e.key === 'Enter' || e.key === ' ')) {
                          navigate(`/lesson/${lesson.id}`);
                        }
                      }}
                    >
                      <div className={`
                        w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0
                        transition-transform duration-200
                        ${lesson.isCompleted
                          ? "bg-emerald-100 dark:bg-emerald-900/50"
                          : lesson.isUnlocked
                            ? isCurrentLesson
                              ? "bg-white/20 dark:bg-white/10 ring-4 ring-white/30"
                              : "bg-white/20 dark:bg-white/10"
                            : "bg-zinc-200 dark:bg-zinc-700"
                        }
                      `}>
                        {lesson.isCompleted ? (
                          <svg className="w-6 h-6 text-emerald-500 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        ) : lesson.isUnlocked ? (
                          <svg className={`w-6 h-6 text-white ${isCurrentLesson ? 'animate-subtle-pulse' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5 text-zinc-400 dark:text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-semibold truncate ${
                          lesson.isCompleted
                            ? "text-zinc-900 dark:text-zinc-100"
                            : lesson.isUnlocked
                              ? "text-white"
                              : "text-zinc-400 dark:text-zinc-500"
                        }`}>
                          Lesson {index + 1}
                        </p>
                        <p className={`text-xs truncate ${
                          lesson.isCompleted
                            ? "text-zinc-500 dark:text-zinc-400"
                            : lesson.isUnlocked
                              ? "text-white/80"
                              : "text-zinc-400 dark:text-zinc-500"
                        }`}>
                          {lesson.topicName}
                        </p>
                        {lesson.isUnlocked && (
                          <div className="flex items-center gap-1.5 mt-1">
                            {lesson.isCompleted ? (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 dark:text-sky-400 bg-sky-100 dark:bg-sky-900/30 px-2 py-0.5 rounded-full">
                                ⚡ 3 replay
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900/30 px-2 py-0.5 rounded-full">
                                ⚡ 10 new
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      </div>

      {showWorldUnlock && (
        <WorldUnlockModal
          world={showWorldUnlock}
          onClose={() => setShowWorldUnlock(null)}
        />
      )}

      <DailyPanel isOpen={showDailyPanel} onClose={() => setShowDailyPanel(false)} />

      <style>{`
        @keyframes subtle-pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.85;
            transform: scale(1.05);
          }
        }
        .animate-subtle-pulse {
          animation: subtle-pulse 2s ease-in-out infinite;
        }
      `}</style>
    </Fragment>
  );
}
