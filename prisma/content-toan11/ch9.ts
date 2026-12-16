import type { RichMathTypeSeed } from "./types";

export const CH9_MATH_TYPES: RichMathTypeSeed[] = [
  // BÀI 31: Định nghĩa và ý nghĩa của đạo hàm
  {
    lessonCode: "T11-HK2-C9-B31",
    code: "MT-B31-01",
    name: "Tính đạo hàm bằng định nghĩa và bài toán vận tốc tức thời",
    recognitionSigns: "Yêu cầu dùng định nghĩa tính f'(x₀) bằng giới hạn, hoặc cho phương trình chuyển động s(t) hỏi vận tốc tức thời v(t₀).",
    method: "Tính $\\lim_{x\\to x_0}$ [f(x) - f(x₀)]/(x - x₀) (khử 0/0); vận tốc tức thời tại t₀ là v(t₀) = s'(t₀).",
    formulas: ["f'(x_0) = \\lim_{x\\to x_0}\\frac{f(x)-f(x_0)}{x-x_0}", "v(t_0) = s'(t_0)"],
    solvingSteps: [
      "Bước 1: Lập tỉ số [f(x) - f(x₀)]/(x - x₀) và rút gọn nhân tử (x - x₀).",
      "Bước 2: Lấy giới hạn khi x → x₀ để ra f'(x₀).",
    ],
    basicExample: {
      problem: "Một vật rơi tự do theo phương trình $s(t) = 4,9t^2$ (m). Tính vận tốc tức thời của vật tại thời điểm $t = 3$ giây.",
      solution: "$v(t) = s'(t) = 9,8t \\Rightarrow v(3) = 9,8\\cdot 3 = 29,4\\text{ m/s}$.",
    },
    tips: "Dùng nút đạo hàm d/dx trên Casio fx-580VN X để kiểm tra ngay giá trị f'(x₀) trong 3 giây!",
    commonMistakes: "Nhầm vận tốc trung bình Δs/Δt với vận tốc tức thời s'(t₀).",
    difficultyScope: "Nhận biết – Thông hiểu",
  },
  {
    lessonCode: "T11-HK2-C9-B31",
    code: "MT-B31-02",
    name: "Viết phương trình tiếp tuyến của đồ thị hàm số (tại điểm & biết hệ số góc)",
    recognitionSigns: "Viết phương trình tiếp tuyến tại M(x₀; y₀), biết hoành độ x₀, biết tung độ y₀, hoặc biết tiếp tuyến song song/vuông góc đường thẳng d.",
    method: "Tìm đủ 3 yếu tố: x₀, y₀ = f(x₀), và hệ số góc k = f'(x₀); sau đó thay vào y = k(x - x₀) + y₀.",
    formulas: ["y = f'(x_0)(x - x_0) + f(x_0)", "d \\parallel \\Delta \\Rightarrow k = k_\\Delta,\\quad d \\perp \\Delta \\Rightarrow k\\cdot k_\\Delta = -1"],
    solvingSteps: [
      "Bước 1: Tính đạo hàm f'(x).",
      "Bước 2: Từ giả thiết (cho x₀, y₀ hoặc k) giải phương trình tìm x₀ và tính y₀ = f(x₀), k = f'(x₀).",
      "Bước 3: Thay vào phương trình tiếp tuyến và rút gọn về y = kx + m (nếu song song d, nhớ loại đường trùng d).",
    ],
    basicExample: {
      problem: "Viết phương trình tiếp tuyến của $(C): y = x^2 - 4x + 5$ biết tiếp tuyến song song với đường thẳng $d: y = 2x - 1$.",
      solution: "Hệ số góc $k = 2$. Giải $y'(x_0) = 2x_0 - 4 = 2 \\iff x_0 = 3 \\Rightarrow y_0 = 2$. Tiếp tuyến: $y = 2(x - 3) + 2 = 2x - 4$ (khác $d$, nhận).",
    },
    tips: "Với tiếp tuyến song song d: y = ax + b, sau khi viết xong PHẢI kiểm tra xem có bị TRÙNG với d không để loại!",
    commonMistakes: "Quên loại tiếp tuyến trùng với đường thẳng song song đã cho.",
    difficultyScope: "Thông hiểu – Vận dụng cao",
  },

  // BÀI 32: Các quy tắc tính đạo hàm
  {
    lessonCode: "T11-HK2-C9-B32",
    code: "MT-B32-02",
    name: "Tính đạo hàm của tổng, hiệu, tích, thương và phân thức bậc nhất/bậc nhất",
    recognitionSigns: "Tính y' của hàm đa thức, tích hai biểu thức, hoặc phân thức y = (ax + b)/(cx + d).",
    method: "Áp dụng (uv)' = u'v + uv', (u/v)' = (u'v - uv')/v²; riêng phân thức bậc nhất dùng công thức nhanh (ad - bc)/(cx + d)².",
    formulas: ["\\left(\\frac{ax+b}{cx+d}\\right)' = \\frac{ad - bc}{(cx+d)^2}", "\\left(\\frac{u}{v}\\right)' = \\frac{u'v - uv'}{v^2}"],
    solvingSteps: [
      "Bước 1: Sắp xếp tử và mẫu đúng thứ tự ax + b trên cx + d.",
      "Bước 2: Áp dụng quy tắc thương (hoặc công thức định thức ad - bc) và thu gọn tử số.",
    ],
    basicExample: {
      problem: "Tính đạo hàm của $y = \\frac{2x - 1}{x + 3}$.",
      solution: "$y' = \\frac{2\\cdot 3 - (-1)\\cdot 1}{(x + 3)^2} = \\frac{7}{(x + 3)^2}$.",
    },
    tips: "Công thức đạo hàm nhanh (ax+b)/(cx+d) tiết kiệm 80% thời gian và cực kỳ hay dùng suốt lớp 12!",
    commonMistakes: "Đổi nhầm thứ tự dấu trừ ở quy tắc thương thành (uv' - u'v)/v².",
    difficultyScope: "Nhận biết – Thông hiểu",
  },
  {
    lessonCode: "T11-HK2-C9-B32",
    code: "MT-B32-03",
    name: "Tính đạo hàm hàm hợp (lượng giác, căn thức, mũ, lôgarit) và giải phương trình/BPT f'(x) = 0",
    recognitionSigns: "Hàm có dạng sin(u), cos(u), √u, $e^u$, $a^u$, ln(u), $\\log_a$(u) hoặc yêu cầu giải f'(x) ≥ 0.",
    method: "Dùng quy tắc dây chuyền (f(u))' = f'(u)·u'; sau đó giải phương trình/bất phương trình theo f'(x).",
    formulas: ["(\\sqrt{u})' = \\frac{u'}{2\\sqrt{u}}", "(e^u)' = u'e^u", "(\\ln u)' = \\frac{u'}{u}"],
    solvingSteps: [
      "Bước 1: Xác định hàm ngoài f và biểu thức trong u(x).",
      "Bước 2: Tính f'(u) rồi nhân thêm u'(x).",
      "Bước 3: Rút gọn và giải f'(x) = 0 hoặc f'(x) > 0 (nhớ kết hợp tập xác định).",
    ],
    basicExample: {
      problem: "Tính đạo hàm của $y = \\ln(x^2 + 1) + \\sqrt{3x + 2}$.",
      solution: "$y' = \\frac{2x}{x^2 + 1} + \\frac{3}{2\\sqrt{3x + 2}}$.",
    },
    tips: "Với hàm y = ($a^x$)' nhớ NHÂN ln a; với ($\\log_a$ x)' nhớ CHIA ln a ở mẫu!",
    commonMistakes: "Quên nhân u' khi tính đạo hàm hàm hợp (VD: ($e^{2x}$)' = $e^{2x}$ thay vì 2$e^{2x}$).",
    difficultyScope: "Thông hiểu – Vận dụng",
  },

  // BÀI 33: Đạo hàm cấp hai
  {
    lessonCode: "T11-HK2-C9-B33",
    code: "MT-B33-01",
    name: "Tính đạo hàm cấp hai f''(x) và bài toán gia tốc tức thời",
    recognitionSigns: "Yêu cầu tính y'', chứng minh đẳng thức chứa y và y'', hoặc cho s(t) hỏi gia tốc tại thời điểm t₀ (hoặc khi vận tốc đạt giá trị cho trước).",
    method: "Tính đạo hàm cấp một y' = f'(x), rồi lấy đạo hàm thêm một lần nữa để ra y'' = f''(x); gia tốc a(t) = v'(t) = s''(t).",
    formulas: ["f''(x) = [f'(x)]'", "a(t) = v'(t) = s''(t)"],
    solvingSteps: [
      "Bước 1: Tính y' và rút gọn gọn gàng trước khi đạo hàm tiếp.",
      "Bước 2: Lấy đạo hàm của y' để ra y''.",
      "Bước 3: Thay t₀ vào a(t) = s''(t) (nếu đề hỏi gia tốc khi vật dừng lại thì giải v(t) = 0 tìm t trước).",
    ],
    basicExample: {
      problem: "Một chất điểm chuyển động theo quy luật $s(t) = t^3 - 6t^2 + 9t$ (m). Tính gia tốc của chất điểm tại thời điểm $t = 4$ giây.",
      solution: "$v(t) = s'(t) = 3t^2 - 12t + 9$; $a(t) = v'(t) = 6t - 12$. Tại $t = 4$: $a(4) = 6(4) - 12 = 12\\text{ m/s}^2$.",
    },
    tips: "Nếu vật chuyển động theo $y = \\sin(\\omega t)$ hoặc $\\cos(\\omega t)$ thì luôn có hệ thức dao động điều hòa $y'' + \\omega^2 y = 0$!",
    commonMistakes: "Thay t = t₀ vào y' rồi đạo hàm hằng số ra 0 (phải lấy đạo hàm y'' trước rồi mới thay số t₀).",
    difficultyScope: "Nhận biết – Vận dụng",
  },
];
