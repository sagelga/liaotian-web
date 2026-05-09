import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { user as userApi, type User, type UserPathResponse } from '../lib/api'
import { useToast } from '../components/Toast'
import { StatCardSkeleton } from '../components/Skeleton'
import VipBadge from '../components/VipBadge'

export default function Profile() {
  const { user: authUser, logout } = useAuth()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [profile, setProfile] = useState<User | null>(null)
  const [progress, setProgress] = useState<UserPathResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [avatarLoading, setAvatarLoading] = useState(false)
  const [avatarError, setAvatarError] = useState(false)
  const [contentVisible, setContentVisible] = useState(false)

  useEffect(() => {
    async function fetchProfile() {
      try {
        const [profileData, pathData] = await Promise.all([
          userApi.me(),
          userApi.path(),
        ])
        setProfile(profileData)
        setProgress(pathData)
        setTimeout(() => setContentVisible(true), 50)
      } catch (error) {
        console.error('Failed to fetch profile:', error)
        showToast('error', 'Failed to load profile')
      } finally {
        setLoading(false)
      }
    }
    fetchProfile()
  }, [showToast])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const worldBadgeClasses = {
    A: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    B: 'bg-sky-100 text-sky-700 border-sky-200',
    C: 'bg-violet-100 text-violet-700 border-violet-200',
  }

  const worldColors = {
    A: 'emerald',
    B: 'sky',
    C: 'violet',
  }

  const worldNames = {
    A: 'Beginner',
    B: 'Intermediate',
    C: 'Advanced',
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
        <header className="bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800">
          <div className="max-w-md mx-auto px-4 md:px-6 py-4">
            <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Profile</h1>
          </div>
        </header>

        <main className="max-w-md mx-auto px-4 md:px-6 py-6 space-y-6">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-card p-6 border border-zinc-100 dark:border-zinc-800 text-center">
            <div className="w-28 h-28 rounded-full bg-zinc-200 dark:bg-zinc-700 animate-pulse mx-auto mb-4" />
            <div className="h-6 w-32 bg-zinc-200 dark:bg-zinc-700 animate-pulse mx-auto mb-2 rounded" />
            <div className="h-4 w-40 bg-zinc-200 dark:bg-zinc-700 animate-pulse mx-auto mb-4 rounded" />
            <div className="h-8 w-20 bg-zinc-200 dark:bg-zinc-700 animate-pulse mx-auto rounded-full" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map(i => (
              <StatCardSkeleton key={i} />
            ))}
          </div>
        </main>
      </div>
    )
  }

  const user = profile || authUser
  const worldLevel = user?.worldLevel || 'A'
  const displayName = user?.displayName || 'User'
  const email = user?.email || ''
  const avatarUrl = user?.avatarUrl || null
  const xpTotal = progress?.xpTotal || user?.xpTotal || 0

  const completedLessons = progress?.lessons.filter(l => l.isCompleted).length || 0
  const totalLessons = progress?.lessons.length || 10

  const xpThreshold = worldLevel === 'A' ? 500 : worldLevel === 'B' ? 1500 : Infinity
  const xpProgress = Math.min((xpTotal / xpThreshold) * 100, 100)

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800">
        <div className="max-w-md mx-auto px-4 md:px-6 py-4">
          <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Profile</h1>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 md:px-6 py-6 space-y-6">
        <div className={`bg-white dark:bg-zinc-900 rounded-2xl shadow-card p-6 border border-zinc-100 dark:border-zinc-800 text-center transition-opacity duration-500 ${contentVisible ? 'opacity-100' : 'opacity-0'}`}>
          <div className="relative inline-block mb-4">
            <div className="w-28 h-28 rounded-full ring-4 ring-indigo-100 dark:ring-indigo-900/50 ring-offset-4 ring-offset-white dark:ring-offset-zinc-900 bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center overflow-hidden">
              {avatarUrl && !avatarError ? (
                <>
                  {avatarLoading && (
                    <div className="absolute inset-0 bg-zinc-200 dark:bg-zinc-700 animate-pulse rounded-full z-10" />
                  )}
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${avatarLoading ? 'opacity-0' : 'opacity-100'}`}
                    onLoad={() => setAvatarLoading(false)}
                    onError={() => { setAvatarError(true); setAvatarLoading(false) }}
                  />
                </>
              ) : (
                <span className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">
                  {displayName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="absolute bottom-1 right-1 w-9 h-9 bg-white dark:bg-zinc-800 rounded-full flex items-center justify-center shadow-md ring-2 ring-indigo-100 dark:ring-indigo-900/50">
              <svg className="w-4 h-4 text-zinc-500 dark:text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
          </div>

          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-1">{displayName}</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">{email}</p>

          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${worldBadgeClasses[worldLevel]}`}>
            <span className="text-sm font-semibold uppercase tracking-wide">
              World {worldLevel} — {worldNames[worldLevel]}
            </span>
          </div>

          <div className="mt-4">
            {user?.isVip ? (
              <div className="flex flex-col items-center gap-1.5">
                <VipBadge size="md" />
                {user.vipTier && (
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    {user.vipTier === 'monthly' ? 'Monthly Plan' : user.vipTier === 'quarterly' ? 'Quarterly Plan' : 'Annual Plan'}
                  </p>
                )}
                {user.vipExpiresAt && (
                  <p className="text-xs text-zinc-400 dark:text-zinc-500">
                    Expires {new Date(user.vipExpiresAt * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                )}
              </div>
            ) : (
              <Link
                to="/vip"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-white text-sm font-bold uppercase tracking-wide shadow-sm hover:from-amber-500 hover:to-yellow-600 transition-all"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path fillRule="evenodd" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" clipRule="evenodd" />
                </svg>
                Upgrade to VIP
              </Link>
            )}
          </div>

          <div className="mt-6 pt-6 border-t border-zinc-100 dark:border-zinc-800">
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">Total XP</p>
            <p className="text-4xl font-bold text-zinc-900 dark:text-zinc-100">{xpTotal.toLocaleString()}</p>
          </div>

          {xpThreshold !== Infinity && (
            <div className="mt-4">
              <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                <span>Progress to World {worldLevel === 'A' ? 'B' : 'C'}</span>
                <span>{xpTotal} / {xpThreshold} XP</span>
              </div>
              <div className="h-2 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r from-${worldColors[worldLevel]}-500 to-${worldColors[worldLevel]}-600 rounded-full transition-all duration-600`}
                  style={{ width: `${xpProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-card p-5 border border-zinc-100 dark:border-zinc-800">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center mb-3">
              <svg className="w-5 h-5 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-1">{completedLessons}/{totalLessons}</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Lessons Completed</p>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-card p-5 border border-zinc-100 dark:border-zinc-800">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center mb-3">
              <svg className="w-5 h-5 text-amber-500 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-1">{worldLevel}</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">World Level</p>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-card p-5 border border-zinc-100 dark:border-zinc-800">
            <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-900/50 flex items-center justify-center mb-3">
              <svg className={`w-5 h-5 text-${worldColors[worldLevel]}-500 dark:text-${worldColors[worldLevel]}-400`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064" />
              </svg>
            </div>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-1">{worldNames[worldLevel]}</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Current Level</p>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-card p-5 border border-zinc-100 dark:border-zinc-800">
            <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-900/50 flex items-center justify-center mb-3">
              <svg className="w-5 h-5 text-violet-500 dark:text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-1">{Math.round(completedLessons / totalLessons * 100)}%</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Completion</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full bg-white dark:bg-zinc-900 border-2 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-medium rounded-xl px-5 py-3 text-base transition-all duration-150"
        >
          Sign Out
        </button>
      </main>
    </div>
  )
}