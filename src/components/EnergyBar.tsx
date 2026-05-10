import { useState, useEffect } from 'react'
import { energy as energyApi, type EnergyStatus } from '../lib/api'

interface EnergyBarProps {
  onOpenDailyPanel?: () => void
}

export default function EnergyBar({ onOpenDailyPanel }: EnergyBarProps) {
  const [status, setStatus] = useState<EnergyStatus | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    energyApi.getStatus()
      .then(setStatus)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading || !status) {
    return (
      <div className="h-8 bg-zinc-200 dark:bg-zinc-700 rounded-full animate-pulse" />
    )
  }

  const energyPercent = (status.energyBalance / status.energyCap) * 100
  const energyColor = energyPercent >= 50 ? 'emerald' 
    : energyPercent >= 25 ? 'amber' 
    : energyPercent >= 10 ? 'orange' 
    : 'red'

  return (
    <button
      onClick={onOpenDailyPanel}
      className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:border-indigo-300 dark:hover:border-indigo-500 transition-colors"
    >
      <div className="flex items-center gap-1.5">
        <span className={`text-${energyColor}-500 font-bold text-sm`}>
          ⚡ {status.energyBalance}
        </span>
        <span className="text-zinc-400 text-xs">/ {status.energyCap}</span>
      </div>
      <div className="w-px h-4 bg-zinc-200 dark:bg-zinc-600" />
      <div className="flex items-center gap-1">
        <span className="text-sky-500 font-semibold text-sm">
          🔵 {status.pointsBalance}
        </span>
        <span className="text-zinc-400 text-xs">pts</span>
      </div>
    </button>
  )
}
