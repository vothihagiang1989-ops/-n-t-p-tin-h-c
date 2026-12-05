import { AppDataSnapshot, QuestionStatRecord, QuizAttempt, QuizSet } from '../types';
import { buildSeedQuestionStats, SEED_ATTEMPTS, SEED_QUIZZES } from '../data/seedData';

const STORAGE_KEYS = {
  QUIZZES: 'tinhoctieuhoc_quizzes_v1',
  ATTEMPTS: 'tinhoctieuhoc_attempts_v1',
  STATS: 'tinhoctieuhoc_stats_v1',
  PIN: 'tinhoctieuhoc_teacher_pin_v1',
};

export const DEFAULT_TEACHER_PIN = '1234';

function safeParseJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function loadInitialQuizzes(): QuizSet[] {
  const parsed = safeParseJson<QuizSet[]>(localStorage.getItem(STORAGE_KEYS.QUIZZES));
  if (Array.isArray(parsed) && parsed.length > 0) {
    return parsed;
  }
  localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(SEED_QUIZZES));
  return SEED_QUIZZES;
}

export function saveQuizzes(quizzes: QuizSet[]): void {
  localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(quizzes));
}

export function loadInitialAttempts(): QuizAttempt[] {
  const parsed = safeParseJson<QuizAttempt[]>(localStorage.getItem(STORAGE_KEYS.ATTEMPTS));
  if (Array.isArray(parsed)) {
    return parsed;
  }
  localStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(SEED_ATTEMPTS));
  return SEED_ATTEMPTS;
}

export function saveAttempts(attempts: QuizAttempt[]): void {
  localStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(attempts));
}

export function loadInitialStats(attempts: QuizAttempt[], quizzes: QuizSet[]): Record<string, QuestionStatRecord> {
  const parsed = safeParseJson<Record<string, QuestionStatRecord>>(
    localStorage.getItem(STORAGE_KEYS.STATS)
  );
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    return parsed;
  }
  const initialStats = buildSeedQuestionStats(attempts, quizzes);
  localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(initialStats));
  return initialStats;
}

export function saveStats(stats: Record<string, QuestionStatRecord>): void {
  localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
}

export function loadTeacherPin(): string {
  const saved = localStorage.getItem(STORAGE_KEYS.PIN);
  if (saved && saved.trim().length >= 4) {
    return saved.trim();
  }
  localStorage.setItem(STORAGE_KEYS.PIN, DEFAULT_TEACHER_PIN);
  return DEFAULT_TEACHER_PIN;
}

export function saveTeacherPin(newPin: string): void {
  localStorage.setItem(STORAGE_KEYS.PIN, newPin.trim());
}

export function recordAttemptIntoStats(
  currentStats: Record<string, QuestionStatRecord>,
  attempt: QuizAttempt
): Record<string, QuestionStatRecord> {
  const next = { ...currentStats };
  for (const qr of attempt.questionResults) {
    const prev = next[qr.questionId] || {
      questionId: qr.questionId,
      quizId: attempt.quizId,
      attempts: 0,
      wrongCount: 0,
      correctCount: 0,
      lastUpdatedAt: attempt.submittedAt,
    };
    next[qr.questionId] = {
      ...prev,
      quizId: attempt.quizId,
      attempts: prev.attempts + 1,
      correctCount: prev.correctCount + (qr.isCorrect ? 1 : 0),
      wrongCount: prev.wrongCount + (qr.isCorrect ? 0 : 1),
      lastUpdatedAt: attempt.submittedAt,
    };
  }
  return next;
}

export function resetAllToSeedData(): {
  quizzes: QuizSet[];
  attempts: QuizAttempt[];
  questionStats: Record<string, QuestionStatRecord>;
} {
  const quizzes = JSON.parse(JSON.stringify(SEED_QUIZZES)) as QuizSet[];
  const attempts = JSON.parse(JSON.stringify(SEED_ATTEMPTS)) as QuizAttempt[];
  const questionStats = buildSeedQuestionStats(attempts, quizzes);

  saveQuizzes(quizzes);
  saveAttempts(attempts);
  saveStats(questionStats);

  return { quizzes, attempts, questionStats };
}

export function validateImportedSnapshot(raw: unknown): AppDataSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Partial<AppDataSnapshot>;
  if (!Array.isArray(data.quizzes)) return null;

  for (const qz of data.quizzes) {
    if (
      !qz ||
      typeof qz.id !== 'string' ||
      typeof qz.title !== 'string' ||
      typeof qz.durationMinutes !== 'number' ||
      !Array.isArray(qz.questions)
    ) {
      return null;
    }
    for (const q of qz.questions) {
      if (!q || typeof q.id !== 'string' || typeof q.type !== 'string' || typeof q.prompt !== 'string') {
        return null;
      }
    }
  }

  const attempts = Array.isArray(data.attempts) ? data.attempts : [];
  const questionStats =
    data.questionStats && typeof data.questionStats === 'object' && !Array.isArray(data.questionStats)
      ? data.questionStats
      : buildSeedQuestionStats(attempts, data.quizzes);

  return {
    version: typeof data.version === 'number' ? data.version : 1,
    quizzes: data.quizzes,
    attempts,
    questionStats,
  };
}
