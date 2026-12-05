import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import {
  MatchingPair,
  Question,
  QuestionType,
  TrueFalseStatement,
} from '../../types';
import { QUESTION_TYPE_LABELS } from '../../utils/quizEngine';

interface QuestionEditorModalProps {
  initialQuestion?: Question | null;
  onSave: (question: Question) => void;
  onClose: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function genId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export const QuestionEditorModal: React.FC<QuestionEditorModalProps> = ({
  initialQuestion,
  onSave,
  onClose,
}) => {
  const [type, setType] = useState<QuestionType>(initialQuestion?.type || 'single_choice');
  const [prompt, setPrompt] = useState<string>(initialQuestion?.prompt || '');
  const [explanation, setExplanation] = useState<string>(initialQuestion?.explanation || '');

  // Single choice state
  const [options, setOptions] = useState<[string, string, string, string]>(
    initialQuestion?.type === 'single_choice'
      ? [...initialQuestion.options] as [string, string, string, string]
      : ['', '', '', '']
  );
  const [correctIndex, setCorrectIndex] = useState<number>(
    initialQuestion?.type === 'single_choice' ? initialQuestion.correctIndex : 0
  );

  // True / False state
  const [statements, setStatements] = useState<TrueFalseStatement[]>(
    initialQuestion?.type === 'true_false'
      ? initialQuestion.statements.map((s) => ({ ...s }))
      : [
          { id: genId('stmt'), text: '', isTrue: true },
          { id: genId('stmt'), text: '', isTrue: false },
        ]
  );

  // Fill blank state
  const [acceptedAnswers, setAcceptedAnswers] = useState<string>(
    initialQuestion?.type === 'fill_blank' ? initialQuestion.acceptedAnswers : ''
  );

  // Matching state
  const [pairs, setPairs] = useState<MatchingPair[]>(
    initialQuestion?.type === 'matching'
      ? initialQuestion.pairs.map((p) => ({ ...p }))
      : [
          { id: genId('pair'), left: '', right: '' },
          { id: genId('pair'), left: '', right: '' },
          { id: genId('pair'), left: '', right: '' },
        ]
  );

  const [error, setError] = useState<string>('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt) {
      setError('Vui lòng nhập nội dung câu hỏi.');
      return;
    }

    const qId = initialQuestion?.id || genId('q');
    const trimmedExp = explanation.trim() || undefined;

    if (type === 'single_choice') {
      const cleaned = options.map((o) => o.trim()) as [string, string, string, string];
      if (cleaned.some((o) => !o)) {
        setError('Vui lòng nhập đầy đủ cả 4 phương án A, B, C, D.');
        return;
      }
      onSave({
        id: qId,
        type: 'single_choice',
        prompt: trimmedPrompt,
        options: cleaned,
        correctIndex,
        explanation: trimmedExp,
      });
      return;
    }

    if (type === 'true_false') {
      const cleanedStmts = statements.map((s) => ({ ...s, text: s.text.trim() }));
      if (cleanedStmts.length === 0 || cleanedStmts.some((s) => !s.text)) {
        setError('Vui lòng nhập đầy đủ nội dung cho từng mệnh đề Đúng / Sai.');
        return;
      }
      onSave({
        id: qId,
        type: 'true_false',
        prompt: trimmedPrompt,
        statements: cleanedStmts,
        explanation: trimmedExp,
      });
      return;
    }

    if (type === 'fill_blank') {
      const tokens = acceptedAnswers
        .split('|')
        .map((t) => t.trim())
        .filter(Boolean);
      if (tokens.length === 0) {
        setError('Vui lòng nhập ít nhất một đáp án đúng cho câu điền khuyết.');
        return;
      }
      onSave({
        id: qId,
        type: 'fill_blank',
        prompt: trimmedPrompt,
        acceptedAnswers: tokens.join('|'),
        explanation: trimmedExp,
      });
      return;
    }

    if (type === 'matching') {
      const cleanedPairs = pairs.map((p) => ({
        ...p,
        left: p.left.trim(),
        right: p.right.trim(),
      }));
      if (cleanedPairs.length < 2 || cleanedPairs.some((p) => !p.left || !p.right)) {
        setError('Câu ghép đôi cần ít nhất 2 cặp và không được để trống cột trái/phải.');
        return;
      }
      onSave({
        id: qId,
        type: 'matching',
        prompt: trimmedPrompt,
        pairs: cleanedPairs,
        explanation: trimmedExp,
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="question-editor-title"
    >
      <div className="my-8 w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <h2 id="question-editor-title" className="text-lg font-bold text-slate-900">
            {initialQuestion ? 'Chỉnh sửa câu hỏi' : 'Thêm câu hỏi mới'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-5">
          {/* Question Type Selector */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Dạng câu hỏi
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((qt) => (
                <button
                  key={qt}
                  type="button"
                  onClick={() => {
                    setType(qt);
                    setError('');
                  }}
                  className={`min-h-[42px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    type === qt
                      ? 'border-sky-600 bg-sky-50 text-sky-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {QUESTION_TYPE_LABELS[qt]}
                </button>
              ))}
            </div>
          </div>

          {/* Prompt */}
          <div>
            <label htmlFor="q-prompt" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Nội dung câu hỏi <span className="text-red-600">*</span>
            </label>
            <textarea
              id="q-prompt"
              rows={3}
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value);
                if (error) setError('');
              }}
              placeholder={
                type === 'fill_blank'
                  ? 'Ví dụ: Phím dài nhất trên bàn phím là phím ___.'
                  : 'Nhập nội dung câu hỏi cho học sinh...'
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
            />
          </div>

          {/* Dynamic Section by Type */}
          {type === 'single_choice' && (
            <div className="space-y-3 rounded-xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-800">
                Các phương án & Đáp án đúng
              </p>
              {options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <label className="flex items-center gap-2 cursor-pointer shrink-0">
                    <input
                      type="radio"
                      name="single-choice-correct"
                      checked={correctIndex === idx}
                      onChange={() => setCorrectIndex(idx)}
                      className="h-4 w-4 text-sky-600 focus:ring-sky-600"
                    />
                    <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white border border-slate-300 text-xs font-bold text-slate-700">
                      {OPTION_LETTERS[idx]}
                    </span>
                  </label>
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...options] as [string, string, string, string];
                      next[idx] = e.target.value;
                      setOptions(next);
                    }}
                    placeholder={`Nội dung đáp án ${OPTION_LETTERS[idx]}`}
                    className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                </div>
              ))}
              <p className="text-xs text-slate-500">
                Chọn nút tròn bên trái chữ cái để đánh dấu đáp án đúng.
              </p>
            </div>
          )}

          {type === 'true_false' && (
            <div className="space-y-3 rounded-xl bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-800">
                  Danh sách mệnh đề Đúng / Sai
                </p>
                {statements.length < 5 && (
                  <button
                    type="button"
                    onClick={() =>
                      setStatements((prev) => [
                        ...prev,
                        { id: genId('stmt'), text: '', isTrue: true },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-800 whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Thêm ý
                  </button>
                )}
              </div>

              {statements.map((stmt, idx) => (
                <div key={stmt.id} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    value={stmt.text}
                    onChange={(e) =>
                      setStatements((prev) =>
                        prev.map((s) => (s.id === stmt.id ? { ...s, text: e.target.value } : s))
                      )
                    }
                    placeholder={`Mệnh đề ${idx + 1}...`}
                    className="flex-1 min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setStatements((prev) =>
                          prev.map((s) => (s.id === stmt.id ? { ...s, isTrue: true } : s))
                        )
                      }
                      className={`min-h-[38px] rounded-lg border px-3 text-xs font-semibold ${
                        stmt.isTrue
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      Đúng
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setStatements((prev) =>
                          prev.map((s) => (s.id === stmt.id ? { ...s, isTrue: false } : s))
                        )
                      }
                      className={`min-h-[38px] rounded-lg border px-3 text-xs font-semibold ${
                        !stmt.isTrue
                          ? 'border-red-600 bg-red-600 text-white'
                          : 'border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      Sai
                    </button>
                    {statements.length > 1 && (
                      <button
                        type="button"
                        aria-label="Xóa mệnh đề"
                        onClick={() =>
                          setStatements((prev) => prev.filter((s) => s.id !== stmt.id))
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {type === 'fill_blank' && (
            <div className="space-y-2 rounded-xl bg-slate-50 p-4">
              <label
                htmlFor="fill-accepted"
                className="block text-sm font-semibold text-slate-800"
              >
                Các đáp án được chấp nhận (phân tách bằng dấu <code className="font-mono">|</code>)
              </label>
              <input
                id="fill-accepted"
                type="text"
                value={acceptedAnswers}
                onChange={(e) => setAcceptedAnswers(e.target.value)}
                placeholder="Ví dụ: Space|Spacebar|phím cách"
                className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
              />
              <p className="text-xs text-slate-500">
                Hệ thống tự động bỏ qua chữ hoa/thường và khoảng trắng thừa khi chấm điểm.
              </p>
            </div>
          )}

          {type === 'matching' && (
            <div className="space-y-3 rounded-xl bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-800">
                  Các cặp ghép đúng (Cột trái – Cột phải)
                </p>
                {pairs.length < 6 && (
                  <button
                    type="button"
                    onClick={() =>
                      setPairs((prev) => [
                        ...prev,
                        { id: genId('pair'), left: '', right: '' },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-800 whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Thêm cặp
                  </button>
                )}
              </div>

              {pairs.map((pair, idx) => (
                <div key={pair.id} className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 w-5 shrink-0 tabular-nums">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    value={pair.left}
                    onChange={(e) =>
                      setPairs((prev) =>
                        prev.map((p) => (p.id === pair.id ? { ...p, left: e.target.value } : p))
                      )
                    }
                    placeholder="Cột trái (thiết bị/khái niệm)"
                    className="flex-1 min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                  <span className="text-slate-400">→</span>
                  <input
                    type="text"
                    value={pair.right}
                    onChange={(e) =>
                      setPairs((prev) =>
                        prev.map((p) => (p.id === pair.id ? { ...p, right: e.target.value } : p))
                      )
                    }
                    placeholder="Cột phải (chức năng/mô tả)"
                    className="flex-1 min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                  {pairs.length > 2 && (
                    <button
                      type="button"
                      aria-label="Xóa cặp"
                      onClick={() => setPairs((prev) => prev.filter((p) => p.id !== pair.id))}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Explanation */}
          <div>
            <label htmlFor="q-exp" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Giải thích ngắn cho học sinh (tùy chọn)
            </label>
            <input
              id="q-exp"
              type="text"
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Hiển thị khi học sinh xem lại đáp án sau khi nộp bài..."
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </div>

          {error && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-700 whitespace-nowrap"
            >
              {initialQuestion ? 'Lưu thay đổi' : 'Thêm câu hỏi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
