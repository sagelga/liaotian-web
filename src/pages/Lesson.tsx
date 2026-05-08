import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { lessons as lessonsApi, Lesson } from '../lib/api'
import AudioPlayer from '../components/AudioPlayer'

export default function LessonPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [audioCompleted, setAudioCompleted] = useState(false)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({})
  const [summaryText, setSummaryText] = useState('')
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!id) return

    setLoading(true)
    lessonsApi.get(id)
      .then((data) => {
        setLesson(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [id])

  const handleAudioEnded = useCallback(() => {
    setAudioCompleted(true)
  }, [])

  const handleSubmit = useCallback(async () => {
    if (!id || !lesson) return

    setSubmitting(true)
    const answers = Object.values(selectedAnswers)
    lessonsApi.submit(id, { answers, summary: summaryText })
      .then(() => {
        setIsSubmitted(true)
        setSubmitting(false)
      })
      .catch((err) => {
        setError(err.message)
        setSubmitting(false)
      })
  }, [id, lesson, selectedAnswers, summaryText])

  const isGenerating = lesson?.generationProgress?.status === 'generating_script' ||
    lesson?.generationProgress?.status === 'generating_audio'

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="text-center">
          <svg className="w-12 h-12 text-indigo-600 animate-spin mx-auto" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="mt-4 text-zinc-600">Loading lesson...</p>
        </div>
      </div>
    )
  }

  if (error || !lesson) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Lesson not found'}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="sticky top-0 bg-white border-b border-zinc-100 z-20">
        <div className="max-w-2xl mx-auto px-4 md:px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 rounded-full hover:bg-zinc-100 transition-colors duration-150"
            >
              <svg className="w-5 h-5 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-lg font-semibold text-zinc-900 truncate">
              {lesson.topicName}
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 md:px-6 py-6 space-y-6">
        {isGenerating ? (
          <div className="bg-white rounded-3xl shadow-card p-8 border border-zinc-100 text-center">
            <svg className="w-12 h-12 text-indigo-600 animate-spin mx-auto" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <p className="mt-4 text-lg font-medium text-zinc-700">
              {lesson.generationProgress?.message || 'Generating...'}
            </p>
            {lesson.generationProgress?.total && (
              <div className="mt-4 max-w-xs mx-auto">
                <div className="h-2 bg-zinc-200 rounded-full">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                    style={{
                      width: `${((lesson.generationProgress?.current || 0) / (lesson.generationProgress?.total || 1)) * 100}%`
                    }}
                  />
                </div>
                <p className="mt-2 text-sm text-zinc-500">
                  {lesson.generationProgress?.current} / {lesson.generationProgress?.total}
                </p>
              </div>
            )}
          </div>
        ) : !lesson.audioUrl ? (
          <div className="bg-white rounded-3xl shadow-card p-8 border border-zinc-100 text-center">
            <p className="text-zinc-600">Audio not available for this lesson.</p>
          </div>
        ) : (
          <>
            <div className="text-center mb-2">
              <p className="text-sm text-zinc-500">Listen to the conversation</p>
            </div>

            <AudioPlayer
              audioUrl={lesson.audioUrl}
              transcriptLines={lesson.conversationScript?.lines || []}
              onEnded={handleAudioEnded}
            />

            {audioCompleted && (
              <div className="space-y-4 animate-fade-in">
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold text-zinc-900">Comprehension Questions</h2>

                  {lesson.questions.map((q, qIndex) => (
                    <div key={q.id} className="bg-white rounded-2xl shadow-card p-5 border border-zinc-100">
                      <p className="text-sm font-medium text-zinc-500 mb-3">
                        Question {qIndex + 1}
                      </p>
                      <p className="text-base font-medium text-zinc-900 mb-4">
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
                                ? 'border-indigo-500 bg-indigo-50 text-indigo-900'
                                : 'border-zinc-200 hover:border-indigo-300 hover:bg-indigo-50/50'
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

                <div className="bg-white rounded-2xl shadow-card p-5 border border-zinc-100">
                  <label className="block text-sm font-medium text-zinc-700 mb-2">
                    Summary Writing
                  </label>
                  <p className="text-xs text-zinc-500 mb-3">
                    Write a brief summary of the conversation in English (max 500 characters)
                  </p>
                  <textarea
                    value={summaryText}
                    onChange={(e) => setSummaryText(e.target.value.slice(0, 500))}
                    placeholder="Type your summary here..."
                    className="w-full h-32 p-4 rounded-xl border-2 border-zinc-200 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all duration-150 resize-none"
                  />
                  <p className="text-xs text-zinc-400 mt-2 text-right">
                    {summaryText.length} / 500
                  </p>
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={isSubmitted || submitting}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-zinc-300 text-white font-semibold rounded-xl px-5 py-3 text-base shadow-sm hover:shadow-md transition-all duration-150 active:scale-[0.98]"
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