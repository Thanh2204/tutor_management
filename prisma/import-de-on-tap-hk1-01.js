/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Script import Đề ôn tập Cuối Học kỳ I — Đề số 01 (Toán 11 KNTT)
 * Gồm 4 phần chuẩn cấu trúc 90 phút (10 điểm):
 * - Phần I: 12 câu Trắc nghiệm nhiều phương án lựa chọn (3,0 điểm — 0,25đ/câu)
 * - Phần II: 2 câu Trắc nghiệm đúng – sai (2,0 điểm — 1,0đ/câu)
 * - Phần III: 4 câu Trắc nghiệm trả lời ngắn (2,0 điểm — 0,5đ/câu)
 * - Phần IV: 1 câu Tự luận gồm 3 ý a, b, c (3,0 điểm)
 *
 * Chạy: node prisma/import-de-on-tap-hk1-01.js
 */

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const EXAM_CODE = "DE-OT-HK1-01";
const EXAM_TITLE = "Đề ôn tập Cuối Học kỳ I — Toán 11 KNTT (Đề số 01)";

const QUESTIONS = [
  // ==================== PHẦN I: TRẮC NGHIỆM NHIỀU PHƯƠNG ÁN LỰA CHỌN (12 câu × 0,25đ = 3,0đ) ====================
  {
    code: "OT-HK1-01-P1-01",
    lessonCode: "T11-HK1-C1-B02",
    mathTypeCode: "MT-B02-03",
    questionType: "TRAC_NGHIEM",
    difficulty: "NHAN_BIET",
    points: 0.25,
    content: "Trong các đẳng thức sau, đẳng thức nào đúng với mọi $a, b$?",
    answers: [
      { label: "A", content: "$\\cos^2 a - \\sin^2 a = 2\\cos a$.", isCorrect: false },
      { label: "B", content: "$\\cos(a+b) = \\cos a \\cos b + \\sin a \\sin b$.", isCorrect: false },
      { label: "C", content: "$\\sin a \\cos b = \\dfrac{1}{2}[\\sin(a+b) + \\sin(a-b)]$.", isCorrect: true },
      { label: "D", content: "$\\cos a + \\cos b = 2\\cos a \\cos b$.", isCorrect: false },
    ],
    correctAnswer: "C",
    stepByStepSolution: [
      "**Phân tích từng phương án:**",
      "• **A sai:** Theo công thức nhân đôi, $\\cos^2 a - \\sin^2 a = \\cos 2a$ (không phải $2\\cos a$).",
      "• **B sai:** Theo công thức cộng, $\\cos(a+b) = \\cos a \\cos b - \\sin a \\sin b$ (dấu trừ, không phải dấu cộng).",
      "• **C đúng:** Đây là công thức biến đổi tích thành tổng chuẩn: $\\sin a \\cos b = \\dfrac{1}{2}[\\sin(a+b) + \\sin(a-b)]$.",
      "• **D sai:** Theo công thức tổng thành tích, $\\cos a + \\cos b = 2\\cos\\dfrac{a+b}{2}\\cos\\dfrac{a-b}{2}$.",
      "**Chọn đáp án C.**",
    ].join("\n"),
    appliedFormulas: [
      "\\sin a \\cos b = \\dfrac{1}{2}[\\sin(a+b) + \\sin(a-b)]",
      "\\cos(a+b) = \\cos a\\cos b - \\sin a\\sin b",
      "\\cos 2a = \\cos^2 a - \\sin^2 a",
    ],
    solvingMethod: "Đối chiếu trực tiếp với hệ thống công thức cộng, công thức nhân đôi và công thức biến đổi tích thành tổng / tổng thành tích.",
    tutorNote: "Nhắc học sinh mẹo nhớ: 'Cos cộng cos bằng 2 cos cos' phải chia đôi góc ở vế phải; còn công thức cộng của cos thì 'cos cos sin sin dấu ngược'.",
  },
  {
    code: "OT-HK1-01-P1-02",
    lessonCode: "T11-HK1-C1-B04",
    mathTypeCode: "DT-T11-B04-01",
    questionType: "TRAC_NGHIEM",
    difficulty: "NHAN_BIET",
    points: 0.25,
    content: "Nghiệm của phương trình $\\cos 2x = -1$ là:",
    answers: [
      { label: "A", content: "$x = \\pi + k2\\pi, \\; k \\in \\mathbb{Z}$.", isCorrect: false },
      { label: "B", content: "$x = \\pi + k\\pi, \\; k \\in \\mathbb{Z}$.", isCorrect: false },
      { label: "C", content: "$x = \\dfrac{\\pi}{2} + k\\pi, \\; k \\in \\mathbb{Z}$.", isCorrect: true },
      { label: "D", content: "$x = \\dfrac{k\\pi}{2}, \\; k \\in \\mathbb{Z}$.", isCorrect: false },
    ],
    correctAnswer: "C",
    stepByStepSolution: [
      "**Bước 1:** Áp dụng trường hợp đặc biệt của phương trình $\\cos u = -1 \\Leftrightarrow u = \\pi + k2\\pi \\; (k \\in \\mathbb{Z})$.",
      "**Bước 2:** Ta có:",
      "$$\\cos 2x = -1 \\Leftrightarrow 2x = \\pi + k2\\pi \\Leftrightarrow x = \\dfrac{\\pi}{2} + k\\pi \\quad (k \\in \\mathbb{Z}).$$",
      "**Chọn đáp án C.**",
    ].join("\n"),
    appliedFormulas: [
      "\\cos u = -1 \\Leftrightarrow u = \\pi + k2\\pi \\; (k \\in \\mathbb{Z})",
    ],
    solvingMethod: "Dùng công thức nghiệm đặc biệt của phương trình $\\cos u = -1$, sau đó chia cả hai vế (kể cả chu kì $k2\\pi$) cho hệ số $2$.",
    tutorNote: "Lỗi hay gặp: Học sinh chia $\\pi$ cho $2$ nhưng quên chia $k2\\pi$ cho $2$.",
  },
  {
    code: "OT-HK1-01-P1-03",
    lessonCode: "T11-HK1-C2-B06",
    mathTypeCode: "MT-B06-02",
    questionType: "TRAC_NGHIEM",
    difficulty: "NHAN_BIET",
    points: 0.25,
    content: "Trong các dãy số sau, dãy số nào là một cấp số cộng?",
    answers: [
      { label: "A", content: "$1; -2; -4; -6; -8$.", isCorrect: false },
      { label: "B", content: "$1; -3; -6; -9; -12$.", isCorrect: false },
      { label: "C", content: "$1; -3; -7; -11; -15$.", isCorrect: true },
      { label: "D", content: "$1; -3; -5; -7; -9$.", isCorrect: false },
    ],
    correctAnswer: "C",
    stepByStepSolution: [
      "**Kiểm tra hiệu hai số hạng liên tiếp $d = u_{n+1} - u_n$:**",
      "• **A:** $(-2) - 1 = -3$, nhưng $(-4) - (-2) = -2 \\neq -3$ $\\Rightarrow$ không phải CSC.",
      "• **B:** $(-3) - 1 = -4$, nhưng $(-6) - (-3) = -3 \\neq -4$ $\\Rightarrow$ không phải CSC.",
      "• **C:** $(-3) - 1 = -4$; $(-7) - (-3) = -4$; $(-11) - (-7) = -4$; $(-15) - (-11) = -4$ $\\Rightarrow$ là cấp số cộng với công sai $d = -4$.",
      "• **D:** $(-3) - 1 = -4$, nhưng $(-5) - (-3) = -2 \\neq -4$ $\\Rightarrow$ không phải CSC.",
      "**Chọn đáp án C.**",
    ].join("\n"),
    appliedFormulas: ["u_{n+1} - u_n = d \\; (\\text{hằng số})"],
    solvingMethod: "Tính hiệu của từng cặp số hạng liên tiếp; dãy số là cấp số cộng khi và chỉ khi mọi hiệu này đều bằng nhau.",
    tutorNote: "Nhắc học sinh kiểm tra ngay từ cặp đầu tiên $u_2 - u_1$ rồi so với $u_3 - u_2$ để loại nhanh đáp án nhiễu.",
  },
  {
    code: "OT-HK1-01-P1-04",
    lessonCode: "T11-HK1-C2-B07",
    mathTypeCode: "MT-B07-02",
    questionType: "TRAC_NGHIEM",
    difficulty: "THONG_HIEU",
    points: 0.25,
    content: "Cho cấp số nhân $(u_n)$ thoả mãn $u_1 = 3, \\; u_5 = 48$. Công bội của cấp số nhân bằng:",
    answers: [
      { label: "A", content: "$16$.", isCorrect: false },
      { label: "B", content: "$2$.", isCorrect: false },
      { label: "C", content: "$\\pm 2$.", isCorrect: true },
      { label: "D", content: "$-4$.", isCorrect: false },
    ],
    correctAnswer: "C",
    stepByStepSolution: [
      "**Bước 1:** Áp dụng công thức số hạng tổng quát của cấp số nhân: $u_n = u_1 \\cdot q^{n-1}$.",
      "**Bước 2:** Thay $n = 5, \\; u_1 = 3, \\; u_5 = 48$:",
      "$$u_5 = u_1 \\cdot q^4 \\Leftrightarrow 48 = 3 \\cdot q^4 \\Leftrightarrow q^4 = 16 \\Leftrightarrow q = \\pm 2.$$",
      "**Chọn đáp án C.**",
    ].join("\n"),
    appliedFormulas: ["u_n = u_1 \\cdot q^{n-1}"],
    solvingMethod: "Thay $u_1$ và $u_5$ vào công thức $u_5 = u_1 q^4$ để tìm $q$. Lưu ý số mũ chẵn $q^4 = 16$ có 2 nghiệm đối nhau.",
    tutorNote: "Cẩn thận bẫy đáp án B ($q = 2$): vì bậc $4$ là bậc chẵn nên $q^4 = 16$ phải lấy cả $q = 2$ và $q = -2$.",
  },
  {
    code: "OT-HK1-01-P1-05",
    lessonCode: "T11-HK1-C3-B09",
    mathTypeCode: "MT-B09-01",
    questionType: "TRAC_NGHIEM",
    difficulty: "THONG_HIEU",
    points: 0.25,
    content: [
      "Cân nặng (đơn vị: kg) của $28$ học sinh lớp 11 được thống kê trong bảng tần số ghép nhóm sau:",
      "",
      "| Cân nặng (kg) | $[45; 49)$ | $[49; 53)$ | $[53; 57)$ | $[57; 61)$ | $[61; 65)$ |",
      "| :--- | :---: | :---: | :---: | :---: | :---: |",
      "| Số học sinh | $4$ | $5$ | $7$ | $7$ | $5$ |",
      "",
      "Cân nặng trung bình của $28$ học sinh trên xấp xỉ bằng:",
    ].join("\n"),
    answers: [
      { label: "A", content: "$55,57\\text{ (kg)}$.", isCorrect: true },
      { label: "B", content: "$54,57\\text{ (kg)}$.", isCorrect: false },
      { label: "C", content: "$53,57\\text{ (kg)}$.", isCorrect: false },
      { label: "D", content: "$56,57\\text{ (kg)}$.", isCorrect: false },
    ],
    correctAnswer: "A",
    stepByStepSolution: [
      "**Bước 1:** Tìm giá trị đại diện $c_i = \\dfrac{a_i + b_i}{2}$ của từng nhóm:",
      "• Nhóm $[45; 49)$: $c_1 = 47$ (tần số $m_1 = 4$).",
      "• Nhóm $[49; 53)$: $c_2 = 51$ (tần số $m_2 = 5$).",
      "• Nhóm $[53; 57)$: $c_3 = 55$ (tần số $m_3 = 7$).",
      "• Nhóm $[57; 61)$: $c_4 = 59$ (tần số $m_4 = 7$).",
      "• Nhóm $[61; 65)$: $c_5 = 63$ (tần số $m_5 = 5$).",
      "**Bước 2:** Tính số trung bình cộng của mẫu số liệu ghép nhóm ($n = 28$):",
      "$$\\bar{x} = \\dfrac{4 \\cdot 47 + 5 \\cdot 51 + 7 \\cdot 55 + 7 \\cdot 59 + 5 \\cdot 63}{28} = \\dfrac{188 + 255 + 385 + 413 + 315}{28} = \\dfrac{1556}{28} \\approx 55,57\\text{ (kg)}.$$",
      "**Chọn đáp án A.**",
    ].join("\n"),
    appliedFormulas: [
      "c_i = \\dfrac{a_i + b_i}{2}",
      "\\bar{x} = \\dfrac{m_1 c_1 + m_2 c_2 + \\dots + m_k c_k}{n}",
    ],
    solvingMethod: "Tính giá trị đại diện của từng nhóm rồi lấy tổng tích (tần số × giá trị đại diện) chia cho cỡ mẫu $n$.",
    tutorNote: "Hướng dẫn học sinh bấm máy tính chế độ Thống kê 1 biến (bật cột Frequency) để kiểm tra nhanh kết quả.",
  },
  {
    code: "OT-HK1-01-P1-06",
    lessonCode: "T11-HK1-C4-B11",
    mathTypeCode: "MT-B11-01",
    questionType: "TRAC_NGHIEM",
    difficulty: "THONG_HIEU",
    points: 0.25,
    content: "Cho tứ diện $ABCD$. Gọi $I, J$ lần lượt là trọng tâm các tam giác $ABC$ và $ABD$. Chọn khẳng định đúng trong các khẳng định sau?",
    answers: [
      { label: "A", content: "$IJ \\parallel CD$.", isCorrect: true },
      { label: "B", content: "$IJ \\parallel AB$.", isCorrect: false },
      { label: "C", content: "$IJ$ chéo với $CD$.", isCorrect: false },
      { label: "D", content: "$IJ$ cắt $AB$.", isCorrect: false },
    ],
    correctAnswer: "A",
    stepByStepSolution: [
      "![Hình minh họa lời giải Câu 6 (Tứ diện ABCD, IJ // CD)](/images/exams/de01-hk1-sol-p1-06.svg)",
      "**Bước 1:** Gọi $M$ là trung điểm của cạnh chung $AB$.",
      "**Bước 2:** Vì $I$ là trọng tâm $\\triangle ABC$ và $J$ là trọng tâm $\\triangle ABD$ nên:",
      "$$\\dfrac{MI}{MC} = \\dfrac{1}{3} \\quad \\text{và} \\quad \\dfrac{MJ}{MD} = \\dfrac{1}{3}.$$",
      "**Bước 3:** Xét $\\triangle MCD$ có $\\dfrac{MI}{MC} = \\dfrac{MJ}{MD} = \\dfrac{1}{3}$, theo định lí Thalès đảo suy ra $IJ \\parallel CD$.",
      "**Chọn đáp án A.**",
    ].join("\n"),
    appliedFormulas: [
      "\\dfrac{MI}{MC} = \\dfrac{MJ}{MD} = \\dfrac{1}{3} \\Rightarrow IJ \\parallel CD",
    ],
    solvingMethod: "Gọi trung điểm của cạnh chung hai tam giác để đưa hai trọng tâm về cùng một tam giác phụ, rồi áp dụng định lí Thalès đảo.",
    tutorNote: "Mô hình kinh điển: Hai trọng tâm của hai tam giác có chung cạnh $AB$ thì đoạn nối chúng luôn song song và bằng $\\dfrac{1}{3}$ cạnh đối diện $CD$.",
  },
  {
    code: "OT-HK1-01-P1-07",
    lessonCode: "T11-HK1-C4-B14",
    mathTypeCode: "MT-B14-01",
    questionType: "TRAC_NGHIEM",
    difficulty: "THONG_HIEU",
    points: 0.25,
    imageUrl: "/images/exams/de01-hk1-c7-hinh-hop.svg",
    content: "Cho hình hộp $ABCD.A'B'C'D'$. Hình chiếu song song của điểm $B$ lên mặt phẳng $(A'B'C'D')$ theo phương chiếu $AD'$ là điểm:",
    answers: [
      { label: "A", content: "$B'$.", isCorrect: false },
      { label: "B", content: "$D'$.", isCorrect: false },
      { label: "C", content: "$C'$.", isCorrect: true },
      { label: "D", content: "$B$.", isCorrect: false },
    ],
    correctAnswer: "C",
    stepByStepSolution: [
      "![Hình minh họa lời giải Câu 7 (Phép chiếu song song theo phương AD')](/images/exams/de01-hk1-sol-p1-07.svg)",
      "**Bước 1:** Theo định nghĩa phép chiếu song song, hình chiếu của điểm $B$ lên mặt phẳng $(A'B'C'D')$ theo phương $AD'$ là giao điểm của đường thẳng qua $B$ song song với $AD'$ với mặt phẳng $(A'B'C'D')$.",
      "**Bước 2:** Trong hình hộp $ABCD.A'B'C'D'$, ta có $AD \\parallel BC, \\; AD = BC$ và $DD' \\parallel CC', \\; DD' = CC'$ (hoặc $\\overrightarrow{BC'} = \\overrightarrow{BC} + \\overrightarrow{BB'} = \\overrightarrow{AD} + \\overrightarrow{AA'} = \\overrightarrow{AD'}$).",
      "**Bước 3:** Do đó $BC' \\parallel AD'$ và $C' \\in (A'B'C'D')$. Vậy hình chiếu song song của $B$ là điểm $C'$.",
      "**Chọn đáp án C.**",
    ].join("\n"),
    appliedFormulas: [
      "BC' \\parallel AD' \\text{ và } C' \\in (A'B'C'D') \\Rightarrow \\text{Hình chiếu của } B \\text{ là } C'",
    ],
    solvingMethod: "Từ điểm cần chiếu, kẻ đường thẳng song song với phương chiếu và tìm giao điểm của nó với mặt phẳng chiếu.",
    tutorNote: "Nhắc học sinh tránh nhầm lẫn với phép chiếu vuông góc (nếu chiếu theo phương $AA'$ thì ảnh của $B$ mới là $B'$).",
  },
  {
    code: "OT-HK1-01-P1-08",
    lessonCode: "T11-HK1-C5-B15",
    mathTypeCode: "MT-B15-01",
    questionType: "TRAC_NGHIEM",
    difficulty: "NHAN_BIET",
    points: 0.25,
    content: "Kết quả của giới hạn $\\lim\\limits_{n \\to +\\infty} \\dfrac{n - 2}{3n + 1}$ bằng:",
    answers: [
      { label: "A", content: "$\\dfrac{1}{3}$.", isCorrect: true },
      { label: "B", content: "$-\\dfrac{1}{3}$.", isCorrect: false },
      { label: "C", content: "$-2$.", isCorrect: false },
      { label: "D", content: "$1$.", isCorrect: false },
    ],
    correctAnswer: "A",
    stepByStepSolution: [
      "Chia cả tử và mẫu cho bậc cao nhất của $n$ (là $n$):",
      "$$\\lim_{n \\to +\\infty} \\dfrac{n - 2}{3n + 1} = \\lim_{n \\to +\\infty} \\dfrac{1 - \\dfrac{2}{n}}{3 + \\dfrac{1}{n}} = \\dfrac{1 - 0}{3 + 0} = \\dfrac{1}{3}.$$",
      "**Chọn đáp án A.**",
    ].join("\n"),
    appliedFormulas: [
      "\\lim_{n \\to +\\infty} \\dfrac{a n + b}{c n + d} = \\dfrac{a}{c} \\; (c \\neq 0)",
    ],
    solvingMethod: "Bậc tử bằng bậc mẫu nên giới hạn bằng tỉ số hai hệ số bậc cao nhất.",
    tutorNote: "Mẹo trắc nghiệm: Bậc tử = bậc mẫu $\\Rightarrow$ lấy ngay tỉ số hệ số đầu $= \\dfrac{1}{3}$.",
  },
  {
    code: "OT-HK1-01-P1-09",
    lessonCode: "T11-HK1-C5-B15",
    mathTypeCode: "MT-B15-01",
    questionType: "TRAC_NGHIEM",
    difficulty: "NHAN_BIET",
    points: 0.25,
    content: "Dãy số nào sau đây có giới hạn bằng $0$?",
    answers: [
      { label: "A", content: "$u_n = \\dfrac{3n + 1}{7n^2 - 3}$.", isCorrect: true },
      { label: "B", content: "$u_n = 2n - 5n^2$.", isCorrect: false },
      { label: "C", content: "$u_n = \\dfrac{5n + 1}{7n + 13}$.", isCorrect: false },
      { label: "D", content: "$u_n = \\dfrac{2n^2 + 3n - 1}{n^2 + 7n - 3}$.", isCorrect: false },
    ],
    correctAnswer: "A",
    stepByStepSolution: [
      "**Xét bậc của tử và mẫu trong từng phương án:**",
      "• **A:** Bậc tử ($1$) $<$ bậc mẫu ($2$) $\\Rightarrow \\lim \\dfrac{3n+1}{7n^2-3} = \\lim \\dfrac{\\frac{3}{n}+\\frac{1}{n^2}}{7-\\frac{3}{n^2}} = 0$.",
      "• **B:** $\\lim(2n - 5n^2) = \\lim n^2\\left(\\dfrac{2}{n} - 5\\right) = -\\infty$.",
      "• **C:** Bậc tử $=$ bậc mẫu $\\Rightarrow \\lim u_n = \\dfrac{5}{7} \\neq 0$.",
      "• **D:** Bậc tử $=$ bậc mẫu $\\Rightarrow \\lim u_n = \\dfrac{2}{1} = 2 \\neq 0$.",
      "**Chọn đáp án A.**",
    ].join("\n"),
    appliedFormulas: [
      "\\text{Bậc tử} < \\text{bậc mẫu} \\Rightarrow \\lim u_n = 0",
    ],
    solvingMethod: "So sánh bậc đa thức ở tử và mẫu khi $n \\to +\\infty$: bậc tử nhỏ hơn bậc mẫu thì giới hạn bằng $0$.",
    tutorNote: "Tóm tắt 3 trường hợp giới hạn phân thức: Bậc tử $<$ mẫu $\\to 0$; Bậc tử $=$ mẫu $\\to$ tỉ số hệ số đầu; Bậc tử $>$ mẫu $\\to \\pm\\infty$.",
  },
  {
    code: "OT-HK1-01-P1-10",
    lessonCode: "T11-HK1-C5-B16",
    mathTypeCode: "MT-B16-01",
    questionType: "TRAC_NGHIEM",
    difficulty: "THONG_HIEU",
    points: 0.25,
    content: "Kết quả của giới hạn $L = \\lim\\limits_{x \\to 1} \\dfrac{x^2 + 2x - 3}{x - 1}$ bằng:",
    answers: [
      { label: "A", content: "$L = -5$.", isCorrect: false },
      { label: "B", content: "$L = 0$.", isCorrect: false },
      { label: "C", content: "$L = -\\infty$.", isCorrect: false },
      { label: "D", content: "$L = 4$.", isCorrect: true },
    ],
    correctAnswer: "D",
    stepByStepSolution: [
      "**Bước 1:** Thay $x = 1$ vào tử và mẫu thấy có dạng vô định $\\dfrac{0}{0}$.",
      "**Bước 2:** Phân tích tử thức thành nhân tử để khử nhân tử chung $(x - 1)$:",
      "$$L = \\lim_{x \\to 1} \\dfrac{x^2 + 2x - 3}{x - 1} = \\lim_{x \\to 1} \\dfrac{(x - 1)(x + 3)}{x - 1} = \\lim_{x \\to 1} (x + 3) = 1 + 3 = 4.$$",
      "**Chọn đáp án D.**",
    ].join("\n"),
    appliedFormulas: [
      "ax^2 + bx + c = a(x - x_1)(x - x_2)",
    ],
    solvingMethod: "Nhận diện dạng vô định $\\dfrac{0}{0}$, phân tích đa thức thành nhân tử chứa $(x - x_0)$ rồi rút gọn và thay số.",
    tutorNote: "Có thể kiểm tra nhanh bằng máy tính: nhập biểu thức rồi bấm CALC tại $x = 1 + 10^{-6}$.",
  },
  {
    code: "OT-HK1-01-P1-11",
    lessonCode: "T11-HK1-C5-B16",
    mathTypeCode: "MT-B16-02",
    questionType: "TRAC_NGHIEM",
    difficulty: "THONG_HIEU",
    points: 0.25,
    content: "Kết quả của giới hạn $\\lim\\limits_{x \\to 1^+} \\dfrac{2x + 3}{x - 1}$ bằng:",
    answers: [
      { label: "A", content: "$-2$.", isCorrect: false },
      { label: "B", content: "$-\\infty$.", isCorrect: false },
      { label: "C", content: "$+\\infty$.", isCorrect: true },
      { label: "D", content: "$0$.", isCorrect: false },
    ],
    correctAnswer: "C",
    stepByStepSolution: [
      "Khi $x \\to 1^+$ (tức $x > 1$ và $x$ tiến dần tới $1$), ta có:",
      "• Tử số: $\\lim\\limits_{x \\to 1^+} (2x + 3) = 2(1) + 3 = 5 > 0$.",
      "• Mẫu số: $\\lim\\limits_{x \\to 1^+} (x - 1) = 0$ và $x - 1 > 0$ với mọi $x > 1$.",
      "Do tử tiến tới số dương ($5 > 0$) và mẫu tiến tới $0^+$ nên:",
      "$$\\lim_{x \\to 1^+} \\dfrac{2x + 3}{x - 1} = +\\infty.$$",
      "**Chọn đáp án C.**",
    ].join("\n"),
    appliedFormulas: [
      "\\dfrac{L > 0}{0^+} \\to +\\infty; \\quad \\dfrac{L > 0}{0^-} \\to -\\infty",
    ],
    solvingMethod: "Xét giới hạn của tử số (khác $0$) và dấu của mẫu số khi $x \\to x_0^+$ (hoặc $x_0^-$) để xác định dấu của vô cực.",
    tutorNote: "Nhắc học sinh luôn kiểm tra đủ 2 yếu tố: dấu của tử và dấu của mẫu (tránh chỉ nhìn mỗi dấu $+$ ở $1^+$).",
  },
  {
    code: "OT-HK1-01-P1-12",
    lessonCode: "T11-HK1-C5-B17",
    mathTypeCode: "MT-B17-01",
    questionType: "TRAC_NGHIEM",
    difficulty: "NHAN_BIET",
    points: 0.25,
    content: "Hàm số nào dưới đây liên tục trên $\\mathbb{R}$?",
    answers: [
      { label: "A", content: "$f(x) = \\dfrac{x + 1}{x^2 - 1}$.", isCorrect: false },
      { label: "B", content: "$f(x) = 2x^3 + 5x - 2$.", isCorrect: true },
      { label: "C", content: "$f(x) = \\sqrt{x - 3}$.", isCorrect: false },
      { label: "D", content: "$f(x) = \\tan\\left(x - \\dfrac{\\pi}{4}\\right)$.", isCorrect: false },
    ],
    correctAnswer: "B",
    stepByStepSolution: [
      "**Xét tập xác định của từng hàm số sơ cấp:**",
      "• **A:** $f(x) = \\dfrac{x+1}{x^2-1}$ có tập xác định $D = \\mathbb{R} \\setminus \\{\\pm 1\\}$ $\\Rightarrow$ không liên tục trên $\\mathbb{R}$.",
      "• **B:** $f(x) = 2x^3 + 5x - 2$ là hàm đa thức nên xác định và liên tục trên toàn bộ $\\mathbb{R}$.",
      "• **C:** $f(x) = \\sqrt{x - 3}$ chỉ xác định trên $[3; +\\infty)$ $\\Rightarrow$ không liên tục trên $\\mathbb{R}$.",
      "• **D:** $f(x) = \\tan\\left(x - \\dfrac{\\pi}{4}\\right)$ không xác định tại $x = \\dfrac{3\\pi}{4} + k\\pi$ $\\Rightarrow$ không liên tục trên $\\mathbb{R}$.",
      "**Chọn đáp án B.**",
    ].join("\n"),
    appliedFormulas: [
      "\\text{Hàm đa thức luôn liên tục trên } \\mathbb{R}",
    ],
    solvingMethod: "Hàm số sơ cấp liên tục trên mọi khoảng thuộc tập xác định; muốn liên tục trên $\\mathbb{R}$ thì trước hết phải có tập xác định $D = \\mathbb{R}$.",
    tutorNote: "Nhắc học sinh loại ngay các hàm có mẫu chứa ẩn (có nghiệm), có căn bậc chẵn hoặc có $\\tan, \\cot$.",
  },

  // ==================== PHẦN II: TRẮC NGHIỆM ĐÚNG – SAI (2 câu × 1,0đ = 2,0đ) ====================
  {
    code: "OT-HK1-01-P2-01",
    lessonCode: "T11-HK1-C4-B12",
    mathTypeCode: "MT-B12-01",
    questionType: "DUNG_SAI",
    difficulty: "THONG_HIEU",
    points: 1.0,
    content: "Cho tứ diện $ABCD$. Gọi $G_1, G_2$ lần lượt là trọng tâm của các tam giác $BCD$ và $ACD$. Xét tính đúng, sai của các khẳng định sau:",
    answers: [
      { label: "a", content: "Giao tuyến của hai mặt phẳng $(ABC)$ và $(ACD)$ là $AC$.", isCorrect: true },
      { label: "b", content: "Ba đường thẳng $AG_2, BG_1$ và $CD$ đồng quy tại trung điểm của $CD$.", isCorrect: true },
      { label: "c", content: "$G_1 G_2 \\parallel (ABC)$.", isCorrect: true },
      { label: "d", content: "$G_1 G_2 = \\dfrac{1}{4} AB$.", isCorrect: false },
    ],
    correctAnswer: "a) Đúng | b) Đúng | c) Đúng | d) Sai",
    stepByStepSolution: [
      "![Hình minh họa lời giải Câu 1 Phần II (Tứ diện ABCD, G₁G₂ // AB)](/images/exams/de01-hk1-sol-p2-01.svg)",
      "**a) Đúng:** Hai mặt phẳng $(ABC)$ và $(ACD)$ có hai điểm chung phân biệt là $A$ và $C$ nên $(ABC) \\cap (ACD) = AC$.",
      "**b) Đúng:** Gọi $M$ là trung điểm của $CD$.",
      "• Vì $G_1$ là trọng tâm $\\triangle BCD$ nên $G_1$ nằm trên trung tuyến $BM \\Rightarrow BG_1$ đi qua $M$.",
      "• Vì $G_2$ là trọng tâm $\\triangle ACD$ nên $G_2$ nằm trên trung tuyến $AM \\Rightarrow AG_2$ đi qua $M$.",
      "Do đó $AG_2, BG_1, CD$ đồng quy tại trung điểm $M$ của $CD$.",
      "**c) Đúng:** Xét $\\triangle MAB$, theo tính chất trọng tâm ta có $\\dfrac{MG_1}{MB} = \\dfrac{MG_2}{MA} = \\dfrac{1}{3}$. Theo định lí Thalès đảo suy ra $G_1 G_2 \\parallel AB$. Mà $AB \\subset (ABC)$ và $G_1 G_2 \\not\\subset (ABC)$ nên $G_1 G_2 \\parallel (ABC)$.",
      "**d) Sai:** Từ $\\triangle MAB$ có $G_1 G_2 \\parallel AB$, theo hệ quả định lí Thalès ta có $\\dfrac{G_1 G_2}{AB} = \\dfrac{MG_1}{MB} = \\dfrac{1}{3} \\Rightarrow G_1 G_2 = \\dfrac{1}{3} AB \\neq \\dfrac{1}{4} AB$.",
    ].join("\n"),
    appliedFormulas: [
      "\\dfrac{MG_1}{MB} = \\dfrac{MG_2}{MA} = \\dfrac{1}{3} \\Rightarrow G_1 G_2 \\parallel AB \\text{ và } G_1 G_2 = \\dfrac{1}{3} AB",
      "d \\not\\subset (P), \\; d \\parallel d' \\subset (P) \\Rightarrow d \\parallel (P)",
    ],
    solvingMethod: "Gọi trung điểm $M$ của cạnh chung $CD$, áp dụng tính chất trọng tâm ($\\dfrac{1}{3}$) trong $\\triangle MAB$ và định lí Thalès.",
    tutorNote: "So sánh với Câu 6 Phần I: cùng một mô hình hai trọng tâm, giúp học sinh củng cố sâu phản xạ vẽ trung điểm cạnh chung.",
  },
  {
    code: "OT-HK1-01-P2-02",
    lessonCode: "T11-HK1-C3-B09",
    mathTypeCode: "MT-B09-02",
    questionType: "DUNG_SAI",
    difficulty: "VAN_DUNG",
    points: 1.0,
    content: [
      "Điểm thi giữa học kỳ 1 môn Toán của học sinh lớp 11D được thống kê lại ở bảng sau:",
      "",
      "| Điểm thi | $[4,0; 5,0)$ | $[5,0; 6,0)$ | $[6,0; 7,0)$ | $[7,0; 8,0)$ | $[8,0; 9,0)$ | $[9,0; 10)$ |",
      "| :--- | :---: | :---: | :---: | :---: | :---: | :---: |",
      "| Số học sinh | $7$ | $12$ | $9$ | $8$ | $6$ | $1$ |",
      "",
      "Xét tính đúng, sai của các khẳng định sau:",
    ].join("\n"),
    answers: [
      { label: "a", content: "Có $19$ học sinh lớp 11D có điểm thi giữa kỳ 1 môn Toán dưới $6$ điểm.", isCorrect: true },
      { label: "b", content: "Điểm Toán trung bình của học sinh lớp 11D trong kỳ thi giữa học kỳ 1 là $6,54$ (kết quả làm tròn đến hàng phần trăm).", isCorrect: false },
      { label: "c", content: "Trung vị của mẫu số liệu ghép nhóm trên là $6,56$ (kết quả làm tròn đến hàng phần trăm).", isCorrect: false },
      { label: "d", content: "Trong số $43$ học sinh của lớp 11D nói trên có khoảng $25\\%$ bạn có số điểm thấp hơn $5,3$ và có khoảng $25\\%$ số bạn có số điểm không dưới $7,5$.", isCorrect: true },
    ],
    correctAnswer: "a) Đúng | b) Sai | c) Sai | d) Đúng",
    stepByStepSolution: [
      "Tổng số học sinh: $n = 7 + 12 + 9 + 8 + 6 + 1 = 43$.",
      "Bảng tần số tích lũy: $7; \\; 19; \\; 28; \\; 36; \\; 42; \\; 43$.",
      "**a) Đúng:** Số học sinh có điểm dưới $6$ thuộc hai nhóm $[4,0; 5,0)$ và $[5,0; 6,0)$ là $7 + 12 = 19$ học sinh.",
      "**b) Sai:** Giá trị đại diện lần lượt là $4,5; \\; 5,5; \\; 6,5; \\; 7,5; \\; 8,5; \\; 9,5$. Điểm trung bình là:",
      "$$\\bar{x} = \\dfrac{7\\cdot 4,5 + 12\\cdot 5,5 + 9\\cdot 6,5 + 8\\cdot 7,5 + 6\\cdot 8,5 + 1\\cdot 9,5}{43} = \\dfrac{276,5}{43} \\approx 6,43 \\neq 6,54.$$",
      "**c) Sai:** Ta có $\\dfrac{n}{2} = \\dfrac{43}{2} = 21,5$. Vì $19 < 21,5 \\le 28$ nên nhóm chứa trung vị là $[6,0; 7,0)$ ($u_m = 6,0; \\; C = 19; \\; n_m = 9; \\; h = 1,0$):",
      "$$M_e = 6,0 + \\dfrac{21,5 - 19}{9} \\cdot 1,0 = 6 + \\dfrac{2,5}{9} \\approx 6,28 \\neq 6,56.$$",
      "**d) Đúng:** Tính tứ phân vị thứ nhất $Q_1$ và thứ ba $Q_3$:",
      "• $\\dfrac{n}{4} = 10,75 \\Rightarrow Q_1 \\in [5,0; 6,0)$: $Q_1 = 5,0 + \\dfrac{10,75 - 7}{12} \\cdot 1,0 = 5,3125 \\approx 5,3$.",
      "• $\\dfrac{3n}{4} = 32,25 \\Rightarrow Q_3 \\in [7,0; 8,0)$: $Q_3 = 7,0 + \\dfrac{32,25 - 28}{8} \\cdot 1,0 = 7,53125 \\approx 7,5$.",
      "Theo ý nghĩa của $Q_1, Q_3$: có khoảng $25\\%$ học sinh đạt điểm thấp hơn $5,3$ và khoảng $25\\%$ học sinh đạt điểm không dưới $7,5$.",
    ].join("\n"),
    appliedFormulas: [
      "M_e = u_m + \\dfrac{\\frac{n}{2} - C}{n_m}(u_{m+1} - u_m)",
      "Q_1 = u_p + \\dfrac{\\frac{n}{4} - C_1}{n_p}(u_{p+1} - u_p)",
      "Q_3 = u_q + \\dfrac{\\frac{3n}{4} - C_3}{n_q}(u_{q+1} - u_q)",
    ],
    solvingMethod: "Lập hàng tần số tích lũy trước để xác định nhanh nhóm chứa $M_e, Q_1, Q_3$, rồi thay đúng công thức nội suy.",
    tutorNote: "Nhắc học sinh ý nghĩa thực tiễn của tứ phân vị ở ý d): $Q_1$ chia $25\\%$ dưới, $Q_3$ chia $25\\%$ trên.",
  },

  // ==================== PHẦN III: TRẮC NGHIỆM TRẢ LỜI NGẮN (4 câu × 0,5đ = 2,0đ) ====================
  {
    code: "OT-HK1-01-P3-01",
    lessonCode: "T11-HK1-C2-B07",
    mathTypeCode: "MT-B07-03",
    questionType: "TRA_LOI_NGAN",
    difficulty: "THONG_HIEU",
    points: 0.5,
    content:
      "Vào năm 2021, dân số của một quốc gia là khoảng $97$ triệu người và tốc độ tăng trưởng dân số là $0,91\\%$. Nếu tốc độ tăng trưởng dân số này được giữ nguyên hằng năm, thì ước tính dân số của quốc gia đó vào năm 2030 là bao nhiêu triệu người? *(Đơn vị: triệu người, kết quả làm tròn đến hàng đơn vị)*.",
    answers: [],
    correctAnswer: "105",
    stepByStepSolution: [
      "**Bước 1:** Gọi $P_0 = 97$ (triệu người) là dân số năm 2021 và $r = 0,91\\% = 0,0091$ là tỉ lệ tăng dân số hằng năm.",
      "Dân số sau mỗi năm lập thành một cấp số nhân với công bội $q = 1 + r = 1,0091$.",
      "**Bước 2:** Số năm tính từ năm 2021 đến năm 2030 là $n = 2030 - 2021 = 9$ (năm).",
      "**Bước 3:** Dân số ước tính vào năm 2030 là:",
      "$$P_9 = P_0 (1 + r)^9 = 97 \\cdot (1 + 0,0091)^9 \\approx 105,24 \\text{ (triệu người)}.$$",
      "Làm tròn đến hàng đơn vị ta được **$105$** (triệu người).",
    ].join("\n"),
    appliedFormulas: ["P_n = P_0 (1 + r)^n"],
    solvingMethod: "Áp dụng mô hình tăng trưởng theo cấp số nhân (lãi kép) $P_n = P_0 (1 + r)^n$ với $n$ là số chu kì tăng trưởng.",
    tutorNote: "Nhắc học sinh xác định đúng số năm $n = 2030 - 2021 = 9$ (không nhầm sang $10$ năm) và đổi $0,91\\% = 0,0091$.",
  },
  {
    code: "OT-HK1-01-P3-02",
    lessonCode: "T11-HK1-C4-B12",
    mathTypeCode: "MT-B12-01",
    questionType: "TRA_LOI_NGAN",
    difficulty: "VAN_DUNG",
    points: 0.5,
    content:
      "Cho hình chóp $S.ABCD$ có đáy là hình bình hành. Gọi $M$ là trung điểm của $SC$. Mặt phẳng $(\\alpha)$ đi qua $A, M$ và song song với $BD$. Mặt phẳng $(\\alpha)$ cắt cạnh $SB$ tại điểm $N$. Tính tỉ số $\\dfrac{SN}{SB}$? *(Kết quả làm tròn đến hàng phần trăm)*.",
    answers: [],
    correctAnswer: "0,67",
    stepByStepSolution: [
      "![Hình minh họa lời giải Câu 2 Phần III (Hình chóp S.ABCD, mặt phẳng (α) qua A, M song song BD)](/images/exams/de01-hk1-sol-p3-02.svg)",
      "**Bước 1:** Gọi $O = AC \\cap BD$ là tâm hình bình hành $ABCD \\Rightarrow O$ là trung điểm của $AC$ và $BD$.",
      "**Bước 2:** Trong mặt phẳng $(SAC)$, gọi $I = AM \\cap SO$. Vì $O$ là trung điểm $AC$ và $M$ là trung điểm $SC$ nên $SO, AM$ là hai đường trung tuyến của $\\triangle SAC \\Rightarrow I$ là trọng tâm $\\triangle SAC$.",
      "Do đó: $\\dfrac{SI}{SO} = \\dfrac{2}{3}$.",
      "**Bước 3:** Xét hai mặt phẳng $(\\alpha)$ và $(SBD)$:",
      "• Có điểm chung $I$ (vì $I \\in AM \\subset (\\alpha)$ và $I \\in SO \\subset (SBD)$).",
      "• $(\\alpha) \\parallel BD$ và $BD \\subset (SBD)$.",
      "Suy ra giao tuyến của $(\\alpha)$ và $(SBD)$ là đường thẳng đi qua $I$ và song song với $BD$, cắt $SB$ tại $N$ (và cắt $SD$ tại $P$).",
      "**Bước 4:** Trong $\\triangle SBD$ có $IN \\parallel BO$, theo định lí Thalès:",
      "$$\\dfrac{SN}{SB} = \\dfrac{SI}{SO} = \\dfrac{2}{3} \\approx 0,67.$$",
      "**Đáp số: `0,67`.**",
    ].join("\n"),
    appliedFormulas: [
      "\\begin{cases} I \\in (\\alpha) \\cap (SBD) \\\\ (\\alpha) \\parallel BD \\subset (SBD) \\end{cases} \\Rightarrow (\\alpha) \\cap (SBD) = d \\ni I, \\; d \\parallel BD",
      "\\dfrac{SN}{SB} = \\dfrac{SI}{SO} = \\dfrac{2}{3}",
    ],
    solvingMethod: "Tìm giao điểm $I = AM \\cap SO$ (là trọng tâm $\\triangle SAC$), rồi dùng tính chất đường thẳng song song mặt phẳng để kẻ giao tuyến qua $I$ song song $BD$.",
    tutorNote: "Bài toán trọng tâm kinh điển của hình chóp đáy hình bình hành: tỉ số cắt trên $SB$ và $SD$ đều bằng $\\dfrac{2}{3}$.",
  },
  {
    code: "OT-HK1-01-P3-03",
    lessonCode: "T11-HK1-C5-B15",
    mathTypeCode: "MT-B15-01",
    questionType: "TRA_LOI_NGAN",
    difficulty: "VAN_DUNG",
    points: 0.5,
    content:
      "Biết $\\lim\\left(n + 1 - \\sqrt{n^2 + n}\\right) = \\dfrac{a}{b}$ với $a, b$ là các số nguyên dương và $\\dfrac{a}{b}$ là phân số tối giản. Khi đó tổng $a + 2b$ có giá trị bằng bao nhiêu?",
    answers: [],
    correctAnswer: "5",
    stepByStepSolution: [
      "**Bước 1:** Nhận thấy giới hạn có dạng vô định $\\infty - \\infty$, ta nhân và chia với biểu thức liên hợp $(n + 1) + \\sqrt{n^2 + n}$:",
      "$$\\lim\\left((n + 1) - \\sqrt{n^2 + n}\\right) = \\lim\\dfrac{(n + 1)^2 - (n^2 + n)}{(n + 1) + \\sqrt{n^2 + n}} = \\lim\\dfrac{n^2 + 2n + 1 - n^2 - n}{n + 1 + \\sqrt{n^2 + n}} = \\lim\\dfrac{n + 1}{n + 1 + \\sqrt{n^2 + n}}.$$",
      "**Bước 2:** Chia cả tử và mẫu cho $n > 0$:",
      "$$= \\lim\\dfrac{1 + \\dfrac{1}{n}}{1 + \\dfrac{1}{n} + \\sqrt{1 + \\dfrac{1}{n}}} = \\dfrac{1 + 0}{1 + 0 + \\sqrt{1 + 0}} = \\dfrac{1}{2}.$$",
      "**Bước 3:** Vì $\\dfrac{a}{b} = \\dfrac{1}{2}$ là phân số tối giản với $a, b \\in \\mathbb{Z}^+$ nên $a = 1, \\; b = 2$.",
      "Suy ra $a + 2b = 1 + 2 \\cdot 2 = 5$.",
      "**Đáp số: `5`.**",
    ].join("\n"),
    appliedFormulas: [
      "A - \\sqrt{B} = \\dfrac{A^2 - B}{A + \\sqrt{B}}",
    ],
    solvingMethod: "Khử dạng vô định $\\infty - \\infty$ chứa căn bậc hai bằng cách nhân lượng liên hợp, sau đó chia cả tử và mẫu cho $n$.",
    tutorNote: "Nhắc học sinh nhóm $(n + 1)$ thành một khối $A$ để khai triển $(n + 1)^2 = n^2 + 2n + 1$ không bị sai dấu.",
  },
  {
    code: "OT-HK1-01-P3-04",
    lessonCode: "T11-HK1-C4-B13",
    mathTypeCode: "MT-B13-01",
    questionType: "TRA_LOI_NGAN",
    difficulty: "VAN_DUNG_CAO",
    points: 0.5,
    content:
      "Một khối gỗ được nghệ nhân chạm thành hình một hình chóp tứ giác đều $S.ABCD$ có cạnh bên bằng $40\\text{ cm}$ và cạnh đáy bằng $30\\text{ cm}$. Nghệ nhân tiếp tục dùng cưa cắt khối gỗ theo mặt phẳng song song với cả hai đường thẳng $SA$ và $SD$, đồng thời đi qua trung điểm của $SC$. Diện tích bề mặt gỗ xuất hiện sau khi được cắt bởi cưa bằng bao nhiêu $\\text{cm}^2$? *(Kết quả làm tròn đến hàng đơn vị)*.",
    answers: [],
    correctAnswer: "417",
    stepByStepSolution: [
      "![Hình minh họa lời giải Câu 4 Phần III (Thiết diện hình thang cân MNQK)](/images/exams/de01-hk1-sol-p3-04.svg)",
      "**Bước 1:** Gọi $(\\alpha)$ là mặt phẳng cắt và $M$ là trung điểm của $SC$. Vì $(\\alpha)$ song song với hai đường thẳng cắt nhau $SA, SD \\subset (SAD)$ nên $(\\alpha) \\parallel (SAD)$.",
      "**Bước 2:** Xác định thiết diện của $(\\alpha)$ với hình chóp $S.ABCD$:",
      "• $(\\alpha) \\cap (SCD) = MN$ với $MN \\parallel SD \\Rightarrow N$ là trung điểm $CD$ và $MN = \\dfrac{1}{2} SD = 20\\text{ cm}$.",
      "• $(\\alpha) \\cap (ABCD) = NQ$ với $NQ \\parallel AD \\Rightarrow Q$ là trung điểm $AB$ và $NQ = AD = 30\\text{ cm}$.",
      "• $(\\alpha) \\cap (SAB) = QK$ với $QK \\parallel SA \\Rightarrow K$ là trung điểm $SB$ và $QK = \\dfrac{1}{2} SA = 20\\text{ cm}$.",
      "• $(\\alpha) \\cap (SBC) = KM$. Vì $K, M$ là trung điểm $SB, SC$ nên $KM \\parallel BC \\parallel NQ$ và $KM = \\dfrac{1}{2} BC = 15\\text{ cm}$.",
      "Vậy thiết diện là **hình thang cân $MNQK$** có hai đáy $NQ = 30\\text{ cm}, \\; KM = 15\\text{ cm}$ và hai cạnh bên $MN = QK = 20\\text{ cm}$.",
      "**Bước 3:** Tính chiều cao $h$ và diện tích $S$ của hình thang cân $MNQK$:",
      "$$h = \\sqrt{MN^2 - \\left(\\dfrac{NQ - KM}{2}\\right)^2} = \\sqrt{20^2 - 7,5^2} = \\sqrt{400 - 56,25} = \\sqrt{343,75} = \\dfrac{5\\sqrt{55}}{2}\\text{ (cm)}.$$",
      "$$S = \\dfrac{(NQ + KM) \\cdot h}{2} = \\dfrac{(30 + 15) \\cdot \\dfrac{5\\sqrt{55}}{2}}{2} = \\dfrac{225\\sqrt{55}}{4} \\approx 417,16\\text{ (cm}^2\\text{)}.$$",
      "Làm tròn đến hàng đơn vị ta được **$417$** ($\\text{cm}^2$).",
    ].join("\n"),
    appliedFormulas: [
      "(\\alpha) \\parallel SA, \\; (\\alpha) \\parallel SD \\Rightarrow (\\alpha) \\parallel (SAD)",
      "S_{\\text{hình thang cân}} = \\dfrac{(a + b) \\cdot h}{2}, \\quad h = \\sqrt{c^2 - \\left(\\dfrac{a - b}{2}\\right)^2}",
    ],
    solvingMethod: "Chuyển điều kiện song song với 2 đường thẳng cắt nhau về hai mặt phẳng song song, dựng thiết diện bằng các đường giao tuyến song song rồi tính diện tích hình thang cân.",
    tutorNote: "Nhắc học sinh kiểm tra tính cân của hình thang ($MN = QK = 20\\text{ cm}$) do hình chóp đều có $SA = SD = 40\\text{ cm}$.",
  },

  // ==================== PHẦN IV: TỰ LUẬN (1 câu gồm 3 ý = 3,0đ) ====================
  {
    code: "OT-HK1-01-P4-01",
    lessonCode: "T11-HK1-C4-B13",
    mathTypeCode: "MT-B13-01",
    questionType: "TU_LUAN",
    difficulty: "VAN_DUNG",
    points: 3.0,
    content: [
      "Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành tâm $O$. Gọi $M, N$ lần lượt là trung điểm của $SA$ và $SB$.",
      "**a)** *(1,0 điểm)* Xác định giao tuyến của hai mặt phẳng $(SAC)$ và $(SBD)$.",
      "**b)** *(1,0 điểm)* Chứng minh $\\text{mp}(MNO) \\parallel \\text{mp}(SCD)$.",
      "**c)** *(1,0 điểm)* Gọi $G_1, G_2$ lần lượt là trọng tâm của các tam giác $ABC, SBC$. Chứng minh rằng $G_1 G_2 \\parallel (SAC)$.",
    ].join("\n"),
    answers: [],
    correctAnswer: "a) (SAC) ∩ (SBD) = SO | b) Chứng minh MO // (SCD) và NO // (SCD) | c) Chứng minh G₁G₂ // SA ⇒ G₁G₂ // (SAC)",
    stepByStepSolution: [
      "![Hình minh họa lời giải Câu 1 Phần IV (Hình chóp S.ABCD — các ý a, b, c)](/images/exams/de01-hk1-sol-p4-01.svg)",
      "**a) Xác định giao tuyến của $(SAC)$ và $(SBD)$:**",
      "• Ta có $S \\in (SAC)$ và $S \\in (SBD) \\Rightarrow S$ là điểm chung thứ nhất của $(SAC)$ và $(SBD)$.",
      "• Trong mặt phẳng $(ABCD)$, $O = AC \\cap BD \\Rightarrow \\begin{cases} O \\in AC \\subset (SAC) \\\\ O \\in BD \\subset (SBD) \\end{cases} \\Rightarrow O$ là điểm chung thứ hai.",
      "Vậy $(SAC) \\cap (SBD) = SO$.",
      "",
      "**b) Chứng minh $(MNO) \\parallel (SCD)$:**",
      "• Xét $\\triangle SAC$: $M$ là trung điểm $SA$, $O$ là trung điểm $AC$ (tâm hình bình hành $ABCD$) $\\Rightarrow MO$ là đường trung bình của $\\triangle SAC \\Rightarrow MO \\parallel SC$.",
      "Mà $SC \\subset (SCD)$ và $MO \\not\\subset (SCD)$ nên $MO \\parallel (SCD)$ (1).",
      "• Xét $\\triangle SBD$: $N$ là trung điểm $SB$, $O$ là trung điểm $BD$ $\\Rightarrow NO$ là đường trung bình của $\\triangle SBD \\Rightarrow NO \\parallel SD$.",
      "Mà $SD \\subset (SCD)$ và $NO \\not\\subset (SCD)$ nên $NO \\parallel (SCD)$ (2).",
      "• Lại có $MO, NO \\subset (MNO)$ và $MO \\cap NO = O$ (3).",
      "Từ (1), (2), (3) suy ra $(MNO) \\parallel (SCD)$ *(đpcm)*.",
      "",
      "**c) Chứng minh $G_1 G_2 \\parallel (SAC)$:**",
      "• Gọi $I$ là trung điểm của cạnh $BC$.",
      "• Vì $G_1$ là trọng tâm $\\triangle ABC$ nên $G_1 \\in AI$ và $\\dfrac{IG_1}{IA} = \\dfrac{1}{3}$.",
      "• Vì $G_2$ là trọng tâm $\\triangle SBC$ nên $G_2 \\in SI$ và $\\dfrac{IG_2}{IS} = \\dfrac{1}{3}$.",
      "• Xét $\\triangle IAS$ có $\\dfrac{IG_1}{IA} = \\dfrac{IG_2}{IS} = \\dfrac{1}{3}$, theo định lí Thalès đảo suy ra $G_1 G_2 \\parallel SA$.",
      "• Mà $SA \\subset (SAC)$ và $G_1 G_2 \\not\\subset (SAC)$ nên $G_1 G_2 \\parallel (SAC)$ *(đpcm)*.",
    ].join("\n"),
    appliedFormulas: [
      "\\begin{cases} a, b \\subset (P), \\; a \\cap b = O \\\\ a \\parallel (Q), \\; b \\parallel (Q) \\end{cases} \\Rightarrow (P) \\parallel (Q)",
      "\\dfrac{IG_1}{IA} = \\dfrac{IG_2}{IS} = \\dfrac{1}{3} \\Rightarrow G_1 G_2 \\parallel SA \\Rightarrow G_1 G_2 \\parallel (SAC)",
    ],
    solvingMethod: "Kết hợp 3 kỹ thuật nền tảng Chương IV: tìm 2 điểm chung (ý a), dùng đường trung bình chứng minh 2 đường cắt nhau song song mặt phẳng (ý b), và gọi trung điểm cạnh chung dùng Thalès đảo cho hai trọng tâm (ý c).",
    tutorNote: "Chấm tự luận chú ý điều kiện đủ: ở ý b) phải nêu rõ $MO, NO \\subset (MNO)$ và $MO \\cap NO = O$; ở ý c) phải ghi đủ $G_1 G_2 \\not\\subset (SAC)$ và $SA \\subset (SAC)$.",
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
          source: "Đề ôn tập Cuối HK1 — Đề số 01",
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
          source: "Đề ôn tập Cuối HK1 — Đề số 01",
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
      { name: "Phần IV. Tự luận", count: 1, points: 3.0 },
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
        variantCode: "01",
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
        variantCode: "01",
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
