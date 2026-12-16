import type { RichMathTypeSeed } from "./types";

export const CH2_MATH_TYPES: RichMathTypeSeed[] = [
  // BÀI 5: Dãy số
  {
    lessonCode: "T11-HK1-C2-B05",
    code: "MT-B05-01",
    name: "Tìm số hạng của dãy số cho bởi công thức tổng quát hoặc hệ thức truy hồi",
    recognitionSigns: "Cho $u_n$ = f(n) hoặc cho $u_1$ và $u_{n+1}$ = g($u_n$), yêu cầu tính $u_3$, $u_5$ hoặc dự đoán công thức tổng quát.",
    method: "Thay trực tiếp n = 1, 2, 3... liên tiếp từ $u_1$; với bài yêu cầu tìm số hạng tổng quát từ truy hồi thì tính 4 số hạng đầu rồi phát hiện quy luật.",
    formulas: ["u_{n+1} = f(u_n)"],
    solvingSteps: [
      "Bước 1: Thay n = 1 để tìm $u_2$, tiếp tục n = 2 tìm $u_3$...",
      "Bước 2: Nếu đề hỏi số k là số hạng thứ mấy, giải phương trình $u_n$ = k với n ∈ ℕ*.",
    ],
    basicExample: {
      problem: "Cho dãy số $(u_n)$ xác định bởi $u_1 = 2$ và $u_{n+1} = 2u_n - 1$. Tính $u_4$.",
      solution: "$u_2 = 2(2)-1 = 3$; $u_3 = 2(3)-1 = 5$; $u_4 = 2(5)-1 = 9$.",
    },
    tips: "Trên máy tính Casio có thể bấm phím Ans lặp liên tiếp để kiểm tra nhanh số hạng thứ 5, thứ 10.",
    commonMistakes: "Nhầm chỉ số n khi thay vào công thức truy hồi $u_{n+1}$ = 2$u_n$ + n (thay n = 2 để tính $u_3$, không phải n = 3).",
    difficultyScope: "Nhận biết – Thông hiểu",
  },
  {
    lessonCode: "T11-HK1-C2-B05",
    code: "MT-B05-02",
    name: "Xét tính tăng, giảm của dãy số",
    recognitionSigns: "Yêu cầu chứng minh hoặc kiểm tra dãy số ($u_n$) là dãy tăng, dãy giảm hay không tăng không giảm.",
    method: "Xét hiệu H = $u_{n+1} - u_n$ (so với 0) hoặc với dãy số dương $u_n$ > 0 xét thương T = $\\frac{u_{n+1}}{u_n}$ (so với 1).",
    formulas: ["u_{n+1} - u_n > 0\\;\\forall n\\in\\mathbb{N}^* \\Rightarrow \\text{dãy tăng}", "\\frac{u_{n+1}}{u_n} > 1\\;(u_n>0) \\Rightarrow \\text{dãy tăng}"],
    solvingSteps: [
      "Bước 1: Viết biểu thức $u_{n+1}$ bằng cách thay n bởi (n + 1).",
      "Bước 2: Tính hiệu $u_{n+1} - u_n$ (quy đồng nếu là phân thức) hoặc thương $\\frac{u_{n+1}}{u_n}$ (nếu có lũy thừa/giai thừa).",
      "Bước 3: Xét dấu biểu thức với mọi n ≥ 1 và kết luận.",
    ],
    basicExample: {
      problem: "Xét tính tăng giảm của dãy số $u_n = \\frac{2n - 1}{n + 1}$.",
      solution: "$u_{n+1} - u_n = \\frac{2n+1}{n+2} - \\frac{2n-1}{n+1} = \\frac{3}{(n+1)(n+2)} > 0\\;\\forall n\\in\\mathbb{N}^*$. Vậy dãy số TĂNG.",
    },
    tips: "Với phân thức bậc nhất $u_n$ = (an + b)/(cn + d) (c > 0): tính nhanh định thức ad - bc > 0 ⇒ tăng, ad - bc < 0 ⇒ giảm!",
    commonMistakes: "Chỉ thử n = 1, n = 2 thấy $u_2$ > $u_1$ rồi kết luận dãy tăng (cần chứng minh với mọi n ≥ 1).",
    difficultyScope: "Thông hiểu – Vận dụng",
  },
  {
    lessonCode: "T11-HK1-C2-B05",
    code: "MT-B05-03",
    name: "Xét tính bị chặn của dãy số",
    recognitionSigns: "Hỏi dãy số bị chặn trên, bị chặn dưới hay bị chặn.",
    method: "Tách phần nguyên (với phân thức) hoặc đánh giá trực tiếp bằng bất đẳng thức để tìm hai hằng số m, M sao cho m ≤ $u_n$ ≤ M ∀n ∈ ℕ*.",
    formulas: ["m \\le u_n \\le M\\;\\forall n\\in\\mathbb{N}^* \\Rightarrow (u_n)\\text{ bị chặn}"],
    solvingSteps: [
      "Bước 1: Biến đổi $u_n$ về dạng đơn giản (tách phần nguyên, nhóm bình phương).",
      "Bước 2: Dựa vào n ≥ 1 để chặn trên và chặn dưới.",
    ],
    basicExample: {
      problem: "Chứng minh dãy số $u_n = \\frac{n}{n + 1}$ bị chặn.",
      solution: "Ta có $u_n = 1 - \\frac{1}{n + 1}$. Với mọi $n \\ge 1$, $0 < \\frac{1}{n+1} \\le \\frac{1}{2} \\Rightarrow \\frac{1}{2} \\le u_n < 1$. Vậy dãy bị chặn.",
    },
    tips: "Dãy số có chứa $(-1)^n$ thường không đơn điệu nhưng vẫn có thể bị chặn nếu độ lớn bị chặn.",
    commonMistakes: "Nhầm chặn trên với giới hạn (chặn trên là BẤT KỲ số M nào ≥ $u_n$, không nhất thiết phải nhỏ nhất).",
    difficultyScope: "Thông hiểu – Vận dụng",
  },

  // BÀI 6: Cấp số cộng (Đầy đủ các dạng trọng tâm như ví dụ người dùng nêu!)
  {
    lessonCode: "T11-HK1-C2-B06",
    code: "MT-B06-02",
    name: "Nhận biết, chứng minh một dãy số là cấp số cộng và tìm công sai d",
    recognitionSigns: "Hỏi dãy số nào là cấp số cộng, chứng minh ($u_n$) là CSC hoặc tìm công sai d.",
    method: "Tính hiệu $u_{n+1} - u_n$. Nếu kết quả là hằng số d KHÔNG phụ thuộc vào n thì dãy là cấp số cộng công sai d.",
    formulas: ["u_{n+1} - u_n = d \\text{ (hằng số)}"],
    solvingSteps: [
      "Bước 1: Viết $u_{n+1}$ và tính hiệu $u_{n+1} - u_n$.",
      "Bước 2: Kiểm tra hiệu có còn chứa biến n hay không.",
      "Bước 3: Kết luận dãy là CSC và chỉ rõ công sai d.",
    ],
    basicExample: {
      problem: "Chứng minh dãy số $u_n = 5n - 3$ là một cấp số cộng và tìm $u_1, d$.",
      solution: "$u_{n+1} - u_n = [5(n+1) - 3] - (5n - 3) = 5$ (không đổi). Vậy là CSC với $u_1 = 2$ và $d = 5$.",
    },
    tips: "Dấu hiệu siêu nhanh: Một dãy số là CSC khi và chỉ khi $u_n$ có dạng BẬC NHẤT theo n: $u_n$ = An + B, trong đó công sai d = A!",
    commonMistakes: "Thấy $u_n$ = n² + 1 chỉ thử 2 hiệu đầu rồi nhầm là CSC.",
    difficultyScope: "Nhận biết – Thông hiểu",
  },
  {
    lessonCode: "T11-HK1-C2-B06",
    code: "MT-B06-03",
    name: "Tìm số hạng tổng quát, số lượng số hạng và tìm x để 3 số lập thành CSC",
    recognitionSigns: "Cho 3 số chứa biến x lập thành CSC, hoặc cho $u_1$, d, $u_n$ yêu cầu tìm chỉ số n (số lượng số hạng).",
    method: "Dùng tính chất a, b, c lập thành CSC ⇔ a + c = 2b; dùng $u_n = u_1 + (n - 1)d$ để giải tìm n.",
    formulas: ["a + c = 2b", "n = \\frac{u_n - u_1}{d} + 1"],
    solvingSteps: [
      "Bước 1: Áp dụng a + c = 2b (với bài toán 3 số) hoặc thay vào $u_n = u_1 + (n - 1)d$.",
      "Bước 2: Giải phương trình tìm ẩn và kiểm tra n ∈ ℕ*.",
    ],
    basicExample: {
      problem: "Tìm $x$ để ba số $2x - 1$, $x + 3$, $4x - 5$ theo thứ tự lập thành một cấp số cộng.",
      solution: "Ta có $(2x - 1) + (4x - 5) = 2(x + 3) \\iff 6x - 6 = 2x + 6 \\iff 4x = 12 \\iff x = 3$.",
    },
    tips: "Với 3 số lập thành CSC có tổng cho trước, đặt 3 số là (b - d), b, (b + d) sẽ tìm ngay được số ở giữa b!",
    commonMistakes: "Quên cộng thêm 1 khi tính số lượng số hạng n = ($u_n$ - $u_1$)/d + 1.",
    difficultyScope: "Nhận biết – Vận dụng",
  },
  {
    lessonCode: "T11-HK1-C2-B06",
    code: "MT-B06-04",
    name: "Bài toán thực tế và vận dụng cao ứng dụng Cấp số cộng",
    recognitionSigns: "Bài toán xếp ghế rạp hát, xếp hàng gạch/gỗ, tiền lương tăng đều hàng năm, tổng khoảng cách tăng đều.",
    method: "Mô hình hóa đại lượng tăng/giảm đều mỗi bước thành $u_1$ và công sai d, rồi dùng công thức $u_n$ hoặc $S_n$.",
    formulas: ["S_n = \\frac{n[2u_1 + (n-1)d]}{2}"],
    solvingSteps: [
      "Bước 1: Xác định hàng/năm đầu tiên $u_1$ và mức tăng/giảm đều d.",
      "Bước 2: Xác định đề hỏi giá trị ở bước thứ n (dùng $u_n$) hay tổng cộng sau n bước (dùng $S_n$).",
      "Bước 3: Giải phương trình (thường là phương trình bậc hai theo n nếu biết $S_n$) và chọn nghiệm nguyên dương.",
    ],
    basicExample: {
      problem: "Một rạp hát có 20 hàng ghế, hàng đầu có 18 ghế, mỗi hàng sau nhiều hơn hàng trước 2 ghế. Hỏi rạp có tất cả bao nhiêu ghế?",
      solution: "Đây là CSC với $u_1 = 18, d = 2, n = 20$. Tổng số ghế: $S_{20} = \\frac{20[2\\cdot 18 + 19\\cdot 2]}{2} = 10\\cdot 74 = 740$ ghế.",
    },
    tips: "Đọc kỹ câu hỏi: 'hàng cuối có bao nhiêu' → tính $u_n$; 'tất cả có bao nhiêu' → tính $S_n$.",
    commonMistakes: "Nhầm 'mỗi năm tăng thêm 5%' (cấp số NHÂN) với 'mỗi năm tăng thêm 5 triệu' (cấp số CỘNG).",
    difficultyScope: "Vận dụng – Vận dụng cao",
  },

  // BÀI 7: Cấp số nhân
  {
    lessonCode: "T11-HK1-C2-B07",
    code: "MT-B07-01",
    name: "Nhận biết cấp số nhân, tìm công bội q và tính chất 3 số hạng liên tiếp",
    recognitionSigns: "Kiểm tra dãy là CSN, tìm q, hoặc tìm x để 3 số a, b, c lập thành CSN.",
    method: "Xét thương $\\frac{u_{n+1}}{u_n}$ = q không đổi; dùng tính chất 3 số liên tiếp b² = ac.",
    formulas: ["\\frac{u_{n+1}}{u_n} = q", "b^2 = a\\cdot c"],
    solvingSteps: [
      "Bước 1: Tính thương $\\frac{u_{n+1}}{u_n}$ (hoặc lập phương trình b² = ac).",
      "Bước 2: Kiểm tra điều kiện các số hạng khác 0 nếu chia.",
    ],
    basicExample: {
      problem: "Tìm $x$ để ba số $2, x, 18$ lập thành cấp số nhân.",
      solution: "$x^2 = 2\\cdot 18 = 36 \\iff x = 6$ hoặc $x = -6$.",
    },
    tips: "Khi giải b² = ac nhớ lấy cả hai dấu ± (trừ khi đề nói CSN gồm các số dương)!",
    commonMistakes: "Chỉ lấy nghiệm dương x = 6 mà bỏ sót nghiệm âm x = -6 (q âm vẫn là CSN hợp lệ).",
    difficultyScope: "Nhận biết – Thông hiểu",
  },
  {
    lessonCode: "T11-HK1-C2-B07",
    code: "MT-B07-02",
    name: "Tìm u₁, q, số hạng tổng quát uₙ và tổng Sₙ của Cấp số nhân",
    recognitionSigns: "Cho 2 hệ thức giữa các số hạng của CSN yêu cầu tìm $u_1$, q, $u_n$ hoặc $S_n$.",
    method: "Đưa mọi $u_k$ về $u_1 \\cdot q^{k-1}$ rồi CHIA hai phương trình cho nhau để triệt tiêu $u_1$ và tìm q.",
    formulas: ["u_n = u_1\\cdot q^{n-1}", "S_n = u_1\\cdot\\frac{1-q^n}{1-q}\\;(q\\ne 1)"],
    solvingSteps: [
      "Bước 1: Biểu diễn các điều kiện theo $u_1$ và q.",
      "Bước 2: Đặt nhân tử chung và chia vế theo vế hai phương trình để tìm q.",
      "Bước 3: Thay q tìm $u_1$, rồi tính $u_n$ hoặc $S_n$.",
    ],
    basicExample: {
      problem: "Cho CSN $(u_n)$ có $u_2 = 6$ và $u_5 = 48$. Tìm $u_1, q$ và $S_6$.",
      solution: "$\\frac{u_5}{u_2} = q^3 = \\frac{48}{6} = 8 \\Rightarrow q = 2 \\Rightarrow u_1 = 3$. $S_6 = 3\\cdot\\frac{1-2^6}{1-2} = 189$.",
    },
    tips: "Khác với CSC (trừ hai phương trình), trong CSN ta luôn CHIA hai phương trình để khử $u_1$!",
    commonMistakes: "Áp dụng công thức $S_n$ khi q = 1 dẫn đến chia cho 0.",
    difficultyScope: "Thông hiểu – Vận dụng",
  },
  {
    lessonCode: "T11-HK1-C2-B07",
    code: "MT-B07-03",
    name: "Bài toán thực tế: Lãi kép, tăng trưởng dân số, phân bào và hình học phân dạng",
    recognitionSigns: "Đề bài có tốc độ tăng/giảm theo tỉ lệ phần trăm r% mỗi kỳ, vi khuẩn nhân đôi, quả bóng nảy lên độ cao bằng k lần trước đó.",
    method: "Xác định số hạng ban đầu $u_0$ (hoặc $u_1$) và công bội q = 1 + r (tăng) hoặc q = 1 - r (giảm), áp dụng $u_n$ và $S_n$.",
    formulas: ["A_n = A_0(1 + r)^n", "S = \\frac{u_1(1 - q^n)}{1 - q}"],
    solvingSteps: [
      "Bước 1: Xác định đại lượng ban đầu và công bội q.",
      "Bước 2: Xác định số chu kì n và chọn công thức $u_n$ hay $S_n$.",
    ],
    basicExample: {
      problem: "Một người gửi $100$ triệu đồng lãi kép $6\\%$/năm. Sau $5$ năm người đó nhận được bao nhiêu tiền?",
      solution: "$T = 100\\cdot(1 + 0,06)^5 \\approx 133,82$ triệu đồng.",
    },
    tips: "Bài toán bóng nảy lên độ cao $h_k$: tổng quãng đường đi được gồm 1 lần rơi ban đầu + 2 lần tổng các độ cao nảy lên!",
    commonMistakes: "Quên nhân 2 cho các đoạn bóng vừa nảy lên vừa rơi xuống.",
    difficultyScope: "Vận dụng – Vận dụng cao",
  },
];
