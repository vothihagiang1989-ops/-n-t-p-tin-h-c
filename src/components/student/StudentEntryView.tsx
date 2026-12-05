import React, { useState } from 'react';
import { Award, BookOpen, Clock, Flame, Play, Star, Trophy, UserCheck } from 'lucide-react';
import { QuizAttempt, QuizSet } from '../../types';

interface StudentEntryViewProps {
  quizzes: QuizSet[];
  attempts: QuizAttempt[];
  initialStudentName: string;
  initialStudentClass: string;
  onStartQuiz: (quizId: string, studentName: string, studentClass: string) => void;
}

export const StudentEntryView: React.FC<StudentEntryViewProps> = ({
  quizzes,
  attempts,
  initialStudentName,
  initialStudentClass,
  onStartQuiz,
}) => {
  const [selectedQuizId, setSelectedQuizId] = useState<string>(quizzes[0]?.id || '');
  const [studentName, setStudentName] = useState<string>(initialStudentName);
  const [studentClass, setStudentClass] = useState<string>(initialStudentClass);
  const [formError, setFormError] = useState<string>('');
  const [boardTab, setBoardTab] = useState<'recent' | 'top'>('recent');

  const activeQuizId = quizzes.some((q) => q.id === selectedQuizId)
    ? selectedQuizId
    : quizzes[0]?.id || '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = studentName.trim();
    const trimmedClass = studentClass.trim();

    if (!activeQuizId) {
      setFormError('Hiện chưa có bộ đề nào. Nhờ thầy/cô tạo bộ đề trước nhé!');
      return;
    }
    const targetQuiz = quizzes.find((q) => q.id === activeQuizId);
    if (!targetQuiz || targetQuiz.questions.length === 0) {
      setFormError('Bộ đề này chưa có câu hỏi nào. Em hãy chọn bộ đề khác nhé!');
      return;
    }
    if (!trimmedName) {
      setFormError('Em hãy nhập đầy đủ Họ và tên trước khi bắt đầu làm bài.');
      return;
    }
    if (!trimmedClass) {
      setFormError('Em hãy nhập tên Lớp (ví dụ: 4A, 5B) trước khi bắt đầu.');
      return;
    }

    setFormError('');
    onStartQuiz(activeQuizId, trimmedName, trimmedClass);
  };

  const displayedAttempts = [...attempts]
    .sort((a, b) => {
      if (boardTab === 'top') {
        if (b.scoreTen !== a.scoreTen) return b.scoreTen - a.scoreTen;
        if (b.bonusPoints !== a.bonusPoints) return b.bonusPoints - a.bonusPoints;
        return a.timeSpentSeconds - b.timeSpentSeconds;
      }
      return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
    })
    .slice(0, 6);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Ôn tập & Kiểm tra Tin học Tiểu học
        </h1>
        <p className="mt-2 text-base text-slate-600 leading-relaxed">
          Em hãy chọn bộ đề bên dưới, điền Họ tên và Lớp rồi nhấn Bắt đầu để thử sức nhé.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left column: Student Form & Quiz Selection */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6">
          {/* Student info card */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center gap-2.5">
              <UserCheck className="h-5 w-5 text-sky-600 shrink-0" />
              <h2 className="text-lg font-semibold text-slate-900">1. Thông tin học sinh</h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="student-name"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Họ và tên <span className="text-red-600">*</span>
                </label>
                <input
                  id="student-name"
                  type="text"
                  value={studentName}
                  onChange={(e) => {
                    setStudentName(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="Ví dụ: Nguyễn Minh An"
                  className="w-full min-h-[48px] rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="student-class"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Lớp <span className="text-red-600">*</span>
                </label>
                <input
                  id="student-class"
                  type="text"
                  value={studentClass}
                  onChange={(e) => {
                    setStudentClass(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="Ví dụ: 4A"
                  className="w-full min-h-[48px] rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
                />
              </div>
            </div>
          </section>

          {/* Quiz list section */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center gap-2.5">
              <BookOpen className="h-5 w-5 text-sky-600 shrink-0" />
              <h2 className="text-lg font-semibold text-slate-900">2. Chọn bộ đề luyện tập</h2>
            </div>

            {quizzes.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
                Hiện chưa có bộ đề nào trong hệ thống. Thầy/cô vui lòng vào Khu vực Giáo viên để thêm bộ đề.
              </div>
            ) : (
              <div className="space-y-3" role="radiogroup" aria-label="Danh sách bộ đề">
                {quizzes.map((quiz) => {
                  const isSelected = quiz.id === activeQuizId;
                  return (
                    <button
                      key={quiz.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => {
                        setSelectedQuizId(quiz.id);
                        if (formError) setFormError('');
                      }}
                      className={`w-full text-left rounded-xl border p-4 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                        isSelected
                          ? 'border-sky-600 bg-sky-50/60 ring-1 ring-sky-600'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base font-semibold text-slate-900">
                            {quiz.title}
                          </h3>
                          {quiz.description && (
                            <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                              {quiz.description}
                            </p>
                          )}
                          <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500">
                            <span>{quiz.gradeLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{quiz.questions.length} câu hỏi</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Clock className="h-3.5 w-3.5" />
                              {quiz.durationMinutes} phút
                            </span>
                          </div>
                        </div>

                        <div
                          className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                            isSelected ? 'border-sky-600 bg-sky-600' : 'border-slate-300 bg-white'
                          }`}
                        >
                          {isSelected && <span className="h-2 w-2 rounded-full bg-white" />}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {formError}
              </div>
            )}

            <div className="mt-6">
              <button
                type="submit"
                className="inline-flex w-full min-h-[52px] items-center justify-center gap-2.5 rounded-xl bg-sky-600 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-sky-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 whitespace-nowrap"
              >
                <Play className="h-5 w-5 fill-current" />
                Bắt đầu làm bài
              </button>
            </div>
          </section>
        </form>

        {/* Right column: Mini Leaderboard */}
        <aside className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-500 shrink-0" />
              <h2 className="text-lg font-semibold text-slate-900">Bảng vinh danh</h2>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setBoardTab('recent')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  boardTab === 'recent'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Gần nhất
              </button>
              <button
                type="button"
                onClick={() => setBoardTab('top')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  boardTab === 'top'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Điểm cao
              </button>
            </div>
          </div>

          {displayedAttempts.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
              <Award className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm text-slate-600">
                Chưa có lượt làm bài nào. Em hãy là người đầu tiên ghi tên lên bảng vinh danh nhé!
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {displayedAttempts.map((item, idx) => (
                <div key={item.id} className="flex items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold tabular-nums ${
                        idx === 0
                          ? 'bg-amber-100 text-amber-800'
                          : idx === 1
                          ? 'bg-slate-200 text-slate-700'
                          : idx === 2
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {item.studentName}{' '}
                        <span className="font-normal text-slate-500">· Lớp {item.studentClass}</span>
                      </p>
                      <p className="truncate text-xs text-slate-500">{item.quizTitle}</p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end shrink-0">
                    <span className="font-mono-nums text-sm font-bold text-slate-900">
                      {item.scoreTen.toFixed(1)}/10
                    </span>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-0.5 text-amber-500" aria-label={`${item.stars} sao`}>
                        {Array.from({ length: item.stars }).map((_, sIdx) => (
                          <Star key={sIdx} className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                        ))}
                      </span>
                      {item.maxStreak >= 2 && (
                        <span className="inline-flex items-center gap-0.5 text-xs font-medium text-amber-700 tabular-nums">
                          <Flame className="h-3 w-3 text-amber-600" />
                          {item.maxStreak}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
