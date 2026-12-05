import React, { useRef, useState } from 'react';
import { Check, Download, KeyRound, RotateCcw, Upload } from 'lucide-react';
import { AppDataSnapshot, QuestionStatRecord, QuizAttempt, QuizSet } from '../../types';
import { validateImportedSnapshot } from '../../utils/storage';

interface TeacherBackupPinTabProps {
  quizzes: QuizSet[];
  attempts: QuizAttempt[];
  questionStats: Record<string, QuestionStatRecord>;
  currentPin: string;
  onImportSnapshot: (snapshot: AppDataSnapshot) => void;
  onResetSeed: () => void;
  onChangePin: (newPin: string) => void;
}

export const TeacherBackupPinTab: React.FC<TeacherBackupPinTabProps> = ({
  quizzes,
  attempts,
  questionStats,
  currentPin,
  onImportSnapshot,
  onResetSeed,
  onChangePin,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupNotice, setBackupNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [confirmReset, setConfirmReset] = useState(false);

  // PIN change state
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinMessage, setPinMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const handleExportJson = () => {
    const payload: AppDataSnapshot = {
      version: 1,
      quizzes,
      attempts,
      questionStats,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `tin-hoc-tieu-hoc-du-lieu-${dateStr}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setBackupNotice({ type: 'success', text: 'Đã xuất tệp sao lưu dữ liệu JSON thành công.' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const valid = validateImportedSnapshot(parsed);
      if (!valid) {
        setBackupNotice({
          type: 'error',
          text: 'Tệp JSON không đúng định dạng dữ liệu của ứng dụng.',
        });
        return;
      }
      onImportSnapshot(valid);
      setBackupNotice({
        type: 'success',
        text: `Đã nhập thành công ${valid.quizzes.length} bộ đề và ${valid.attempts.length} lượt làm bài.`,
      });
    } catch {
      setBackupNotice({
        type: 'error',
        text: 'Không thể đọc tệp JSON. Vui lòng kiểm tra lại tệp sao lưu.',
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmitPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (oldPin.trim() !== currentPin) {
      setPinMessage({ type: 'error', text: 'Mã PIN hiện tại chưa chính xác.' });
      return;
    }
    if (newPin.trim().length < 4 || newPin.trim().length > 12) {
      setPinMessage({ type: 'error', text: 'Mã PIN mới cần dài từ 4 đến 12 ký tự.' });
      return;
    }
    if (newPin.trim() !== confirmPin.trim()) {
      setPinMessage({ type: 'error', text: 'Xác nhận mã PIN mới không khớp.' });
      return;
    }
    onChangePin(newPin.trim());
    setOldPin('');
    setNewPin('');
    setConfirmPin('');
    setPinMessage({ type: 'success', text: 'Đã đổi mã PIN khu vực Giáo viên thành công.' });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-start">
      {/* Backup & Restore Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Sao lưu & Phục hồi dữ liệu</h2>
          <p className="mt-1 text-sm text-slate-600 leading-relaxed">
            Toàn bộ bộ đề, câu hỏi, lịch sử làm bài và thống kê được lưu tự động trên trình duyệt. Thầy/cô có thể xuất file JSON để mang sang máy khác hoặc sao lưu an toàn.
          </p>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            Xuất dữ liệu (JSON)
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            <Upload className="h-4 w-4" />
            Nhập dữ liệu từ tệp (JSON)
          </button>

          <div className="border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              Đặt lại dữ liệu mẫu ban đầu
            </button>
          </div>
        </div>

        {backupNotice && (
          <div
            role="status"
            className={`rounded-lg border px-4 py-3 text-sm font-medium ${
              backupNotice.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            {backupNotice.text}
          </div>
        )}
      </section>

      {/* Change Teacher PIN Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2.5">
          <KeyRound className="h-5 w-5 text-sky-600 shrink-0" />
          <h2 className="text-lg font-bold text-slate-900">Đổi mã PIN giáo viên</h2>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Bảo vệ khu vực chỉnh sửa đề và xem thống kê khỏi học sinh truy cập nhầm.
        </p>

        <form onSubmit={handleSubmitPin} className="mt-5 space-y-4">
          <div>
            <label htmlFor="old-pin" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Mã PIN hiện tại
            </label>
            <input
              id="old-pin"
              type="password"
              value={oldPin}
              onChange={(e) => {
                setOldPin(e.target.value);
                if (pinMessage) setPinMessage(null);
              }}
              placeholder="Nhập mã PIN đang dùng"
              className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="new-pin" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Mã PIN mới (từ 4 ký tự trở lên)
            </label>
            <input
              id="new-pin"
              type="password"
              value={newPin}
              onChange={(e) => {
                setNewPin(e.target.value);
                if (pinMessage) setPinMessage(null);
              }}
              placeholder="Nhập mã PIN mới"
              className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="confirm-pin" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Nhập lại mã PIN mới
            </label>
            <input
              id="confirm-pin"
              type="password"
              value={confirmPin}
              onChange={(e) => {
                setConfirmPin(e.target.value);
                if (pinMessage) setPinMessage(null);
              }}
              placeholder="Xác nhận lại mã PIN mới"
              className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none"
            />
          </div>

          {pinMessage && (
            <div
              role="status"
              className={`flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-sm font-medium ${
                pinMessage.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              {pinMessage.type === 'success' && <Check className="h-4 w-4 shrink-0" />}
              <span>{pinMessage.text}</span>
            </div>
          )}

          <button
            type="submit"
            className="min-h-[44px] w-full rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
          >
            Cập nhật mã PIN
          </button>
        </form>
      </section>

      {/* Confirm Reset Modal */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Đặt lại dữ liệu mẫu?</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Thao tác này sẽ khôi phục 2 bộ đề mẫu ban đầu cùng dữ liệu thống kê mẫu. Các bộ đề hoặc câu hỏi thầy/cô tự thêm trước đó sẽ bị thay thế (nên xuất file JSON sao lưu trước nếu cần).
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetSeed();
                  setConfirmReset(false);
                  setBackupNotice({
                    type: 'success',
                    text: 'Đã khôi phục toàn bộ dữ liệu mẫu ban đầu.',
                  });
                }}
                className="min-h-[42px] rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Xác nhận đặt lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
