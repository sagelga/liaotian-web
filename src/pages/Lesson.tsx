import { useState } from "react";

const mockLesson = {
  id: "1",
  topic: "Greetings and introductions",
  isAudioLoaded: true,
  isPlaying: false,
  currentTime: 0,
  duration: 45,
  transcriptLines: [
    { speaker: "A", text: "你好，我叫李明。你叫什么名字？" },
    { speaker: "B", text: "你好，李明。我叫王小红。很高兴认识你。" },
    { speaker: "A", text: "我也很高兴认识你。你是从哪里来的？" },
    { speaker: "B", text: "我从北京来的。你呢？" },
  ],
  questions: [
    {
      id: "q1",
      question: "What is the speakers' conversation about?",
      options: ["Ordering food", "Introducing themselves", "Asking for directions", "Shopping"],
    },
    {
      id: "q2",
      question: "Where is the second speaker from?",
      options: ["Shanghai", "Beijing", "Guangzhou", "Shenzhen"],
    },
  ],
};

export default function Lesson() {
  const [showTranscript, setShowTranscript] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [summaryText, setSummaryText] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="sticky top-0 bg-white border-b border-zinc-100 z-20">
        <div className="max-w-2xl mx-auto px-4 md:px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => alert("Go back to dashboard")}
              className="p-2 rounded-full hover:bg-zinc-100 transition-colors duration-150"
            >
              <svg className="w-5 h-5 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-lg font-semibold text-zinc-900 truncate">
              {mockLesson.topic}
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 md:px-6 py-6 space-y-6">
        <div className="bg-white rounded-3xl shadow-card p-6 border border-zinc-100">
          <div className="flex items-center justify-center gap-4 mb-6">
            <button
              onClick={handlePlayPause}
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
          </div>

          <div className="mb-4">
            <div className="h-1.5 bg-zinc-200 rounded-full cursor-pointer">
              <div
                className="h-full bg-indigo-500 rounded-full transition-all duration-150"
                style={{ width: `${(mockLesson.currentTime / mockLesson.duration) * 100}%` }}
              />
            </div>
          </div>

          <div className="flex justify-between text-sm text-zinc-500 font-mono tabular-nums">
            <span>{formatTime(mockLesson.currentTime)}</span>
            <span>{formatTime(mockLesson.duration)}</span>
          </div>

          {mockLesson.isAudioLoaded && (
            <button
              onClick={() => setShowTranscript(!showTranscript)}
              className="mt-4 text-sm text-indigo-600 hover:text-indigo-700 font-medium transition-colors duration-150"
            >
              {showTranscript ? "Hide transcript" : "Show transcript"}
            </button>
          )}
        </div>

        {showTranscript && (
          <div className="bg-white rounded-2xl shadow-card border border-zinc-100 overflow-hidden animate-fade-in">
            <div className="divide-y divide-zinc-100">
              {mockLesson.transcriptLines.map((line, index) => (
                <div
                  key={index}
                  className={`p-4 flex items-start gap-4 ${
                    line.speaker === "A" ? "bg-sky-50" : "bg-violet-50"
                  } ${index === 0 ? "border-l-4 border-indigo-500" : ""}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    line.speaker === "A" ? "bg-sky-200" : "bg-violet-200"
                  }`}>
                    <span className={`text-xs font-semibold ${line.speaker === "A" ? "text-sky-700" : "text-violet-700"}`}>
                      {line.speaker}
                    </span>
                  </div>
                  <p className="text-2xl font-medium leading-relaxed text-zinc-900">
                    {line.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-zinc-900">Comprehension Questions</h2>

          {mockLesson.questions.map((q, qIndex) => (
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
                    onClick={() => setSelectedAnswers({ ...selectedAnswers, [q.id]: option })}
                    className={`
                      w-full p-4 rounded-xl border-2 text-left font-medium text-base leading-snug
                      transition-all duration-150
                      ${selectedAnswers[q.id] === option
                        ? "border-indigo-500 bg-indigo-50 text-indigo-900"
                        : "border-zinc-200 hover:border-indigo-300 hover:bg-indigo-50/50"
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
          onClick={() => setIsSubmitted(true)}
          disabled={isSubmitted}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-zinc-300 text-white font-semibold rounded-xl px-5 py-3 text-base shadow-sm hover:shadow-md transition-all duration-150 active:scale-[0.98]"
        >
          {isSubmitted ? "Submitted" : "Submit Lesson"}
        </button>
      </main>
    </div>
  );
}
