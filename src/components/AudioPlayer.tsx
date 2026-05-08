import { useState, useRef, useEffect, useCallback } from 'react'

interface TranscriptLine {
  speaker: 'A' | 'B'
  text: string
}

interface AudioPlayerProps {
  audioUrl: string
  transcriptLines: TranscriptLine[]
  onEnded?: () => void
}

export default function AudioPlayer({ audioUrl, transcriptLines, onEnded }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentLineIndex, setCurrentLineIndex] = useState(-1)
  const [showTranscript, setShowTranscript] = useState(false)

  const lineDurations = useRef<number[]>([])
  const lineStartTimes = useRef<number[]>([])

  useEffect(() => {
    if (transcriptLines.length > 0 && duration > 0) {
      const totalDuration = duration
      const avgLineDuration = totalDuration / transcriptLines.length
      lineDurations.current = transcriptLines.map(() => avgLineDuration)
      lineStartTimes.current = transcriptLines.map((_, i) => i * avgLineDuration)
    }
  }, [transcriptLines, duration])

  const findCurrentLine = useCallback((time: number): number => {
    for (let i = lineStartTimes.current.length - 1; i >= 0; i--) {
      if (time >= lineStartTimes.current[i]) {
        return i
      }
    }
    return 0
  }, [])

  const handleTimeUpdate = useCallback(() => {
    if (audioRef.current) {
      const time = audioRef.current.currentTime
      setCurrentTime(time)
      const lineIndex = findCurrentLine(time)
      setCurrentLineIndex(lineIndex)
    }
  }, [findCurrentLine])

  const handleLoadedMetadata = useCallback(() => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration)
      setIsLoading(false)
    }
  }, [])

  const handleEnded = useCallback(() => {
    setIsPlaying(false)
    setCurrentLineIndex(-1)
    if (onEnded) {
      onEnded()
    }
  }, [onEnded])

  const handleError = useCallback(() => {
    setError('Failed to load audio')
    setIsLoading(false)
  }, [])

  const togglePlayPause = useCallback(() => {
    if (!audioRef.current) return

    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play()
    }
    setIsPlaying(!isPlaying)
  }, [isPlaying])

  const handleProgressClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current || !audioRef.current) return

    const rect = progressRef.current.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const percentage = clickX / rect.width
    const newTime = percentage * duration
    audioRef.current.currentTime = newTime
    setCurrentTime(newTime)
  }, [duration])

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <div className="bg-white rounded-3xl shadow-card p-6 border border-zinc-100 dark:bg-zinc-900 dark:border-zinc-800">
      <audio
        ref={audioRef}
        src={audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        onError={handleError}
        preload="metadata"
      />

      <div className="flex items-center justify-center gap-4 mb-6">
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
              setIsLoading(true)
              if (audioRef.current) {
                audioRef.current.load()
              }
            }}
            className="w-14 h-14 rounded-full bg-red-100 hover:bg-red-200 dark:bg-red-900/50 dark:hover:bg-red-900 flex items-center justify-center"
          >
            <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        ) : (
          <button
            onClick={togglePlayPause}
            className="w-14 h-14 rounded-full bg-indigo-600 hover:bg-indigo-700 flex items-center justify-center shadow-md active:scale-95 transition-all duration-150"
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
      </div>

      <div
        ref={progressRef}
        onClick={handleProgressClick}
        className="mb-4 h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-full cursor-pointer"
      >
        <div
          className="h-full bg-indigo-500 rounded-full transition-all duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex justify-between text-sm text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(duration)}</span>
      </div>

      <button
        onClick={() => setShowTranscript(!showTranscript)}
        className="mt-4 text-sm text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 font-medium transition-colors duration-150"
      >
        {showTranscript ? 'Hide transcript' : 'Show transcript'}
      </button>

      {showTranscript && (
        <div className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-700 border-t border-zinc-100 dark:border-zinc-700">
          {transcriptLines.map((line, index) => (
            <div
              key={index}
              className={`p-4 flex items-start gap-4 transition-colors duration-150 ${
                index === currentLineIndex
                  ? line.speaker === 'A'
                    ? 'bg-sky-50 dark:bg-sky-900/30 border-l-4 border-indigo-500'
                    : 'bg-violet-50 dark:bg-violet-900/30 border-l-4 border-indigo-500'
                  : ''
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
            </div>
          ))}
        </div>
      )}
    </div>
  )
}