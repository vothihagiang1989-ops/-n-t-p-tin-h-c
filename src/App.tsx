/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Monitor } from 'lucide-react';
import {
  AppDataSnapshot,
  GradedQuestionResult,
  QuestionStatRecord,
  QuizAttempt,
  QuizSet,
  StudentAnswerValue,
} from './types';
import { gradeQuizAttempt } from './utils/quizEngine';
import {
  loadInitialAttempts,
  loadInitialQuizzes,
  loadInitialStats,
  loadTeacherPin,
  recordAttemptIntoStats,
  resetAllToSeedData,
  saveAttempts,
  saveQuizzes,
  saveStats,
  saveTeacherPin,
} from './utils/storage';
import { StudentEntryView } from './components/student/StudentEntryView';
import { StudentExamView } from './components/student/StudentExamView';
import { StudentResultView } from './components/student/StudentResultView';
import { TeacherPinGate } from './components/teacher/TeacherPinGate';
import { TeacherDashboard } from './components/teacher/TeacherDashboard';

type AppArea = 'student' | 'teacher';
type StudentStage = 'entry' | 'exam' | 'result';

export default function App() {
  const [quizzes, setQuizzes] = useState<QuizSet[]>(() => loadInitialQuizzes());
  const [attempts, setAttempts] = useState<QuizAttempt[]>(() => loadInitialAttempts());
  const [questionStats, setQuestionStats] = useState<Record<string, QuestionStatRecord>>(() => {
    const initialQuizzes = loadInitialQuizzes();
    const initialAttempts = loadInitialAttempts();
    return loadInitialStats(initialAttempts, initialQuizzes);
  });
  const [teacherPin, setTeacherPin] = useState<string>(() => loadTeacherPin());

  const [activeArea, setActiveArea] = useState<AppArea>('student');
  const [teacherUnlocked, setTeacherUnlocked] = useState<boolean>(false);

  // Student session state
  const [studentStage, setStudentStage] = useState<StudentStage>('entry');
  const [activeQuizId, setActiveQuizId] = useState<string>('');
  const [studentName, setStudentName] = useState<string>('');
  const [studentClass, setStudentClass] = useState<string>('');
  const [examSessionKey, setExamSessionKey] = useState<number>(0);

  const [lastResult, setLastResult] = useState<{
    attempt: QuizAttempt;
    detailedResults: GradedQuestionResult[];
  } | null>(null);

  const [pendingNavToTeacher, setPendingNavToTeacher] = useState<boolean>(false);

  const activeQuiz = quizzes.find((q) => q.id === activeQuizId) || null;

  const handleStartQuiz = (quizId: string, name: string, className: string) => {
    setActiveQuizId(quizId);
    setStudentName(name);
    setStudentClass(className);
    setExamSessionKey((k) => k + 1);
    setStudentStage('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitExam = (
    answers: Record<string, StudentAnswerValue>,
    timeSpentSeconds: number
  ) => {
    if (!activeQuiz) return;
    const { attempt, detailedResults } = gradeQuizAttempt({
      quiz: activeQuiz,
      answers,
      studentName,
      studentClass,
      timeSpentSeconds,
    });

    const nextAttempts = [attempt, ...attempts];
    const nextStats = recordAttemptIntoStats(questionStats, attempt);

    setAttempts(nextAttempts);
    setQuestionStats(nextStats);
    saveAttempts(nextAttempts);
    saveStats(nextStats);

    setLastResult({ attempt, detailedResults });
    setStudentStage('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateQuizzes = (nextQuizzes: QuizSet[]) => {
    setQuizzes(nextQuizzes);
    saveQuizzes(nextQuizzes);
  };

  const handleClearHistory = () => {
    setAttempts([]);
    setQuestionStats({});
    saveAttempts([]);
    saveStats({});
  };

  const handleImportSnapshot = (snapshot: AppDataSnapshot) => {
    setQuizzes(snapshot.quizzes);
    setAttempts(snapshot.attempts);
    setQuestionStats(snapshot.questionStats);
    saveQuizzes(snapshot.quizzes);
    saveAttempts(snapshot.attempts);
    saveStats(snapshot.questionStats);
  };

  const handleResetSeed = () => {
    const resetData = resetAllToSeedData();
    setQuizzes(resetData.quizzes);
    setAttempts(resetData.attempts);
    setQuestionStats(resetData.questionStats);
  };

  const handleChangePin = (newPin: string) => {
    setTeacherPin(newPin);
    saveTeacherPin(newPin);
  };

  const handleSwitchArea = (target: AppArea) => {
    if (target === activeArea) return;
    if (activeArea === 'student' && studentStage === 'exam' && target === 'teacher') {
      setPendingNavToTeacher(true);
      return;
    }
    setActiveArea(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line brand mark */}
          <button
            type="button"
            onClick={() => {
              if (activeArea === 'student' && studentStage === 'exam') {
                return;
              }
              setActiveArea('student');
              setStudentStage('entry');
            }}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-lg"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-600 text-white shrink-0">
              <Monitor className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Tin học Tiểu học
            </span>
          </button>

          {/* Zone 2: Clean Area Navigation */}
          <nav aria-label="Điều hướng chính" className="flex items-center gap-2 sm:gap-6">
            <button
              type="button"
              onClick={() => handleSwitchArea('student')}
              className={`min-h-[40px] px-3 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeArea === 'student'
                  ? 'border-sky-600 text-sky-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Khu vực Học sinh
            </button>
            <button
              type="button"
              onClick={() => handleSwitchArea('teacher')}
              className={`min-h-[40px] px-3 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeArea === 'teacher'
                  ? 'border-sky-600 text-sky-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Khu vực Giáo viên
            </button>
          </nav>

          {/* Zone 3: Contextual Primary Action */}
          <div className="hidden sm:flex items-center shrink-0">
            {activeArea === 'student' && studentStage !== 'entry' ? (
              <button
                type="button"
                onClick={() => {
                  if (studentStage === 'exam') {
                    setPendingNavToTeacher(false);
                    // Let StudentExamView handle exam cancellation cleanly or return to entry on result
                    return;
                  }
                  setStudentStage('entry');
                }}
                disabled={studentStage === 'exam'}
                className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
              >
                {studentStage === 'exam' ? 'Đang làm bài' : 'Chọn đề khác'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  handleSwitchArea(activeArea === 'student' ? 'teacher' : 'student')
                }
                className="min-h-[40px] rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                {activeArea === 'student' ? 'Góc Giáo viên' : 'Về trang Học sinh'}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {activeArea === 'student' ? (
          <>
            {studentStage === 'entry' && (
              <StudentEntryView
                quizzes={quizzes}
                attempts={attempts}
                initialStudentName={studentName}
                initialStudentClass={studentClass}
                onStartQuiz={handleStartQuiz}
              />
            )}

            {studentStage === 'exam' && activeQuiz && (
              <StudentExamView
                key={`${activeQuiz.id}-${examSessionKey}`}
                quiz={activeQuiz}
                studentName={studentName}
                studentClass={studentClass}
                onSubmitExam={handleSubmitExam}
                onCancelExam={() => setStudentStage('entry')}
              />
            )}

            {studentStage === 'result' && lastResult && (
              <StudentResultView
                attempt={lastResult.attempt}
                detailedResults={lastResult.detailedResults}
                onRetryQuiz={() => {
                  setExamSessionKey((k) => k + 1);
                  setStudentStage('exam');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onBackToEntry={() => {
                  setStudentStage('entry');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}
          </>
        ) : !teacherUnlocked ? (
          <TeacherPinGate
            correctPin={teacherPin}
            onUnlock={() => setTeacherUnlocked(true)}
          />
        ) : (
          <TeacherDashboard
            quizzes={quizzes}
            attempts={attempts}
            questionStats={questionStats}
            currentPin={teacherPin}
            onUpdateQuizzes={handleUpdateQuizzes}
            onClearHistory={handleClearHistory}
            onImportSnapshot={handleImportSnapshot}
            onResetSeed={handleResetSeed}
            onChangePin={handleChangePin}
            onLock={() => setTeacherUnlocked(false)}
          />
        )}
      </main>

      {/* Clean minimal footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        Ứng dụng ôn tập & kiểm tra môn Tin học Tiểu học · Dữ liệu lưu trực tiếp trên trình duyệt
      </footer>

      {/* Confirm leave exam modal when clicking Teacher tab */}
      {pendingNavToTeacher && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">
              Chuyển sang Khu vực Giáo viên?
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Bài làm hiện tại của em đang diễn ra và sẽ không được lưu nếu rời khỏi lúc này. Em có chắc muốn chuyển sang Khu vực Giáo viên không?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingNavToTeacher(false)}
                className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Tiếp tục làm bài
              </button>
              <button
                type="button"
                onClick={() => {
                  setPendingNavToTeacher(false);
                  setStudentStage('entry');
                  setActiveArea('teacher');
                }}
                className="min-h-[42px] rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Rời bài & Chuyển trang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
