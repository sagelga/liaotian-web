import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { assessment, type AssessmentQuestion, type AssessmentSessionResponse, type AssessmentSubmitResponse } from "../lib/api";
import { useToast } from "../components/Toast";

interface QuizState {
  sessionId: string | null;
  currentQuestionIndex: number;
  currentQuestion: AssessmentQuestion | null;
  answers: { questionId: string; answerIndex: number | null; isCorrect: boolean; difficulty: number }[];
  currentDifficulty: number;
  isComplete: boolean;
  showingFeedback: boolean;
  lastAnswerCorrect: boolean | null;
  lastCorrectAnswer: number | null;
}

type PageState = "loading" | "onboarding" | "start" | "resume" | "quiz" | "complete" | "blocked";

const TOTAL_QUESTIONS = 20;
const FEEDBACK_DURATION = 1200;

const difficultyLabels: Record<number, { label: string; level: string }> = {
  1: { label: "Beginner", level: "Level 1 of 6" },
  2: { label: "Beginner", level: "Level 2 of 6" },
  3: { label: "Elementary", level: "Level 3 of 6" },
  4: { label: "Elementary", level: "Level 4 of 6" },
  5: { label: "Pre-Intermediate", level: "Level 5 of 6" },
  6: { label: "Pre-Intermediate", level: "Level 6 of 6" },
};

const worldColors = {
  A: { bg: "bg-emerald-500", text: "text-emerald-600", bgLight: "bg-emerald-100", borderLight: "border-emerald-200" },
  B: { bg: "bg-sky-500", text: "text-sky-600", bgLight: "bg-sky-100", borderLight: "border-sky-200" },
  C: { bg: "bg-violet-500", text: "text-violet-600", bgLight: "bg-violet-100", borderLight: "border-violet-200" },
};

export default function Assessment() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [pageState, setPageState] = useState<PageState>("loading");
  const [quizState, setQuizState] = useState<QuizState>({
    sessionId: null,
    currentQuestionIndex: 0,
    currentQuestion: null,
    answers: [],
    currentDifficulty: 2,
    isComplete: false,
    showingFeedback: false,
    lastAnswerCorrect: null,
    lastCorrectAnswer: null,
  });
  const [submitResult, setSubmitResult] = useState<AssessmentSubmitResponse | null>(null);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const firstButtonRef = useRef<HTMLButtonElement>(null);
  const questionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);

    const stored = localStorage.getItem("assessmentAutoAdvance");
    if (stored !== null) setAutoAdvance(stored === "true");

    const hasSeenOnboarding = localStorage.getItem("assessmentOnboardingSeen");
    if (!hasSeenOnboarding) {
      setShowOnboarding(true);
    }

    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    assessment.getSession()
      .then((session: AssessmentSessionResponse) => {
        if (session.isComplete) {
          setPageState("start");
        } else if (session.answers.length > 0) {
          setQuizState({
            sessionId: session.sessionId,
            currentQuestionIndex: session.currentQuestionIndex,
            currentQuestion: null,
            answers: session.answers,
            currentDifficulty: session.currentDifficulty,
            isComplete: false,
            showingFeedback: false,
            lastAnswerCorrect: null,
            lastCorrectAnswer: null,
          });
          setPageState("resume");
        } else {
          setPageState("start");
        }
      })
      .catch((err) => {
        showToast('error', err.message || 'Failed to load session. Please try again.');
        setPageState("start");
      })
  }, []);

  useEffect(() => {
    if (pageState !== "quiz") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (quizState.showingFeedback) return;

      if (e.key >= "1" && e.key <= "4") {
        const index = parseInt(e.key) - 1;
        if (quizState.currentQuestion && index < quizState.currentQuestion.options.length) {
          handleAnswer(index);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pageState, quizState]);

  const startAssessment = useCallback(async () => {
    try {
      const response = await assessment.start();
      setQuizState({
        sessionId: response.sessionId,
        currentQuestionIndex: 0,
        currentQuestion: response.firstQuestion,
        answers: [],
        currentDifficulty: response.currentDifficulty,
        isComplete: false,
        showingFeedback: false,
        lastAnswerCorrect: null,
        lastCorrectAnswer: null,
      });
      setPageState("quiz");
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to start assessment. Please try again.');
      setPageState("start");
    }
  }, [showToast]);

  const resumeQuiz = useCallback(async () => {
    try {
      const response = await assessment.start();
      setQuizState(prev => ({
        ...prev,
        sessionId: response.sessionId,
        currentQuestion: response.firstQuestion,
        currentDifficulty: response.currentDifficulty,
        currentQuestionIndex: prev.answers.length,
      }));
      setPageState("quiz");
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to resume assessment. Please try again.');
      setPageState("start");
    }
  }, [showToast]);

  const handleAnswer = useCallback(async (answerIndex: number) => {
    if (!quizState.currentQuestion || quizState.showingFeedback || !quizState.sessionId) return;

    const questionId = quizState.currentQuestion.id;
    const idempotencyKey = `${quizState.sessionId}:${quizState.currentQuestionIndex}`;

    setQuizState(prev => ({ ...prev, showingFeedback: true }));

    let response;
    try {
      response = await assessment.answer({ questionId, answerIndex, idempotencyKey });
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to submit answer. Please try again.');
      setQuizState(prev => ({ ...prev, showingFeedback: false }));
      return;
    }

    const correct = 'correct' in response ? response.correct : false;
    const correctAnswer = 'correctAnswer' in response ? response.correctAnswer : 0;

    setQuizState(prev => ({
      ...prev,
      lastAnswerCorrect: correct,
      lastCorrectAnswer: correctAnswer,
    }));

    const waitTime = autoAdvance || reducedMotion ? FEEDBACK_DURATION : 0;

    if (waitTime > 0) {
      await new Promise(r => setTimeout(r, waitTime));
    }

    if ('isComplete' in response && response.isComplete) {
      submitAssessment();
    } else {
      setQuizState(prev => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1,
        currentQuestion: 'nextQuestion' in response ? response.nextQuestion : null,
        currentDifficulty: 'currentDifficulty' in response ? response.currentDifficulty : prev.currentDifficulty,
        answers: [...prev.answers, { questionId, answerIndex, isCorrect: correct, difficulty: prev.currentDifficulty }],
        showingFeedback: false,
      }));
    }
  }, [quizState.currentQuestion, quizState.showingFeedback, quizState.sessionId, quizState.currentQuestionIndex, autoAdvance, reducedMotion, showToast]);

  const submitAssessment = useCallback(async () => {
    try {
      const result = await assessment.submit();
      setSubmitResult(result);
      setQuizState(prev => ({ ...prev, isComplete: true }));
      setPageState("complete");
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to submit assessment. Please try again.');
      setPageState("start");
    }
  }, [showToast]);

  const toggleAutoAdvance = useCallback(() => {
    const newValue = !autoAdvance;
    setAutoAdvance(newValue);
    localStorage.setItem("assessmentAutoAdvance", String(newValue));
  }, [autoAdvance]);

  const dismissOnboarding = () => {
    setShowOnboarding(false);
    localStorage.setItem("assessmentOnboardingSeen", "true");
  };

  const difficultyHistory = quizState.answers.map(a => a.difficulty);

  if (showOnboarding && pageState === "start") {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-3">Adaptive Assessment</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mb-8 leading-relaxed">
            This quiz finds your perfect starting level. The questions adapt to your responses — answer correctly and they get harder, wrong answers make them easier.
          </p>

          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-700 p-4 mb-8 text-left">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">1</span>
                </div>
                <div>
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">20 Vocabulary Questions</p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">See a Chinese word, choose the English meaning</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">2</span>
                </div>
                <div>
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">Adaptive Difficulty</p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">Questions adjust based on your performance</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">3</span>
                </div>
                <div>
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">3-5 Minutes</p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">Takes about 3-5 minutes to complete</p>
                </div>
              </div>
            </div>
          </div>

          <div className="text-xs text-zinc-400 dark:text-zinc-500 mb-4">
            <span className="inline-flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Press 1-4 to select answers, <span lang="zh">难度会根据你的表现自动调整</span>
            </span>
          </div>

          <button
            onClick={dismissOnboarding}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl px-6 py-4 text-base shadow-sm hover:shadow-md transition-all duration-150 active:scale-[0.98]"
          >
            Got it, let's start!
          </button>
        </div>
      </div>
    );
  }

  if (pageState === "loading") {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-200 dark:border-indigo-800 border-t-indigo-600 rounded-full animate-spin mb-4" />
        <p className="text-zinc-500 dark:text-zinc-400 text-sm">Finding your perfect level...</p>
      </div>
    );
  }

  if (pageState === "start") {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-3">Chinese Assessment</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mb-8 leading-relaxed">
            Let's find your perfect starting level. Answer 20 vocabulary questions, and we'll place you in World A, B, or C.
          </p>
          <button
            onClick={startAssessment}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl px-6 py-4 text-base shadow-sm hover:shadow-md transition-all duration-150 active:scale-[0.98]"
          >
            Begin Assessment
          </button>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-4">Takes about 3-5 minutes</p>
        </div>
      </div>
    );
  }

  if (pageState === "resume") {
    const answered = quizState.answers.length;
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/50 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-3">Welcome Back!</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mb-2">
            You've answered <span className="font-semibold text-zinc-700 dark:text-zinc-300">{answered}</span> of {TOTAL_QUESTIONS} questions.
          </p>
          <p className="text-zinc-500 dark:text-zinc-400 mb-8">Continue where you left off?</p>
          <div className="space-y-3">
            <button
              onClick={resumeQuiz}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl px-6 py-4 text-base shadow-sm hover:shadow-md transition-all duration-150 active:scale-[0.98]"
            >
              Resume Assessment
            </button>
            <button
              onClick={startAssessment}
              className="w-full bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-semibold rounded-xl px-6 py-4 text-base border border-zinc-200 dark:border-zinc-700 transition-all duration-150 active:scale-[0.98]"
            >
              Start Fresh
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (pageState === "complete" && submitResult) {
    const world = submitResult.worldLevel;
    const colors = worldColors[world];
    const avgDiff = submitResult.averageDifficulty;
    const difficultyText = avgDiff <= 2.5 ? "Beginner" : avgDiff <= 4.0 ? "Intermediate" : "Advanced";
    const breakdown = submitResult.difficultyBreakdown;

    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div
            className={`w-24 h-24 ${colors.bg} rounded-full flex items-center justify-center mx-auto mb-6 ${reducedMotion ? '' : 'animate-scale-in'}`}
            style={reducedMotion ? {} : { animation: "scaleIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)" }}
          >
            <span className="text-white font-bold text-4xl">W{world}</span>
          </div>

          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">Assessment Complete!</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mb-6">
            Your score: <span className="font-semibold text-zinc-700 dark:text-zinc-300">{avgDiff.toFixed(1)}</span> — {difficultyText}
          </p>

          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-semibold uppercase tracking-wide ${colors.bgLight} ${colors.text} ${colors.borderLight} mb-8`}>
            <span className="text-sm font-semibold uppercase tracking-wide">
              World {world} {world === "A" ? "(Beginner)" : world === "B" ? "(Intermediate)" : "(Advanced)"}
            </span>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-700 p-4 mb-8 text-left">
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Question Breakdown</p>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-emerald-50 dark:bg-emerald-900/40 rounded-lg p-2">
                <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{breakdown.easy}</p>
                <p className="text-xs text-emerald-600 dark:text-emerald-500">Easy</p>
              </div>
              <div className="bg-amber-50 dark:bg-amber-900/40 rounded-lg p-2">
                <p className="text-xl font-bold text-amber-600 dark:text-amber-400">{breakdown.medium}</p>
                <p className="text-xs text-amber-600 dark:text-amber-500">Medium</p>
              </div>
              <div className="bg-red-50 dark:bg-red-900/40 rounded-lg p-2">
                <p className="text-xl font-bold text-red-600 dark:text-red-400">{breakdown.hard}</p>
                <p className="text-xs text-red-600 dark:text-red-500">Hard</p>
              </div>
            </div>
          </div>

          <button
            onClick={() => navigate("/dashboard")}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl px-6 py-4 text-base shadow-sm hover:shadow-md transition-all duration-150 active:scale-[0.98]"
          >
            Start Learning
          </button>
        </div>

        <style>{`
          @keyframes scaleIn {
            0% { transform: scale(0); opacity: 0; }
            100% { transform: scale(1); opacity: 1; }
          }
        `}</style>
      </div>
    );
  }

  if (pageState === "quiz" && quizState.currentQuestion) {
    const question = quizState.currentQuestion;
    const progress = ((quizState.currentQuestionIndex) / TOTAL_QUESTIONS) * 100;
    const difficultyInfo = difficultyLabels[quizState.currentDifficulty] || difficultyLabels[2];
    const feedback = quizState.showingFeedback && quizState.lastAnswerCorrect !== null;

    return (
      <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col">
        <div className="px-4 pt-4">
          <div className="h-1 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden relative">
            <div
              className="absolute inset-y-0 left-0 bg-indigo-500 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between items-center mt-2">
            <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500">
              Question {quizState.currentQuestionIndex + 1} of {TOTAL_QUESTIONS}
            </p>
            <div className="flex items-center gap-2">
              {difficultyHistory.length > 0 && (
                <div className="flex items-center gap-1" title="Difficulty history">
                  {difficultyHistory.slice(-8).map((d, i) => (
                    <div
                      key={i}
                      className={`w-1.5 h-1.5 rounded-full ${
                        d <= 2 ? 'bg-emerald-400' : d <= 4 ? 'bg-amber-400' : 'bg-red-400'
                      }`}
                    />
                  ))}
                </div>
              )}
              <button
                onClick={toggleAutoAdvance}
                className="text-xs text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300 flex items-center gap-1"
              >
                {autoAdvance ? (
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v4.586l-1.293-1.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V7z" /></svg>
                ) : (
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 110-20 8 8 0 010 20zm0 2a10 10 0 110-20 10 10 0 010 20zm0-4a1 1 0 00-1 1v4.586l-1.293-1.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 15.586V15a1 1 0 00-1-1z" /></svg>
                )}
                {autoAdvance ? "Auto" : "Manual"}
              </button>
            </div>
          </div>
          <div className="flex justify-center gap-1 mt-1">
            {[5, 10, 15].map(milestone => (
              <div
                key={milestone}
                className={`w-1.5 h-1.5 rounded-full transition-colors ${
                  quizState.currentQuestionIndex >= milestone ? "bg-indigo-500" : "bg-zinc-300 dark:bg-zinc-700"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center px-4 py-6">
          <div className="max-w-md w-full" ref={questionRef}>
            <div className="text-center mb-4">
              <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
                {difficultyInfo.level} — {difficultyInfo.label}
              </p>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-elevated p-6 md:p-8 border border-zinc-100 dark:border-zinc-800 mb-4">
              <div className="text-center mb-6">
                <p className="text-6xl md:text-7xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 py-4 font-chinese">
                  <span lang="zh">{question.chineseWord}</span>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {question.options.map((option, index) => {
                  const showCorrect = feedback && index === quizState.lastCorrectAnswer;

                  return (
                    <button
                      key={index}
                      ref={index === 0 ? firstButtonRef : undefined}
                      onClick={() => !feedback && handleAnswer(index)}
                      disabled={feedback}
                      className={`
                        p-4 rounded-xl border-2 text-left font-medium text-base leading-snug
                        transition-all duration-150 min-h-[56px] sm:min-h-[64px]
                        flex items-center gap-3
                        ${feedback
                          ? showCorrect
                            ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/40 text-emerald-900 dark:text-emerald-200"
                            : index === quizState.lastCorrectAnswer
                              ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/40 text-emerald-900 dark:text-emerald-200"
                              : "border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 opacity-60"
                          : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 hover:border-indigo-300 dark:hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 cursor-pointer"
                        }
                      `}
                    >
                      <span className={`
                        w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center flex-shrink-0
                        ${feedback ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400' : 'text-zinc-500 dark:text-zinc-400'}
                      `}>
                        {index + 1}
                      </span>
                      <span className="text-base md:text-lg font-medium">{option}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 text-center text-xs text-zinc-400 dark:text-zinc-500">
                Press <kbd className="px-1.5 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded text-zinc-600 dark:text-zinc-400 font-mono">1</kbd>-<kbd className="px-1.5 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded text-zinc-600 dark:text-zinc-400 font-mono">4</kbd> to answer
              </div>
            </div>

            {feedback && (
              <div
                ref={feedbackRef}
                className={`fixed inset-0 flex items-end md:items-center justify-center pointer-events-none px-4 pb-4 md:pb-0`}
              >
                <div
                  className={`rounded-2xl p-4 md:p-6 text-center max-w-sm w-full pointer-events-auto ${
                    quizState.lastAnswerCorrect ? "bg-emerald-500 text-white" : "bg-red-500 text-white"
                  }`}
                  role="status"
                  aria-live="polite"
                >
                  <div className="flex items-center justify-center gap-2 mb-1">
                    {quizState.lastAnswerCorrect ? (
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                    <span className="font-semibold text-lg">
                      {quizState.lastAnswerCorrect ? "Correct!" : "Wrong"}
                    </span>
                  </div>
                  {!quizState.lastAnswerCorrect && quizState.lastCorrectAnswer !== null && (
                    <p className="text-sm text-white/90">
                      The answer was: {question.options[quizState.lastCorrectAnswer]}
                    </p>
                  )}
                  {quizState.currentQuestionIndex >= 5 && (
                    <p className="text-xs text-white/80 mt-2">
                      {quizState.currentDifficulty > (quizState.answers[quizState.answers.length - 1]?.difficulty || 2)
                        ? "Getting harder!"
                        : "Getting easier!"}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    );
  }

  return null;
}