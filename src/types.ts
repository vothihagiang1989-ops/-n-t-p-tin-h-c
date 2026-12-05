export type QuestionType = 'single_choice' | 'true_false' | 'fill_blank' | 'matching';

export interface BaseQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  explanation?: string;
}

export interface SingleChoiceQuestion extends BaseQuestion {
  type: 'single_choice';
  options: [string, string, string, string];
  correctIndex: number; // 0 | 1 | 2 | 3
}

export interface TrueFalseStatement {
  id: string;
  text: string;
  isTrue: boolean;
}

export interface TrueFalseQuestion extends BaseQuestion {
  type: 'true_false';
  statements: TrueFalseStatement[];
}

export interface FillBlankQuestion extends BaseQuestion {
  type: 'fill_blank';
  acceptedAnswers: string; // e.g. "chuột máy tính|chuột|con chuột"
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface MatchingQuestion extends BaseQuestion {
  type: 'matching';
  pairs: MatchingPair[];
}

export type Question =
  | SingleChoiceQuestion
  | TrueFalseQuestion
  | FillBlankQuestion
  | MatchingQuestion;

export interface QuizSet {
  id: string;
  title: string;
  description: string;
  gradeLabel: string;
  durationMinutes: number;
  questions: Question[];
  createdAt: string;
  updatedAt: string;
}

export type StudentAnswerValue =
  | { type: 'single_choice'; selectedIndex: number | null }
  | { type: 'true_false'; choices: Record<string, boolean | null> }
  | { type: 'fill_blank'; text: string }
  | { type: 'matching'; matches: Record<string, string> }; // pairId (left) -> matched right text

export interface GradedQuestionResult {
  questionId: string;
  question: Question;
  isCorrect: boolean;
  isAnswered: boolean;
  studentAnswerDisplay: string;
  correctAnswerDisplay: string;
  statementDetails?: Array<{
    text: string;
    studentChoice: boolean | null;
    correctChoice: boolean;
    isCorrect: boolean;
  }>;
  matchingDetails?: Array<{
    left: string;
    studentRight: string;
    correctRight: string;
    isCorrect: boolean;
  }>;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  studentName: string;
  studentClass: string;
  submittedAt: string;
  timeSpentSeconds: number;
  correctCount: number;
  totalQuestions: number;
  scoreTen: number; // 0..10 rounded to 1 decimal
  accuracyPercent: number; // 0..100
  bonusPoints: number;
  maxStreak: number;
  stars: 1 | 2 | 3;
  questionResults: Array<{
    questionId: string;
    isCorrect: boolean;
  }>;
}

export interface QuestionStatRecord {
  questionId: string;
  quizId: string;
  attempts: number;
  wrongCount: number;
  correctCount: number;
  lastUpdatedAt: string;
}

export interface AppDataSnapshot {
  version: number;
  quizzes: QuizSet[];
  attempts: QuizAttempt[];
  questionStats: Record<string, QuestionStatRecord>;
  teacherPin?: string;
}
