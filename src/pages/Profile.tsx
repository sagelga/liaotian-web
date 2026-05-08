export default function Profile() {
  const user = {
    displayName: "Alex Chen",
    email: "alex.chen@example.com",
    avatarUrl: null,
    worldLevel: "B" as const,
    xpTotal: 720,
  };

  const stats = [
    { label: "Lessons Completed", value: "12", icon: "check" },
    { label: "Current Streak", value: "7 days", icon: "fire" },
    { label: "World Level", value: "B", icon: "world" },
    { label: "Best Score", value: "98%", icon: "star" },
  ];

  const worldBadgeClasses = {
    A: "bg-emerald-100 text-emerald-700 border-emerald-200",
    B: "bg-sky-100 text-sky-700 border-sky-200",
    C: "bg-violet-100 text-violet-700 border-violet-200",
  };

  const worldColors = {
    A: "emerald",
    B: "sky",
    C: "violet",
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="bg-white border-b border-zinc-100">
        <div className="max-w-md mx-auto px-4 md:px-6 py-4">
          <h1 className="text-xl font-bold text-zinc-900">Profile</h1>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 md:px-6 py-6 space-y-6">
        <div className="bg-white rounded-2xl shadow-card p-6 border border-zinc-100 text-center">
          <div className="w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl font-bold text-indigo-600">
              {user.displayName.charAt(0)}
            </span>
          </div>

          <h2 className="text-xl font-bold text-zinc-900 mb-1">{user.displayName}</h2>
          <p className="text-sm text-zinc-500 mb-4">{user.email}</p>

          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${worldBadgeClasses[user.worldLevel]}`}>
            <span className="text-sm font-semibold uppercase tracking-wide">
              World {user.worldLevel}
            </span>
          </div>

          <div className="mt-6 pt-6 border-t border-zinc-100">
            <p className="text-sm text-zinc-500 mb-1">Total XP</p>
            <p className="text-4xl font-bold text-zinc-900">{user.xpTotal.toLocaleString()}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-card p-5 border border-zinc-100">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center mb-3">
                {stat.icon === "check" && (
                  <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
                {stat.icon === "fire" && (
                  <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                  </svg>
                )}
                {stat.icon === "world" && (
                  <svg className={`w-5 h-5 text-${worldColors[user.worldLevel]}-500`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064" />
                  </svg>
                )}
                {stat.icon === "star" && (
                  <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                )}
              </div>
              <p className="text-2xl font-bold text-zinc-900 mb-1">{stat.value}</p>
              <p className="text-xs text-zinc-500">{stat.label}</p>
            </div>
          ))}
        </div>

        <button
          onClick={() => alert("Sign out (stubbed)")}
          className="w-full bg-white border-2 border-zinc-200 hover:bg-zinc-50 text-zinc-800 font-medium rounded-xl px-5 py-3 text-base transition-all duration-150"
        >
          Sign Out
        </button>
      </main>
    </div>
  );
}
