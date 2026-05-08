import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { user as userApi, type LeaderboardEntry, type LeaderboardResponse } from '../lib/api';
import { useAuth } from '../lib/auth';

const worldBadgeClasses = {
  A: "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-800",
  B: "bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-900/40 dark:text-sky-300 dark:border-sky-800",
  C: "bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-900/40 dark:text-violet-300 dark:border-violet-800",
};

const worldThresholdMap: Record<string, number> = {
  A: 500,
  B: 1500,
};

function TrophyIcon({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <svg className="w-8 h-8 text-amber-400" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
      </svg>
    );
  }
  if (rank === 2) {
    return (
      <svg className="w-7 h-7 text-zinc-400" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
      </svg>
    );
  }
  return (
    <svg className="w-6 h-6 text-amber-600" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
    </svg>
  );
}

function LeaderboardRow({ entry, threshold }: { entry: LeaderboardEntry; threshold: number }) {
  const progress = threshold > 0 ? Math.min((entry.xpTotal / threshold) * 100, 100) : 0;
  const isTopThree = entry.rank <= 3;

  return (
    <div className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${
      entry.isCurrentUser
        ? "bg-indigo-50 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-700 ring-2 ring-indigo-400 ring-offset-2 dark:ring-offset-zinc-950"
        : isTopThree
          ? "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700"
          : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600"
    }`}>
      <div className={`flex items-center justify-center w-10 h-10 rounded-xl font-bold ${
        entry.rank === 1
          ? "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-400"
          : entry.rank === 2
            ? "bg-zinc-200 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300"
            : entry.rank === 3
              ? "bg-amber-200 text-amber-800 dark:bg-amber-800/50 dark:text-amber-300"
              : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
      }`}>
        {entry.rank > 3 ? entry.rank : <TrophyIcon rank={entry.rank} />}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
            {entry.displayName}
            {entry.isCurrentUser && <span className="ml-1 text-xs text-indigo-600 dark:text-indigo-400">(You)</span>}
          </p>
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wide ${worldBadgeClasses[entry.worldLevel]}`}>
            {entry.worldLevel}
          </span>
        </div>
        <div className="flex items-center gap-2 mt-1.5">
          <div className="flex-1 h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                entry.worldLevel === 'C'
                  ? "bg-gradient-to-r from-violet-500 to-violet-600"
                  : entry.worldLevel === 'B'
                    ? "bg-gradient-to-r from-sky-500 to-sky-600"
                    : "bg-gradient-to-r from-emerald-500 to-emerald-600"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap font-medium">
            {entry.xpTotal} XP
          </span>
        </div>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
        <div key={i} className="flex items-center gap-4 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 animate-pulse">
          <div className="w-10 h-10 rounded-xl bg-zinc-200 dark:bg-zinc-700" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-zinc-200 dark:bg-zinc-700 rounded w-1/3" />
            <div className="h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-full w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Leaderboard() {
  const { user: authUser } = useAuth();
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        const response = await userApi.leaderboard();
        setData(response);
      } catch (err) {
        console.error('Failed to fetch leaderboard:', err);
        setError('Failed to load leaderboard. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    fetchLeaderboard();
  }, []);

  const currentUserEntry = data?.entries.find(e => e.isCurrentUser);
  const topThree = data?.entries.filter(e => e.rank <= 3) || [];
  const restOfList = data?.entries.filter(e => e.rank > 3) || [];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 pb-20 md:pb-6">
      <Helmet>
        <title>Leaderboard - Chinese Listening Lab</title>
        <meta name="description" content="See how you rank against other Chinese learners." />
      </Helmet>

      <header className="sticky top-0 bg-white/80 dark:bg-zinc-900/80 backdrop-blur border-b border-zinc-100 dark:border-zinc-800 z-20">
        <div className="max-w-md mx-auto px-4 md:px-6 py-4">
          <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Leaderboard</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Top Chinese learners</p>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 md:px-6 py-6">
        {loading && <LoadingSkeleton />}

        {error && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <svg className="w-12 h-12 text-zinc-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="text-zinc-600 dark:text-zinc-400">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && data && (
          <div className="space-y-6">
            {topThree.length > 0 && (
              <div className="relative">
                <div className="absolute left-1/2 transform -translate-x-1/2 w-0.5 h-full bg-gradient-to-b from-amber-400 via-amber-200 to-zinc-200 dark:from-amber-600 dark:via-amber-800 dark:to-zinc-800" />

                <div className="space-y-4">
                  {topThree.map((entry) => {
                    const threshold = worldThresholdMap[entry.worldLevel] || worldThresholdMap.B;
                    const isTopOne = entry.rank === 1;
                    const offset = isTopOne ? 'top-0' : entry.rank === 2 ? 'mt-8' : 'mt-16';

                    return (
                      <div key={entry.rank} className={`relative ${offset}`}>
                        <div className={`relative z-10 flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${
                          entry.rank === 1
                            ? "bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/40 dark:to-amber-800/30 border-amber-300 dark:border-amber-600 shadow-lg shadow-amber-200/50 dark:shadow-amber-900/30"
                            : entry.rank === 2
                              ? "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 shadow-md"
                              : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700"
                        }`}>
                          <div className={`flex items-center justify-center w-14 h-14 rounded-2xl font-bold ${
                            entry.rank === 1
                              ? "bg-gradient-to-br from-amber-400 to-amber-500 text-white shadow-lg"
                              : entry.rank === 2
                                ? "bg-gradient-to-br from-zinc-300 to-zinc-400 text-white"
                                : "bg-gradient-to-br from-amber-600 to-amber-700 text-white"
                          }`}>
                            <TrophyIcon rank={entry.rank} />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-bold text-zinc-900 dark:text-zinc-100 truncate text-lg">
                                {entry.displayName}
                              </p>
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs font-bold uppercase tracking-wide ${worldBadgeClasses[entry.worldLevel]}`}>
                                {entry.worldLevel}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 mt-2">
                              <div className="flex-1 h-2 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all ${
                                    entry.worldLevel === 'C'
                                      ? "bg-gradient-to-r from-violet-500 to-violet-600"
                                      : entry.worldLevel === 'B'
                                        ? "bg-gradient-to-r from-sky-500 to-sky-600"
                                        : "bg-gradient-to-r from-emerald-500 to-emerald-600"
                                  }`}
                                  style={{ width: `${Math.min((entry.xpTotal / threshold) * 100, 100)}%` }}
                                />
                              </div>
                              <span className="text-sm text-zinc-600 dark:text-zinc-400 whitespace-nowrap font-semibold">
                                {entry.xpTotal} XP
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {restOfList.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 px-1">
                  Ranking
                </p>
                <div className="space-y-2">
                  {restOfList.map((entry) => (
                    <LeaderboardRow
                      key={entry.rank}
                      entry={entry}
                      threshold={worldThresholdMap[entry.worldLevel] || worldThresholdMap.B}
                    />
                  ))}
                </div>
              </div>
            )}

            {currentUserEntry && !data.entries.find(e => e.rank > 3 && e.isCurrentUser) && (
              <div className="mt-6 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                <p className="text-xs font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-3 px-1">
                  Your Position
                </p>
                <LeaderboardRow
                  entry={currentUserEntry}
                  threshold={worldThresholdMap[currentUserEntry.worldLevel] || worldThresholdMap.B}
                />
              </div>
            )}

            {!currentUserEntry && authUser && (
              <div className="mt-6 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                <p className="text-xs font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-3 px-1">
                  Your Position
                </p>
                <div className="flex items-center gap-4 p-4 rounded-2xl border-2 border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50">
                  <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-zinc-200 dark:bg-zinc-700 text-zinc-500 dark:text-zinc-400 font-bold">
                    #
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-zinc-900 dark:text-zinc-100">{authUser.displayName}</p>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      {data.currentUserRank ? `Rank #${data.currentUserRank}` : 'Not ranked yet'}
                    </p>
                  </div>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-xs font-bold uppercase tracking-wide ${worldBadgeClasses[authUser.worldLevel]}`}>
                    {authUser.worldLevel}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}