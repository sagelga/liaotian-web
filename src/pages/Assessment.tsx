import { useState } from "react";

const mockQuestion = {
  chineseWord: "学习",
  options: ["Study/Learn", "Work", "Rest", "Play"],
};

export default function Assessment() {
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [totalQuestions] = useState(20);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [assignedWorld] = useState<"A" | "B" | "C">("B");

  const progress = (currentQuestion / totalQuestions) * 100;

  const handleAnswer = (answer: string) => {
    setSelectedAnswer(answer);
    setTimeout(() => {
      if (currentQuestion < totalQuestions) {
        setCurrentQuestion((prev) => prev + 1);
        setSelectedAnswer(null);
      } else {
        setIsComplete(true);
      }
    }, 800);
  };

  const worldColors = {
    A: "bg-emerald-500",
    B: "bg-sky-500",
    C: "bg-violet-500",
  };

  const worldBadgeColors = {
    A: "bg-emerald-100 text-emerald-700 border-emerald-200",
    B: "bg-sky-100 text-sky-700 border-sky-200",
    C: "bg-violet-100 text-violet-700 border-violet-200",
  };

  if (isComplete) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center px-4 md:px-6">
        <div className="max-w-md w-full text-center animate-fade-in">
          <div className={`w-16 h-16 ${worldColors[assignedWorld]} rounded-full flex items-center justify-center mx-auto mb-6`}>
            <span className="text-white font-bold text-2xl">W{assignedWorld}</span>
          </div>

          <h2 className="text-2xl font-bold text-zinc-900 mb-2">Assessment Complete!</h2>
          <p className="text-zinc-500 mb-6">
            You've been placed in World {assignedWorld}
          </p>

          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${worldBadgeColors[assignedWorld]} mb-8`}>
            <span className="text-xs font-semibold uppercase tracking-wide">
              World {assignedWorld} {assignedWorld === "A" ? "(Beginner)" : assignedWorld === "B" ? "(Intermediate)" : "(Advanced)"}
            </span>
          </div>

          <button
            onClick={() => alert("Go to dashboard")}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl px-5 py-3 text-base shadow-sm hover:shadow-md transition-all duration-150 active:scale-[0.98]"
          >
            Go to Your Lessons
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      <div className="h-1 bg-zinc-200 rounded-full">
        <div
          className="h-full bg-indigo-500 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex-1 flex items-center justify-center px-4 md:px-6 py-8">
        <div className="max-w-md w-full">
          <p className="text-sm font-medium text-zinc-400 uppercase tracking-widest text-center mb-4">
            Question {currentQuestion} of {totalQuestions}
          </p>

          <div className="bg-white rounded-3xl shadow-elevated p-8 border border-zinc-100">
            <div className="text-center mb-8">
              <p className="text-7xl font-bold tracking-tight text-zinc-900 py-8 font-chinese">
                {mockQuestion.chineseWord}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {mockQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswer(option)}
                  disabled={selectedAnswer !== null}
                  className={`
                    p-4 rounded-xl border-2 text-left font-medium text-base leading-snug
                    transition-all duration-150 min-h-[60px]
                    ${selectedAnswer === null
                      ? "bg-white border-zinc-200 hover:border-indigo-300 hover:bg-indigo-50/50 cursor-pointer"
                      : selectedAnswer === option
                        ? option === "Study/Learn"
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                          : "border-red-400 bg-red-50 text-red-900"
                        : option === "Study/Learn"
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                          : "border-zinc-200 opacity-50"
                    }
                  `}
                >
                  <span className="text-lg font-medium">{option}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
