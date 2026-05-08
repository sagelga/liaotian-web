import { useEffect, useState } from 'react';
import { user as userApi, type UserPathResponse } from '../lib/api';
import { useAuth } from '../lib/auth';

export default function Dashboard() {
  const { user: authUser } = useAuth();
  const [pathData, setPathData] = useState<UserPathResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPath() {
      try {
        const data = await userApi.path();
        setPathData(data);
      } catch (error) {
        console.error('Failed to fetch path data:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchPath();
  }, []);

  const displayName = authUser?.display_name || 'Demo User';
  const worldLevel = pathData?.currentWorld || 'A';
  const xpTotal = pathData?.xpTotal || 0;
  const xpThreshold = pathData?.xpForNextWorld ? xpTotal + pathData.xpForNextWorld : 500;
  const lessons = pathData?.lessons || [];
  const worldColors = {
    A: "emerald",
    B: "sky",
    C: "violet",
  };
  const color = worldColors[worldLevel as keyof typeof worldColors];

  const worldBadgeClasses = {
    A: "bg-emerald-100 text-emerald-700 border-emerald-200",
    B: "bg-sky-100 text-sky-700 border-sky-200",
    C: "bg-violet-100 text-violet-700 border-violet-200",
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-zinc-500">Loading your progress...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="sticky top-0 bg-white/80 backdrop-blur border-b border-zinc-100 z-20">
        <div className="max-w-md mx-auto px-4 md:px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                <span className="text-indigo-600 font-semibold">
                  {displayName.charAt(0)}
                </span>
              </div>
              <div>
                <p className="font-medium text-zinc-900">{displayName}</p>
                <p className="text-xs text-zinc-500">{xpTotal} XP</p>
              </div>
            </div>
            <div className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-semibold uppercase tracking-wide ${worldBadgeClasses[worldLevel as keyof typeof worldBadgeClasses]}`}>
              World {worldLevel}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1">
              <div className="h-3 bg-zinc-200 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r from-${color}-500 to-${color}-600 rounded-full transition-all duration-600`}
                  style={{ width: `${(xpTotal / xpThreshold) * 100}%` }}
                />
              </div>
            </div>
            <span className="text-sm font-semibold text-zinc-600 whitespace-nowrap">
              {xpTotal} / {xpThreshold} XP
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 md:px-6 py-6">
        <div className="flex items-center gap-3 mb-6">
          <div className={`w-1 h-12 bg-${color}-500 rounded-full`} />
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">World {worldLevel}</p>
            <p className="text-lg font-semibold text-zinc-900">
              {worldLevel === 'A' ? 'Beginner Lessons' : worldLevel === 'B' ? 'Intermediate Lessons' : 'Advanced Lessons'}
            </p>
          </div>
        </div>

        <div className="relative">
          <div className="absolute left-1/2 transform -translate-x-1/2 w-0.5 h-full bg-zinc-200" />

          <div className="space-y-4">
            {lessons.map((lesson, index) => (
              <div
                key={lesson.id}
                className={`relative flex items-center ${
                  index % 2 === 0 ? "justify-start" : "justify-end"
                }`}
              >
                <div
                  className={`
                    relative z-10 flex items-center gap-4 p-4 rounded-2xl border-2 w-full max-w-[280px]
                    transition-all duration-200
                    ${lesson.isCompleted
                      ? "bg-white border-emerald-400"
                      : lesson.isUnlocked
                        ? `bg-${color}-500 border-${color}-600 text-white animate-pulse`
                        : "bg-zinc-100 border-zinc-200"
                    }
                    ${lesson.isUnlocked && !lesson.isCompleted ? "hover:-translate-y-0.5 hover:shadow-md cursor-pointer" : ""}
                  `}
                  style={lesson.isUnlocked && !lesson.isCompleted ? {
                    backgroundColor: lesson.isCompleted ? undefined : "rgb(16, 185, 129)",
                    borderColor: lesson.isCompleted ? undefined : "rgb(5, 150, 105)"
                  } : undefined}
                >
                  <div className={`
                    w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0
                    ${lesson.isCompleted
                      ? "bg-emerald-100"
                      : lesson.isUnlocked
                        ? "bg-white/20"
                        : "bg-zinc-200"
                    }
                  `}>
                    {lesson.isCompleted ? (
                      <svg className={`w-6 h-6 ${lesson.isUnlocked ? "text-emerald-500" : "text-emerald-500"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    ) : lesson.isUnlocked ? (
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold truncate ${
                      lesson.isCompleted
                        ? "text-zinc-900"
                        : lesson.isUnlocked
                          ? "text-white"
                          : "text-zinc-400"
                    }`}>
                      Lesson {index + 1}
                    </p>
                    <p className={`text-xs truncate ${
                      lesson.isCompleted
                        ? "text-zinc-500"
                        : lesson.isUnlocked
                          ? "text-white/80"
                          : "text-zinc-400"
                    }`}>
                      {lesson.topicName}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
