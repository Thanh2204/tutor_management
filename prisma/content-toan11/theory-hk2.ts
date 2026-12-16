import type { RichKnowledgeSeed } from "./types";

/**
 * Ngân hàng lý thuyết & bảng công thức trọng tâm — TOÁN 11 KNTT HỌC KỲ II (Chương VI → Chương IX)
 * Tổng hợp theo SGK Kết nối tri thức Tập 2 & Hệ thống lý thuyết Toán 11.
 */
export const THEORY_HK2_SEEDS: RichKnowledgeSeed[] = [
  // ==================== CHƯƠNG VI: HÀM SỐ MŨ VÀ HÀM SỐ LÔGARIT ====================
  {
    lessonCode: "T11-HK2-C6-B18",
    sectionType: "FORMULA_TABLE",
    title: "Lũy thừa với số mũ thực & Căn bậc n",
    orderIndex: 1,
    content: [
      "• **Điều kiện cơ số:** Với $m \\in \\mathbb{Z}^+$ thì $a \\in \\mathbb{R}$; với $m \\in \\mathbb{Z}, m \\le 0$ thì $a \\ne 0$; với số mũ không nguyên ($\\alpha \\notin \\mathbb{Z}$) thì $a > 0$.",
      "• **Các tính chất cơ bản ($a, b > 0; \\alpha, \\beta \\in \\mathbb{R}$):**",
      "$$a^\\alpha \\cdot a^\\beta = a^{\\alpha+\\beta} \\qquad \\frac{a^\\alpha}{a^\\beta} = a^{\\alpha-\\beta} \\qquad (a^\\alpha)^\\beta = a^{\\alpha\\beta} \\qquad a^{\\frac{m}{n}} = \\sqrt[n]{a^m}$$",
      "• **So sánh lũy thừa cùng cơ số:** Nếu $a > 1$: $a^\\alpha > a^\\beta \\Leftrightarrow \\alpha > \\beta$ (cùng chiều). Nếu $0 < a < 1$: $a^\\alpha > a^\\beta \\Leftrightarrow \\alpha < \\beta$ (đổi chiều).",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK2-C6-B19",
    sectionType: "FORMULA_TABLE",
    title: "Định nghĩa và 7 quy tắc tính Lôgarit cần thuộc lòng",
    orderIndex: 1,
    content: [
      "• **Định nghĩa ($0 < a \\ne 1, b > 0$):** $\\log_a b = \\alpha \\Leftrightarrow a^\\alpha = b$. Kí hiệu: $\\log b = \\log_{10} b$, $\\ln b = \\log_e b$.",
      "• **Quy tắc tính toán ($0 < a \\ne 1; M, N > 0$):**",
      "$$\\log_a 1 = 0 \\qquad \\log_a a = 1 \\qquad a^{\\log_a b} = b \\qquad \\log_a(a^\\alpha) = \\alpha$$",
      "$$\\log_a(MN) = \\log_a M + \\log_a N \\qquad \\log_a\\frac{M}{N} = \\log_a M - \\log_a N$$",
      "$$\\log_a(M^\\alpha) = \\alpha\\log_a M \\qquad \\log_{a^\\beta} M = \\frac{1}{\\beta}\\log_a M \\qquad \\log_a b = \\frac{\\log_c b}{\\log_c a}$$",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK2-C6-B20",
    sectionType: "THEORY",
    title: "Hàm số mũ $y = a^x$ và Hàm số lôgarit $y = \\log_a x$",
    orderIndex: 1,
    content: [
      "• **Hàm số mũ $y = a^x$ ($0 < a \\ne 1$):** TXĐ $D = \\mathbb{R}$, TGT $T = (0; +\\infty)$. Đồ thị luôn nằm trên trục hoành $Ox$, đi qua $(0; 1)$ và $(1; a)$. Đồng biến khi $a > 1$, nghịch biến khi $0 < a < 1$.",
      "• **Hàm số lôgarit $y = \\log_a x$ ($0 < a \\ne 1$):** TXĐ $D = (0; +\\infty)$, TGT $T = \\mathbb{R}$. Đồ thị luôn nằm bên phải trục tung $Oy$, đi qua $(1; 0)$ và $(a; 1)$. Đồng biến khi $a > 1$, nghịch biến khi $0 < a < 1$.",
      "• **Quan hệ đối xứng:** Đồ thị hai hàm số $y = a^x$ và $y = \\log_a x$ đối xứng nhau qua đường thẳng $y = x$.",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK2-C6-B21",
    sectionType: "FORMULA_TABLE",
    title: "Phương trình & Bất phương trình Mũ — Lôgarit cơ bản",
    orderIndex: 2,
    content: [
      "• **Phương trình mũ:** $a^x = b$ ($0 < a \\ne 1$): có nghiệm duy nhất $x = \\log_a b$ nếu $b > 0$; vô nghiệm nếu $b \\le 0$.",
      "• **Phương trình lôgarit:** $\\log_a x = b \\Leftrightarrow x = a^b$ ($\\forall b \\in \\mathbb{R}$). Khi giải $\\log_a f(x) = \\log_a g(x)$ nhớ đặt điều kiện $f(x) > 0$ (hoặc $g(x) > 0$).",
      "• **Bất phương trình ($a > 1$ giữ chiều, $0 < a < 1$ ĐỔI CHIỀU):**",
      "$$a^{f(x)} > a^{g(x)} \\Leftrightarrow \\begin{cases} f(x) > g(x) & (a > 1) \\\\ f(x) < g(x) & (0 < a < 1) \\end{cases}$$",
    ].join("\n\n"),
  },

  // ==================== CHƯƠNG VII: QUAN HỆ VUÔNG GÓC TRONG KHÔNG GIAN ====================
  {
    lessonCode: "T11-HK2-C7-B22",
    sectionType: "THEORY",
    title: "Góc giữa hai đường thẳng & Hai đường thẳng vuông góc",
    orderIndex: 1,
    content: [
      "• **Góc giữa hai đường thẳng $a, b$:** Là góc giữa hai đường thẳng $a', b'$ cùng đi qua một điểm $O$ và lần lượt song song (hoặc trùng) với $a, b$. Luôn có $0^\\circ \\le (a, b) \\le 90^\\circ$.",
      "• **Hai đường thẳng vuông góc:** $a \\perp b \\Leftrightarrow (a, b) = 90^\\circ$ (có thể cắt nhau hoặc chéo nhau).",
      "• **Tính chất:** Nếu $a \\parallel b$ và $c \\perp a$ thì $c \\perp b$.",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK2-C7-B23",
    sectionType: "THEORY",
    title: "Đường thẳng vuông góc với mặt phẳng & Định lí ba đường vuông góc",
    orderIndex: 1,
    content: [
      "• **Dấu hiệu chứng minh $d \\perp (P)$:** Đường thẳng $d$ vuông góc với **hai đường thẳng cắt nhau** $a, b$ cùng nằm trong $(P)$ thì $d \\perp (P)$, suy ra $d$ vuông góc với **mọi** đường thẳng nằm trong $(P)$.",
      "• **Định lí ba đường vuông góc:** Cho $a \\subset (P)$ và $b \\not\\subset (P)$ không vuông góc $(P)$, gọi $b'$ là hình chiếu vuông góc của $b$ trên $(P)$. Khi đó: $a \\perp b \\Leftrightarrow a \\perp b'$.",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK2-C7-B24",
    sectionType: "THEORY",
    title: "Góc giữa đường thẳng và mặt phẳng",
    orderIndex: 1,
    content: [
      "• **Quy trình xác định góc $\\varphi = (d, (P))$:** (1) Tìm giao điểm $I = d \\cap (P)$; (2) Lấy $A \\in d$ ($A \\ne I$) và hạ đường vuông góc $AH \\perp (P)$ ($H \\in (P)$); (3) Khi đó hình chiếu là $HI$ và $\\varphi = \\widehat{AIH} \\in [0^\\circ; 90^\\circ]$.",
      "• **Công thức nhanh:** $\\sin\\varphi = \\frac{AH}{AI} = \\frac{d(A, (P))}{AI}$.",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK2-C7-B25",
    sectionType: "THEORY",
    title: "Góc nhị diện & Hai mặt phẳng vuông góc",
    orderIndex: 1,
    content: [
      "• **Góc phẳng nhị diện $[P, d, Q]$:** Lấy $O \\in d$, kẻ tia $Ox \\subset (P), Oy \\subset (Q)$ cùng vuông góc với $d$ tại $O$. Số đo góc nhị diện là $\\widehat{xOy} \\in [0^\\circ; 180^\\circ]$.",
      "• **Hai mặt phẳng vuông góc:** $(P) \\perp (Q) \\Leftrightarrow$ $(P)$ chứa một đường thẳng $a$ vuông góc với $(Q)$.",
      "• **Tính chất hay dùng:** Nếu $(P) \\perp (Q)$ theo giao tuyến $d$, mọi đường thẳng $a \\subset (P)$ thỏa $a \\perp d$ thì $a \\perp (Q)$. Nếu $(P)$ và $(Q)$ cùng vuông góc với $(R)$ thì giao tuyến của chúng vuông góc với $(R)$.",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK2-C7-B26",
    sectionType: "FORMULA_TABLE",
    title: "Khoảng cách từ điểm đến mặt phẳng & Khoảng cách 2 đường chéo nhau",
    orderIndex: 1,
    content: [
      "• **Đổi điểm tính khoảng cách:** Nếu $AB \\parallel (P)$ thì $d(A, (P)) = d(B, (P))$. Nếu $AB \\cap (P) = I$ thì $\\frac{d(A, (P))}{d(B, (P))} = \\frac{IA}{IB}$.",
      "• **Khoảng cách từ chân đường cao $H$ đến mặt bên $(SAB)$ (với $SH \\perp (ABC)$):** (1) Kẻ $HK \\perp AB$; (2) Kẻ $HI \\perp SK \\Rightarrow d(H, (SAB)) = HI$ với $\\frac{1}{HI^2} = \\frac{1}{SH^2} + \\frac{1}{HK^2}$.",
      "• **Khoảng cách 2 đường chéo nhau $a, b$:** Tìm mặt phẳng $(P) \\supset b$ và $(P) \\parallel a$, khi đó $d(a, b) = d(a, (P)) = d(M, (P))$ với $M \\in a$.",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK2-C7-B27",
    sectionType: "FORMULA_TABLE",
    title: "Công thức Thể tích khối chóp, lăng trụ, chóp cụt & Tỉ số thể tích",
    orderIndex: 1,
    content: [
      "$$V_{\\text{chóp}} = \\frac{1}{3} B \\cdot h \\qquad V_{\\text{lăng trụ}} = B \\cdot h \\qquad V_{\\text{chóp cụt đều}} = \\frac{1}{3} h \\left(B + \\sqrt{BB'} + B'\\right)$$",
      "• **Công thức tỉ số thể tích tứ diện (Simson):** Với $A' \\in SA, B' \\in SB, C' \\in SC$: $$\\frac{V_{S.A'B'C'}}{V_{S.ABC}} = \\frac{SA'}{SA} \\cdot \\frac{SB'}{SB} \\cdot \\frac{SC'}{SC}$$",
    ].join("\n\n"),
  },

  // ==================== CHƯƠNG VIII: CÁC QUY TẮC TÍNH XÁC SUẤT ====================
  {
    lessonCode: "T11-HK2-C8-B28",
    sectionType: "THEORY",
    title: "Biến cố hợp, Biến cố giao, Xung khắc và Độc lập",
    orderIndex: 1,
    content: [
      "• **Biến cố hợp $A \\cup B$:** Xảy ra khi có ít nhất một trong hai biến cố $A, B$ xảy ra.",
      "• **Biến cố giao $A \\cap B$ (hay $AB$):** Xảy ra khi cả $A$ và $B$ cùng đồng thời xảy ra.",
      "• **Hai biến cố xung khắc:** $A \\cap B = \\emptyset$ (không thể đồng thời xảy ra).",
      "• **Hai biến cố độc lập:** Việc xảy ra hay không xảy ra của biến cố này không làm ảnh hưởng đến xác suất xảy ra của biến cố kia.",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK2-C8-B29",
    sectionType: "FORMULA_TABLE",
    title: "Công thức cộng xác suất",
    orderIndex: 1,
    content: [
      "• **Tổng quát với hai biến cố $A, B$ bất kì:** $$P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$$",
      "• **Khi $A, B$ xung khắc ($A \\cap B = \\emptyset$):** $$P(A \\cup B) = P(A) + P(B)$$",
      "• **Biến cố đối:** $P(\\bar{A}) = 1 - P(A)$.",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK2-C8-B30",
    sectionType: "FORMULA_TABLE",
    title: "Công thức nhân xác suất cho hai biến cố độc lập",
    orderIndex: 1,
    content: [
      "• **Nếu $A$ và $B$ độc lập:** $$P(AB) = P(A) \\cdot P(B)$$",
      "• **Mở rộng:** Nếu $A, B$ độc lập thì các cặp $(A, \\bar{B})$, $(\\bar{A}, B)$, $(\\bar{A}, \\bar{B})$ cũng độc lập.",
      "• **Mẹo bài toán 'ít nhất một':** $P(\\text{ít nhất 1}) = 1 - P(\\text{không có cái nào}) = 1 - P(\\bar{A})P(\\bar{B})$.",
    ].join("\n\n"),
  },

  // ==================== CHƯƠNG IX: ĐẠO HÀM ====================
  {
    lessonCode: "T11-HK2-C9-B31",
    sectionType: "THEORY",
    title: "Định nghĩa Đạo hàm, Ý nghĩa hình học (Tiếp tuyến) & Ý nghĩa vật lí",
    orderIndex: 1,
    content: [
      "• **Định nghĩa:** $f'(x_0) = \\lim_{x \\to x_0} \\frac{f(x) - f(x_0)}{x - x_0} = \\lim_{\\Delta x \\to 0} \\frac{f(x_0 + \\Delta x) - f(x_0)}{\\Delta x}$.",
      "• **Phương trình tiếp tuyến tại điểm $M_0(x_0; y_0)$ thuộc đồ thị $(C)$:** $$y = f'(x_0)(x - x_0) + f(x_0)$$",
      "• **Ý nghĩa vật lí:** Vận tốc tức thời $v(t) = s'(t)$; cường độ dòng điện tức thời $I(t) = Q'(t)$.",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK2-C9-B32",
    sectionType: "FORMULA_TABLE",
    title: "Bảng đạo hàm đầy đủ (Hàm sơ cấp & Hàm hợp $u = u(x)$)",
    orderIndex: 2,
    content: [
      "$$c' = 0 \\qquad (x^n)' = n x^{n-1} \\qquad (\\sqrt{x})' = \\frac{1}{2\\sqrt{x}} \\qquad \\left(\\frac{1}{x}\\right)' = -\\frac{1}{x^2}$$",
      "$$(\\sin x)' = \\cos x \\qquad (\\cos x)' = -\\sin x \\qquad (\\tan x)' = \\frac{1}{\\cos^2 x} \\qquad (\\cot x)' = -\\frac{1}{\\sin^2 x}$$",
      "$$(e^x)' = e^x \\qquad (a^x)' = a^x \\ln a \\qquad (\\ln x)' = \\frac{1}{x} \\qquad (\\log_a x)' = \\frac{1}{x \\ln a}$$",
      "• **Quy tắc hàm hợp:** $[f(u(x))]' = f'(u) \\cdot u'(x)$.",
      "• **Đạo hàm tích & thương:** $(uv)' = u'v + uv'$; $\\quad \\left(\\frac{u}{v}\\right)' = \\frac{u'v - uv'}{v^2}$.",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK2-C9-B33",
    sectionType: "THEORY",
    title: "Đạo hàm cấp hai & Ý nghĩa cơ học (Gia tốc)",
    orderIndex: 1,
    content: [
      "• **Định nghĩa:** Đạo hàm cấp hai của hàm số $y = f(x)$ là đạo hàm của đạo hàm cấp một: $f''(x) = [f'(x)]'$.",
      "• **Ý nghĩa cơ học:** Nếu chất điểm chuyển động có phương trình $s = s(t)$ thì gia tốc tức thời tại thời điểm $t$ là $a(t) = v'(t) = s''(t)$.",
    ].join("\n\n"),
  },
];
