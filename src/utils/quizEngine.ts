import {
  GradedQuestionResult,
  Question,
  QuestionType,
  QuizAttempt,
  QuizSet,
  StudentAnswerValue,
} from '../types';

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  single_choice: 'Trắc nghiệm 1 đáp án',
  true_false: 'Đúng / Sai',
  fill_blank: 'Điền khuyết',
  matching: 'Ghép đôi',
};

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function normalizeAnswerText(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function createInitialAnswer(question: Question): StudentAnswerValue {
  switch (question.type) {
    case 'single_choice':
      return { type: 'single_choice', selectedIndex: null };
    case 'true_false': {
      const choices: Record<string, boolean | null> = {};
      question.statements.forEach((s) => {
        choices[s.id] = null;
      });
      return { type: 'true_false', choices };
    }
    case 'fill_blank':
      return { type: 'fill_blank', text: '' };
    case 'matching':
      return { type: 'matching', matches: {} };
  }
}

export function isQuestionAnswered(question: Question, answer?: StudentAnswerValue): boolean {
  if (!answer || answer.type !== question.type) return false;
  switch (question.type) {
    case 'single_choice':
      return (answer as { type: 'single_choice'; selectedIndex: number | null }).selectedIndex !== null;
    case 'true_false': {
      const choices = (answer as { type: 'true_false'; choices: Record<string, boolean | null> }).choices;
      return (
        question.statements.length > 0 &&
        question.statements.every((s) => choices[s.id] === true || choices[s.id] === false)
      );
    }
    case 'fill_blank':
      return (answer as { type: 'fill_blank'; text: string }).text.trim().length > 0;
    case 'matching': {
      const matches = (answer as { type: 'matching'; matches: Record<string, string> }).matches;
      return question.pairs.length > 0 && question.pairs.every((p) => Boolean(matches[p.id]));
    }
  }
}

export function gradeQuizAttempt(params: {
  quiz: QuizSet;
  answers: Record<string, StudentAnswerValue>;
  studentName: string;
  studentClass: string;
  timeSpentSeconds: number;
}): {
  attempt: QuizAttempt;
  detailedResults: GradedQuestionResult[];
} {
  const { quiz, answers, studentName, studentClass, timeSpentSeconds } = params;

  const detailedResults: GradedQuestionResult[] = [];
  let correctCount = 0;
  let currentStreak = 0;
  let maxStreak = 0;
  let bonusPoints = 0;

  for (const question of quiz.questions) {
    const answer = answers[question.id];
    const isAnswered = isQuestionAnswered(question, answer);
    let isCorrect = false;
    let studentAnswerDisplay = 'Chưa trả lời';
    let correctAnswerDisplay = '';
    let statementDetails: GradedQuestionResult['statementDetails'];
    let matchingDetails: GradedQuestionResult['matchingDetails'];

    if (question.type === 'single_choice') {
      const selectedIdx =
        answer?.type === 'single_choice' ? answer.selectedIndex : null;
      isCorrect = selectedIdx !== null && selectedIdx === question.correctIndex;
      studentAnswerDisplay =
        selectedIdx !== null && question.options[selectedIdx] !== undefined
          ? `${OPTION_LETTERS[selectedIdx]}. ${question.options[selectedIdx]}`
          : 'Chưa chọn đáp án';
      correctAnswerDisplay = `${OPTION_LETTERS[question.correctIndex]}. ${question.options[question.correctIndex]}`;
    } else if (question.type === 'true_false') {
      const choices = answer?.type === 'true_false' ? answer.choices : {};
      statementDetails = question.statements.map((stmt) => {
        const studentChoice =
          choices[stmt.id] === true || choices[stmt.id] === false ? choices[stmt.id] : null;
        const stmtOk = studentChoice === stmt.isTrue;
        return {
          text: stmt.text,
          studentChoice,
          correctChoice: stmt.isTrue,
          isCorrect: stmtOk,
        };
      });
      isCorrect =
        statementDetails.length > 0 && statementDetails.every((d) => d.isCorrect);
      studentAnswerDisplay = statementDetails
        .map((d, idx) =>
          `${idx + 1}) ${d.studentChoice === null ? 'Chưa chọn' : d.studentChoice ? 'Đúng' : 'Sai'}`
        )
        .join(' · ');
      correctAnswerDisplay = question.statements
        .map((s, idx) => `${idx + 1}) ${s.isTrue ? 'Đúng' : 'Sai'}`)
        .join(' · ');
    } else if (question.type === 'fill_blank') {
      const rawText = answer?.type === 'fill_blank' ? answer.text : '';
      const normalizedStudent = normalizeAnswerText(rawText);
      const acceptedList = question.acceptedAnswers
        .split('|')
        .map((item) => item.trim())
        .filter(Boolean);
      isCorrect =
        normalizedStudent.length > 0 &&
        acceptedList.some((acc) => normalizeAnswerText(acc) === normalizedStudent);
      studentAnswerDisplay = rawText.trim() ? rawText.trim() : 'Chưa điền';
      correctAnswerDisplay = acceptedList.join(' / ');
    } else if (question.type === 'matching') {
      const matches = answer?.type === 'matching' ? answer.matches : {};
      matchingDetails = question.pairs.map((pair) => {
        const studentRight = matches[pair.id] || '';
        const pairOk =
          studentRight.length > 0 &&
          normalizeAnswerText(studentRight) === normalizeAnswerText(pair.right);
        return {
          left: pair.left,
          studentRight: studentRight || 'Chưa ghép',
          correctRight: pair.right,
          isCorrect: pairOk,
        };
      });
      isCorrect =
        matchingDetails.length > 0 && matchingDetails.every((d) => d.isCorrect);
      studentAnswerDisplay = matchingDetails
        .map((d) => `${d.left} → ${d.studentRight}`)
        .join('; ');
      correctAnswerDisplay = question.pairs
        .map((p) => `${p.left} → ${p.right}`)
        .join('; ');
    }

    if (isCorrect) {
      correctCount += 1;
      currentStreak += 1;
      if (currentStreak > maxStreak) {
        maxStreak = currentStreak;
      }
      // 10 base points + 5 bonus points for streaks >= 2
      bonusPoints += 10 + (currentStreak >= 2 ? 5 : 0);
    } else {
      currentStreak = 0;
    }

    detailedResults.push({
      questionId: question.id,
      question,
      isCorrect,
      isAnswered,
      studentAnswerDisplay,
      correctAnswerDisplay,
      statementDetails,
      matchingDetails,
    });
  }

  const totalQuestions = Math.max(1, quiz.questions.length);
  const accuracyPercent = Math.round((correctCount / totalQuestions) * 100);
  const scoreTen = Math.round(((correctCount / totalQuestions) * 10) * 10) / 10;
  const stars: 1 | 2 | 3 = accuracyPercent >= 85 ? 3 : accuracyPercent >= 60 ? 2 : 1;

  const attempt: QuizAttempt = {
    id: `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    quizId: quiz.id,
    quizTitle: quiz.title,
    studentName: studentName.trim(),
    studentClass: studentClass.trim(),
    submittedAt: new Date().toISOString(),
    timeSpentSeconds,
    correctCount,
    totalQuestions: quiz.questions.length,
    scoreTen,
    accuracyPercent,
    bonusPoints,
    maxStreak,
    stars,
    questionResults: detailedResults.map((r) => ({
      questionId: r.questionId,
      isCorrect: r.isCorrect,
    })),
  };

  return { attempt, detailedResults };
}

export function shuffleRightItems(pairs: Array<{ id: string; right: string }>, seedKey: string): string[] {
  const items = pairs.map((p) => p.right);
  if (items.length <= 1) return items;
  // Deterministic Fisher-Yates based on seedKey so options stay stable during question navigation
  let hash = 0;
  for (let i = 0; i < seedKey.length; i += 1) {
    hash = (hash * 31 + seedKey.charCodeAt(i)) >>> 0;
  }
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  // Ensure it's not identical to original order when length >= 2
  const identical = copy.every((val, idx) => val === items[idx]);
  if (identical && copy.length >= 2) {
    const first = copy.shift()!;
    copy.push(first);
  }
  return copy;
}

export function formatSecondsClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationVietnamese(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  if (mins === 0) return `${secs} giây`;
  if (secs === 0) return `${mins} phút`;
  return `${mins} phút ${secs} giây`;
}
