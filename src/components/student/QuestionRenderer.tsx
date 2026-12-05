import React, { useMemo, useState } from 'react';
import { Check, Link2, RotateCcw, X } from 'lucide-react';
import { Question, StudentAnswerValue } from '../../types';
import { QUESTION_TYPE_LABELS, shuffleRightItems } from '../../utils/quizEngine';

interface QuestionRendererProps {
  question: Question;
  questionIndex: number;
  answer: StudentAnswerValue;
  seedKey: string;
  onChange: (nextAnswer: StudentAnswerValue) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const QuestionRenderer: React.FC<QuestionRendererProps> = ({
  question,
  questionIndex,
  answer,
  seedKey,
  onChange,
}) => {
  const [activeLeftId, setActiveLeftId] = useState<string | null>(null);

  const shuffledRights = useMemo(() => {
    if (question.type !== 'matching') return [];
    return shuffleRightItems(question.pairs, `${seedKey}-${question.id}`);
  }, [question, seedKey]);

  return (
    <div className="space-y-6">
      {/* Header metadata + prompt */}
      <div>
        <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-500">
          <span className="text-sky-700 font-semibold">Câu {questionIndex + 1}</span>
          <span aria-hidden="true">·</span>
          <span>{QUESTION_TYPE_LABELS[question.type]}</span>
        </div>

        <h2 className="mt-2.5 text-lg font-semibold leading-relaxed text-slate-900 sm:text-xl">
          {question.prompt}
        </h2>
      </div>

      {/* 1. Single Choice (A, B, C, D) */}
      {question.type === 'single_choice' && answer.type === 'single_choice' && (
        <div className="space-y-3" role="radiogroup" aria-label="Các phương án trả lời">
          {question.options.map((optionText, idx) => {
            const isSelected = answer.selectedIndex === idx;
            return (
              <button
                key={idx}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onChange({ type: 'single_choice', selectedIndex: idx })}
                className={`flex w-full min-h-[54px] items-center gap-4 rounded-xl border px-4 py-3.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                  isSelected
                    ? 'border-sky-600 bg-sky-50 text-slate-900 ring-1 ring-sky-600'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold transition-colors ${
                    isSelected
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {OPTION_LETTERS[idx]}
                </span>
                <span className="text-base font-medium leading-snug">{optionText}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* 2. True / False Statements */}
      {question.type === 'true_false' && answer.type === 'true_false' && (
        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {question.statements.map((stmt, idx) => {
            const currentVal = answer.choices[stmt.id];
            return (
              <div
                key={stmt.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-bold text-slate-700 tabular-nums">
                    {idx + 1}
                  </span>
                  <p className="text-base font-medium text-slate-800 leading-relaxed">
                    {stmt.text}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 sm:ml-4">
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        type: 'true_false',
                        choices: { ...answer.choices, [stmt.id]: true },
                      })
                    }
                    className={`inline-flex min-h-[44px] min-w-[92px] items-center justify-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                      currentVal === true
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Check className="h-4 w-4" />
                    Đúng
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        type: 'true_false',
                        choices: { ...answer.choices, [stmt.id]: false },
                      })
                    }
                    className={`inline-flex min-h-[44px] min-w-[92px] items-center justify-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                      currentVal === false
                        ? 'border-red-600 bg-red-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <X className="h-4 w-4" />
                    Sai
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 3. Fill in the Blank */}
      {question.type === 'fill_blank' && answer.type === 'fill_blank' && (
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
          <label
            htmlFor={`fill-blank-${question.id}`}
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Nhập từ hoặc cụm từ còn thiếu vào ô bên dưới:
          </label>
          <input
            id={`fill-blank-${question.id}`}
            type="text"
            value={answer.text}
            onChange={(e) => onChange({ type: 'fill_blank', text: e.target.value })}
            placeholder="Gõ đáp án của em..."
            autoComplete="off"
            className="w-full min-h-[52px] rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg font-medium text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
          />
          <p className="mt-2 text-xs text-slate-500">
            Mẹo: Hệ thống không phân biệt chữ hoa hay chữ thường và tự bỏ khoảng trắng thừa.
          </p>
        </div>
      )}

      {/* 4. Matching Pairs */}
      {question.type === 'matching' && answer.type === 'matching' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100 px-4 py-2.5 text-sm text-slate-700">
            <span className="flex items-center gap-2">
              <Link2 className="h-4 w-4 text-sky-600 shrink-0" />
              <span>
                {activeLeftId
                  ? 'Bước 2: Nhấn chọn một mục tương ứng ở cột phải để ghép đôi.'
                  : 'Bước 1: Nhấn chọn một mục ở cột trái, rồi nhấn mục phù hợp ở cột phải.'}
              </span>
            </span>
            {Object.keys(answer.matches).length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setActiveLeftId(null);
                  onChange({ type: 'matching', matches: {} });
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Làm lại câu này
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Left column */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Cột A (Khái niệm / Thiết bị)
              </p>
              {question.pairs.map((pair, idx) => {
                const isSelected = activeLeftId === pair.id;
                const matchedRight = answer.matches[pair.id];
                return (
                  <button
                    key={pair.id}
                    type="button"
                    onClick={() => setActiveLeftId(isSelected ? null : pair.id)}
                    className={`flex w-full min-h-[56px] flex-col justify-center rounded-xl border px-4 py-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                      isSelected
                        ? 'border-sky-600 bg-sky-50 ring-2 ring-sky-600/30'
                        : matchedRight
                        ? 'border-emerald-300 bg-emerald-50/50'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2.5 text-base font-semibold text-slate-900">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-bold text-slate-700 tabular-nums">
                          {idx + 1}
                        </span>
                        <span>{pair.left}</span>
                      </span>
                      {matchedRight && (
                        <span className="text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                          Đã ghép
                        </span>
                      )}
                    </div>
                    {matchedRight && (
                      <p className="mt-1.5 pl-9 text-xs font-medium text-emerald-800">
                        → {matchedRight}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right column */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Cột B (Chức năng / Mô tả)
              </p>
              {shuffledRights.map((rightText, rIdx) => {
                const pairedLeftIndex = question.pairs.findIndex(
                  (p) => answer.matches[p.id] === rightText
                );
                const isUsed = pairedLeftIndex !== -1;

                return (
                  <button
                    key={rightText}
                    type="button"
                    onClick={() => {
                      if (activeLeftId) {
                        const nextMatches = { ...answer.matches };
                        // Remove this rightText from any other left item first so matching is 1-1
                        for (const key of Object.keys(nextMatches)) {
                          if (nextMatches[key] === rightText) {
                            delete nextMatches[key];
                          }
                        }
                        nextMatches[activeLeftId] = rightText;
                        onChange({ type: 'matching', matches: nextMatches });
                        // Auto-advance activeLeftId to next unpaired left item for smooth UX
                        const nextUnpaired = question.pairs.find(
                          (p) => p.id !== activeLeftId && !nextMatches[p.id]
                        );
                        setActiveLeftId(nextUnpaired ? nextUnpaired.id : null);
                      } else if (isUsed) {
                        // Clicking an already paired right item without activeLeftId unpairs it
                        const targetPair = question.pairs[pairedLeftIndex];
                        if (targetPair) {
                          const nextMatches = { ...answer.matches };
                          delete nextMatches[targetPair.id];
                          onChange({ type: 'matching', matches: nextMatches });
                        }
                      }
                    }}
                    className={`flex w-full min-h-[56px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                      activeLeftId
                        ? 'border-sky-300 bg-white hover:border-sky-600 hover:bg-sky-50'
                        : isUsed
                        ? 'border-emerald-300 bg-emerald-50/50'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <span className="text-sm font-medium text-slate-800 sm:text-base">
                      <span className="mr-2 font-bold text-slate-500">
                        {String.fromCharCode(65 + rIdx)}.
                      </span>
                      {rightText}
                    </span>

                    {isUsed && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-800 whitespace-nowrap shrink-0">
                        Ghép mục {pairedLeftIndex + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
