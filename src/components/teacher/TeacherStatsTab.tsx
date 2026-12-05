import React, { useMemo, useState } from 'react';
import { AlertCircle, Flame, Star, Trash2 } from 'lucide-react';
import { QuestionStatRecord, QuizAttempt, QuizSet } from '../../types';
import { formatDurationVietnamese, QUESTION_TYPE_LABELS } from '../../utils/quizEngine';

interface TeacherStatsTabProps {
  quizzes: QuizSet[];
  attempts: QuizAttempt[];
  questionStats: Record<string, QuestionStatRecord>;
  onClearHistory: () => void;
}

export const TeacherStatsTab: React.FC<TeacherStatsTabProps> = ({
  quizzes,
  attempts,
  questionStats,
  onClearHistory,
}) => {
  const [selectedQuizFilter, setSelectedQuizFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'wrongCount' | 'wrongRate'>('wrongCount');
  const [confirmClear, setConfirmClear] = useState(false);

  const totalQuestions = quizzes.reduce((acc, qz) => acc + qz.questions.length, 0);
  const averageScore =
    attempts.length > 0
      ? Math.round(
          (attempts.reduce((sum, a) => sum + a.scoreTen, 0) / attempts.length) * 10
        ) / 10
      : 0;

  const questionRows = useMemo(() => {
    const rows: Array<{
      questionId: string;
      quizId: string;
      quizTitle: string;
      prompt: string;
      typeLabel: string;
      attempts: number;
      correctCount: number;
      wrongCount: number;
      wrongRate: number;
    }> = [];

    for (const quiz of quizzes) {
      if (selectedQuizFilter !== 'all' && quiz.id !== selectedQuizFilter) {
        continue;
      }
      for (const q of quiz.questions) {
        const st = questionStats[q.id];
        const totalAtt = st?.attempts || 0;
        const wrong = st?.wrongCount || 0;
        const correct = st?.correctCount || 0;
        const wrongRate = totalAtt > 0 ? Math.round((wrong / totalAtt) * 100) : 0;

        rows.push({
          questionId: q.id,
          quizId: quiz.id,
          quizTitle: quiz.title,
          prompt: q.prompt,
          typeLabel: QUESTION_TYPE_LABELS[q.type],
          attempts: totalAtt,
          correctCount: correct,
          wrongCount: wrong,
          wrongRate,
        });
      }
    }

    rows.sort((a, b) => {
      if (sortBy === 'wrongRate') {
        if (b.wrongRate !== a.wrongRate) return b.wrongRate - a.wrongRate;
        return b.wrongCount - a.wrongCount;
      }
      if (b.wrongCount !== a.wrongCount) return b.wrongCount - a.wrongCount;
      return b.wrongRate - a.wrongRate;
    });

    return rows;
  }, [quizzes, questionStats, selectedQuizFilter, sortBy]);

  const topMissedQuestions = useMemo(
    () => questionRows.filter((r) => r.wrongCount > 0).slice(0, 4),
    [questionRows]
  );

  const filteredAttempts = useMemo(() => {
    const list =
      selectedQuizFilter === 'all'
        ? attempts
        : attempts.filter((a) => a.quizId === selectedQuizFilter);
    return [...list].sort(
      (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );
  }, [attempts, selectedQuizFilter]);

  return (
    <div className="space-y-6">
      {/* Top KPI strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Tổng lượt làm bài</p>
          <p className="mt-1 font-mono-nums text-2xl font-bold text-slate-900">
            {attempts.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Điểm trung bình</p>
          <p className="mt-1 font-mono-nums text-2xl font-bold text-sky-700">
            {attempts.length > 0 ? `${averageScore.toFixed(1)} / 10` : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Tổng số bộ đề</p>
          <p className="mt-1 font-mono-nums text-2xl font-bold text-slate-900">
            {quizzes.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Ngân hàng câu hỏi</p>
          <p className="mt-1 font-mono-nums text-2xl font-bold text-slate-900">
            {totalQuestions} câu
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="stats-quiz-filter" className="text-sm font-semibold text-slate-700">
            Lọc theo bộ đề:
          </label>
          <select
            id="stats-quiz-filter"
            value={selectedQuizFilter}
            onChange={(e) => setSelectedQuizFilter(e.target.value)}
            className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 focus:border-sky-600 focus:outline-none"
          >
            <option value="all">Tất cả bộ đề ({quizzes.length})</option>
            {quizzes.map((qz) => (
              <option key={qz.id} value={qz.id}>
                {qz.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setSortBy('wrongCount')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
              sortBy === 'wrongCount'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Nhiều lượt sai nhất
          </button>
          <button
            type="button"
            onClick={() => setSortBy('wrongRate')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
              sortBy === 'wrongRate'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tỷ lệ sai cao nhất
          </button>
        </div>
      </div>

      {/* Highlighted Top Most Missed Questions */}
      <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-5 sm:p-6">
        <div className="flex items-center gap-2.5">
          <AlertCircle className="h-5 w-5 text-amber-700 shrink-0" />
          <h2 className="text-lg font-bold text-slate-900">
            Câu hỏi học sinh làm sai nhiều nhất (Cần lưu ý giảng lại)
          </h2>
        </div>

        {topMissedQuestions.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600">
            Chưa ghi nhận câu hỏi nào bị làm sai trong bộ lọc hiện tại.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {topMissedQuestions.map((item, idx) => (
              <div
                key={item.questionId}
                className="rounded-xl border border-amber-200 bg-white p-4"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                  <span className="text-amber-800">
                    Top #{idx + 1} · {item.typeLabel}
                  </span>
                  <span className="font-mono-nums text-red-700">
                    {item.wrongCount} lượt sai ({item.wrongRate}%)
                  </span>
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-900 leading-snug">
                  {item.prompt}
                </p>
                <p className="mt-1.5 text-xs text-slate-500 truncate">{item.quizTitle}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Full Question Accuracy & Error Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-100 p-5">
          <h2 className="text-lg font-bold text-slate-900">
            Thống kê chi tiết tỷ lệ đúng / sai theo từng câu hỏi
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Dữ liệu tự động cập nhật sau mỗi lần học sinh nộp bài.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Câu hỏi</th>
                <th className="px-4 py-3 whitespace-nowrap">Dạng câu</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Lượt làm</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Làm đúng</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Làm sai</th>
                <th className="px-5 py-3 min-w-[180px] whitespace-nowrap">Tỷ lệ sai</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {questionRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                    Chưa có câu hỏi nào trong bộ đề đã chọn.
                  </td>
                </tr>
              ) : (
                questionRows.map((row) => {
                  const needsReview = row.attempts > 0 && row.wrongRate >= 40;
                  return (
                    <tr
                      key={row.questionId}
                      className={needsReview ? 'bg-red-50/35' : 'hover:bg-slate-50/70'}
                    >
                      <td className="px-5 py-3.5 max-w-md">
                        <p className="font-medium text-slate-900 leading-snug">{row.prompt}</p>
                        <p className="mt-0.5 text-xs text-slate-500 truncate">{row.quizTitle}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-slate-600 whitespace-nowrap">
                        {row.typeLabel}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono-nums text-slate-700">
                        {row.attempts}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono-nums font-semibold text-emerald-700">
                        {row.correctCount}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono-nums font-semibold text-red-700">
                        {row.wrongCount}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                            <div
                              className={`h-full rounded-full ${
                                row.wrongRate >= 40
                                  ? 'bg-red-600'
                                  : row.wrongRate > 0
                                  ? 'bg-amber-500'
                                  : 'bg-emerald-500'
                              }`}
                              style={{ width: `${row.wrongRate}%` }}
                            />
                          </div>
                          <span
                            className={`font-mono-nums text-xs font-bold w-10 text-right ${
                              row.wrongRate >= 40 ? 'text-red-700' : 'text-slate-700'
                            }`}
                          >
                            {row.wrongRate}%
                          </span>
                        </div>
                        {needsReview && (
                          <span className="mt-1 inline-block text-xs font-semibold text-red-700">
                            Cần giảng lại
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Student Attempt History */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Lịch sử lượt làm bài của học sinh</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Hiển thị {filteredAttempts.length} lượt nộp bài gần nhất.
            </p>
          </div>
          {attempts.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Xóa lịch sử làm bài
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Học sinh</th>
                <th className="px-4 py-3 whitespace-nowrap">Lớp</th>
                <th className="px-4 py-3">Bộ đề</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Điểm</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Đúng</th>
                <th className="px-4 py-3 whitespace-nowrap">Thành tích</th>
                <th className="px-5 py-3 text-right whitespace-nowrap">Thời gian làm</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAttempts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-slate-500">
                    Chưa có lượt làm bài nào.
                  </td>
                </tr>
              ) : (
                filteredAttempts.map((att) => (
                  <tr key={att.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                      {att.studentName}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                      {att.studentClass}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 max-w-xs truncate">
                      {att.quizTitle}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono-nums font-bold text-sky-700 whitespace-nowrap">
                      {att.scoreTen.toFixed(1)}/10
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono-nums text-slate-700 whitespace-nowrap">
                      {att.correctCount}/{att.totalQuestions} ({att.accuracyPercent}%)
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-0.5 text-amber-500">
                          {Array.from({ length: att.stars }).map((_, idx) => (
                            <Star key={idx} className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                          ))}
                        </span>
                        {att.maxStreak >= 2 && (
                          <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-amber-700 tabular-nums">
                            <Flame className="h-3.5 w-3.5 text-amber-600" />
                            x{att.maxStreak}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs text-slate-600 whitespace-nowrap">
                      {formatDurationVietnamese(att.timeSpentSeconds)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {confirmClear && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Xóa toàn bộ lịch sử & thống kê?</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Thao tác này sẽ xóa toàn bộ danh sách lượt nộp bài và đặt số lượt làm đúng/sai của các câu hỏi về 0. Bộ đề và câu hỏi vẫn được giữ nguyên.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
                className="min-h-[42px] rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Xác nhận xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
