import React, { useState } from 'react';
import {
  Award,
  Check,
  Flame,
  Home,
  RotateCcw,
  Star,
  X,
} from 'lucide-react';
import { GradedQuestionResult, QuizAttempt } from '../../types';
import { formatDurationVietnamese, QUESTION_TYPE_LABELS } from '../../utils/quizEngine';

interface StudentResultViewProps {
  attempt: QuizAttempt;
  detailedResults: GradedQuestionResult[];
  onRetryQuiz: () => void;
  onBackToEntry: () => void;
}

export const StudentResultView: React.FC<StudentResultViewProps> = ({
  attempt,
  detailedResults,
  onRetryQuiz,
  onBackToEntry,
}) => {
  const [filter, setFilter] = useState<'all' | 'correct' | 'wrong'>('all');

  const encouragementText =
    attempt.stars === 3
      ? 'Xuất sắc! Em nắm kiến thức Tin học rất vững!'
      : attempt.stars === 2
      ? 'Làm tốt lắm! Em hãy xem lại vài câu sai để đạt 3 sao nhé!'
      : 'Cố gắng lên! Em hãy xem đáp án đúng bên dưới và thử lại lần sau nhé!';

  const filteredResults = detailedResults.filter((item) => {
    if (filter === 'correct') return item.isCorrect;
    if (filter === 'wrong') return !item.isCorrect;
    return true;
  });

  const wrongCount = detailedResults.filter((r) => !r.isCorrect).length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Top Celebration Summary Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-1.5" aria-label={`Đạt ${attempt.stars} trên 3 sao`}>
              {[1, 2, 3].map((starNum) => (
                <Star
                  key={starNum}
                  className={`h-8 w-8 ${
                    starNum <= attempt.stars
                      ? 'fill-amber-400 text-amber-500'
                      : 'fill-slate-100 text-slate-300'
                  }`}
                />
              ))}
              <span className="ml-2 text-sm font-bold text-amber-700">
                Huy hiệu {attempt.stars}/3 sao
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
              {encouragementText}
            </h1>

            <p className="mt-2 text-sm text-slate-600">
              Học sinh: <span className="font-semibold text-slate-900">{attempt.studentName}</span> ·
              Lớp <span className="font-semibold text-slate-900">{attempt.studentClass}</span> ·{' '}
              {attempt.quizTitle} · Thời gian làm:{' '}
              <span className="font-semibold text-slate-900">
                {formatDurationVietnamese(attempt.timeSpentSeconds)}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onRetryQuiz}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" />
              Làm lại bộ đề này
            </button>
            <button
              type="button"
              onClick={onBackToEntry}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Home className="h-4 w-4" />
              Chọn bộ đề khác
            </button>
          </div>
        </div>

        {/* 4 Key KPI Metrics Row */}
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-500">Điểm số (thang 10)</p>
            <p className="mt-1 font-mono-nums text-2xl font-bold text-sky-700">
              {attempt.scoreTen.toFixed(1)} / 10
            </p>
            <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
              {attempt.correctCount}/{attempt.totalQuestions} câu đúng
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-500">Tỷ lệ chính xác</p>
            <p className="mt-1 font-mono-nums text-2xl font-bold text-slate-900">
              {attempt.accuracyPercent}%
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              {attempt.accuracyPercent >= 85
                ? 'Rất chính xác'
                : attempt.accuracyPercent >= 60
                ? 'Đạt yêu cầu'
                : 'Cần ôn thêm'}
            </p>
          </div>

          <div className="rounded-xl bg-amber-50/70 p-4">
            <p className="text-xs font-semibold text-amber-800">Chuỗi đúng liên tiếp</p>
            <p className="mt-1 flex items-center gap-1.5 font-mono-nums text-2xl font-bold text-amber-700">
              <Flame className="h-6 w-6 text-amber-600" />
              Streak x{attempt.maxStreak}
            </p>
            <p className="mt-0.5 text-xs text-amber-800/80">Kỷ lục trong lượt làm</p>
          </div>

          <div className="rounded-xl bg-emerald-50/70 p-4">
            <p className="text-xs font-semibold text-emerald-800">Điểm thưởng</p>
            <p className="mt-1 flex items-center gap-1.5 font-mono-nums text-2xl font-bold text-emerald-700">
              <Award className="h-6 w-6 text-emerald-600" />
              +{attempt.bonusPoints}
            </p>
            <p className="mt-0.5 text-xs text-emerald-800/80">Cộng thưởng theo chuỗi</p>
          </div>
        </div>
      </section>

      {/* Question-by-Question Review */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Chi tiết đối chiếu từng câu</h2>
            <p className="text-sm text-slate-500">
              Xem lại câu làm đúng, câu làm sai và đáp án chuẩn để ghi nhớ kiến thức.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                filter === 'all'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tất cả ({detailedResults.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('correct')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                filter === 'correct'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Làm đúng ({attempt.correctCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('wrong')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                filter === 'wrong'
                  ? 'bg-white text-red-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Làm sai ({wrongCount})
            </button>
          </div>
        </div>

        {filteredResults.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">
            Không có câu hỏi nào trong mục lọc này.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredResults.map((res) => {
              const originalIndex = detailedResults.findIndex(
                (r) => r.questionId === res.questionId
              );
              return (
                <div key={res.questionId} className="py-5 first:pt-4 last:pb-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                        <span className="font-bold text-slate-900">Câu {originalIndex + 1}</span>
                        <span aria-hidden="true">·</span>
                        <span>{QUESTION_TYPE_LABELS[res.question.type]}</span>
                      </div>
                      <p className="mt-1 text-base font-semibold text-slate-900">
                        {res.question.prompt}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 ${
                        res.isCorrect
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-red-50 text-red-800 border border-red-200'
                      }`}
                    >
                      {res.isCorrect ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-600" />
                          Đúng
                        </>
                      ) : (
                        <>
                          <X className="h-4 w-4 text-red-600" />
                          Sai
                        </>
                      )}
                    </span>
                  </div>

                  {/* Detailed breakdown per type */}
                  {res.statementDetails ? (
                    <div className="mt-3 space-y-2 rounded-lg bg-slate-50 p-3.5 text-sm">
                      {res.statementDetails.map((sd, sIdx) => (
                        <div
                          key={sIdx}
                          className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-2 last:border-0 last:pb-0"
                        >
                          <span className="text-slate-700">
                            {sIdx + 1}) {sd.text}
                          </span>
                          <span className="text-xs font-semibold whitespace-nowrap">
                            Em chọn:{' '}
                            <span className={sd.isCorrect ? 'text-emerald-700' : 'text-red-700'}>
                              {sd.studentChoice === null
                                ? 'Chưa chọn'
                                : sd.studentChoice
                                ? 'Đúng'
                                : 'Sai'}
                            </span>{' '}
                            · Đáp án:{' '}
                            <span className="text-emerald-700">
                              {sd.correctChoice ? 'Đúng' : 'Sai'}
                            </span>
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : res.matchingDetails ? (
                    <div className="mt-3 space-y-2 rounded-lg bg-slate-50 p-3.5 text-sm">
                      {res.matchingDetails.map((md, mIdx) => (
                        <div
                          key={mIdx}
                          className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-2 last:border-0 last:pb-0"
                        >
                          <span className="font-medium text-slate-800">{md.left}</span>
                          <span className="text-xs">
                            Em ghép:{' '}
                            <span
                              className={`font-semibold ${
                                md.isCorrect ? 'text-emerald-700' : 'text-red-700'
                              }`}
                            >
                              {md.studentRight}
                            </span>
                            {!md.isCorrect && (
                              <>
                                {' '}
                                · Đúng:{' '}
                                <span className="font-semibold text-emerald-700">
                                  {md.correctRight}
                                </span>
                              </>
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3 grid grid-cols-1 gap-2 rounded-lg bg-slate-50 p-3.5 text-sm sm:grid-cols-2">
                      <div>
                        <span className="text-xs font-semibold text-slate-500">
                          Câu trả lời của em:
                        </span>
                        <p
                          className={`mt-0.5 font-semibold ${
                            res.isCorrect ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {res.studentAnswerDisplay}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-slate-500">Đáp án đúng:</span>
                        <p className="mt-0.5 font-semibold text-emerald-700">
                          {res.correctAnswerDisplay}
                        </p>
                      </div>
                    </div>
                  )}

                  {res.question.explanation && (
                    <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                      <span className="font-semibold text-slate-800">Giải thích: </span>
                      {res.question.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
