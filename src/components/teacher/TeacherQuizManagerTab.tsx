import React, { useEffect, useState } from 'react';
import { Check, Edit3, FolderPlus, Plus, Trash2 } from 'lucide-react';
import { Question, QuizSet } from '../../types';
import { QUESTION_TYPE_LABELS } from '../../utils/quizEngine';
import { QuestionEditorModal } from './QuestionEditorModal';

interface TeacherQuizManagerTabProps {
  quizzes: QuizSet[];
  onUpdateQuizzes: (nextQuizzes: QuizSet[]) => void;
}

export const TeacherQuizManagerTab: React.FC<TeacherQuizManagerTabProps> = ({
  quizzes,
  onUpdateQuizzes,
}) => {
  const [selectedQuizId, setSelectedQuizId] = useState<string>(quizzes[0]?.id || '');

  const activeQuiz = quizzes.find((q) => q.id === selectedQuizId) || quizzes[0] || null;

  // Quiz metadata editing form
  const [title, setTitle] = useState(activeQuiz?.title || '');
  const [description, setDescription] = useState(activeQuiz?.description || '');
  const [gradeLabel, setGradeLabel] = useState(activeQuiz?.gradeLabel || '');
  const [durationMinutes, setDurationMinutes] = useState<number>(activeQuiz?.durationMinutes || 12);
  const [saveToast, setSaveToast] = useState<string>('');

  // Modals
  const [showNewQuizModal, setShowNewQuizModal] = useState(false);
  const [newQuizTitle, setNewQuizTitle] = useState('');
  const [newQuizGrade, setNewQuizGrade] = useState('Lớp 4');
  const [newQuizDuration, setNewQuizDuration] = useState(12);
  const [newQuizDesc, setNewQuizDesc] = useState('');

  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [isAddingQuestion, setIsAddingQuestion] = useState(false);
  const [confirmDeleteQuiz, setConfirmDeleteQuiz] = useState<QuizSet | null>(null);
  const [confirmDeleteQuestion, setConfirmDeleteQuestion] = useState<Question | null>(null);

  useEffect(() => {
    if (activeQuiz) {
      setTitle(activeQuiz.title);
      setDescription(activeQuiz.description);
      setGradeLabel(activeQuiz.gradeLabel);
      setDurationMinutes(activeQuiz.durationMinutes);
    }
  }, [activeQuiz?.id]);

  const handleSaveQuizMeta = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuiz) return;
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    const updated = quizzes.map((qz) =>
      qz.id === activeQuiz.id
        ? {
            ...qz,
            title: trimmedTitle,
            description: description.trim(),
            gradeLabel: gradeLabel.trim() || 'Tiểu học',
            durationMinutes: Math.max(1, Math.min(120, Number(durationMinutes) || 10)),
            updatedAt: new Date().toISOString(),
          }
        : qz
    );
    onUpdateQuizzes(updated);
    setSaveToast('Đã lưu thông tin bộ đề.');
    window.setTimeout(() => setSaveToast(''), 2500);
  };

  const handleCreateQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newQuizTitle.trim();
    if (!trimmed) return;
    const now = new Date().toISOString();
    const newId = `quiz-${Date.now()}`;
    const created: QuizSet = {
      id: newId,
      title: trimmed,
      description: newQuizDesc.trim(),
      gradeLabel: newQuizGrade.trim() || 'Lớp 3 – 5',
      durationMinutes: Math.max(1, Math.min(120, Number(newQuizDuration) || 12)),
      questions: [],
      createdAt: now,
      updatedAt: now,
    };
    onUpdateQuizzes([...quizzes, created]);
    setSelectedQuizId(newId);
    setShowNewQuizModal(false);
    setNewQuizTitle('');
    setNewQuizDesc('');
  };

  const handleSaveQuestion = (savedQuestion: Question) => {
    if (!activeQuiz) return;
    const exists = activeQuiz.questions.some((q) => q.id === savedQuestion.id);
    const nextQuestions = exists
      ? activeQuiz.questions.map((q) => (q.id === savedQuestion.id ? savedQuestion : q))
      : [...activeQuiz.questions, savedQuestion];

    onUpdateQuizzes(
      quizzes.map((qz) =>
        qz.id === activeQuiz.id
          ? { ...qz, questions: nextQuestions, updatedAt: new Date().toISOString() }
          : qz
      )
    );
    setEditingQuestion(null);
    setIsAddingQuestion(false);
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (!activeQuiz) return;
    onUpdateQuizzes(
      quizzes.map((qz) =>
        qz.id === activeQuiz.id
          ? {
              ...qz,
              questions: qz.questions.filter((q) => q.id !== questionId),
              updatedAt: new Date().toISOString(),
            }
          : qz
      )
    );
    setConfirmDeleteQuestion(null);
  };

  const handleDeleteQuiz = (quizId: string) => {
    const remaining = quizzes.filter((qz) => qz.id !== quizId);
    onUpdateQuizzes(remaining);
    setSelectedQuizId(remaining[0]?.id || '');
    setConfirmDeleteQuiz(null);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* Left Sidebar: Quiz List */}
      <aside className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">Danh sách bộ đề</h2>
          <button
            type="button"
            onClick={() => setShowNewQuizModal(true)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
          >
            <FolderPlus className="h-4 w-4" />
            Thêm bộ đề
          </button>
        </div>

        {quizzes.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
            Chưa có bộ đề nào. Hãy nhấn "Thêm bộ đề" để tạo mới.
          </p>
        ) : (
          <div className="space-y-2">
            {quizzes.map((qz) => {
              const isSelected = activeQuiz?.id === qz.id;
              return (
                <button
                  key={qz.id}
                  type="button"
                  onClick={() => setSelectedQuizId(qz.id)}
                  className={`w-full text-left rounded-xl border p-3.5 transition-colors ${
                    isSelected
                      ? 'border-sky-600 bg-sky-50/70'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-900 leading-snug">{qz.title}</p>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {qz.gradeLabel} · {qz.questions.length} câu · {qz.durationMinutes} phút
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </aside>

      {/* Main Editor Column */}
      <div className="lg:col-span-8 space-y-6">
        {!activeQuiz ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Chọn hoặc tạo một bộ đề để chỉnh sửa câu hỏi.
          </div>
        ) : (
          <>
            {/* Quiz Settings Form */}
            <form
              onSubmit={handleSaveQuizMeta}
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">Thông tin bộ đề</h2>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteQuiz(activeQuiz)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 whitespace-nowrap"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Xóa bộ đề
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="sm:col-span-6">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tên bộ đề
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full min-h-[42px] rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Khối lớp
                  </label>
                  <input
                    type="text"
                    value={gradeLabel}
                    onChange={(e) => setGradeLabel(e.target.value)}
                    className="w-full min-h-[42px] rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Thời gian (phút)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full min-h-[42px] rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-nums text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mô tả ngắn
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="text-xs font-semibold text-emerald-700">
                  {saveToast && (
                    <span className="inline-flex items-center gap-1">
                      <Check className="h-4 w-4" />
                      {saveToast}
                    </span>
                  )}
                </div>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                >
                  Lưu thông tin bộ đề
                </button>
              </div>
            </form>

            {/* Questions List */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Câu hỏi trong bộ đề ({activeQuiz.questions.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Hỗ trợ đầy đủ 4 dạng: Trắc nghiệm, Đúng/Sai, Điền khuyết, Ghép đôi.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddingQuestion(true)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  Thêm câu hỏi
                </button>
              </div>

              {activeQuiz.questions.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                  <p className="text-sm text-slate-600">
                    Bộ đề này chưa có câu hỏi nào. Nhấn "Thêm câu hỏi" để bắt đầu soạn câu hỏi.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {activeQuiz.questions.map((q, idx) => (
                    <div
                      key={q.id}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                          <span className="font-bold text-slate-900 tabular-nums">
                            Câu {idx + 1}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{QUESTION_TYPE_LABELS[q.type]}</span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-slate-900 leading-snug">
                          {q.prompt}
                        </p>
                        <p className="mt-1 text-xs text-slate-600">
                          {q.type === 'single_choice' &&
                            `Đáp án đúng: ${['A', 'B', 'C', 'D'][q.correctIndex]}. ${q.options[q.correctIndex]}`}
                          {q.type === 'true_false' &&
                            `${q.statements.length} mệnh đề (${q.statements
                              .map((s) => (s.isTrue ? 'Đ' : 'S'))
                              .join(', ')})`}
                          {q.type === 'fill_blank' && `Đáp án chấp nhận: ${q.acceptedAnswers}`}
                          {q.type === 'matching' && `${q.pairs.length} cặp ghép đôi`}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingQuestion(q)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteQuestion(q)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 whitespace-nowrap"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Xóa
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      {/* Add / Edit Question Modal */}
      {(isAddingQuestion || editingQuestion) && (
        <QuestionEditorModal
          initialQuestion={editingQuestion}
          onSave={handleSaveQuestion}
          onClose={() => {
            setIsAddingQuestion(false);
            setEditingQuestion(null);
          }}
        />
      )}

      {/* New Quiz Modal */}
      {showNewQuizModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Tạo bộ đề mới</h3>
            <form onSubmit={handleCreateQuiz} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tên bộ đề <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newQuizTitle}
                  onChange={(e) => setNewQuizTitle(e.target.value)}
                  placeholder="Ví dụ: Bộ đề 3: Soạn thảo văn bản Word"
                  className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Khối lớp
                  </label>
                  <input
                    type="text"
                    value={newQuizGrade}
                    onChange={(e) => setNewQuizGrade(e.target.value)}
                    placeholder="Lớp 4"
                    className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Thời gian (phút)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={newQuizDuration}
                    onChange={(e) => setNewQuizDuration(Number(e.target.value))}
                    className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono-nums text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mô tả ngắn
                </label>
                <input
                  type="text"
                  value={newQuizDesc}
                  onChange={(e) => setNewQuizDesc(e.target.value)}
                  placeholder="Nội dung kiến thức chính..."
                  className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewQuizModal(false)}
                  className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] rounded-lg bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-700"
                >
                  Tạo bộ đề
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Quiz */}
      {confirmDeleteQuiz && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Xóa bộ đề?</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Thầy/cô có chắc muốn xóa bộ đề <strong>{confirmDeleteQuiz.title}</strong> và toàn bộ câu hỏi bên trong không?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteQuiz(null)}
                className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => handleDeleteQuiz(confirmDeleteQuiz.id)}
                className="min-h-[42px] rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Xóa bộ đề
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Question */}
      {confirmDeleteQuestion && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Xóa câu hỏi?</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Thầy/cô có chắc muốn xóa câu hỏi: "{confirmDeleteQuestion.prompt}"?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteQuestion(null)}
                className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => handleDeleteQuestion(confirmDeleteQuestion.id)}
                className="min-h-[42px] rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Xóa câu hỏi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
