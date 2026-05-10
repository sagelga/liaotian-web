import { useState, useEffect } from 'react'
import { energy as energyApi, type EnergyStatus } from '../lib/api'

interface LowEnergyModalProps {
  requiredEnergy: number
  isOpen: boolean
  onClose: () => void
  onClaimLogin?: () => void
  onCompleteTasks?: () => void
}

export default function LowEnergyModal({ requiredEnergy, isOpen, onClose, onClaimLogin, onCompleteTasks }: LowEnergyModalProps) {
  const [energyStatus, setEnergyStatus] = useState<EnergyStatus | null>(null)

  useEffect(() => {
    if (isOpen) {
      energyApi.getStatus().then(setEnergyStatus).catch(console.error)
    }
  }, [isOpen])

  if (!isOpen) return null

  const currentEnergy = energyStatus?.energyBalance ?? 0
  const canClaimLogin = energyStatus?.dailyLoginAvailable ?? false

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-xl text-center">
        <div className="w-16 h-16 mx-auto bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mb-4">
          <span className="text-3xl">⚡</span>
        </div>
        
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">Not Enough Energy</h2>
        <p className="text-zinc-500 dark:text-zinc-400 mb-6">
          This lesson requires <strong>{requiredEnergy}</strong> energy, but you only have <strong>{currentEnergy}</strong>.
        </p>

        <div className="space-y-3">
          {canClaimLogin && (
            <button
              onClick={() => { onClaimLogin?.(); onClose(); }}
              className="w-full py-3 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700"
            >
              Claim Daily Login
            </button>
          )}
          <button
            onClick={() => { onCompleteTasks?.(); onClose(); }}
            className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700"
          >
            Complete Daily Tasks
          </button>
          <button
            onClick={onClose}
            className="w-full py-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-medium rounded-xl hover:bg-zinc-200 dark:hover:bg-zinc-700"
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  )
}
