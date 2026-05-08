import { useEffect, useState } from 'react'

interface WorldUnlockModalProps {
  world: 'B' | 'C'
  onClose: () => void
}

const worldColors = {
  B: {
    bg: 'bg-sky-500',
    light: 'bg-sky-100 dark:bg-sky-900/50',
    text: 'text-sky-600 dark:text-sky-300',
    border: 'border-sky-200 dark:border-sky-700',
    glow: 'shadow-sky-500/50',
  },
  C: {
    bg: 'bg-violet-500',
    light: 'bg-violet-100 dark:bg-violet-900/50',
    text: 'text-violet-600 dark:text-violet-300',
    border: 'border-violet-200 dark:border-violet-700',
    glow: 'shadow-violet-500/50',
  },
}

export default function WorldUnlockModal({ world, onClose }: WorldUnlockModalProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const colors = worldColors[world]

  useEffect(() => {
    requestAnimationFrame(() => {
      setIsVisible(true)
      setShowConfetti(true)
    })
  }, [])

  const confettiPieces = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 0.5}s`,
    duration: `${1 + Math.random() * 1}s`,
    size: `${8 + Math.random() * 8}px`,
    color: ['bg-emerald-400', 'bg-sky-400', 'bg-violet-400', 'bg-amber-400', 'bg-rose-400'][
      Math.floor(Math.random() * 5)
    ],
  }))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300"
        style={{ opacity: isVisible ? 1 : 0 }}
        onClick={onClose}
      />

      <div
        className="relative bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl max-w-sm w-full p-8 text-center transition-all duration-500"
        style={{
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'scale(1)' : 'scale(0.8)',
        }}
      >
        {showConfetti && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-3xl">
            {confettiPieces.map(piece => (
              <div
                key={piece.id}
                className={`absolute ${piece.color} rounded-full animate-confetti`}
                style={{
                  left: piece.left,
                  top: '-20px',
                  width: piece.size,
                  height: piece.size,
                  animationDelay: piece.delay,
                  animationDuration: piece.duration,
                }}
              />
            ))}
          </div>
        )}

        <div
          className={`inline-flex items-center justify-center w-20 h-20 ${colors.bg} rounded-full mb-6 shadow-lg ${colors.glow}`}
          style={{
            animation: 'pulse-glow 2s ease-in-out infinite',
          }}
        >
          <span className="text-4xl">🎉</span>
        </div>

        <div className="mb-2">
          <span
            className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${colors.light} ${colors.text} border ${colors.border} mb-3`}
          >
            World {world}
          </span>
        </div>

        <h2
          className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-3"
          style={{
            animation: 'slide-up 0.5s ease-out 0.2s both',
          }}
        >
          Unlocked!
        </h2>

        <p className="text-zinc-600 dark:text-zinc-400 mb-8 leading-relaxed">
          You've reached a new level of Chinese mastery!
        </p>

        <button
          onClick={onClose}
          className="w-full py-3.5 px-6 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-semibold rounded-2xl transition-all duration-150 shadow-md hover:shadow-lg"
        >
          Continue
        </button>
      </div>

      <style>{`
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes confetti {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(400px) rotate(720deg);
            opacity: 0;
          }
        }

        @keyframes pulse-glow {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 0 20px currentColor;
          }
          50% {
            transform: scale(1.05);
            box-shadow: 0 0 40px currentColor;
          }
        }
      `}</style>
    </div>
  )
}