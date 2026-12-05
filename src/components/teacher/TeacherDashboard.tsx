import React, { useState } from 'react';
import { BarChart3, BookCopy, Database, Lock } from 'lucide-react';
import { AppDataSnapshot, QuestionStatRecord, QuizAttempt, QuizSet } from '../../types';
import { TeacherBackupPinTab } from './TeacherBackupPinTab';
import { TeacherQuizManagerTab } from './TeacherQuizManagerTab';
import { TeacherStatsTab } from './TeacherStatsTab';

interface TeacherDashboardProps {
  quizzes: QuizSet[];
  attempts: QuizAttempt[];
  questionStats: Record<string, QuestionStatRecord>;
  currentPin: string;
  onUpdateQuizzes: (nextQuizzes: QuizSet[]) => void;
  onClearHistory: () => void;
  onImportSnapshot: (snapshot: AppDataSnapshot) => void;
  onResetSeed: () => void;
  onChangePin: (newPin: string) => void;
  onLock: () => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  quizzes,
  attempts,
  questionStats,
  currentPin,
  onUpdateQuizzes,
  onClearHistory,
  onImportSnapshot,
  onResetSeed,
  onChangePin,
  onLock,
}) => {
  const [activeTab, setActiveTab] = useState<'stats' | 'quizzes' | 'backup'>('stats');

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Quản lý & Thống kê Giáo viên
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Theo dõi câu hỏi học sinh hay làm sai, chỉnh sửa bộ đề và sao lưu dữ liệu.
          </p>
        </div>

        <button
          type="button"
          onClick={onLock}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <Lock className="h-4 w-4" />
          Khóa khu vực Giáo viên
        </button>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('stats')}
          className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'stats'
              ? 'bg-sky-600 text-white'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          Thống kê câu sai & Lịch sử
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('quizzes')}
          className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'quizzes'
              ? 'bg-sky-600 text-white'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <BookCopy className="h-4 w-4" />
          Quản lý bộ đề & Câu hỏi
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('backup')}
          className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'backup'
              ? 'bg-sky-600 text-white'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Database className="h-4 w-4" />
          Sao lưu & Mã PIN
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'stats' && (
        <TeacherStatsTab
          quizzes={quizzes}
          attempts={attempts}
          questionStats={questionStats}
          onClearHistory={onClearHistory}
        />
      )}

      {activeTab === 'quizzes' && (
        <TeacherQuizManagerTab
          quizzes={quizzes}
          onUpdateQuizzes={onUpdateQuizzes}
        />
      )}

      {activeTab === 'backup' && (
        <TeacherBackupPinTab
          quizzes={quizzes}
          attempts={attempts}
          questionStats={questionStats}
          currentPin={currentPin}
          onImportSnapshot={onImportSnapshot}
          onResetSeed={onResetSeed}
          onChangePin={onChangePin}
        />
      )}
    </div>
  );
};
