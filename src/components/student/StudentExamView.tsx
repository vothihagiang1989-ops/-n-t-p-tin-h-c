import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Send,
} from 'lucide-react';
import { QuizSet, StudentAnswerValue } from '../../types';
import {
  createInitialAnswer,
  formatSecondsClock,
  isQuestionAnswered,
} from '../../utils/quizEngine';
import { QuestionRenderer } from './QuestionRenderer';

interface StudentExamViewProps {
  quiz: QuizSet;
  studentName: string;
  studentClass: string;
  onSubmitExam: (answers: Record<string, StudentAnswerValue>, timeSpentSeconds: number) => void;
  onCancelExam: () => void;
}

export const StudentExamView: React.FC<StudentExamViewProps> = ({
  quiz,
  studentName,
  studentClass,
  onSubmitExam,
  onCancelExam,
}) => {
  const totalDurationSeconds = Math.max(60, quiz.durationMinutes * 60);
  const [secondsLeft, setSecondsLeft] = useState<number>(totalDurationSeconds);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);
  const [showExitModal, setShowExitModal] = useState<boolean>(false);

  const [answers, setAnswers] = useState<Record<string, StudentAnswerValue>>(() => {
    const initial: Record<string, StudentAnswerValue> = {};
    for (const q of quiz.questions) {
      initial[q.id] = createInitialAnswer(q);
    }
    return initial;
  });

  const sessionSeed = useMemo(() => `${quiz.id}-${Date.now()}`, [quiz.id]);
  const hasSubmittedRef = useRef(false);
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const secondsLeftRef = useRef(secondsLeft);
  secondsLeftRef.current = secondsLeft;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          if (!hasSubmittedRef.current) {
            hasSubmittedRef.current = true;
            onSubmitExam(answersRef.current, totalDurationSeconds);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [onSubmitExam, totalDurationSeconds]);

  const currentQuestion = quiz.questions[currentIndex];
  const answeredCount = quiz.questions.filter((q) =>
    isQuestionAnswered(q, answers[q.id])
  ).length;
  const unansweredCount = quiz.questions.length - answeredCount;
  const isLowTime = secondsLeft <= 60;

  const triggerFinalSubmit = () => {
    if (hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;
    const spent = Math.max(1, totalDurationSeconds - secondsLeftRef.current);
    onSubmitExam(answers, spent);
  };

  if (!currentQuestion) {
    return null;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Exam Header Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold text-slate-900 sm:text-xl">
              {quiz.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Học sinh: <span className="font-semibold text-slate-900">{studentName}</span> · Lớp{' '}
              <span className="font-semibold text-slate-900">{studentClass}</span> · Đã làm{' '}
              <span className="font-semibold text-sky-700 tabular-nums">
                {answeredCount}/{quiz.questions.length}
              </span>{' '}
              câu
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div
              className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 font-mono-nums text-lg font-bold ${
                isLowTime
                  ? 'border-red-300 bg-red-50 text-red-700'
                  : 'border-slate-200 bg-slate-50 text-slate-900'
              }`}
              aria-live="polite"
              aria-label={`Thời gian còn lại ${formatSecondsClock(secondsLeft)}`}
            >
              <Clock className={`h-5 w-5 ${isLowTime ? 'text-red-600' : 'text-sky-600'}`} />
              <span>{formatSecondsClock(secondsLeft)}</span>
            </div>

            <button
              type="button"
              onClick={() => setShowExitModal(true)}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              Thoát
            </button>
          </div>
        </div>

        {isLowTime && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2.5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-900"
          >
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
            <span>
              Còn dưới 1 phút! Em hãy kiểm tra lại các câu trả lời. Hệ thống sẽ tự động nộp bài khi hết giờ.
            </span>
          </div>
        )}
      </div>

      {/* Main Content Split: Question Stage + Navigator */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Question Card */}
        <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
          <QuestionRenderer
            question={currentQuestion}
            questionIndex={currentIndex}
            answer={answers[currentQuestion.id] || createInitialAnswer(currentQuestion)}
            seedKey={sessionSeed}
            onChange={(nextVal) =>
              setAnswers((prev) => ({
                ...prev,
                [currentQuestion.id]: nextVal,
              }))
            }
          />

          {/* Previous / Next Footer */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((idx) => Math.max(0, idx - 1))}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
              Câu trước
            </button>

            <div className="flex items-center gap-3">
              {currentIndex < quiz.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIndex((idx) => Math.min(quiz.questions.length - 1, idx + 1))
                  }
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
                >
                  Câu tiếp theo
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 whitespace-nowrap shrink-0"
                >
                  <Send className="h-4 w-4" />
                  Nộp bài
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Question Navigator Sidebar */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">Danh sách câu hỏi</h2>
          <p className="mt-1 text-xs text-slate-500">
            Nhấn vào số thứ tự để chuyển nhanh tới câu hỏi.
          </p>

          <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-6 lg:grid-cols-4">
            {quiz.questions.map((q, idx) => {
              const answered = isQuestionAnswered(q, answers[q.id]);
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Câu ${idx + 1}${answered ? ', đã trả lời' : ', chưa trả lời'}`}
                  className={`flex min-h-[44px] items-center justify-center gap-1 rounded-lg border text-sm font-bold tabular-nums transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                    isCurrent
                      ? 'border-sky-600 bg-sky-600 text-white'
                      : answered
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>{idx + 1}</span>
                  {answered && !isCurrent && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-sky-600" /> Đang làm
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-emerald-400 bg-emerald-100" /> Đã trả lời
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-slate-300 bg-slate-100" /> Chưa làm
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowSubmitModal(true)}
            className="mt-5 inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-base font-semibold text-white hover:bg-emerald-700 transition-colors whitespace-nowrap"
          >
            <Send className="h-4 w-4" />
            Nộp bài ({answeredCount}/{quiz.questions.length})
          </button>
        </aside>
      </div>

      {/* Confirm Submit Modal */}
      {showSubmitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-submit-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 id="confirm-submit-title" className="text-lg font-bold text-slate-900">
              Xác nhận nộp bài
            </h3>
            {unansweredCount > 0 ? (
              <p className="mt-2 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3 leading-relaxed">
                Em vẫn còn <strong className="font-bold">{unansweredCount} câu chưa trả lời</strong>.
                Em có chắc chắn muốn nộp bài ngay bây giờ không?
              </p>
            ) : (
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Em đã hoàn thành tất cả {quiz.questions.length} câu hỏi. Em muốn nộp bài để xem điểm ngay chứ?
              </p>
            )}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                Quay lại làm tiếp
              </button>
              <button
                type="button"
                onClick={triggerFinalSubmit}
                className="min-h-[44px] rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
              >
                Nộp bài ngay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Exit Modal */}
      {showExitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-exit-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 id="confirm-exit-title" className="text-lg font-bold text-slate-900">
              Thoát khỏi bài kiểm tra?
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Nếu thoát ngay lúc này, các câu em vừa làm sẽ không được lưu điểm. Em có chắc muốn quay lại trang chọn đề?
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowExitModal(false)}
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                Làm tiếp
              </button>
              <button
                type="button"
                onClick={onCancelExam}
                className="min-h-[44px] rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 whitespace-nowrap"
              >
                Thoát bài làm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
