import { useState, useEffect } from 'react'
import { energy as energyApi, tasks as tasksApi, type EnergyStatus, type DailyTasksResponse } from '../lib/api'

interface DailyPanelProps {
  isOpen: boolean
  onClose: () => void
}

export default function DailyPanel({ isOpen, onClose }: DailyPanelProps) {
  const [energyStatus, setEnergyStatus] = useState<EnergyStatus | null>(null)
  const [tasks, setTasks] = useState<DailyTasksResponse | null>(null)
  const [claiming, setClaiming] = useState(false)

  useEffect(() => {
    if (isOpen) {
      Promise.all([
        energyApi.getStatus(),
        tasksApi.getDaily(),
      ])
        .then(([energy, dailyTasks]) => {
          setEnergyStatus(energy)
          setTasks(dailyTasks)
        })
        .catch(console.error)
    }
  }, [isOpen])

  const handleClaimLogin = async () => {
    setClaiming(true)
    try {
      const result = await energyApi.claimDailyLogin()
      setEnergyStatus(prev => prev ? { ...prev, energyBalance: result.newEnergyBalance, dailyLoginAvailable: false } : null)
    } catch (e) {
      console.error(e)
    } finally {
      setClaiming(false)
    }
  }

  const handleCompleteTask = async (taskType: string) => {
    try {
      const result = await tasksApi.complete(taskType)
      setEnergyStatus(prev => prev ? { ...prev, energyBalance: result.newEnergyBalance, pointsBalance: result.newPointsBalance } : null)
      setTasks(prev => prev ? {
        ...prev,
        tasks: prev.tasks.map(t => t.type === taskType ? { ...t, completed: true } : t),
        slotsUsed: prev.slotsUsed + 1,
      } : null)
    } catch (e) {
      console.error(e)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-t-3xl p-6 shadow-xl">
        <div className="w-12 h-1 bg-zinc-300 dark:bg-zinc-600 rounded-full mx-auto mb-4" />
        
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-6">Daily Rewards</h2>

        {energyStatus?.dailyLoginAvailable && (
          <button
            onClick={handleClaimLogin}
            disabled={claiming}
            className="w-full mb-6 p-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold shadow-lg hover:shadow-xl transition-shadow disabled:opacity-50"
          >
            {claiming ? 'Claiming...' : `Claim Daily Login (+${energyStatus.isVip ? 20 : 10} Energy)`}
          </button>
        )}

        <div className="space-y-3 mb-6">
          <h3 className="text-sm font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
            Daily Tasks ({tasks?.slotsUsed ?? 0}/{tasks?.slotsTotal ?? 0})
          </h3>
          {tasks?.tasks.map(task => (
            <div key={task.type} className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800">
              <div>
                <p className="font-medium text-zinc-900 dark:text-zinc-100">{task.title}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">+{task.pointsReward} pts</p>
              </div>
              {task.completed ? (
                <span className="text-emerald-500">✓</span>
              ) : (
                <button
                  onClick={() => handleCompleteTask(task.type)}
                  className="px-3 py-1 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  Complete
                </button>
              )}
            </div>
          ))}
        </div>

        <p className="text-xs text-center text-zinc-400">
          Points reset at midnight UTC
        </p>
      </div>
    </div>
  )
}
