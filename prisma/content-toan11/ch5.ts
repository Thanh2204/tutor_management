import type { RichMathTypeSeed } from "./types";

export const CH5_MATH_TYPES: RichMathTypeSeed[] = [
  // BÀI 15: Giới hạn của dãy số
  {
    lessonCode: "T11-HK1-C5-B15",
    code: "MT-B15-01",
    name: "Tính giới hạn dãy số phân thức hữu tỉ và chứa căn thức",
    recognitionSigns: "Tính lim của phân thức P(n)/Q(n) hoặc biểu thức chứa √(an² + bn + c) khi n → +∞.",
    method: "Chia cả tử và mẫu cho lũy thừa bậc cao nhất của n ở mẫu (với căn thì đưa $n^k$ ra ngoài căn vì n > 0).",
    formulas: ["\\lim_{n\\to+\\infty}\\frac{a_kn^k + \\dots}{b_kn^k + \\dots} = \\frac{a_k}{b_k}"],
    solvingSteps: [
      "Bước 1: So sánh bậc cao nhất của tử và mẫu.",
      "Bước 2: Chia cả tử và mẫu cho $n^k$ (bậc cao nhất của mẫu).",
      "Bước 3: Dùng lim(1/$n^m$) = 0 để suy ra kết quả.",
    ],
    basicExample: {
      problem: "Tính $\\lim\\frac{3n^2 - 5n + 1}{2n^2 + n - 4}$.",
      solution: "Chia tử và mẫu cho $n^2$: $\\lim\\frac{3 - 5/n + 1/n^2}{2 + 1/n - 4/n^2} = \\frac{3}{2}$.",
    },
    tips: "Mẹo trắc nghiệm 2 giây: Bậc tử = Bậc mẫu → tỉ số hệ số cao nhất; Bậc tử < Bậc mẫu → 0; Bậc tử > Bậc mẫu → ±∞.",
    commonMistakes: "Khi chia căn bậc hai cho n mà quên chia bên trong căn cho n².",
    difficultyScope: "Nhận biết – Thông hiểu",
  },
  {
    lessonCode: "T11-HK1-C5-B15",
    code: "MT-B15-02",
    name: "Tính giới hạn dãy số chứa lũy thừa aⁿ và tổng cấp số nhân lùi vô hạn",
    recognitionSigns: "Biểu thức chứa 2ⁿ, 3ⁿ, 5ⁿ hoặc tổng vô hạn S = u₁ + u₁q + u₁q² + ... với |q| < 1 (hoặc đổi số thập phân vô hạn tuần hoàn sang phân số).",
    method: "Chia cả tử và mẫu cho lũy thừa có cơ số lớn nhất; với tổng vô hạn áp dụng S = u₁/(1 - q) (|q| < 1).",
    formulas: ["\\lim q^n = 0\\;(|q|<1)", "S = \\frac{u_1}{1 - q}\\;(|q|<1)"],
    solvingSteps: [
      "Bước 1: Đưa các lũy thừa về cùng số mũ n (VD: $3^{n+1} = 3 \\cdot 3^n$).",
      "Bước 2: Chia tử và mẫu cho cơ số lớn nhất để các phân số còn lại có cơ số < 1 tiến về 0.",
    ],
    basicExample: {
      problem: "Tính $\\lim\\frac{4\\cdot 3^n + 2^{n+1}}{3^{n+1} - 5}$.",
      solution: "Chia tử và mẫu cho $3^n$: $\\lim\\frac{4 + 2\\cdot(2/3)^n}{3 - 5\\cdot(1/3)^n} = \\frac{4}{3}$.",
    },
    appliedExample: {
      problem: "Viết số thập phân vô hạn tuần hoàn $0,333\\dots = 0,(3)$ dưới dạng phân số.",
      solution: "$0,(3) = \\frac{3}{10} + \\frac{3}{100} + \\dots$ là tổng CSN lùi vô hạn với $u_1 = \\frac{3}{10}, q = \\frac{1}{10} \\Rightarrow S = \\frac{3/10}{1 - 1/10} = \\frac{1}{3}$.",
    },
    tips: "Mọi số hạng dạng $a^{n+k}$ tách ngay thành $a^k$ · $a^n$ trước khi chia cho cơ số lớn nhất!",
    commonMistakes: "Nhầm $2^{n+1}$ thành $2^n$ + 1.",
    difficultyScope: "Thông hiểu – Vận dụng",
  },

  // BÀI 16: Giới hạn của hàm số
  {
    lessonCode: "T11-HK1-C5-B16",
    code: "MT-B16-01",
    name: "Khử dạng vô định 0/0 bằng phân tích nhân tử và nhân lượng liên hợp",
    recognitionSigns: "Thay x = x₀ vào tử và mẫu đều bằng 0 (0/0), chứa đa thức hoặc căn bậc hai/bậc ba.",
    method: "Phân tích đa thức thành nhân tử chứa (x - x₀) (dùng sơ đồ Horner nếu bậc ≥ 3) hoặc nhân lượng liên hợp để làm xuất hiện (x - x₀) rồi rút gọn.",
    formulas: ["\\sqrt{A} - B = \\frac{A - B^2}{\\sqrt{A} + B}", "a^3 - b^3 = (a-b)(a^2+ab+b^2)"],
    solvingSteps: [
      "Bước 1: Thay x₀ kiểm tra đúng dạng 0/0.",
      "Bước 2: Phân tích nhân tử hoặc nhân liên hợp tạo nhân tử chung (x - x₀).",
      "Bước 3: Rút gọn (x - x₀) rồi thay lại x₀ tính giới hạn.",
    ],
    basicExample: {
      problem: "Tính $\\lim_{x \\to 1}\\frac{\\sqrt{x + 3} - 2}{x - 1}$.",
      solution: "Nhân liên hợp: $\\lim_{x\\to 1}\\frac{(x+3) - 4}{(x-1)(\\sqrt{x+3}+2)} = \\lim_{x\\to 1}\\frac{1}{\\sqrt{x+3}+2} = \\frac{1}{4}$.",
    },
    tips: "Kiểm tra kết quả trắc nghiệm bằng Casio: nhập biểu thức rồi bấm CALC với x = x₀ + 0.00001!",
    commonMistakes: "Nhân lượng liên hợp ở tử nhưng quên nhân biểu thức liên hợp xuống mẫu.",
    difficultyScope: "Thông hiểu – Vận dụng",
  },
  {
    lessonCode: "T11-HK1-C5-B16",
    code: "MT-B16-02",
    name: "Tính giới hạn tại vô cực (x → +∞ và x → -∞) và giới hạn một bên",
    recognitionSigns: "Tính lim khi x → -∞ có căn bậc hai, hoặc tính lim khi x → x₀⁺, x → x₀⁻ của phân thức có mẫu tiến về 0.",
    method: "Khi x → -∞ dùng √(x²) = -x; với giới hạn một bên dạng L/0 (L ≠ 0), xét dấu tử số và dấu mẫu số để kết luận +∞ hay -∞.",
    formulas: ["\\sqrt{x^2} = |x| = \\begin{cases} x & (x \\to +\\infty) \\\\ -x & (x \\to -\\infty) \\end{cases}"],
    solvingSteps: [
      "Bước 1: Chú ý chiều x → +∞ hay x → -∞ (nếu -∞ thì đưa x² ra ngoài căn phải đặt dấu trừ).",
      "Bước 2: Với dạng L/0, tính giá trị tử số L ≠ 0 và xét dấu mẫu khi x tiến từ bên trái hoặc bên phải.",
    ],
    basicExample: {
      problem: "Tính $\\lim_{x \\to 2^+}\\frac{2x + 1}{x - 2}$.",
      solution: "Khi $x \\to 2^+$: tử tiến tới $5 > 0$, mẫu $x - 2 \\to 0$ và $x - 2 > 0$. Vậy giới hạn bằng $+\\infty$.",
    },
    tips: "Mẹo xét dấu nhanh khi x → 2⁺: thử nhẩm x = 2,01; khi x → 2⁻: thử nhẩm x = 1,99.",
    commonMistakes: "Quên dấu trừ khi rút x² ra khỏi căn lúc x → -∞.",
    difficultyScope: "Thông hiểu – Vận dụng cao",
  },

  // BÀI 17: Hàm số liên tục
  {
    lessonCode: "T11-HK1-C5-B17",
    code: "MT-B17-01",
    name: "Xét tính liên tục và tìm tham số m để hàm số liên tục tại một điểm",
    recognitionSigns: "Cho hàm số xác định bởi 2 công thức (x ≠ x₀ và x = x₀, hoặc x ≥ x₀ và x < x₀), yêu cầu xét liên tục hoặc tìm m.",
    method: "Tính $\\lim_{x\\to x_0}$ f(x) (hoặc lim trái và lim phải) và f(x₀), rồi giải phương trình lim = f(x₀).",
    formulas: "\\lim_{x\\to $x_0^+$} f(x) = \\lim_{x\\to $x_0^-$} f(x) = f($x_0$)".split("||"),
    solvingSteps: [
      "Bước 1: Tính f(x₀) theo nhánh chứa dấu '='.",
      "Bước 2: Tính giới hạn khi x → x₀ (khử 0/0 nếu cần).",
      "Bước 3: Cho giới hạn bằng f(x₀) để giải tìm m.",
    ],
    basicExample: {
      problem: "Tìm $m$ để $f(x) = \\begin{cases} \\frac{x^2-4}{x-2} & (x\\ne 2) \\\\ 2m + 1 & (x = 2) \\end{cases}$ liên tục tại $x_0 = 2$.",
      solution: "$\\lim_{x\\to 2} f(x) = \\lim_{x\\to 2}(x+2) = 4$; $f(2) = 2m + 1$. Để liên tục: $2m + 1 = 4 \\iff m = \\frac{3}{2}$.",
    },
    tips: "Nếu hàm chia theo x > x₀ và x < x₀, BẮT BUỘC tính cả 3 giá trị: lim trái, lim phải và f(x₀).",
    commonMistakes: "Chỉ cho lim phải bằng f(x₀) mà quên kiểm tra lim trái.",
    difficultyScope: "Thông hiểu – Vận dụng",
  },
  {
    lessonCode: "T11-HK1-C5-B17",
    code: "MT-B17-02",
    name: "Chứng minh phương trình có nghiệm nhờ tính liên tục của hàm số",
    recognitionSigns: "Chứng minh phương trình bậc cao hoặc phương trình lượng giác/mũ có ít nhất 1, 2, 3 nghiệm trên khoảng (a; b).",
    method: "Xét hàm f(x) liên tục trên [a; b] và chỉ ra f(a)·f(b) < 0 để suy ra tồn tại c ∈ (a; b) sao cho f(c) = 0.",
    formulas: ["f \\text{ liên tục trên } [a; b] \\text{ và } f(a)\\cdot f(b) < 0 \\Rightarrow \\exists c \\in (a; b): f(c) = 0"],
    solvingSteps: [
      "Bước 1: Chuyển hết về một vế f(x) = 0 và khẳng định f(x) liên tục trên đoạn chọn.",
      "Bước 2: Chọn các mốc x₁ < x₂ < ... (thường là 0, ±1, ±2 hoặc điểm làm triệt tiêu tham số m) sao cho f đổi dấu liên tiếp.",
      "Bước 3: Kết luận số nghiệm phân biệt tối thiểu.",
    ],
    basicExample: {
      problem: "Chứng minh phương trình $x^3 - 3x + 1 = 0$ có ít nhất một nghiệm trong khoảng $(0; 1)$.",
      solution: "Hàm $f(x) = x^3 - 3x + 1$ là hàm đa thức nên liên tục trên $[0; 1]$. Có $f(0) = 1 > 0$, $f(1) = -1 < 0 \\Rightarrow f(0)f(1) < 0$. Vậy phương trình có ít nhất 1 nghiệm thuộc $(0; 1)$.",
    },
    tips: "Với phương trình chứa tham số m, hãy chọn x sao cho hệ số của m bằng 0 để tính được dấu cụ thể!",
    commonMistakes: "Quên câu khẳng định 'hàm số liên tục trên đoạn [a; b]' trước khi kết luận.",
    difficultyScope: "Vận dụng – Vận dụng cao",
  },
];
