import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { lessons as lessonsApi, Lesson } from '../lib/api'
import AudioPlayer from '../components/AudioPlayer'
import { useToast } from '../components/Toast'

type SubmitResult = {
  mcScore: number
  summaryScore: number
  totalXp: number
  xpEarned: number
  aiFeedback: string
  isCompleted: boolean
  worldUnlocked?: 'B' | 'C'
}

export default function LessonPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [loading, setLoading] = useState(true)
  const [audioCompleted, setAudioCompleted] = useState(false)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({})
  const [summaryText, setSummaryText] = useState('')
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitResult, setSubmitResult] = useState<SubmitResult | null>(null)

  useEffect(() => {
    if (!id) return

    setLoading(true)
    lessonsApi.get(id)
      .then((data) => {
        setLesson(data)
        setLoading(false)
      })
      .catch((err) => {
        showToast('error', err.message || 'Failed to load lesson')
        setLoading(false)
      })
  }, [id, showToast])

  const handleAudioEnded = useCallback(() => {
    setAudioCompleted(true)
  }, [])

  const handleSubmit = useCallback(async () => {
    if (!id || !lesson) return

    setSubmitting(true)
    const answers = Object.values(selectedAnswers)
    lessonsApi.submit(id, { answers, summary: summaryText })
      .then((result) => {
        setIsSubmitted(true)
        setSubmitResult(result)
        setSubmitting(false)

        if (result.xpEarned > 0) {
          showToast('success', `+${result.xpEarned} XP earned!`)
        }
      })
      .catch((err) => {
        showToast('error', err.message || 'Failed to submit lesson')
        setSubmitting(false)
      })
  }, [id, lesson, selectedAnswers, summaryText, showToast])

  const isGenerating = lesson?.generationProgress?.status === 'generating_script' ||
    lesson?.generationProgress?.status === 'generating_audio'

  const handleBack = () => {
    if (submitResult) {
      navigate('/dashboard', {
        state: {
          xpEarned: submitResult.xpEarned
        }
      })
    } else {
      navigate('/dashboard')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <svg className="w-12 h-12 text-indigo-600 dark:text-indigo-400 animate-spin mx-auto" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="mt-4 text-zinc-600 dark:text-zinc-400">Loading lesson...</p>
        </div>
      </div>
    )
  }

  if (!lesson) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 mb-4">Lesson not found</p>
          <button
            onClick={handleBack}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  if (submitResult) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          {submitResult.worldUnlocked && (
            <div className="mb-6 animate-scale-in">
              <div className="w-24 h-24 mx-auto bg-gradient-to-br from-violet-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-white text-4xl">🎉</span>
              </div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-4">World {submitResult.worldUnlocked} Unlocked!</h2>
              <p className="text-zinc-500 dark:text-zinc-400 mt-2">You've reached a new level of Chinese mastery!</p>
            </div>
          )}

          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-card p-6 border border-zinc-100 dark:border-zinc-800 mb-6">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-4">Lesson Complete!</h2>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">Multiple Choice</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all duration-600"
                      style={{ width: `${(submitResult.mcScore / 60) * 100}%` }}
                    />
                  </div>
                  <span className="text-lg font-semibold text-zinc-700 dark:text-zinc-300">{submitResult.mcScore}/60</span>
                </div>
              </div>

              <div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">Summary Writing</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-600"
                      style={{ width: `${(submitResult.summaryScore / 40) * 100}%` }}
                    />
                  </div>
                  <span className="text-lg font-semibold text-zinc-700 dark:text-zinc-300">{submitResult.summaryScore}/40</span>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">Total XP Earned</p>
                <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">+{submitResult.xpEarned} XP</p>
              </div>
            </div>
          </div>

          {submitResult.aiFeedback && (
            <div className="bg-indigo-50 dark:bg-indigo-900/40 rounded-2xl p-4 border border-indigo-100 dark:border-indigo-800 mb-6 text-left">
              <p className="text-sm font-medium text-indigo-700 dark:text-indigo-300 mb-2">AI Feedback</p>
              <p className="text-sm text-indigo-600 dark:text-indigo-400">{submitResult.aiFeedback}</p>
            </div>
          )}

          <button
            onClick={handleBack}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl px-6 py-4 text-base shadow-sm hover:shadow-md transition-all duration-150 active:scale-[0.98]"
          >
            Continue to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="sticky top-0 bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800 z-20">
        <div className="max-w-2xl mx-auto px-4 md:px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={handleBack}
              className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors duration-150"
              aria-label="Go back to dashboard"
            >
              <svg className="w-5 h-5 text-zinc-600 dark:text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 truncate">
              {lesson.topicName}
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 md:px-6 py-6 space-y-6">
        {isGenerating ? (
          <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-card p-8 border border-zinc-100 dark:border-zinc-800 text-center">
            <svg className="w-12 h-12 text-indigo-600 dark:text-indigo-400 animate-spin mx-auto" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <p className="mt-4 text-lg font-medium text-zinc-700 dark:text-zinc-300">
              {lesson.generationProgress?.message || 'Generating...'}
            </p>
            {lesson.generationProgress?.total && lesson.generationProgress?.current && (
              <div className="mt-4 max-w-xs mx-auto">
                <div className="h-2 bg-zinc-200 dark:bg-zinc-700 rounded-full">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                    style={{
                      width: `${(lesson.generationProgress.current / lesson.generationProgress.total) * 100}%`
                    }}
                  />
                </div>
                <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                  {lesson.generationProgress.current} / {lesson.generationProgress.total}
                </p>
              </div>
            )}
          </div>
        ) : !lesson.audioUrl ? (
          <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-card p-8 border border-zinc-100 dark:border-zinc-800 text-center">
            <p className="text-zinc-600 dark:text-zinc-400">Audio not available for this lesson.</p>
          </div>
        ) : (
          <>
            <div className="text-center mb-2">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">Listen to the conversation</p>
            </div>

            <AudioPlayer
              audioUrl={lesson.audioUrl}
              transcriptLines={lesson.conversationScript?.lines || []}
              onEnded={handleAudioEnded}
            />

            {audioCompleted && (
              <div className="space-y-4 animate-fade-in">
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Comprehension Questions</h2>

                  {lesson.questions.map((q, qIndex) => (
                    <div key={q.id} className="bg-white dark:bg-zinc-900 rounded-2xl shadow-card p-5 border border-zinc-100 dark:border-zinc-800">
                      <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-3">
                        Question {qIndex + 1}
                      </p>
                      <p className="text-base font-medium text-zinc-900 dark:text-zinc-100 mb-4">
                        {q.question}
                      </p>
                      <div className="space-y-2">
                        {q.options.map((option, oIndex) => (
                          <button
                            key={oIndex}
                            onClick={() => setSelectedAnswers({ ...selectedAnswers, [qIndex]: oIndex })}
                            className={`
                              w-full p-4 rounded-xl border-2 text-left font-medium text-base leading-snug
                              transition-all duration-150
                              ${selectedAnswers[qIndex] === oIndex
                                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-900 dark:text-indigo-200'
                                : 'border-zinc-200 dark:border-zinc-700 hover:border-indigo-300 dark:hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20'
                              }
                            `}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-card p-5 border border-zinc-100 dark:border-zinc-800">
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                    Summary Writing
                  </label>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">
                    Write a brief summary of the conversation in English (max 500 characters)
                  </p>
                  <textarea
                    value={summaryText}
                    onChange={(e) => setSummaryText(e.target.value.slice(0, 500))}
                    placeholder="Type your summary here..."
                    className="w-full h-32 p-4 rounded-xl border-2 border-zinc-200 dark:border-zinc-700 text-base text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all duration-150 resize-none bg-white dark:bg-zinc-900"
                  />
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-2 text-right">
                    {summaryText.length} / 500
                  </p>
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={isSubmitted || submitting}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-zinc-300 dark:disabled:bg-zinc-700 text-white font-semibold rounded-xl px-5 py-3 text-base shadow-sm hover:shadow-md transition-all duration-150 active:scale-[0.98]"
                >
                  {submitting ? 'Submitting...' : isSubmitted ? 'Submitted' : 'Submit Lesson'}
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}