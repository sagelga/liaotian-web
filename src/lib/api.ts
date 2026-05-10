const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787';

interface RequestOptions {
  headers?: Record<string, string>;
}

function toCamelCase(str: string): string {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}

function transformKeys<T>(obj: unknown): T {
  if (obj === null || obj === undefined) return obj as T;
  if (Array.isArray(obj)) return obj.map(transformKeys) as T;
  if (typeof obj === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      result[toCamelCase(key)] = transformKeys(value);
    }
    return result as T;
  }
  return obj as T;
}

async function get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });
    if (response.status === 401) {
      window.location.href = '/';
      throw new Error('Please sign in to continue.');
    }
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: response.statusText }));
      throw new Error(error.message || `Request failed (${response.status})`);
    }
    return transformKeys<T>(await response.json());
  } catch (err) {
    if (err instanceof TypeError && err.message.includes('fetch')) {
      throw new Error('Network error. Please check your connection.');
    }
    throw err;
  }
}

async function post<T>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (response.status === 401) {
      window.location.href = '/';
      throw new Error('Please sign in to continue.');
    }
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: response.statusText }));
      throw new Error(error.message || `Request failed (${response.status})`);
    }
    return transformKeys<T>(await response.json());
  } catch (err) {
    if (err instanceof TypeError && err.message.includes('fetch')) {
      throw new Error('Network error. Please check your connection.');
    }
    throw err;
  }
}

function toSnakeCase(str: string): string {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

function toSnakeCaseKeys(obj: unknown): unknown {
  if (obj === null || obj === undefined) return obj;
  if (Array.isArray(obj)) return obj.map(toSnakeCaseKeys);
  if (typeof obj === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      result[toSnakeCase(key)] = toSnakeCaseKeys(value);
    }
    return result;
  }
  return obj;
}

export interface User {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  worldLevel: 'A' | 'B' | 'C';
  xpTotal: number;
  assessmentTakenAt: number | null;
  createdAt: number;
  isVip: boolean;
  vipExpiresAt: number | null;
  vipTier: 'monthly' | 'quarterly' | 'annual' | null;
}

export interface Question {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface Lesson {
  id: string;
  worldLevel: 'A' | 'B' | 'C';
  orderIndex: number;
  topicName: string;
  scenarioPrompt: string;
  conversationScript: { lines: { speaker: 'A' | 'B'; text: string }[] } | null;
  audioUrls: string[] | null;
  questions: Question[];
  referenceSummary: string | null;
  generationProgress?: GenerationProgress;
}

export interface GenerationProgress {
  status: 'generating_script' | 'generating_audio' | 'ready' | 'complete';
  current?: number;
  total?: number;
  message?: string;
}

export interface UserProgress {
  id: string;
  userId: string;
  lessonId: string;
  isCompleted: boolean;
  mcScore: number;
  summaryScore: number;
  xpEarned: number;
  summaryText: string | null;
  aiFeedback: string | null;
  completedAt: number | null;
}

export interface VocabularyQuestion {
  id: string;
  chineseWord: string;
  englishMeaning: string;
  wrongAnswers: string[];
}

export interface PathLesson {
  id: string;
  topicName: string;
  orderIndex: number;
  isCompleted: boolean;
  isUnlocked: boolean;
}

export interface UserPathResponse {
  lessons: PathLesson[];
  currentWorld: 'A' | 'B' | 'C';
  xpTotal: number;
  xpForNextWorld: number | null;
}

export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  worldLevel: 'A' | 'B' | 'C';
  xpTotal: number;
  xpForNextWorld: number | null;
  isCurrentUser: boolean;
}

export interface LeaderboardResponse {
  entries: LeaderboardEntry[];
  currentUserRank: number | null;
}

export interface LessonSubmitResponse {
  mcScore: number;
  summaryScore: number;
  totalXp: number;
  xpEarned: number;
  aiFeedback: string;
  isCompleted: boolean;
  worldUnlocked?: 'B' | 'C';
}

export interface AssessmentQuestion {
  id: string;
  chineseWord: string;
  options: string[];
  difficulty: number;
}

export interface AssessmentAnswer {
  questionId: string;
  answerIndex: number | null;
  isCorrect: boolean;
  difficulty: number;
}

export interface AssessmentSessionResponse {
  sessionId: string;
  currentDifficulty: number;
  totalQuestions: number;
  currentQuestionIndex: number;
  answers: AssessmentAnswer[];
  isComplete: boolean;
}

export interface AssessmentAnswerResponse {
  correct: boolean;
  correctAnswer: number;
  isComplete: false;
  currentDifficulty: number;
  nextQuestion: AssessmentQuestion;
}

export interface AssessmentCompleteResponse {
  isComplete: true;
  totalAnswered: number;
}

export interface AssessmentStartResponse {
  sessionId: string;
  currentDifficulty: number;
  totalQuestions: number;
  firstQuestion: AssessmentQuestion;
}

export interface AssessmentError {
  code: 'SESSION_NOT_FOUND' | 'SESSION_COMPLETED' | 'ALREADY_COMPLETED_THIS_SESSION' | 'INVALID_QUESTION' | 'RETRY_BLOCKED' | 'NETWORK_ERROR';
  message: string;
  retryAfter?: number;
}

export interface AssessmentSubmitResponse {
  worldLevel: 'A' | 'B' | 'C';
  averageDifficulty: number;
  difficultyBreakdown: {
    easy: number;
    medium: number;
    hard: number;
  };
}

export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  avatarUrl: string | null;
  worldLevel: 'A' | 'B' | 'C';
  xpTotal: number;
}

export interface LeaderboardResponse {
  entries: LeaderboardEntry[];
  userRank?: {
    rank: number;
    xpTotal: number;
  };
}

export const user = {
  me: () => get<User>('/api/user/me'),
  path: () => get<UserPathResponse>('/api/user/path'),
  leaderboard: () => get<LeaderboardResponse>('/api/leaderboard'),
};

export const assessment = {
  getSession: () => get<AssessmentSessionResponse>('/api/assessment/session'),

  start: () => post<AssessmentStartResponse>('/api/assessment/start'),

  answer: (data: {
    questionId: string;
    answerIndex: number;
    idempotencyKey: string;
  }) => post<AssessmentAnswerResponse | AssessmentCompleteResponse>(
    '/api/assessment/answer',
    toSnakeCaseKeys(data)
  ),

  submit: () => post<AssessmentSubmitResponse>('/api/assessment/submit'),
};

export const lessons = {
  get: (id: string) => get<Lesson>(`/api/lessons/${id}`),
  submit: (id: string, data: { answers: number[]; summary: string }) =>
    post<LessonSubmitResponse>(`/api/lessons/${id}/submit`, toSnakeCaseKeys({
      lessonId: id,
      answers: data.answers,
      summaryText: data.summary,
    })),
  submitMcAnswer: (id: string, questionIndex: number, selectedAnswer: number) =>
    post<WrongAnswerPenaltyResponse>(`/api/lessons/${id}/mc-answer`, {
      questionIndex,
      selectedAnswer,
    }),
};

export interface EnergyStatus {
  energyBalance: number;
  pointsBalance: number;
  energyCap: number;
  pointsCap: number;
  isVip: boolean;
  dailyLoginAvailable: boolean;
  lastLoginRewardAt: number | null;
  dailyTasksCompleted: number;
  dailyTaskSlots: number;
  newLessonCost: number;
  reviewCost: number;
}

export interface DailyTask {
  type: string;
  title: string;
  description: string;
  pointsReward: number;
  completed: boolean;
  completedAt: number | null;
}

export interface DailyTasksResponse {
  tasks: DailyTask[];
  slotsUsed: number;
  slotsTotal: number;
}

export interface DailyLoginClaimResponse {
  energyGained: number;
  newEnergyBalance: number;
}

export interface TaskCompleteResponse {
  pointsGained: number;
  newPointsBalance: number;
  energyConverted: number;
  newEnergyBalance: number;
}

export interface WrongAnswerPenaltyResponse {
  isCorrect: boolean;
  energyDeducted: number;
  newEnergyBalance: number | null;
}

export const energy = {
  getStatus: () => get<EnergyStatus>('/api/energy'),
  claimDailyLogin: () => post<DailyLoginClaimResponse>('/api/energy/claim-daily-login'),
};

export const tasks = {
  getDaily: () => get<DailyTasksResponse>('/api/tasks/daily'),
  complete: (taskType: string) => post<TaskCompleteResponse>(`/api/tasks/complete/${taskType}`),
};
