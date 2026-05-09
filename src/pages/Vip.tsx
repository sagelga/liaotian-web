import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import VipBadge from '../components/VipBadge'

interface PricingTier {
  id: 'monthly' | 'quarterly' | 'annual'
  label: string
  price: string
  period: string
  badge: string | null
  highlighted: boolean
}

const PRICING_TIERS: PricingTier[] = [
  {
    id: 'monthly',
    label: 'Monthly',
    price: '$4.99',
    period: '/mo',
    badge: null,
    highlighted: false,
  },
  {
    id: 'quarterly',
    label: 'Quarterly',
    price: '$12.99',
    period: '/3mo',
    badge: 'Save 13%',
    highlighted: false,
  },
  {
    id: 'annual',
    label: 'Annual',
    price: '$39.99',
    period: '/yr',
    badge: 'Best Value — Save 33%',
    highlighted: true,
  },
]

const BENEFITS = [
  'Exclusive gold VIP crown badge',
  'Access to all world lessons regardless of assessment',
  'Priority audio generation (skip the queue)',
  'Detailed vocabulary breakdown after each lesson',
  'Ad-free experience forever',
]

const TIER_LABELS: Record<string, string> = {
  monthly: 'Monthly Plan',
  quarterly: 'Quarterly Plan',
  annual: 'Annual Plan',
}

function formatExpiry(unixTimestamp: number | null): string {
  if (!unixTimestamp) return ''
  const date = new Date(unixTimestamp * 1000)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function Vip() {
  const { user } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800">
        <div className="max-w-3xl mx-auto px-4 md:px-6 py-4">
          <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">VIP Membership</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 md:px-6 py-8 space-y-8">
        {/* Hero banner */}
        <div className="bg-gradient-to-br from-amber-400 to-yellow-500 rounded-2xl p-8 text-center shadow-md">
          <div className="flex justify-center mb-3">
            <svg className="w-12 h-12 text-white drop-shadow" viewBox="0 0 24 24" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          {user?.isVip ? (
            <>
              <h2 className="text-3xl font-bold text-white mb-2">You're a VIP!</h2>
              <p className="text-white/90 text-base">
                {user.vipTier ? TIER_LABELS[user.vipTier] : 'VIP Member'}
                {user.vipExpiresAt ? ` · Expires ${formatExpiry(user.vipExpiresAt)}` : ''}
              </p>
              <div className="mt-4 flex justify-center">
                <VipBadge size="md" />
              </div>
            </>
          ) : (
            <>
              <h2 className="text-3xl font-bold text-white mb-2">Unlock VIP Access</h2>
              <p className="text-white/90 text-base">Support the project and get exclusive perks</p>
            </>
          )}
        </div>

        {user?.isVip ? (
          /* Already VIP section */
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 p-8 text-center">
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">
              You already have access to all VIP benefits. Thank you for your support!
            </p>
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-amber-400 hover:bg-amber-500 text-white font-semibold rounded-xl px-6 py-3 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        ) : (
          /* Pricing cards */
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {PRICING_TIERS.map((tier) => (
              <div
                key={tier.id}
                className={`bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 p-6 flex flex-col ${
                  tier.highlighted ? 'ring-2 ring-amber-400' : ''
                }`}
              >
                {tier.badge && (
                  <div className="mb-3">
                    <span className="inline-block bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 text-xs font-bold uppercase tracking-wide px-2 py-1 rounded-full">
                      {tier.badge}
                    </span>
                  </div>
                )}
                {!tier.badge && <div className="mb-3 h-6" />}

                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-1">{tier.label}</h3>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">{tier.price}</span>
                  <span className="text-sm text-zinc-500 dark:text-zinc-400">{tier.period}</span>
                </div>

                <ul className="space-y-2 mb-6 flex-1">
                  {BENEFITS.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                      <svg className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {benefit}
                    </li>
                  ))}
                </ul>

                <button
                  disabled
                  className="w-full bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 font-semibold rounded-xl px-4 py-3 text-sm cursor-not-allowed"
                >
                  Coming Soon — Get Notified
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
