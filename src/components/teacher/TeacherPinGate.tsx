import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, Lock } from 'lucide-react';

interface TeacherPinGateProps {
  correctPin: string;
  onUnlock: () => void;
}

export const TeacherPinGate: React.FC<TeacherPinGateProps> = ({ correctPin, onUnlock }) => {
  const [pinInput, setPinInput] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === correctPin) {
      setError('');
      onUnlock();
    } else {
      setError('Mã PIN chưa chính xác. Thầy/cô vui lòng thử lại.');
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-xl border border-slate-200 bg-white p-7">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
          <Lock className="h-6 w-6" />
        </div>

        <h1 className="mt-4 text-xl font-bold text-slate-900">
          Khu vực dành cho Giáo viên
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
          Vui lòng nhập mã PIN để quản lý bộ đề, ngân hàng câu hỏi và xem thống kê câu làm sai.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="teacher-pin-input" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Mã PIN truy cập
            </label>
            <div className="relative">
              <input
                id="teacher-pin-input"
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Nhập mã PIN (mặc định: 1234)"
                autoFocus
                className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white pl-4 pr-12 py-2.5 text-base font-mono-nums tracking-widest text-slate-900 placeholder:tracking-normal placeholder:font-sans placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                aria-label={showPin ? 'Ẩn mã PIN' : 'Hiện mã PIN'}
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              >
                {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Mã PIN mặc định ban đầu là <span className="font-mono-nums font-semibold text-slate-700">1234</span>. Thầy/cô có thể đổi mã PIN sau khi đăng nhập.
            </p>
          </div>

          {error && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap"
          >
            <KeyRound className="h-4 w-4" />
            Mở khóa khu vực Giáo viên
          </button>
        </form>
      </div>
    </div>
  );
};
