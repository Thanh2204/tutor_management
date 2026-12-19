/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Script import Đề ôn tập Cuối Học kỳ I — Đề số 02 (Toán 11 KNTT)
 * Gồm 4 phần chuẩn cấu trúc 90 phút (10 điểm):
 * - Phần I: 12 câu Trắc nghiệm nhiều phương án lựa chọn (3,0 điểm — 0,25đ/câu)
 * - Phần II: 2 câu Trắc nghiệm đúng – sai (2,0 điểm — 1,0đ/câu)
 * - Phần III: 4 câu Trắc nghiệm trả lời ngắn (2,0 điểm — 0,5đ/câu)
 * - Phần IV: 2 bài Tự luận (3,0 điểm — Bài 1: 1,0đ, Bài 2: 2,0đ)
 *
 * Chạy: node prisma/import-de-on-tap-hk1-02.js
 */

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const EXAM_CODE = "DE-OT-HK1-02";
const EXAM_TITLE = "Đề ôn tập Cuối Học kỳ I — Toán 11 KNTT (Đề số 02)";

const QUESTIONS = [
  // ==================== PHẦN I: TRẮC NGHIỆM NHIỀU PHƯƠNG ÁN LỰA CHỌN (12 câu × 0,25đ = 3,0đ) ====================
  {
    code: "OT-HK1-02-P1-01",
    lessonCode: "T11-HK1-C1-B04",
    mathTypeCode: "DT-T11-B04-01",
    questionType: "TRAC_NGHIEM",
    difficulty: "NHAN_BIET",
    points: 0.25,
    content: "Phương trình $2\\cos x - 1 = 0$ có một nghiệm là:",
    answers: [
      { label: "A", content: "$x = \\dfrac{\\pi}{4}$.", isCorrect: false },
      { label: "B", content: "$x = \\dfrac{\\pi}{6}$.", isCorrect: false },
      { label: "C", content: "$x = \\dfrac{\\pi}{3}$.", isCorrect: true },
      { label: "D", content: "$x = \\dfrac{\\pi}{2}$.", isCorrect: false },
    ],
    correctAnswer: "C",
    stepByStepSolution: [
      "**Bước 1:** Biến đổi phương trình về dạng lượng giác cơ bản:",
      "$$2\\cos x - 1 = 0 \\Leftrightarrow \\cos x = \\dfrac{1}{2} = \\cos\\dfrac{\\pi}{3}.$$",
      "**Bước 2:** Giải phương trình:",
      "$$x = \\pm\\dfrac{\\pi}{3} + k2\\pi \\quad (k \\in \\mathbb{Z}).$$",
      "Với $k = 0$, ta được một nghiệm là $x = \\dfrac{\\pi}{3}$.",
      "**Chọn đáp án C.**",
    ].join("\n"),
    appliedFormulas: [
      "\\cos x = \\cos\\alpha \\Leftrightarrow x = \\pm\\alpha + k2\\pi \\; (k \\in \\mathbb{Z})",
      "\\cos\\dfrac{\\pi}{3} = \\dfrac{1}{2}",
    ],
    solvingMethod: "Đưa về phương trình $\\cos x = m$, nhớ giá trị lượng giác đặc biệt $\\cos\\dfrac{\\pi}{3} = \\dfrac{1}{2}$ hoặc thử trực tiếp từng đáp án.",
    tutorNote: "Nhắc học sinh tránh nhầm lẫn $\\cos\\dfrac{\\pi}{3} = \\dfrac{1}{2}$ với $\\sin\\dfrac{\\pi}{6} = \\dfrac{1}{2}$.",
  },
  {
    code: "OT-HK1-02-P1-02",
    lessonCode: "T11-HK1-C1-B02",
    mathTypeCode: "MT-B02-01",
    questionType: "TRAC_NGHIEM",
    difficulty: "NHAN_BIET",
    points: 0.25,
    content: "Nếu $\\tan x = \\dfrac{1}{2}$ và $\\tan y = \\dfrac{3}{4}$ thì $\\tan(x + y)$ bằng:",
    answers: [
      { label: "A", content: "$2$.", isCorrect: true },
      { label: "B", content: "$3$.", isCorrect: false },
      { label: "C", content: "$4$.", isCorrect: false },
      { label: "D", content: "$5$.", isCorrect: false },
    ],
    correctAnswer: "A",
    stepByStepSolution: [
      "Áp dụng công thức cộng đối với hàm tang:",
      "$$\\tan(x + y) = \\dfrac{\\tan x + \\tan y}{1 - \\tan x \\tan y} = \\dfrac{\\dfrac{1}{2} + \\dfrac{3}{4}}{1 - \\dfrac{1}{2} \\cdot \\dfrac{3}{4}} = \\dfrac{\\dfrac{5}{4}}{\\dfrac{5}{8}} = 2.$$",
      "**Chọn đáp án A.**",
    ].join("\n"),
    appliedFormulas: [
      "\\tan(x + y) = \\dfrac{\\tan x + \\tan y}{1 - \\tan x \\tan y}",
    ],
    solvingMethod: "Thay trực tiếp $\\tan x, \\tan y$ vào công thức cộng $\\tan(x + y)$.",
    tutorNote: "Mẹo nhớ dấu: $\\tan(x + y)$ có tử là dấu $+$, mẫu là dấu $-$ (ngược dấu nhau).",
  },
  {
    code: "OT-HK1-02-P1-03",
    lessonCode: "T11-HK1-C2-B07",
    mathTypeCode: "MT-B07-02",
    questionType: "TRAC_NGHIEM",
    difficulty: "NHAN_BIET",
    points: 0.25,
    content: "Cho cấp số nhân $(u_n)$ với $u_1 = 8$ và công bội $q = 2$. Tính $u_9$.",
    answers: [
      { label: "A", content: "$u_9 = 8 \\cdot 2^9$.", isCorrect: false },
      { label: "B", content: "$u_9 = 8 \\cdot 2^8$.", isCorrect: true },
      { label: "C", content: "$u_9 = 2 \\cdot 8^8$.", isCorrect: false },
      { label: "D", content: "$u_9 = 2 \\cdot 8^9$.", isCorrect: false },
    ],
    correctAnswer: "B",
    stepByStepSolution: [
      "Áp dụng công thức số hạng tổng quát của cấp số nhân $u_n = u_1 \\cdot q^{n-1}$ với $n = 9, \\; u_1 = 8, \\; q = 2$:",
      "$$u_9 = u_1 \\cdot q^{9 - 1} = 8 \\cdot 2^8.$$",
      "**Chọn đáp án B.**",
    ].join("\n"),
    appliedFormulas: ["u_n = u_1 \\cdot q^{n-1}"],
    solvingMethod: "Thay $n = 9, u_1 = 8, q = 2$ vào công thức số hạng tổng quát $u_n = u_1 \\cdot q^{n-1}$.",
    tutorNote: "Lỗi hay gặp: Nhầm số mũ $n - 1$ thành $n$ (chọn nhầm A) hoặc đảo vị trí $u_1$ và $q$ (chọn nhầm C).",
  },
  {
    code: "OT-HK1-02-P1-04",
    lessonCode: "T11-HK1-C2-B06",
    mathTypeCode: "MT-B06-02",
    questionType: "TRAC_NGHIEM",
    difficulty: "NHAN_BIET",
    points: 0.25,
    content: "Cho cấp số cộng $(u_n)$ với $u_5 = 11$ và $u_6 = 14$. Công sai của cấp số cộng đã cho bằng:",
    answers: [
      { label: "A", content: "$-6$.", isCorrect: false },
      { label: "B", content: "$3$.", isCorrect: true },
      { label: "C", content: "$12$.", isCorrect: false },
      { label: "D", content: "$6$.", isCorrect: false },
    ],
    correctAnswer: "B",
    stepByStepSolution: [
      "Vì $u_5$ và $u_6$ là hai số hạng liên tiếp của cấp số cộng $(u_n)$ nên công sai là:",
      "$$d = u_6 - u_5 = 14 - 11 = 3.$$",
      "**Chọn đáp án B.**",
    ].join("\n"),
    appliedFormulas: ["d = u_{n+1} - u_n"],
    solvingMethod: "Lấy số hạng đứng sau trừ số hạng đứng ngay trước nó: $d = u_6 - u_5$.",
    tutorNote: "Nhắc học sinh lấy đúng thứ tự $u_6 - u_5$ (không lấy ngược $u_5 - u_6$).",
  },
  {
    code: "OT-HK1-02-P1-05",
    lessonCode: "T11-HK1-C3-B09",
    mathTypeCode: "MT-B09-02",
    questionType: "TRAC_NGHIEM",
    difficulty: "THONG_HIEU",
    points: 0.25,
    content: [
      "Khảo sát thời gian đọc sách trong một tuần của học sinh lớp 11D4 thu được mẫu số liệu ghép nhóm sau:",
      "",
      "| Thời gian (phút) | $[0; 20)$ | $[20; 40)$ | $[40; 60)$ | $[60; 80)$ | $[80; 100)$ |",
      "| :--- | :---: | :---: | :---: | :---: | :---: |",
      "| Số học sinh | $5$ | $9$ | $12$ | $10$ | $6$ |",
      "",
      "Nhóm chứa tứ phân vị thứ nhất của mẫu số liệu trên là:",
    ].join("\n"),
    answers: [
      { label: "A", content: "$[40; 60)$.", isCorrect: false },
      { label: "B", content: "$[20; 40)$.", isCorrect: true },
      { label: "C", content: "$[60; 80)$.", isCorrect: false },
      { label: "D", content: "$[80; 100)$.", isCorrect: false },
    ],
    correctAnswer: "B",
    stepByStepSolution: [
      "**Bước 1:** Tính cỡ mẫu $n$ và bảng tần số tích lũy:",
      "$$n = 5 + 9 + 12 + 10 + 6 = 42.$$",
      "• Nhóm $[0; 20)$: tần số tích lũy $5$.",
      "• Nhóm $[20; 40)$: tần số tích lũy $5 + 9 = 14$.",
      "**Bước 2:** Xác định vị trí tứ phân vị thứ nhất $Q_1$:",
      "Ta có $\\dfrac{n}{4} = \\dfrac{42}{4} = 10,5$.",
      "Vì $5 < 10,5 \\le 14$ nên nhóm đầu tiên có tần số tích lũy lớn hơn hoặc bằng $\\dfrac{n}{4}$ là nhóm **$[20; 40)$**.",
      "**Chọn đáp án B.**",
    ].join("\n"),
    appliedFormulas: [
      "\\text{Nhóm chứa } Q_1 \\text{ là nhóm đầu tiên có tần số tích lũy } \\ge \\dfrac{n}{4}",
    ],
    solvingMethod: "Tính cỡ mẫu $n$, tính $\\dfrac{n}{4}$ rồi đối chiếu với dãy tần số tích lũy của các nhóm.",
    tutorNote: "Nhắc học sinh không cần tính giá trị $Q_1$ cụ thể khi đề chỉ hỏi nhóm chứa $Q_1$.",
  },
  {
    code: "OT-HK1-02-P1-06",
    lessonCode: "T11-HK1-C4-B11",
    mathTypeCode: "MT-B11-01",
    questionType: "TRAC_NGHIEM",
    difficulty: "THONG_HIEU",
    points: 0.25,
    content: "Cho tứ diện $ABCD$. Gọi $I, J$ lần lượt là trọng tâm các tam giác $ABC, ABD$. Đường thẳng $IJ$ song song với đường thẳng:",
    answers: [
      { label: "A", content: "$AC$.", isCorrect: false },
      { label: "B", content: "$CD$.", isCorrect: true },
      { label: "C", content: "$CM$ với $M$ là trung điểm cạnh $BD$.", isCorrect: false },
      { label: "D", content: "$DB$.", isCorrect: false },
    ],
    correctAnswer: "B",
    stepByStepSolution: [
      "![Hình minh họa lời giải Câu 6 (Tứ diện ABCD, IJ // CD)](/images/exams/de01-hk1-sol-p1-06.svg)",
      "**Bước 1:** Gọi $M$ là trung điểm của cạnh chung $AB$.",
      "**Bước 2:** Vì $I$ là trọng tâm $\\triangle ABC$ và $J$ là trọng tâm $\\triangle ABD$ nên:",
      "$$\\dfrac{MI}{MC} = \\dfrac{1}{3} \\quad \\text{và} \\quad \\dfrac{MJ}{MD} = \\dfrac{1}{3}.$$",
      "**Bước 3:** Xét $\\triangle MCD$ có $\\dfrac{MI}{MC} = \\dfrac{MJ}{MD} = \\dfrac{1}{3}$, theo định lí Thalès đảo suy ra $IJ \\parallel CD$.",
      "**Chọn đáp án B.**",
    ].join("\n"),
    appliedFormulas: [
      "\\dfrac{MI}{MC} = \\dfrac{MJ}{MD} = \\dfrac{1}{3} \\Rightarrow IJ \\parallel CD",
    ],
    solvingMethod: "Gọi trung điểm $M$ của cạnh chung $AB$ rồi áp dụng tính chất trọng tâm và định lí Thalès đảo trong $\\triangle MCD$.",
    tutorNote: "Mô hình kinh điển xuất hiện ở cả Đề 01 và Đề 02: nối hai trọng tâm của hai mặt chung cạnh $AB$ luôn song song với cạnh đối diện $CD$.",
  },
  {
    code: "OT-HK1-02-P1-07",
    lessonCode: "T11-HK1-C4-B14",
    mathTypeCode: "MT-B14-01",
    questionType: "TRAC_NGHIEM",
    difficulty: "NHAN_BIET",
    points: 0.25,
    content: "Hình chiếu song song của hình chữ nhật không thể là hình nào trong các hình sau?",
    answers: [
      { label: "A", content: "Hình thang.", isCorrect: true },
      { label: "B", content: "Hình bình hành.", isCorrect: false },
      { label: "C", content: "Hình chữ nhật.", isCorrect: false },
      { label: "D", content: "Hình thoi.", isCorrect: false },
    ],
    correctAnswer: "A",
    stepByStepSolution: [
      "**Phân tích tính chất phép chiếu song song:**",
      "• Phép chiếu song song biến hai đường thẳng song song thành hai đường thẳng song song hoặc trùng nhau.",
      "• Hình chữ nhật có **hai cặp cạnh đối song song**, do đó hình chiếu song song của nó (khi mặt phẳng chứa hình chữ nhật không song song với phương chiếu) phải là một **hình bình hành** (trong các trường hợp đặc biệt có thể là hình chữ nhật, hình thoi hoặc hình vuông).",
      "• Do đó hình chiếu song song của hình chữ nhật **không thể là hình thang** (hình thang đúng nghĩa chỉ có một cặp cạnh đối song song).",
      "**Chọn đáp án A.**",
    ].join("\n"),
    appliedFormulas: [
      "\\text{Phép chiếu song song bảo toàn quan hệ song song của hai đường thẳng}",
    ],
    solvingMethod: "Vận dụng tính chất bảo toàn tính song song của phép chiếu song song: ảnh của hình bình hành/hình chữ nhật luôn là hình bình hành (hoặc đoạn thẳng).",
    tutorNote: "Lưu ý: Phép chiếu song song bảo toàn tính song song và tỉ số đoạn thẳng cùng phương, nhưng KHÔNG bảo toàn độ dài và góc vuông.",
  },
  {
    code: "OT-HK1-02-P1-08",
    lessonCode: "T11-HK1-C5-B15",
    mathTypeCode: "MT-B15-01",
    questionType: "TRAC_NGHIEM",
    difficulty: "NHAN_BIET",
    points: 0.25,
    content: "Tính giới hạn $L = \\lim\\dfrac{n^2 + n + 5}{2n^2 + 1}$.",
    answers: [
      { label: "A", content: "$L = \\dfrac{3}{2}$.", isCorrect: false },
      { label: "B", content: "$L = \\dfrac{1}{2}$.", isCorrect: true },
      { label: "C", content: "$L = 2$.", isCorrect: false },
      { label: "D", content: "$L = 1$.", isCorrect: false },
    ],
    correctAnswer: "B",
    stepByStepSolution: [
      "Chia cả tử và mẫu cho bậc cao nhất là $n^2$:",
      "$$L = \\lim\\dfrac{1 + \\dfrac{1}{n} + \\dfrac{5}{n^2}}{2 + \\dfrac{1}{n^2}} = \\dfrac{1 + 0 + 0}{2 + 0} = \\dfrac{1}{2}.$$",
      "**Chọn đáp án B.**",
    ].join("\n"),
    appliedFormulas: [
      "\\lim\\dfrac{a n^2 + b n + c}{d n^2 + e n + f} = \\dfrac{a}{d} \\; (d \\neq 0)",
    ],
    solvingMethod: "Bậc tử bằng bậc mẫu (cùng bằng $2$) nên giới hạn bằng tỉ số hệ số bậc cao nhất $\\dfrac{1}{2}$.",
    tutorNote: "Mẹo trắc nghiệm: Nhìn nhanh hệ số của $n^2$ trên tử là $1$, dưới mẫu là $2 \\Rightarrow L = \\dfrac{1}{2}$.",
  },
  {
    code: "OT-HK1-02-P1-09",
    lessonCode: "T11-HK1-C5-B15",
    mathTypeCode: "MT-B15-01",
    questionType: "TRAC_NGHIEM",
    difficulty: "THONG_HIEU",
    points: 0.25,
    content: "Giá trị của giới hạn $\\lim\\left(\\sqrt{n^2 + 2n} - \\sqrt{n^2 - 2n}\\right)$ là:",
    answers: [
      { label: "A", content: "$1$.", isCorrect: false },
      { label: "B", content: "$2$.", isCorrect: true },
      { label: "C", content: "$4$.", isCorrect: false },
      { label: "D", content: "$+\\infty$.", isCorrect: false },
    ],
    correctAnswer: "B",
    stepByStepSolution: [
      "**Bước 1:** Khử dạng vô định $\\infty - \\infty$ bằng cách nhân lượng liên hợp $\\sqrt{n^2 + 2n} + \\sqrt{n^2 - 2n}$:",
      "$$\\lim\\left(\\sqrt{n^2 + 2n} - \\sqrt{n^2 - 2n}\\right) = \\lim\\dfrac{(n^2 + 2n) - (n^2 - 2n)}{\\sqrt{n^2 + 2n} + \\sqrt{n^2 - 2n}} = \\lim\\dfrac{4n}{\\sqrt{n^2 + 2n} + \\sqrt{n^2 - 2n}}.$$",
      "**Bước 2:** Chia cả tử và mẫu cho $n > 0$:",
      "$$= \\lim\\dfrac{4}{\\sqrt{1 + \\dfrac{2}{n}} + \\sqrt{1 - \\dfrac{2}{n}}} = \\dfrac{4}{1 + 1} = 2.$$",
      "**Chọn đáp án B.**",
    ].join("\n"),
    appliedFormulas: [
      "\\sqrt{A} - \\sqrt{B} = \\dfrac{A - B}{\\sqrt{A} + \\sqrt{B}}",
      "\\lim\\left(\\sqrt{n^2 + an + b} - \\sqrt{n^2 + cn + d}\\right) = \\dfrac{a - c}{2}",
    ],
    solvingMethod: "Nhân chia với biểu thức liên hợp rồi chia cả tử và mẫu cho $n$.",
    tutorNote: "Mẹo giải nhanh: $\\lim(\\sqrt{n^2 + an} - \\sqrt{n^2 + cn}) = \\dfrac{a - c}{2} = \\dfrac{2 - (-2)}{2} = 2$.",
  },
  {
    code: "OT-HK1-02-P1-10",
    lessonCode: "T11-HK1-C5-B16",
    mathTypeCode: "MT-B16-01",
    questionType: "TRAC_NGHIEM",
    difficulty: "NHAN_BIET",
    points: 0.25,
    content: "Giá trị của giới hạn $\\lim\\limits_{x \\to 2}(3x^2 + 7x + 11)$ là:",
    answers: [
      { label: "A", content: "$37$.", isCorrect: true },
      { label: "B", content: "$38$.", isCorrect: false },
      { label: "C", content: "$39$.", isCorrect: false },
      { label: "D", content: "$40$.", isCorrect: false },
    ],
    correctAnswer: "A",
    stepByStepSolution: [
      "Vì $f(x) = 3x^2 + 7x + 11$ là hàm đa thức nên xác định và liên tục tại $x = 2$. Thay trực tiếp $x = 2$:",
      "$$\\lim_{x \\to 2}(3x^2 + 7x + 11) = 3 \\cdot 2^2 + 7 \\cdot 2 + 11 = 12 + 14 + 11 = 37.$$",
      "**Chọn đáp án A.**",
    ].join("\n"),
    appliedFormulas: ["\\lim_{x \\to x_0} P(x) = P(x_0)"],
    solvingMethod: "Với giới hạn hàm đa thức tại một điểm hữu hạn (không có dạng vô định), thay trực tiếp $x = x_0$.",
    tutorNote: "Câu nhận biết lấy điểm nhanh, nhắc học sinh tính nhẩm cẩn thận $3 \\cdot 4 = 12$.",
  },
  {
    code: "OT-HK1-02-P1-11",
    lessonCode: "T11-HK1-C5-B16",
    mathTypeCode: "MT-B16-02",
    questionType: "TRAC_NGHIEM",
    difficulty: "THONG_HIEU",
    points: 0.25,
    content: "Kết quả của giới hạn $\\lim\\limits_{x \\to 3^+} \\dfrac{2x - 1}{x - 3}$ bằng:",
    answers: [
      { label: "A", content: "$+\\infty$.", isCorrect: true },
      { label: "B", content: "$0$.", isCorrect: false },
      { label: "C", content: "$5$.", isCorrect: false },
      { label: "D", content: "$-\\infty$.", isCorrect: false },
    ],
    correctAnswer: "A",
    stepByStepSolution: [
      "Khi $x \\to 3^+$ (tức $x > 3$ và $x$ tiến dần tới $3$), ta có:",
      "• Tử số: $\\lim\\limits_{x \\to 3^+} (2x - 1) = 2 \\cdot 3 - 1 = 5 > 0$.",
      "• Mẫu số: $\\lim\\limits_{x \\to 3^+} (x - 3) = 0$ và $x - 3 > 0$ với mọi $x > 3$.",
      "Do đó:",
      "$$\\lim_{x \\to 3^+} \\dfrac{2x - 1}{x - 3} = +\\infty.$$",
      "**Chọn đáp án A.**",
    ].join("\n"),
    appliedFormulas: [
      "\\dfrac{L > 0}{0^+} \\to +\\infty; \\quad \\dfrac{L > 0}{0^-} \\to -\\infty",
    ],
    solvingMethod: "Xét dấu của giới hạn tử số (khác $0$) và dấu của mẫu số khi $x \\to 3^+$.",
    tutorNote: "Nhắc học sinh so sánh với trường hợp $x \\to 3^-$ (khi đó mẫu $x - 3 < 0$ nên kết quả sẽ là $-\\infty$).",
  },
  {
    code: "OT-HK1-02-P1-12",
    lessonCode: "T11-HK1-C5-B17",
    mathTypeCode: "MT-B17-01",
    questionType: "TRAC_NGHIEM",
    difficulty: "NHAN_BIET",
    points: 0.25,
    content: "Hàm số nào dưới đây liên tục trên khoảng $(-\\infty; +\\infty)$?",
    answers: [
      { label: "A", content: "$y = x + \\dfrac{1}{x}$.", isCorrect: false },
      { label: "B", content: "$y = \\sqrt{2 - x}$.", isCorrect: false },
      { label: "C", content: "$y = \\dfrac{2x + 1}{x - 7}$.", isCorrect: false },
      { label: "D", content: "$y = x + 7$.", isCorrect: true },
    ],
    correctAnswer: "D",
    stepByStepSolution: [
      "**Xét tập xác định của từng hàm số:**",
      "• **A:** $y = x + \\dfrac{1}{x}$ không xác định tại $x = 0 \\Rightarrow$ gián đoạn tại $x = 0$.",
      "• **B:** $y = \\sqrt{2 - x}$ chỉ xác định trên $(-\\infty; 2]$.",
      "• **C:** $y = \\dfrac{2x + 1}{x - 7}$ không xác định tại $x = 7 \\Rightarrow$ gián đoạn tại $x = 7$.",
      "• **D:** $y = x + 7$ là hàm đa thức nên xác định và liên tục trên $(-\\infty; +\\infty)$.",
      "**Chọn đáp án D.**",
    ].join("\n"),
    appliedFormulas: [
      "\\text{Hàm đa thức luôn liên tục trên } \\mathbb{R} = (-\\infty; +\\infty)",
    ],
    solvingMethod: "Tìm hàm sơ cấp có tập xác định là toàn bộ $\\mathbb{R}$ (ưu tiên nhận diện hàm đa thức).",
    tutorNote: "Loại nhanh các hàm có mẫu bằng $0$ được hoặc có căn thức bậc chẵn.",
  },

  // ==================== PHẦN II: TRẮC NGHIỆM ĐÚNG – SAI (2 câu × 1,0đ = 2,0đ) ====================
  {
    code: "OT-HK1-02-P2-01",
    lessonCode: "T11-HK1-C3-B09",
    mathTypeCode: "MT-B09-03",
    questionType: "DUNG_SAI",
    difficulty: "VAN_DUNG",
    points: 1.0,
    content: [
      "Khi khảo sát chiều cao của giống cây mới lai tạo sau $5$ ngày gieo trồng, người ta ghi nhận lại ở bảng sau:",
      "",
      "| Chiều cao (cm) | $[0,25; 0,75)$ | $[0,75; 1,25)$ | $[1,25; 1,75)$ | $[1,75; 2,25)$ | $[2,25; 2,75)$ |",
      "| :--- | :---: | :---: | :---: | :---: | :---: |",
      "| Số cây | $25$ | $32$ | $14$ | $12$ | $4$ |",
      "",
      "Xét tính đúng, sai của các khẳng định sau *(các kết quả làm tròn theo đúng số chữ số thập phân ở mỗi mệnh đề)*:",
    ].join("\n"),
    answers: [
      { label: "a", content: "Số trung bình của mẫu số liệu trên là $1,14$.", isCorrect: true },
      { label: "b", content: "Nhóm chứa mốt của mẫu số liệu là $[0,75; 1,25)$.", isCorrect: true },
      { label: "c", content: "Mốt của mẫu số liệu là $M_o = 0,89$.", isCorrect: true },
      { label: "d", content: "Trung vị của mẫu số liệu là $M_e = 1,039$.", isCorrect: true },
    ],
    correctAnswer: "a) Đúng | b) Đúng | c) Đúng | d) Đúng",
    stepByStepSolution: [
      "Tổng số cây: $n = 25 + 32 + 14 + 12 + 4 = 87$.",
      "Giá trị đại diện các nhóm lần lượt là: $0,5; \\; 1,0; \\; 1,5; \\; 2,0; \\; 2,5$.",
      "Tần số tích lũy: $25; \\; 57; \\; 71; \\; 83; \\; 87$.",
      "**a) Đúng:** Số trung bình cộng của mẫu số liệu là:",
      "$$\\bar{x} = \\dfrac{25\\cdot 0,5 + 32\\cdot 1,0 + 14\\cdot 1,5 + 12\\cdot 2,0 + 4\\cdot 2,5}{87} = \\dfrac{12,5 + 32 + 21 + 24 + 10}{87} = \\dfrac{99,5}{87} \\approx 1,1437 \\approx 1,14.$$",
      "**b) Đúng:** Nhóm có tần số lớn nhất ($32$ cây) là nhóm $[0,75; 1,25)$, nên đây là nhóm chứa mốt.",
      "**c) Đúng:** Áp dụng công thức tính mốt với $u_m = 0,75; \\; n_m = 32; \\; n_{m-1} = 25; \\; n_{m+1} = 14; \\; h = 0,5$:",
      "$$M_o = 0,75 + \\dfrac{32 - 25}{(32 - 25) + (32 - 14)} \\cdot 0,5 = 0,75 + \\dfrac{7}{7 + 18} \\cdot 0,5 = 0,75 + 0,14 = 0,89.$$",
      "**d) Đúng:** Ta có $\\dfrac{n}{2} = \\dfrac{87}{2} = 43,5$. Vì $25 < 43,5 \\le 57$ nên nhóm chứa trung vị là $[0,75; 1,25)$ ($u_m = 0,75; \\; C = 25; \\; n_m = 32; \\; h = 0,5$):",
      "$$M_e = 0,75 + \\dfrac{43,5 - 25}{32} \\cdot 0,5 = 0,75 + \\dfrac{18,5}{64} \\approx 1,03906 \\approx 1,039.$$",
    ].join("\n"),
    appliedFormulas: [
      "\\bar{x} = \\dfrac{\\sum m_i c_i}{n}",
      "M_o = u_m + \\dfrac{n_m - n_{m-1}}{(n_m - n_{m-1}) + (n_m - n_{m+1})} \\cdot h",
      "M_e = u_m + \\dfrac{\\frac{n}{2} - C}{n_m} \\cdot h",
    ],
    solvingMethod: "Tính cỡ mẫu $n$, bảng giá trị đại diện và tần số tích lũy rồi áp dụng lần lượt 3 công thức: số trung bình, mốt và trung vị.",
    tutorNote: "Chú ý bài này cả 4 ý đều Đúng — nhắc học sinh tự tin vào kết quả tính toán thay vì đoán tâm lý 'phải có ít nhất 1 ý Sai'.",
  },
  {
    code: "OT-HK1-02-P2-02",
    lessonCode: "T11-HK1-C4-B12",
    mathTypeCode: "MT-B12-01",
    questionType: "DUNG_SAI",
    difficulty: "VAN_DUNG",
    points: 1.0,
    content:
      "Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình thang cân, $AD \\parallel BC, \\; AD = 2BC$. Gọi $O$ là giao điểm của hai đường chéo $AC$ và $BD$, điểm $M$ là trung điểm của đoạn thẳng $SC$. Xét tính đúng, sai của các khẳng định sau:",
    answers: [
      { label: "a", content: "Đường thẳng $AM$ nằm trong mặt phẳng $(SAC)$.", isCorrect: true },
      { label: "b", content: "Giao tuyến của hai mặt phẳng $(SAC)$ và $(SBD)$ là đường thẳng $SO$.", isCorrect: true },
      { label: "c", content: "Giao điểm của đường thẳng $AM$ và mặt phẳng $(SBD)$ là giao điểm của $AM$ và $SO$.", isCorrect: true },
      { label: "d", content: "Gọi $(\\alpha)$ là mặt phẳng chứa đường thẳng $AM$ và song song với đường thẳng $BD$. Mặt phẳng $(\\alpha)$ cắt $SB$ tại $P$. Khi đó $\\dfrac{SP}{SB} = \\dfrac{2}{3}$.", isCorrect: false },
    ],
    correctAnswer: "a) Đúng | b) Đúng | c) Đúng | d) Sai",
    stepByStepSolution: [
      "![Hình minh họa lời giải Câu 2 Phần II (Hình chóp S.ABCD đáy hình thang cân AD = 2BC)](/images/exams/de02-hk1-sol-p2-02.svg)",
      "**a) Đúng:** Vì $A \\in (SAC)$ và $M \\in SC \\subset (SAC)$ nên đường thẳng $AM \\subset (SAC)$.",
      "**b) Đúng:** Hai mặt phẳng $(SAC)$ và $(SBD)$ có hai điểm chung phân biệt là $S$ và $O = AC \\cap BD$ nên $(SAC) \\cap (SBD) = SO$.",
      "**c) Đúng:** Trong mặt phẳng $(SAC)$, gọi $I = AM \\cap SO$. Vì $I \\in SO \\subset (SBD)$ nên $I = AM \\cap (SBD)$.",
      "**d) Sai:** Xét hình thang $ABCD$ có $AD \\parallel BC$ và $AD = 2BC$, theo định lí Thalès:",
      "$$\\dfrac{OA}{OC} = \\dfrac{AD}{BC} = 2 \\Rightarrow OA = 2OC.$$",
      "Trong $\\triangle SAC$, kẻ $MK \\parallel SO \\; (K \\in AC)$. Vì $M$ là trung điểm $SC$ nên $MK$ là đường trung bình của $\\triangle SOC$:",
      "$$MK = \\dfrac{1}{2}SO \\quad \\text{và} \\quad CK = KO = \\dfrac{1}{2}OC.$$",
      "Suy ra $AK = AO + OK = 2OC + \\dfrac{1}{2}OC = \\dfrac{5}{2}OC \\Rightarrow \\dfrac{AO}{AK} = \\dfrac{2OC}{\\frac{5}{2}OC} = \\dfrac{4}{5}$.",
      "Xét $\\triangle AMK$ có $OI \\parallel MK$, suy ra $\\dfrac{OI}{MK} = \\dfrac{AO}{AK} = \\dfrac{4}{5} \\Rightarrow OI = \\dfrac{4}{5}MK = \\dfrac{4}{5} \\cdot \\dfrac{1}{2}SO = \\dfrac{2}{5}SO$.",
      "Do đó $\\dfrac{SI}{SO} = 1 - \\dfrac{2}{5} = \\dfrac{3}{5}$.",
      "Vì $(\\alpha)$ chứa $AM$ (nên đi qua $I$) và $(\\alpha) \\parallel BD \\subset (SBD)$ nên giao tuyến của $(\\alpha)$ và $(SBD)$ là đường thẳng qua $I$ song song $BD$, cắt $SB$ tại $P$. Theo định lí Thalès trong $\\triangle SBD$:",
      "$$\\dfrac{SP}{SB} = \\dfrac{SI}{SO} = \\dfrac{3}{5} \\neq \\dfrac{2}{3}.$$",
    ].join("\n"),
    appliedFormulas: [
      "\\dfrac{OA}{OC} = \\dfrac{AD}{BC} = 2",
      "\\text{Kẻ } MK \\parallel SO \\Rightarrow \\dfrac{SI}{SO} = \\dfrac{3}{5}",
      "PQ \\parallel BD \\Rightarrow \\dfrac{SP}{SB} = \\dfrac{SI}{SO} = \\dfrac{3}{5}",
    ],
    solvingMethod: "Tìm giao điểm $I = AM \\cap SO$, sau đó kẻ đường phụ $MK \\parallel SO$ trong $\\triangle SAC$ để tính tỉ số $\\dfrac{SI}{SO}$ bằng định lí Thalès.",
    tutorNote: "Cực kỳ dễ dính bẫy $\\dfrac{2}{3}$ ở ý d): $\\dfrac{2}{3}$ chỉ đúng khi đáy là hình bình hành ($OA = OC$, $I$ là trọng tâm $\\triangle SAC$). Ở đây đáy là hình thang $AD = 2BC$ nên $OA = 2OC \\Rightarrow \\dfrac{SP}{SB} = \\dfrac{3}{5}$.",
  },

  // ==================== PHẦN III: TRẮC NGHIỆM TRẢ LỜI NGẮN (4 câu × 0,5đ = 2,0đ) ====================
  {
    code: "OT-HK1-02-P3-01",
    lessonCode: "T11-HK1-C5-B15",
    mathTypeCode: "MT-B15-02",
    questionType: "TRA_LOI_NGAN",
    difficulty: "THONG_HIEU",
    points: 0.5,
    imageUrl: "/images/exams/de02-hk1-p3-01-nested-squares.svg",
    content:
      "Cho hình vuông $ABCD$ có cạnh bằng $a_1$ và có diện tích $S_1$. Nối $4$ trung điểm $A_1, B_1, C_1, D_1$ theo thứ tự của $4$ cạnh $AB, BC, CD, DA$ ta được hình vuông thứ hai có diện tích $S_2$. Tiếp tục làm như thế, ta được hình vuông thứ ba là $A_2 B_2 C_2 D_2$ có diện tích $S_3, \\dots$ và cứ tiếp tục làm như thế. Giả sử quá trình trên kéo dài vô hạn. Tính tổng diện tích các hình vuông được tạo thành nếu $a_1 = 4\\text{ cm}$.",
    answers: [],
    correctAnswer: "32",
    stepByStepSolution: [
      "**Bước 1:** Tính diện tích hình vuông đầu tiên:",
      "$$S_1 = a_1^2 = 4^2 = 16\\text{ (cm}^2\\text{)}.$$",
      "**Bước 2:** Tìm quy luật diện tích các hình vuông tiếp theo:",
      "Cạnh hình vuông thứ hai là $a_2 = \\sqrt{\\left(\\dfrac{a_1}{2}\\right)^2 + \\left(\\dfrac{a_1}{2}\\right)^2} = \\dfrac{a_1\\sqrt{2}}{2}$, suy ra diện tích:",
      "$$S_2 = a_2^2 = \\dfrac{a_1^2}{2} = \\dfrac{1}{2} S_1.$$",
      "Tương tự, $S_{n+1} = \\dfrac{1}{2} S_n$ với mọi $n \\ge 1$. Vậy dãy diện tích $(S_n)$ là một **cấp số nhân lùi vô hạn** với số hạng đầu $S_1 = 16$ và công bội $q = \\dfrac{1}{2}$ ($|q| < 1$).",
      "**Bước 3:** Tổng diện tích của tất cả các hình vuông là:",
      "$$S = S_1 + S_2 + S_3 + \\dots = \\dfrac{S_1}{1 - q} = \\dfrac{16}{1 - \\dfrac{1}{2}} = 32\\text{ (cm}^2\\text{)}.$$",
      "**Đáp số: `32`.**",
    ].join("\n"),
    appliedFormulas: [
      "S = \\dfrac{u_1}{1 - q} \\; (|q| < 1)",
      "S_{n+1} = \\dfrac{1}{2} S_n",
    ],
    solvingMethod: "Chứng minh dãy diện tích lập thành cấp số nhân lùi vô hạn với $q = \\dfrac{1}{2}$ rồi áp dụng công thức tổng $S = \\dfrac{S_1}{1 - q}$.",
    tutorNote: "Mẹo trực quan: Nối 4 trung điểm chia hình vuông thành 8 tam giác bằng nhau, hình vuông mới chiếm đúng 4 tam giác $\\Rightarrow$ diện tích luôn giảm một nửa.",
  },
  {
    code: "OT-HK1-02-P3-02",
    lessonCode: "T11-HK1-C4-B13",
    mathTypeCode: "MT-B13-01",
    questionType: "TRA_LOI_NGAN",
    difficulty: "VAN_DUNG",
    points: 0.5,
    content:
      "Cho hình chóp tứ giác đều $S.ABCD$ có cạnh đáy bằng $2$, $M$ là một điểm thuộc cạnh $SA$ sao cho $\\dfrac{SM}{SA} = \\dfrac{2}{3}$. Một mặt phẳng $(\\alpha)$ đi qua $M$ song song với $AB$ và $AD$, cắt các mặt của hình chóp theo thiết diện là một tứ giác có diện tích bằng $\\dfrac{a}{9}$. Giá trị của $a$ là bao nhiêu?",
    answers: [],
    correctAnswer: "16",
    stepByStepSolution: [
      "![Hình minh họa lời giải Câu 2 Phần III (Thiết diện MNPQ song song đáy ABCD)](/images/exams/de02-hk1-sol-p3-02.svg)",
      "**Bước 1:** Vì $(\\alpha)$ song song với hai đường thẳng cắt nhau $AB, AD \\subset (ABCD)$ nên $(\\alpha) \\parallel (ABCD)$.",
      "**Bước 2:** Mặt phẳng $(\\alpha)$ cắt các mặt bên của hình chóp theo các giao tuyến lần lượt song song với các cạnh đáy: $MN \\parallel AB, \\; NP \\parallel BC, \\; PQ \\parallel CD, \\; QM \\parallel DA$ (với $N \\in SB, \\; P \\in SC, \\; Q \\in SD$).",
      "Do $ABCD$ là hình vuông cạnh $2$ nên thiết diện $MNPQ$ cũng là **hình vuông** đồng dạng với $ABCD$ theo tỉ số vị tự $k = \\dfrac{SM}{SA} = \\dfrac{2}{3}$.",
      "**Bước 3:** Tính cạnh và diện tích thiết diện $MNPQ$:",
      "$$MN = \\dfrac{2}{3} AB = \\dfrac{2}{3} \\cdot 2 = \\dfrac{4}{3} \\Rightarrow S_{MNPQ} = MN^2 = \\left(\\dfrac{4}{3}\\right)^2 = \\dfrac{16}{9}.$$",
      "So sánh với $\\dfrac{a}{9}$, ta suy ra $a = 16$.",
      "**Đáp số: `16`.**",
    ].join("\n"),
    appliedFormulas: [
      "(\\alpha) \\parallel (ABCD) \\Rightarrow S_{\\text{thiết diện}} = k^2 \\cdot S_{\\text{đáy}} \\text{ với } k = \\dfrac{SM}{SA}",
    ],
    solvingMethod: "Đưa về hai mặt phẳng song song $(\\alpha) \\parallel (ABCD)$, suy ra thiết diện là hình vuông đồng dạng với đáy theo tỉ số $k = \\dfrac{2}{3}$, nên diện tích bằng $k^2 S_{\\text{đáy}}$.",
    tutorNote: "Nhắc học sinh công thức tỉ số diện tích khi mặt phẳng cắt song song đáy: $S_{\\text{td}} = k^2 S_{\\text{đáy}} = \\left(\\dfrac{2}{3}\\right)^2 \\cdot 2^2 = \\dfrac{16}{9}$.",
  },
  {
    code: "OT-HK1-02-P3-03",
    lessonCode: "T11-HK1-C4-B13",
    mathTypeCode: "MT-B13-01",
    questionType: "TRA_LOI_NGAN",
    difficulty: "THONG_HIEU",
    points: 0.5,
    imageUrl: "/images/exams/de02-hk1-p3-03-kheops.jpg",
    content:
      "Kim tự tháp Kheops – Ai Cập có dạng hình chóp tứ giác đều, đáy là hình vuông, các mặt bên là các tam giác cân chung đỉnh (hình vẽ). Mỗi cạnh bên của kim tự tháp dài $214\\text{ m}$, cạnh đáy của nó dài $230\\text{ m}$. Tổng diện tích của các mặt bên của kim tự tháp bằng bao nhiêu nghìn mét vuông? *(Làm tròn kết quả đến hàng đơn vị)*.",
    answers: [],
    correctAnswer: "83",
    stepByStepSolution: [
      "![Hình minh họa lời giải Câu 3 Phần III (Mô hình hình chóp đều và một mặt bên tam giác cân)](/images/exams/de02-hk1-sol-p3-03.svg)",
      "**Bước 1:** Mô hình hóa kim tự tháp thành hình chóp tứ giác đều $S.ABCD$ có cạnh đáy $CD = 230\\text{ m}$ và cạnh bên $SC = SD = 214\\text{ m}$.",
      "**Bước 2:** Xét một mặt bên là tam giác cân $SCD$, kẻ đường cao $SH \\perp CD$ ($H$ là trung điểm $CD$):",
      "$$HD = \\dfrac{CD}{2} = \\dfrac{230}{2} = 115\\text{ (m)}.$$",
      "Áp dụng định lí Pythagore trong $\\triangle SHD$ vuông tại $H$:",
      "$$h = SH = \\sqrt{SD^2 - HD^2} = \\sqrt{214^2 - 115^2} = \\sqrt{45796 - 13225} = \\sqrt{32571} \\approx 180,474\\text{ (m)}.$$",
      "**Bước 3:** Tổng diện tích $4$ mặt bên bằng nhau của kim tự tháp là:",
      "$$S_{\\text{xq}} = 4 \\cdot \\dfrac{1}{2} \\cdot CD \\cdot SH = 2 \\cdot 230 \\cdot \\sqrt{32571} = 460\\sqrt{32571} \\approx 83018,21\\text{ (m}^2\\text{)} \\approx 83,02\\text{ (nghìn m}^2\\text{)}.$$",
      "Làm tròn đến hàng đơn vị (đơn vị: nghìn $\\text{m}^2$) ta được **$83$**.",
      "**Đáp số: `83`.**",
    ].join("\n"),
    appliedFormulas: [
      "h_{\\text{mặt bên}} = \\sqrt{b^2 - \\left(\\dfrac{a}{2}\\right)^2}",
      "S_{\\text{xq}} = 4 \\cdot \\dfrac{1}{2} a \\cdot h_{\\text{mặt bên}} = 2 a h_{\\text{mặt bên}}",
    ],
    solvingMethod: "Tính chiều cao (trung đoạn) của một mặt bên tam giác cân bằng định lí Pythagore, sau đó nhân diện tích một mặt bên với $4$ và đổi sang đơn vị nghìn $\\text{m}^2$.",
    tutorNote: "Nhắc học sinh đọc kỹ đơn vị câu hỏi: **nghìn mét vuông** (phải chia $83018,21$ cho $1000$ để ra $83$).",
  },
  {
    code: "OT-HK1-02-P3-04",
    lessonCode: "T11-HK1-C2-B07",
    mathTypeCode: "MT-B07-03",
    questionType: "TRA_LOI_NGAN",
    difficulty: "THONG_HIEU",
    points: 0.5,
    content:
      "Năm 2020, một hãng xe máy niêm yết giá bán xe $X$ là $42$ triệu đồng và dự định trong $10$ năm tiếp theo mỗi năm giảm $2\\%$ giá bán so với năm liền trước. Theo dự định đó, năm 2026 hãng xe máy niêm yết giá bán xe $X$ là bao nhiêu triệu đồng? *(Kết quả làm tròn đến hàng đơn vị)*.",
    answers: [],
    correctAnswer: "37",
    stepByStepSolution: [
      "**Bước 1:** Gọi $P_0 = 42$ (triệu đồng) là giá bán năm 2020 và $r = 2\\% = 0,02$ là tỉ lệ giảm giá hằng năm.",
      "Giá bán xe qua từng năm lập thành một cấp số nhân với công bội $q = 1 - r = 1 - 0,02 = 0,98$.",
      "**Bước 2:** Số năm từ năm 2020 đến năm 2026 là $n = 2026 - 2020 = 6$ (năm).",
      "**Bước 3:** Giá niêm yết của xe $X$ vào năm 2026 là:",
      "$$P_6 = P_0 (1 - r)^6 = 42 \\cdot (0,98)^6 \\approx 37,205\\text{ (triệu đồng)}.$$",
      "Làm tròn đến hàng đơn vị ta được **$37$** (triệu đồng).",
      "**Đáp số: `37`.**",
    ].join("\n"),
    appliedFormulas: ["P_n = P_0 (1 - r)^n"],
    solvingMethod: "Áp dụng mô hình giảm đều theo tỉ lệ phần trăm (cấp số nhân với $q = 1 - r$) và số chu kì $n = 2026 - 2020 = 6$.",
    tutorNote: "Nhắc học sinh phân biệt bài toán **tăng** $r\\%$ dùng $(1 + r)^n$ và bài toán **giảm** $r\\%$ dùng $(1 - r)^n$.",
  },

  // ==================== PHẦN IV: TỰ LUẬN (2 bài — tổng 3,0đ) ====================
  {
    code: "OT-HK1-02-P4-01",
    lessonCode: "T11-HK1-C5-B16",
    mathTypeCode: "MT-B16-01",
    questionType: "TU_LUAN",
    difficulty: "THONG_HIEU",
    points: 1.0,
    content: [
      "Tính các giới hạn sau:",
      "**a)** *(0,5 điểm)* $\\lim\\dfrac{n^3 - 5n + 1}{3n^2 - 4n + 2}$.",
      "**b)** *(0,5 điểm)* $\\lim\\limits_{x \\to 0} \\dfrac{\\sqrt{1 + 2x} - \\sqrt{1 - 3x}}{x}$.",
    ].join("\n"),
    answers: [],
    correctAnswer: "a) +∞ | b) 5/2",
    stepByStepSolution: [
      "**a) Tính $\\lim\\dfrac{n^3 - 5n + 1}{3n^2 - 4n + 2}$:**",
      "Chia cả tử và mẫu cho bậc cao nhất của mẫu là $n^2$ (hoặc đặt $n^3$ ở tử, $n^2$ ở mẫu):",
      "$$\\lim\\dfrac{n^3 - 5n + 1}{3n^2 - 4n + 2} = \\lim\\left(n \\cdot \\dfrac{1 - \\dfrac{5}{n^2} + \\dfrac{1}{n^3}}{3 - \\dfrac{4}{n} + \\dfrac{2}{n^2}}\\right).$$",
      "Vì $\\lim n = +\\infty$ và $\\lim\\dfrac{1 - \\dfrac{5}{n^2} + \\dfrac{1}{n^3}}{3 - \\dfrac{4}{n} + \\dfrac{2}{n^2}} = \\dfrac{1}{3} > 0$, nên:",
      "$$\\lim\\dfrac{n^3 - 5n + 1}{3n^2 - 4n + 2} = +\\infty.$$",
      "",
      "**b) Tính $\\lim\\limits_{x \\to 0} \\dfrac{\\sqrt{1 + 2x} - \\sqrt{1 - 3x}}{x}$:**",
      "Thay $x = 0$ thấy có dạng vô định $\\dfrac{0}{0}$. Nhân cả tử và mẫu với biểu thức liên hợp $\\sqrt{1 + 2x} + \\sqrt{1 - 3x}$:",
      "$$\\lim_{x \\to 0} \\dfrac{\\sqrt{1 + 2x} - \\sqrt{1 - 3x}}{x} = \\lim_{x \\to 0} \\dfrac{(1 + 2x) - (1 - 3x)}{x\\left(\\sqrt{1 + 2x} + \\sqrt{1 - 3x}\\right)}$$",
      "$$= \\lim_{x \\to 0} \\dfrac{5x}{x\\left(\\sqrt{1 + 2x} + \\sqrt{1 - 3x}\\right)} = \\lim_{x \\to 0} \\dfrac{5}{\\sqrt{1 + 2x} + \\sqrt{1 - 3x}} = \\dfrac{5}{\\sqrt{1} + \\sqrt{1}} = \\dfrac{5}{2}.$$",
    ].join("\n"),
    appliedFormulas: [
      "\\lim(u_n \\cdot v_n) = +\\infty \\text{ khi } \\lim u_n = +\\infty, \\; \\lim v_n = L > 0",
      "\\sqrt{A} - \\sqrt{B} = \\dfrac{A - B}{\\sqrt{A} + \\sqrt{B}}",
    ],
    solvingMethod: "Ý a) rút bậc cao nhất để giải thích rõ giới hạn vô cực; ý b) khử dạng vô định $\\dfrac{0}{0}$ chứa căn bằng cách nhân lượng liên hợp.",
    tutorNote: "Khi chấm tự luận ý a), bắt buộc học sinh phải giải thích rõ hai yếu tố $\\lim n = +\\infty$ và $\\lim(\\text{phân thức}) = \\dfrac{1}{3} > 0$ mới được điểm tối đa.",
  },
  {
    code: "OT-HK1-02-P4-02",
    lessonCode: "T11-HK1-C4-B13",
    mathTypeCode: "MT-B13-01",
    questionType: "TU_LUAN",
    difficulty: "VAN_DUNG",
    points: 2.0,
    content: [
      "Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình thang ($AB \\parallel CD$ và $AB > CD$). Gọi $M$ là điểm thuộc cạnh $SA$ sao cho $\\dfrac{SM}{SA} = \\dfrac{1}{3}$.",
      "**a)** *(0,5 điểm)* Xác định giao tuyến của hai mặt phẳng $(SAB)$ và $(SCD)$.",
      "**b)** *(0,75 điểm)* Tìm giao điểm $N$ của đường thẳng $SB$ với mặt phẳng $(MCD)$. Chứng minh rằng $MN \\parallel (ABCD)$.",
      "**c)** *(0,75 điểm)* Trên cạnh $AD$ lấy điểm $P$ sao cho $AP = 2PD$. Chứng minh rằng $(MNP) \\parallel (SCD)$.",
    ].join("\n"),
    answers: [],
    correctAnswer: "a) Giao tuyến Sx // AB // CD | b) N ∈ SB với MN // AB (SN/SB = 1/3) ⇒ MN // (ABCD) | c) MN // (SCD) và MP // (SCD) ⇒ (MNP) // (SCD)",
    stepByStepSolution: [
      "![Hình minh họa lời giải Bài 2 Phần IV (Hình chóp S.ABCD đáy hình thang AB // CD)](/images/exams/de02-hk1-sol-p4-02.svg)",
      "**a) Xác định giao tuyến của $(SAB)$ và $(SCD)$:**",
      "• Ta có $S$ là điểm chung của hai mặt phẳng $(SAB)$ và $(SCD)$.",
      "• Lại có $AB \\subset (SAB), \\; CD \\subset (SCD)$ và $AB \\parallel CD$ (giả thiết).",
      "Theo định lí về giao tuyến của hai mặt phẳng chứa hai đường thẳng song song, suy ra:",
      "$$(SAB) \\cap (SCD) = Sx \\quad (\\text{với } Sx \\parallel AB \\parallel CD).$$",
      "",
      "**b) Tìm giao điểm $N = SB \\cap (MCD)$ và chứng minh $MN \\parallel (ABCD)$:**",
      "• Xét hai mặt phẳng $(MCD)$ và $(SAB)$:",
      "  – Có điểm chung $M$ (vì $M \\in SA \\subset (SAB)$ và $M \\in (MCD)$).",
      "  – Chứa hai đường thẳng song song: $CD \\subset (MCD), \\; AB \\subset (SAB)$ và $CD \\parallel AB$.",
      "• Suy ra giao tuyến của $(MCD)$ và $(SAB)$ là đường thẳng đi qua $M$ song song với $AB$ (và $CD$), cắt cạnh $SB$ tại điểm $N$.",
      "• Vì $N \\in MN \\subset (MCD)$ và $N \\in SB$ nên **$N$ chính là giao điểm của $SB$ và $(MCD)$**.",
      "• Ta có $MN \\parallel AB$, mà $AB \\subset (ABCD)$ và $MN \\not\\subset (ABCD)$ nên suy ra **$MN \\parallel (ABCD)$** *(đpcm)*.",
      "",
      "**c) Chứng minh $(MNP) \\parallel (SCD)$:**",
      "• Từ câu b), $MN \\parallel CD$, mà $CD \\subset (SCD)$ và $MN \\not\\subset (SCD)$ nên $MN \\parallel (SCD)$ (1).",
      "• Theo giả thiết $\\dfrac{SM}{SA} = \\dfrac{1}{3} \\Rightarrow \\dfrac{AM}{AS} = 1 - \\dfrac{1}{3} = \\dfrac{2}{3}$.",
      "• Trên cạnh $AD$ có $AP = 2PD \\Rightarrow \\dfrac{AP}{AD} = \\dfrac{2}{3}$.",
      "• Xét $\\triangle SAD$ có $\\dfrac{AM}{AS} = \\dfrac{AP}{AD} = \\dfrac{2}{3}$, theo định lí Thalès đảo suy ra $MP \\parallel SD$.",
      "Mà $SD \\subset (SCD)$ và $MP \\not\\subset (SCD)$ nên $MP \\parallel (SCD)$ (2).",
      "• Lại có $MN, MP \\subset (MNP)$ và $MN \\cap MP = M$ (3).",
      "Từ (1), (2), (3) suy ra **$(MNP) \\parallel (SCD)$** *(đpcm)*.",
    ].join("\n"),
    appliedFormulas: [
      "\\begin{cases} S \\in (SAB) \\cap (SCD) \\\\ AB \\subset (SAB), \\; CD \\subset (SCD), \\; AB \\parallel CD \\end{cases} \\Rightarrow (SAB) \\cap (SCD) = Sx \\parallel AB \\parallel CD",
      "\\dfrac{AM}{AS} = \\dfrac{AP}{AD} = \\dfrac{2}{3} \\Rightarrow MP \\parallel SD",
    ],
    solvingMethod: "Dùng định lí giao tuyến song song cho ý a) và b), rồi dùng định lí Thalès đảo ($\\dfrac{2}{3}$) để chứng minh 2 đường cắt nhau $MN, MP$ cùng song song $(SCD)$ ở ý c).",
    tutorNote: "Nhắc học sinh chuyển đúng tỉ số cùng xuất phát từ đỉnh $A$: từ $\\dfrac{SM}{SA} = \\dfrac{1}{3}$ suy ra $\\dfrac{AM}{AS} = \\dfrac{2}{3}$ để ghép cặp với $\\dfrac{AP}{AD} = \\dfrac{2}{3}$.",
  },
];

async function main() {
  const hk1 = await prisma.semester.findUnique({ where: { code: "T11-HK1" } });
  if (!hk1) {
    throw new Error("Không tìm thấy học kỳ T11-HK1 trong cơ sở dữ liệu.");
  }

  const lessons = await prisma.lesson.findMany({ select: { id: true, code: true } });
  const mathTypes = await prisma.mathType.findMany({ select: { id: true, code: true } });
  const lessonByCode = new Map(lessons.map((l) => [l.code, l.id]));
  const mathTypeByCode = new Map(mathTypes.map((m) => [m.code, m.id]));

  const createdQuestions = [];

  for (const item of QUESTIONS) {
    const lessonId = lessonByCode.get(item.lessonCode);
    if (!lessonId) {
      throw new Error(`Không tìm thấy bài học ${item.lessonCode}`);
    }
    const mathTypeId = item.mathTypeCode ? mathTypeByCode.get(item.mathTypeCode) ?? null : null;

    const existing = await prisma.question.findUnique({ where: { code: item.code } });
    let questionId;

    if (existing) {
      await prisma.answer.deleteMany({ where: { questionId: existing.id } });
      const updated = await prisma.question.update({
        where: { id: existing.id },
        data: {
          lessonId,
          mathTypeId,
          content: item.content,
          imageUrl: item.imageUrl ?? null,
          difficulty: item.difficulty,
          questionType: item.questionType,
          correctAnswer: item.correctAnswer,
          stepByStepSolution: item.stepByStepSolution,
          appliedFormulas: JSON.stringify(item.appliedFormulas),
          solvingMethod: item.solvingMethod,
          tutorNote: item.tutorNote,
          source: "Đề ôn tập Cuối HK1 — Đề số 02",
          isSystemAuthored: false,
          aiStatus: "APPROVED",
          isVerified: true,
          answers: {
            create: item.answers.map((a, idx) => ({
              label: a.label,
              content: a.content,
              isCorrect: a.isCorrect,
              orderIndex: idx,
            })),
          },
        },
      });
      questionId = updated.id;
    } else {
      const created = await prisma.question.create({
        data: {
          code: item.code,
          lessonId,
          mathTypeId,
          content: item.content,
          imageUrl: item.imageUrl ?? null,
          difficulty: item.difficulty,
          questionType: item.questionType,
          correctAnswer: item.correctAnswer,
          stepByStepSolution: item.stepByStepSolution,
          appliedFormulas: JSON.stringify(item.appliedFormulas),
          solvingMethod: item.solvingMethod,
          tutorNote: item.tutorNote,
          source: "Đề ôn tập Cuối HK1 — Đề số 02",
          isSystemAuthored: false,
          aiStatus: "APPROVED",
          isVerified: true,
          answers: {
            create: item.answers.map((a, idx) => ({
              label: a.label,
              content: a.content,
              isCorrect: a.isCorrect,
              orderIndex: idx,
            })),
          },
        },
      });
      questionId = created.id;
    }

    createdQuestions.push({ questionId, points: item.points });
  }

  const matrixConfig = JSON.stringify({
    structure: "CV_7991_90P",
    parts: [
      { name: "Phần I. Trắc nghiệm nhiều lựa chọn", count: 12, points: 3.0 },
      { name: "Phần II. Trắc nghiệm đúng – sai", count: 2, points: 2.0 },
      { name: "Phần III. Trắc nghiệm trả lời ngắn", count: 4, points: 2.0 },
      { name: "Phần IV. Tự luận", count: 2, points: 3.0 },
    ],
  });

  const existingExam = await prisma.exam.findUnique({ where: { code: EXAM_CODE } });
  let exam;

  if (existingExam) {
    await prisma.examQuestion.deleteMany({ where: { examId: existingExam.id } });
    exam = await prisma.exam.update({
      where: { id: existingExam.id },
      data: {
        title: EXAM_TITLE,
        examType: "CUOI_HK1",
        schoolYear: "2025–2026",
        semesterId: hk1.id,
        variantCode: "02",
        durationMinutes: 90,
        totalPoints: 10,
        matrixConfig,
        source: "Đề ôn tập Cuối HK1 (Tự soạn theo mẫu)",
        difficultyLevel: "TRUNG_BINH_KHA",
        status: "READY",
        questions: {
          create: createdQuestions.map((q, idx) => ({
            questionId: q.questionId,
            orderIndex: idx,
            points: q.points,
          })),
        },
      },
      include: { _count: { select: { questions: true } } },
    });
  } else {
    exam = await prisma.exam.create({
      data: {
        code: EXAM_CODE,
        title: EXAM_TITLE,
        examType: "CUOI_HK1",
        schoolYear: "2025–2026",
        semesterId: hk1.id,
        variantCode: "02",
        durationMinutes: 90,
        totalPoints: 10,
        matrixConfig,
        source: "Đề ôn tập Cuối HK1 (Tự soạn theo mẫu)",
        difficultyLevel: "TRUNG_BINH_KHA",
        status: "READY",
        questions: {
          create: createdQuestions.map((q, idx) => ({
            questionId: q.questionId,
            orderIndex: idx,
            points: q.points,
          })),
        },
      },
      include: { _count: { select: { questions: true } } },
    });
  }

  console.log(
    `Imported exam ${exam.code} (${exam.title}) with ${exam._count.questions} questions, total points = ${createdQuestions.reduce(
      (s, q) => s + q.points,
      0
    )}.`
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
