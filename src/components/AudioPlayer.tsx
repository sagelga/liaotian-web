import { useState, useRef, useCallback } from 'react'

interface TranscriptLine {
  speaker: 'A' | 'B'
  text: string
}

interface AudioPlayerProps {
  audioUrls: string[]
  transcriptLines: TranscriptLine[]
  onEnded?: () => void
}

export default function AudioPlayer({ audioUrls, transcriptLines, onEnded }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const currentLineRef = useRef(0)
  const shouldAutoPlayRef = useRef(false)

  const [currentLineIndex, setCurrentLineIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showTranscript, setShowTranscript] = useState(false)

  const loadLine = useCallback((index: number, autoPlay: boolean) => {
    if (!audioRef.current || !audioUrls[index]) return
    currentLineRef.current = index
    setCurrentLineIndex(index)
    setError(null)
    setIsLoading(true)
    shouldAutoPlayRef.current = autoPlay
    audioRef.current.src = audioUrls[index]
    audioRef.current.load()
  }, [audioUrls])

  const handleCanPlay = useCallback(() => {
    setIsLoading(false)
    if (shouldAutoPlayRef.current) {
      shouldAutoPlayRef.current = false
      audioRef.current?.play()
    }
  }, [])

  const handleEnded = useCallback(() => {
    const nextIndex = currentLineRef.current + 1
    if (nextIndex < audioUrls.length) {
      loadLine(nextIndex, true)
    } else {
      setIsPlaying(false)
      onEnded?.()
    }
  }, [audioUrls.length, loadLine, onEnded])

  const handlePlay = useCallback(() => setIsPlaying(true), [])
  const handlePause = useCallback(() => setIsPlaying(false), [])

  const handleError = useCallback(() => {
    setError('Failed to load audio')
    setIsLoading(false)
  }, [])

  const togglePlayPause = useCallback(() => {
    if (!audioRef.current) return
    if (isPlaying) {
      audioRef.current.pause()
    } else {
      if (!audioRef.current.src || audioRef.current.readyState === 0) {
        loadLine(currentLineIndex, true)
      } else {
        audioRef.current.play()
      }
    }
  }, [isPlaying, currentLineIndex, loadLine])

  const goToPrev = useCallback(() => {
    if (currentLineIndex > 0) {
      loadLine(currentLineIndex - 1, isPlaying)
    }
  }, [currentLineIndex, isPlaying, loadLine])

  const goToNext = useCallback(() => {
    if (currentLineIndex < audioUrls.length - 1) {
      loadLine(currentLineIndex + 1, isPlaying)
    }
  }, [currentLineIndex, audioUrls.length, isPlaying, loadLine])

  return (
    <div className="bg-white rounded-3xl shadow-card p-6 border border-zinc-100 dark:bg-zinc-900 dark:border-zinc-800">
      <audio
        ref={audioRef}
        onCanPlay={handleCanPlay}
        onEnded={handleEnded}
        onPlay={handlePlay}
        onPause={handlePause}
        onError={handleError}
        preload="none"
      />

      <div className="text-center mb-4 text-sm text-zinc-500 dark:text-zinc-400 font-medium tabular-nums">
        Line {currentLineIndex + 1} / {audioUrls.length}
      </div>

      <div className="flex items-center justify-center gap-6 mb-6">
        <button
          onClick={goToPrev}
          disabled={currentLineIndex === 0}
          className="w-10 h-10 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-400 disabled:opacity-30 hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-95 transition-all duration-150"
          aria-label="Previous line"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
          </svg>
        </button>

        {isLoading ? (
          <div className="w-14 h-14 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
            <svg className="w-6 h-6 text-zinc-400 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
        ) : error ? (
          <button
            onClick={() => {
              setError(null)
              loadLine(currentLineIndex, false)
            }}
            className="w-14 h-14 rounded-full bg-red-100 hover:bg-red-200 dark:bg-red-900/50 dark:hover:bg-red-900 flex items-center justify-center"
            aria-label="Retry"
          >
            <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        ) : (
          <button
            onClick={togglePlayPause}
            className="w-14 h-14 rounded-full bg-indigo-600 hover:bg-indigo-700 flex items-center justify-center shadow-md active:scale-95 transition-all duration-150"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
              </svg>
            ) : (
              <svg className="w-6 h-6 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>
        )}

        <button
          onClick={goToNext}
          disabled={currentLineIndex === audioUrls.length - 1}
          className="w-10 h-10 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-400 disabled:opacity-30 hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-95 transition-all duration-150"
          aria-label="Next line"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 18l8.5-6L6 6v12zm2-8.14L11.03 12 8 14.14V9.86zM16 6h2v12h-2z" />
          </svg>
        </button>
      </div>

      <div className="flex justify-center gap-1 mb-4 flex-wrap">
        {audioUrls.map((_, i) => (
          <button
            key={i}
            onClick={() => loadLine(i, isPlaying)}
            className={`h-1.5 rounded-full transition-all duration-200 ${
              i === currentLineIndex
                ? 'w-4 bg-indigo-500'
                : 'w-1.5 bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600'
            }`}
            aria-label={`Go to line ${i + 1}`}
          />
        ))}
      </div>

      <button
        onClick={() => setShowTranscript(!showTranscript)}
        className="mt-2 text-sm text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 font-medium transition-colors duration-150"
      >
        {showTranscript ? 'Hide transcript' : 'Show transcript'}
      </button>

      {showTranscript && (
        <div className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-700 border-t border-zinc-100 dark:border-zinc-700">
          {transcriptLines.map((line, index) => (
            <button
              key={index}
              onClick={() => loadLine(index, isPlaying)}
              className={`w-full p-4 flex items-start gap-4 text-left transition-colors duration-150 ${
                index === currentLineIndex
                  ? line.speaker === 'A'
                    ? 'bg-sky-50 dark:bg-sky-900/30 border-l-4 border-indigo-500'
                    : 'bg-violet-50 dark:bg-violet-900/30 border-l-4 border-indigo-500'
                  : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  line.speaker === 'A' ? 'bg-sky-200 dark:bg-sky-900/50' : 'bg-violet-200 dark:bg-violet-900/50'
                }`}
              >
                <span
                  className={`text-xs font-semibold ${
                    line.speaker === 'A' ? 'text-sky-700' : 'text-violet-700'
                  }`}
                >
                  {line.speaker}
                </span>
              </div>
              <p
                className={`text-2xl font-medium leading-relaxed ${
                  index === currentLineIndex ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-700 dark:text-zinc-300'
                }`}
              >
                {line.text}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
