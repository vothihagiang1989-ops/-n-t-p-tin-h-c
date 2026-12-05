import { QuizAttempt, QuestionStatRecord, QuizSet } from '../types';

export const SEED_QUIZZES: QuizSet[] = [
  {
    id: 'quiz-1-hardware-basics',
    title: 'Bộ đề 1: Làm quen với Máy tính & Thiết bị cơ bản',
    description:
      'Ôn tập các bộ phận cơ bản của máy tính, thao tác chuột, phím chức năng trên bàn phím và tư thế ngồi học đúng cách.',
    gradeLabel: 'Lớp 3 – 4',
    durationMinutes: 12,
    createdAt: '2026-09-01T08:00:00.000Z',
    updatedAt: '2026-09-01T08:00:00.000Z',
    questions: [
      {
        id: 'q1-1',
        type: 'single_choice',
        prompt: 'Bộ phận nào của máy tính dùng để hiển thị hình ảnh, văn bản cho người dùng quan sát?',
        options: ['Thân máy', 'Màn hình', 'Bàn phím', 'Chuột máy tính'],
        correctIndex: 1,
        explanation: 'Màn hình là thiết bị ra giúp hiển thị hình ảnh, chữ viết và kết quả làm việc của máy tính.',
      },
      {
        id: 'q1-2',
        type: 'single_choice',
        prompt: 'Khi muốn mở một phần mềm hoặc thư mục trên màn hình nền, em thường thực hiện thao tác chuột nào?',
        options: [
          'Nhấp chuột phải một lần',
          'Nhấp đúp chuột trái (nháy đúp)',
          'Cuộn con lăn chuột xuống dưới',
          'Giữ nút chuột phải và kéo',
        ],
        correctIndex: 1,
        explanation: 'Nhấp đúp chuột trái (nháy nhanh 2 lần liên tiếp vào nút trái chuột) dùng để mở biểu tượng, tệp hoặc thư mục.',
      },
      {
        id: 'q1-3',
        type: 'true_false',
        prompt: 'Em hãy cho biết các nhận định sau về các bộ phận và thao tác máy tính là Đúng hay Sai:',
        statements: [
          {
            id: 'q1-3-s1',
            text: 'Bàn phím là thiết bị giúp em nhập chữ, số và ký hiệu vào máy tính.',
            isTrue: true,
          },
          {
            id: 'q1-3-s2',
            text: 'Khi sử dụng máy tính, mắt nên cách màn hình khoảng 50 cm đến 80 cm.',
            isTrue: true,
          },
          {
            id: 'q1-3-s3',
            text: 'Em có thể dùng khăn ướt sũng nước để lau trực tiếp lên màn hình khi máy đang bật.',
            isTrue: false,
          },
        ],
        explanation: 'Không dùng khăn ướt sũng lau thiết bị điện tử đang bật vì có thể gây chập điện và hỏng máy.',
      },
      {
        id: 'q1-4',
        type: 'fill_blank',
        prompt: 'Phím dài nhất trên bàn phím dùng để gõ dấu cách giữa các từ gọi là phím ___.',
        acceptedAnswers: 'Space|Spacebar|phím cách|dấu cách',
        explanation: 'Phím cách (Space / Spacebar) là phím dài nhất nằm ở hàng dưới cùng của bàn phím.',
      },
      {
        id: 'q1-5',
        type: 'matching',
        prompt: 'Em hãy ghép mỗi thiết bị máy tính ở cột trái với chức năng phù hợp ở cột phải:',
        pairs: [
          { id: 'q1-5-p1', left: 'Chuột máy tính', right: 'Điều khiển con trỏ trên màn hình' },
          { id: 'q1-5-p2', left: 'Loa máy tính', right: 'Phát ra âm thanh để nghe' },
          { id: 'q1-5-p3', left: 'Máy in', right: 'Đưa văn bản, hình ảnh ra giấy' },
          { id: 'q1-5-p4', left: 'Thân máy (CPU)', right: 'Xử lý thông tin và điều khiển hoạt động' },
        ],
        explanation: 'Mỗi thiết bị ngoại vi và phần cứng đảm nhận một vai trò nhập, xử lý hoặc xuất thông tin riêng.',
      },
      {
        id: 'q1-6',
        type: 'single_choice',
        prompt: 'Trên bàn phím, phím nào dùng để xuống dòng mới khi em đang soạn thảo văn bản?',
        options: ['Phím Shift', 'Phím Caps Lock', 'Phím Enter', 'Phím Esc'],
        correctIndex: 2,
        explanation: 'Phím Enter dùng để xuống dòng trong soạn thảo hoặc xác nhận thực hiện lệnh.',
      },
      {
        id: 'q1-7',
        type: 'fill_blank',
        prompt: 'Để xóa một ký tự đứng ngay bên trái con trỏ soạn thảo, em nhấn phím ___.',
        acceptedAnswers: 'Backspace|phím Backspace',
        explanation: 'Phím Backspace xóa ký tự ở bên trái con trỏ, còn phím Delete xóa ký tự ở bên phải con trỏ.',
      },
      {
        id: 'q1-8',
        type: 'true_false',
        prompt: 'Đánh giá Đúng hoặc Sai về phần cứng và phần mềm máy tính:',
        statements: [
          {
            id: 'q1-8-s1',
            text: 'Phần mềm Paint dùng để vẽ tranh trên máy tính.',
            isTrue: true,
          },
          {
            id: 'q1-8-s2',
            text: 'Màn hình và bàn phím là phần mềm máy tính.',
            isTrue: false,
          },
          {
            id: 'q1-8-s3',
            text: 'Không có phần mềm thì phần cứng máy tính không thể thực hiện công việc có ích cho người dùng.',
            isTrue: true,
          },
        ],
        explanation: 'Màn hình và bàn phím là phần cứng (chạm tay vào được), còn Paint hay Word là phần mềm.',
      },
      {
        id: 'q1-9',
        type: 'single_choice',
        prompt: 'Khi đặt tay lên hàng phím cơ sở (hàng phím ở giữa khu vực phím chữ), hai ngón trỏ của em đặt lên hai phím có gai là phím nào?',
        options: ['Phím A và phím L', 'Phím F và phím J', 'Phím G và phím H', 'Phím S và phím K'],
        correctIndex: 1,
        explanation: 'Hai phím F và J có gờ nổi nhỏ giúp người gõ xác định đúng vị trí hàng phím cơ sở mà không cần nhìn bàn phím.',
      },
      {
        id: 'q1-10',
        type: 'matching',
        prompt: 'Ghép các phím chức năng ở cột trái với công dụng đúng ở cột phải:',
        pairs: [
          { id: 'q1-10-p1', left: 'Caps Lock', right: 'Bật hoặc tắt chế độ gõ chữ in hoa liên tục' },
          { id: 'q1-10-p2', left: 'Delete', right: 'Xóa ký tự bên phải con trỏ hoặc xóa đối tượng đang chọn' },
          { id: 'q1-10-p3', left: 'Phím mũi tên', right: 'Di chuyển con trỏ lên, xuống, trái, phải' },
        ],
        explanation: 'Nắm vững phím Caps Lock, Delete và các phím mũi tên giúp soạn thảo văn bản nhanh hơn.',
      },
      {
        id: 'q1-11',
        type: 'fill_blank',
        prompt: 'Để gõ chữ in hoa hoặc ký tự phía trên của một phím bất kỳ trong khi giữ phím, em giữ phím ___ rồi bấm phím chữ cần gõ.',
        acceptedAnswers: 'Shift|phím Shift',
        explanation: 'Giữ phím Shift kết hợp gõ phím chữ sẽ cho ra chữ in hoa (khi Caps Lock đang tắt).',
      },
      {
        id: 'q1-12',
        type: 'true_false',
        prompt: 'Nhận định Đúng hoặc Sai về tư thế ngồi và bảo vệ sức khỏe khi dùng máy tính:',
        statements: [
          {
            id: 'q1-12-s1',
            text: 'Nên ngồi thẳng lưng, vai thả lỏng, hai bàn chân đặt thoải mái trên sàn.',
            isTrue: true,
          },
          {
            id: 'q1-12-s2',
            text: 'Em nên nhìn liên tục vào màn hình suốt 3 tiếng không cần nghỉ mắt.',
            isTrue: false,
          },
        ],
        explanation: 'Cứ sau khoảng 20–30 phút sử dụng máy tính, em nên cho mắt nghỉ ngơi và thư giãn.',
      },
    ],
  },
  {
    id: 'quiz-2-files-safety',
    title: 'Bộ đề 2: Tệp, Thư mục & An toàn Thông tin',
    description:
      'Kiến thức về quản lý tệp và thư mục trên máy tính, sao lưu dữ liệu an toàn và bảo vệ thông tin cá nhân khi dùng Internet.',
    gradeLabel: 'Lớp 4 – 5',
    durationMinutes: 15,
    createdAt: '2026-09-02T08:00:00.000Z',
    updatedAt: '2026-09-02T08:00:00.000Z',
    questions: [
      {
        id: 'q2-1',
        type: 'single_choice',
        prompt: 'Biểu tượng hình chiếc cặp màu vàng trên máy tính Windows thường đại diện cho đối tượng nào?',
        options: ['Thùng rác (Recycle Bin)', 'Thư mục (Folder)', 'Trình duyệt web', 'Tệp âm thanh'],
        correctIndex: 1,
        explanation: 'Thư mục (Folder) có biểu tượng giống chiếc cặp màu vàng dùng để chứa tệp và các thư mục con.',
      },
      {
        id: 'q2-2',
        type: 'single_choice',
        prompt: 'Hành động nào giúp em giữ lại bản gốc ở vị trí cũ và tạo thêm một bản giống hệt ở vị trí mới?',
        options: [
          'Cắt (Cut) và Dán (Paste)',
          'Sao chép (Copy) và Dán (Paste)',
          'Xóa (Delete)',
          'Đổi tên (Rename)',
        ],
        correctIndex: 1,
        explanation: 'Sao chép (Copy) + Dán (Paste) tạo bản sao ở nơi mới mà vẫn giữ nguyên bản gốc.',
      },
      {
        id: 'q2-3',
        type: 'true_false',
        prompt: 'Em hãy xác định các phát biểu sau về cây thư mục là Đúng hay Sai:',
        statements: [
          {
            id: 'q2-3-s1',
            text: 'Một thư mục có thể chứa nhiều tệp tin và các thư mục con khác.',
            isTrue: true,
          },
          {
            id: 'q2-3-s2',
            text: 'Trong cùng một thư mục, ta có thể đặt hai thư mục con có tên giống hệt nhau hoàn toàn.',
            isTrue: false,
          },
          {
            id: 'q2-3-s3',
            text: 'Sắp xếp tệp vào đúng thư mục theo môn học giúp em tìm bài tập nhanh hơn.',
            isTrue: true,
          },
        ],
        explanation: 'Trong cùng một thư mục mẹ không thể tồn tại hai thư mục con trùng tên nhau hoàn toàn.',
      },
      {
        id: 'q2-4',
        type: 'fill_blank',
        prompt: 'Thiết bị nhỏ gọn thường cắm vào cổng USB để lưu trữ và mang dữ liệu đi nơi khác gọi là ___.',
        acceptedAnswers: 'USB|ổ đĩa USB|thẻ nhớ USB|ổ USB',
        explanation: 'USB (ổ đĩa flash USB) là thiết bị lưu trữ di động phổ biến, nhỏ gọn.',
      },
      {
        id: 'q2-5',
        type: 'matching',
        prompt: 'Ghép các thao tác quản lý tệp ở cột trái với phím tắt hoặc ý nghĩa tương ứng ở cột phải:',
        pairs: [
          { id: 'q2-5-p1', left: 'Sao chép (Copy)', right: 'Tổ hợp phím Ctrl + C' },
          { id: 'q2-5-p2', left: 'Dán (Paste)', right: 'Tổ hợp phím Ctrl + V' },
          { id: 'q2-5-p3', left: 'Di chuyển (Cut)', right: 'Tổ hợp phím Ctrl + X' },
          { id: 'q2-5-p4', left: 'Đổi tên (Rename)', right: 'Đặt tên mới cho tệp hoặc thư mục' },
        ],
        explanation: 'Các phím tắt Ctrl+C, Ctrl+X, Ctrl+V giúp thao tác với tệp và văn bản rất nhanh.',
      },
      {
        id: 'q2-6',
        type: 'single_choice',
        prompt: 'Mật khẩu nào dưới đây được xem là an toàn và mạnh nhất cho tài khoản học tập của em?',
        options: ['123456', 'ngaythangnamsinh', 'TinHoc@2026!', 'abcdef'],
        correctIndex: 2,
        explanation: 'Mật khẩu mạnh nên dài từ 8 ký tự trở lên và kết hợp chữ hoa, chữ thường, chữ số và ký tự đặc biệt.',
      },
      {
        id: 'q2-7',
        type: 'true_false',
        prompt: 'Em hãy cho biết các hành vi khi sử dụng Internet sau đây là Đúng (an toàn) hay Sai (không an toàn):',
        statements: [
          {
            id: 'q2-7-s1',
            text: 'Không chia sẻ địa chỉ nhà riêng, số điện thoại gia đình cho người lạ trên mạng.',
            isTrue: true,
          },
          {
            id: 'q2-7-s2',
            text: 'Bấm ngay vào đường link lạ thông báo "Chúc mừng bạn trúng thưởng điện thoại".',
            isTrue: false,
          },
          {
            id: 'q2-7-s3',
            text: 'Hỏi ý kiến bố mẹ hoặc thầy cô khi gặp tin nhắn lạ làm em lo lắng.',
            isTrue: true,
          },
        ],
        explanation: 'Luôn bảo mật thông tin cá nhân, tránh đường link lừa đảo và báo ngay cho người lớn khi thấy dấu hiệu bất thường.',
      },
      {
        id: 'q2-8',
        type: 'fill_blank',
        prompt: 'Để bảo vệ tài khoản trực tuyến, em không được chia sẻ tên đăng nhập và ___ của mình cho bạn bè hoặc người lạ.',
        acceptedAnswers: 'mật khẩu|password',
        explanation: 'Mật khẩu là chìa khóa riêng tư của tài khoản, tuyệt đối không tiết lộ cho người khác.',
      },
      {
        id: 'q2-9',
        type: 'single_choice',
        prompt: 'Khi vô tình xóa nhầm một tệp bài tập trên màn hình nền vào Thùng rác (Recycle Bin), em có thể làm gì để lấy lại tệp đó?',
        options: [
          'Tắt máy tính và bật lại',
          'Mở Recycle Bin, chọn tệp và nhấn Restore',
          'Tạo một tệp mới cùng tên',
          'Rút dây nguồn máy tính ngay lập tức',
        ],
        correctIndex: 1,
        explanation: 'Tính năng Restore trong Recycle Bin giúp khôi phục lại tệp đã xóa về đúng vị trí ban đầu.',
      },
      {
        id: 'q2-10',
        type: 'matching',
        prompt: 'Ghép mỗi loại tệp ở cột trái với ví dụ phần mở rộng hoặc nội dung đúng ở cột phải:',
        pairs: [
          { id: 'q2-10-p1', left: 'Tệp văn bản', right: 'Lưu bài viết, thư từ (.docx, .txt)' },
          { id: 'q2-10-p2', left: 'Tệp hình ảnh', right: 'Lưu bức tranh vẽ, ảnh chụp (.png, .jpg)' },
          { id: 'q2-10-p3', left: 'Tệp âm thanh', right: 'Lưu bài hát, đoạn ghi âm (.mp3, .wav)' },
        ],
        explanation: 'Nhờ phần mở rộng của tệp, máy tính và người dùng nhận biết được loại dữ liệu bên trong.',
      },
      {
        id: 'q2-11',
        type: 'fill_blank',
        prompt: 'Phần mềm độc hại có thể tự nhân bản và gây hỏng dữ liệu, làm chậm máy tính thường được gọi là ___ máy tính.',
        acceptedAnswers: 'vi-rút|virus|vi rút',
        explanation: 'Virus (vi-rút) máy tính là chương trình độc hại gây mất an toàn cho dữ liệu và hệ thống.',
      },
      {
        id: 'q2-12',
        type: 'true_false',
        prompt: 'Xác định Đúng hoặc Sai về tôn trọng bản quyền và văn hóa ứng xử trên mạng:',
        statements: [
          {
            id: 'q2-12-s1',
            text: 'Khi sử dụng bài thơ hoặc hình ảnh của người khác từ Internet cho bài thuyết trình, em nên ghi rõ nguồn hoặc tên tác giả.',
            isTrue: true,
          },
          {
            id: 'q2-12-s2',
            text: 'Có thể tự ý đăng ảnh riêng tư của bạn cùng lớp lên mạng để trêu chọc bạn.',
            isTrue: false,
          },
        ],
        explanation: 'Tôn trọng bản quyền và quyền riêng tư của người khác là quy tắc quan trọng khi học tập trực tuyến.',
      },
    ],
  },
];

export const SEED_ATTEMPTS: QuizAttempt[] = [
  {
    id: 'attempt-seed-1',
    quizId: 'quiz-1-hardware-basics',
    quizTitle: 'Bộ đề 1: Làm quen với Máy tính & Thiết bị cơ bản',
    studentName: 'Nguyễn Minh An',
    studentClass: '4A',
    submittedAt: '2026-12-03T09:15:00.000Z',
    timeSpentSeconds: 420,
    correctCount: 11,
    totalQuestions: 12,
    scoreTen: 9.2,
    accuracyPercent: 92,
    bonusPoints: 145,
    maxStreak: 7,
    stars: 3,
    questionResults: [
      { questionId: 'q1-1', isCorrect: true },
      { questionId: 'q1-2', isCorrect: true },
      { questionId: 'q1-3', isCorrect: true },
      { questionId: 'q1-4', isCorrect: true },
      { questionId: 'q1-5', isCorrect: true },
      { questionId: 'q1-6', isCorrect: true },
      { questionId: 'q1-7', isCorrect: false },
      { questionId: 'q1-8', isCorrect: true },
      { questionId: 'q1-9', isCorrect: true },
      { questionId: 'q1-10', isCorrect: true },
      { questionId: 'q1-11', isCorrect: true },
      { questionId: 'q1-12', isCorrect: true },
    ],
  },
  {
    id: 'attempt-seed-2',
    quizId: 'quiz-1-hardware-basics',
    quizTitle: 'Bộ đề 1: Làm quen với Máy tính & Thiết bị cơ bản',
    studentName: 'Trần Bảo Ngọc',
    studentClass: '4B',
    submittedAt: '2026-12-03T10:05:00.000Z',
    timeSpentSeconds: 510,
    correctCount: 9,
    totalQuestions: 12,
    scoreTen: 7.5,
    accuracyPercent: 75,
    bonusPoints: 105,
    maxStreak: 4,
    stars: 2,
    questionResults: [
      { questionId: 'q1-1', isCorrect: true },
      { questionId: 'q1-2', isCorrect: true },
      { questionId: 'q1-3', isCorrect: true },
      { questionId: 'q1-4', isCorrect: false },
      { questionId: 'q1-5', isCorrect: true },
      { questionId: 'q1-6', isCorrect: true },
      { questionId: 'q1-7', isCorrect: false },
      { questionId: 'q1-8', isCorrect: true },
      { questionId: 'q1-9', isCorrect: false },
      { questionId: 'q1-10', isCorrect: true },
      { questionId: 'q1-11', isCorrect: true },
      { questionId: 'q1-12', isCorrect: true },
    ],
  },
  {
    id: 'attempt-seed-3',
    quizId: 'quiz-2-files-safety',
    quizTitle: 'Bộ đề 2: Tệp, Thư mục & An toàn Thông tin',
    studentName: 'Lê Hoàng Khang',
    studentClass: '5A',
    submittedAt: '2026-12-04T08:30:00.000Z',
    timeSpentSeconds: 485,
    correctCount: 10,
    totalQuestions: 12,
    scoreTen: 8.3,
    accuracyPercent: 83,
    bonusPoints: 125,
    maxStreak: 5,
    stars: 2,
    questionResults: [
      { questionId: 'q2-1', isCorrect: true },
      { questionId: 'q2-2', isCorrect: true },
      { questionId: 'q2-3', isCorrect: true },
      { questionId: 'q2-4', isCorrect: true },
      { questionId: 'q2-5', isCorrect: true },
      { questionId: 'q2-6', isCorrect: false },
      { questionId: 'q2-7', isCorrect: true },
      { questionId: 'q2-8', isCorrect: true },
      { questionId: 'q2-9', isCorrect: false },
      { questionId: 'q2-10', isCorrect: true },
      { questionId: 'q2-11', isCorrect: true },
      { questionId: 'q2-12', isCorrect: true },
    ],
  },
];

export function buildSeedQuestionStats(attempts: QuizAttempt[], quizzes: QuizSet[]): Record<string, QuestionStatRecord> {
  const stats: Record<string, QuestionStatRecord> = {};
  const questionQuizMap: Record<string, string> = {};
  for (const quiz of quizzes) {
    for (const q of quiz.questions) {
      questionQuizMap[q.id] = quiz.id;
    }
  }
  for (const attempt of attempts) {
    for (const qr of attempt.questionResults) {
      const existing = stats[qr.questionId] || {
        questionId: qr.questionId,
        quizId: questionQuizMap[qr.questionId] || attempt.quizId,
        attempts: 0,
        wrongCount: 0,
        correctCount: 0,
        lastUpdatedAt: attempt.submittedAt,
      };
      existing.attempts += 1;
      if (qr.isCorrect) {
        existing.correctCount += 1;
      } else {
        existing.wrongCount += 1;
      }
      existing.lastUpdatedAt = attempt.submittedAt;
      stats[qr.questionId] = existing;
    }
  }
  return stats;
}
