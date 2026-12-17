import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import type {
  ComparisonTable,
  DecisionFlow,
  FormulaGroup,
  MemoryFlashcard,
  MemoryPackColor,
  MistakeAlert,
  StudyMemoryPack,
} from "@/lib/memory-pack-types";

interface GeneratePackInput {
  title: string;
  sessionDate: string;
  studentName?: string;
  tutorName?: string;
  selectedLessonIds: string[];
  customTopics: string[];
  rawNotes: string;
  weakPoints: string;
  homeworkNotes: string;
  useAiIfAvailable?: boolean;
}

const COLORS: MemoryPackColor[] = ["sky", "indigo", "emerald", "amber", "violet", "rose"];

function uid(prefix: string, idx: number): string {
  return `${prefix}-${idx + 1}`;
}

function normalizeText(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

// ============================================================================
// KHO MẸO NHỚ & SƠ ĐỒ CHUẨN TOÁN 11 (OFFLINE SMART ENGINE)
// ============================================================================

export function getTrigFormulaGroup(): FormulaGroup {
  return {
    id: "fg-trig",
    topic: "Lượng giác & Công thức Lượng giác",
    color: "sky",
    tagline: "Nắm chắc 4 nhóm công thức cốt lõi để biến đổi mọi biểu thức",
    mnemonic:
      "Thần chú: \"Sin thì sin cos cos sin (cùng dấu); Cos thì cos cos sin sin (dấu trừ)\" • \"Cos đối, Sin bù, Phụ chéo, Khác pi tan\"",
    items: [
      {
        id: "trig-1",
        name: "Hệ thức cơ bản",
        latex: "\\begin{gathered} \\sin^2 x + \\cos^2 x = 1 \\\\[4pt] 1 + \\tan^2 x = \\frac{1}{\\cos^2 x};\\quad 1 + \\cot^2 x = \\frac{1}{\\sin^2 x} \\end{gathered}",
        tip: "Biết sin tìm cos (và ngược lại) nhớ xét dấu theo góc phần tư!",
      },
      {
        id: "trig-2",
        name: "Công thức cộng",
        latex: "\\begin{gathered} \\sin(a \\pm b) = \\sin a\\cos b \\pm \\cos a\\sin b \\\\[4pt] \\cos(a \\pm b) = \\cos a\\cos b \\mp \\sin a\\sin b \\end{gathered}",
        tip: "Sin giữ nguyên dấu (+ đi với +); Cos luôn ĐẢO dấu (+ thành −, − thành +).",
      },
      {
        id: "trig-3",
        name: "Công thức nhân đôi",
        latex: "\\begin{gathered} \\sin 2a = 2\\sin a\\cos a \\\\[4pt] \\cos 2a = \\cos^2 a - \\sin^2 a = 2\\cos^2 a - 1 = 1 - 2\\sin^2 a \\end{gathered}",
        tip: "cos 2a có 3 dạng: cần biến hết về cos dùng 2cos²a − 1; về sin dùng 1 − 2sin²a.",
      },
      {
        id: "trig-4",
        name: "Công thức hạ bậc",
        latex: "\\begin{gathered} \\cos^2 a = \\frac{1 + \\cos 2a}{2} \\\\[4pt] \\sin^2 a = \\frac{1 - \\cos 2a}{2} \\end{gathered}",
        tip: "Rút trực tiếp từ cos 2a: Cos bình mang dấu CỘNG (+), Sin bình mang dấu TRỪ (−).",
      },
      {
        id: "trig-5",
        name: "Biến đổi Tổng thành Tích",
        latex: "\\begin{gathered} \\cos a + \\cos b = 2\\cos\\frac{a+b}{2}\\cos\\frac{a-b}{2} \\\\[4pt] \\cos a - \\cos b = -2\\sin\\frac{a+b}{2}\\sin\\frac{a-b}{2} \\end{gathered}",
        tip: "\"Cos cộng cos bằng 2 cos cos; Cos trừ cos bằng trừ 2 sin sin\" — hay quên dấu trừ ở cos − cos!",
      },
      {
        id: "trig-6",
        name: "Biến đổi Sin ± Sin",
        latex: "\\begin{gathered} \\sin a + \\sin b = 2\\sin\\frac{a+b}{2}\\cos\\frac{a-b}{2} \\\\[4pt] \\sin a - \\sin b = 2\\cos\\frac{a+b}{2}\\sin\\frac{a-b}{2} \\end{gathered}",
        tip: "\"Sin cộng sin bằng 2 sin cos; Sin trừ sin bằng 2 cos sin\".",
      },
    ],
  };
}

export function getSeqFormulaGroup(): FormulaGroup {
  return {
    id: "fg-seq",
    topic: "Cấp số cộng (CSC) & Cấp số nhân (CSN)",
    color: "indigo",
    tagline: "Phân biệt rõ phép CỘNG (d) và phép NHÂN (q) — học 1 nhớ 2",
    mnemonic:
      "Mẹo nhớ cặp đôi: Ở CSC là CỘNG d và NHÂN (n−1) → sang CSN nâng cấp thành NHÂN q và MŨ (n−1)!",
    items: [
      {
        id: "seq-1",
        name: "CSC — Số hạng tổng quát",
        latex: "u_n = u_1 + (n - 1)d \\quad (n \\ge 2)",
        tip: "Từ u₁ đến uₙ đi qua (n − 1) bước cộng d. Tổng quát hơn: uₘ − uₖ = (m − k)d.",
      },
      {
        id: "seq-2",
        name: "CSC — Tổng n số hạng đầu",
        latex: "\\begin{gathered} S_n = \\frac{n(u_1 + u_n)}{2} \\\\[4pt] = \\frac{n\\big[2u_1 + (n-1)d\\big]}{2} \\end{gathered}",
        tip: "Nhớ quy tắc Gauss: (Đầu + Cuối) × Số số hạng ÷ 2.",
      },
      {
        id: "seq-3",
        name: "CSN — Số hạng tổng quát",
        latex: "u_n = u_1 \\cdot q^{n-1} \\quad (n \\ge 2)",
        tip: "Số mũ của q luôn nhỏ hơn chỉ số n đúng 1 đơn vị! VD: u₅ = u₁·q⁴.",
      },
      {
        id: "seq-4",
        name: "CSN — Tổng n số hạng đầu",
        latex: "\\begin{gathered} S_n = u_1 \\cdot \\frac{1 - q^n}{1 - q} \\quad (q \\ne 1) \\\\[4pt] S_n = n \\cdot u_1 \\quad (q = 1) \\end{gathered}",
        tip: "Trong Sₙ là qᵐũ ⁿ (KHÔNG phải qⁿ⁻¹). Luôn kiểm tra trường hợp q = 1.",
      },
      {
        id: "seq-5",
        name: "Tổng CSN lùi vô hạn (|q| < 1)",
        latex: "S = \\frac{u_1}{1 - q} \\quad (|q| < 1)",
        tip: "Khi |q| < 1 thì qⁿ → 0 nên công thức Sₙ rút gọn cực đẹp chỉ còn u₁ / (1 − q).",
      },
    ],
  };
}

export function getLimFormulaGroup(): FormulaGroup {
  return {
    id: "fg-lim",
    topic: "Giới hạn Dãy số & Giới hạn Hàm số (Lim)",
    color: "emerald",
    tagline: "Thuộc 4 giới hạn chuẩn + nhận đúng dạng vô định là giải được 90% bài",
    mnemonic:
      "Thần chú tính Lim: \"Bậc tử < Bậc mẫu → 0; Bằng bậc → Tỷ số hệ số đầu; Bậc tử > Bậc mẫu → ±∞\"",
    items: [
      {
        id: "lim-1",
        name: "Giới hạn cơ bản về 0",
        latex: "\\begin{gathered} \\lim \\frac{c}{n^k} = 0;\\quad \\lim q^n = 0 \\; (|q| < 1) \\\\[4pt] \\lim_{x \\to \\pm\\infty} \\frac{c}{x^k} = 0 \\end{gathered}",
        tip: "Hằng số chia cho vô cùng luôn tiến về 0.",
      },
      {
        id: "lim-2",
        name: "Giới hạn lượng giác đặc biệt",
        latex: "\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1;\\quad \\lim_{u \\to 0} \\frac{\\sin u}{u} = 1",
        tip: "Nhớ điều kiện x → 0 và đo theo RADIAN. Nếu tử là sin(ax) thì ghép mẫu với ax.",
      },
      {
        id: "lim-3",
        name: "Quy tắc dấu khi rút x ra khỏi căn bậc hai",
        latex: "\\sqrt{x^2} = |x| = \\begin{cases} x & \\text{khi } x \\to +\\infty \\\\ -x & \\text{khi } x \\to -\\infty \\end{cases}",
        tip: "CỰC KỲ HAY SAI: Khi x → −∞, rút x² ra khỏi căn BẮT BUỘC có dấu TRỪ (−x)!",
      },
      {
        id: "lim-4",
        name: "Nhân liên hợp khử căn",
        latex: "\\begin{gathered} \\sqrt{A} - \\sqrt{B} = \\frac{A - B}{\\sqrt{A} + \\sqrt{B}} \\\\[4pt] \\sqrt[3]{A} - B = \\frac{A - B^3}{\\sqrt[3]{A^2} + B\\sqrt[3]{A} + B^2} \\end{gathered}",
        tip: "Dùng khi gặp dạng vô định ∞ − ∞ hoặc 0/0 có chứa căn bậc 2, căn bậc 3.",
      },
    ],
  };
}

export function getSeqComparisonTable(): ComparisonTable {
  return {
    id: "cmp-csc-csn",
    title: "Bảng So Sánh Song Song: Cấp Số Cộng vs Cấp Số Nhân",
    subtitle: "Đặt cạnh nhau để thấy sự tương ứng 1–1, học một bên suy ra ngay bên kia",
    columns: ["Cấp số cộng (CSC)", "Cấp số nhân (CSN)"],
    rows: [
      {
        criteria: "Định nghĩa truy hồi",
        values: ["$u_{n+1} = u_n + d$ (cộng hằng số $d$)", "$u_{n+1} = u_n \\cdot q$ (nhân hằng số $q$)"],
      },
      {
        criteria: "Số hạng tổng quát $u_n$",
        values: ["$u_n = u_1 + (n-1)d$", "$u_n = u_1 \\cdot q^{n-1}$"],
      },
      {
        criteria: "Tính chất 3 số liên tiếp",
        values: ["$u_k = \\frac{u_{k-1} + u_{k+1}}{2}$ (Trung bình cộng)", "$u_k^2 = u_{k-1} \\cdot u_{k+1}$ (Trung bình nhân)"],
      },
      {
        criteria: "Tổng $n$ số hạng đầu $S_n$",
        values: ["$S_n = \\frac{n(u_1 + u_n)}{2} = \\frac{n[2u_1 + (n-1)d]}{2}$", "$S_n = u_1 \\cdot \\frac{1 - q^n}{1 - q} \\; (q \\ne 1)$"],
      },
      {
        criteria: "Cách kiểm tra nhanh",
        values: ["Lấy $u_{n+1} - u_n$ xem có ra hằng số không", "Lấy $\\frac{u_{n+1}}{u_n}$ xem có ra hằng số không"],
      },
    ],
  };
}

export function getLimDecisionFlow(): DecisionFlow {
  return {
    id: "flow-lim",
    title: "Sơ Đồ \"Nhìn Đề Biết Ngay Cách Tính Lim\"",
    subtitle: "Bước 0 luôn là THAY SỐ trực tiếp. Nếu ra dạng vô định thì áp dụng đúng nhánh dưới đây:",
    cases: [
      {
        id: "lim-case-1",
        pattern: "Dạng $\\frac{\\infty}{\\infty}$ (Phân thức đa thức / căn khi $n \\to +\\infty$ hoặc $x \\to \\pm\\infty$)",
        badge: "Hay gặp nhất",
        method: "Chia cả tử và mẫu cho lũy thừa bậc cao nhất của $n$ (hoặc $x$)",
        steps: [
          "Xác định bậc lớn nhất ở tử và mẫu (lưu ý $\\sqrt{x^2}$ có bậc 1).",
          "Chia cả tử và mẫu cho $x^k$ bậc lớn nhất (khi $x \\to -\\infty$, chú ý $\\sqrt{x^2} = -x$).",
          "Áp dụng $\\lim \\frac{c}{x^m} = 0$ để chốt kết quả.",
        ],
        miniExample: "$\\lim \\frac{3n^2 - n + 1}{2n^2 + 5} = \\lim \\frac{3 - \\frac{1}{n} + \\frac{1}{n^2}}{2 + \\frac{5}{n^2}} = \\frac{3}{2}$",
      },
      {
        id: "lim-case-2",
        pattern: "Dạng $\\frac{0}{0}$ chứa đa thức (khi $x \\to x_0$)",
        badge: "Khử nhân tử",
        method: "Phân tích tử & mẫu để rút gọn nhân tử $(x - x_0)$",
        steps: [
          "Thay $x = x_0$ thấy tử = 0 và mẫu = 0.",
          "Phân tích tử & mẫu thành tích chứa $(x - x_0)$ (dùng hằng đẳng thức hoặc chia Hoocne / bấm nghiệm).",
          "Triệt tiêu $(x - x_0)$ rồi thay lại $x = x_0$.",
        ],
        miniExample: "$\\lim_{x \\to 2} \\frac{x^2 - 4}{x - 2} = \\lim_{x \\to 2} \\frac{(x-2)(x+2)}{x-2} = \\lim_{x \\to 2}(x+2) = 4$",
      },
      {
        id: "lim-case-3",
        pattern: "Dạng $\\frac{0}{0}$ hoặc $\\infty - \\infty$ có chứa CĂN THỨC",
        badge: "Nhân liên hợp",
        method: "Nhân lượng liên hợp để mất căn, sau đó rút gọn",
        steps: [
          "Kiểm tra hệ số bậc cao nhất có triệt tiêu nhau không (VD: $\\sqrt{x^2+x} - x$ khi $x \\to +\\infty$).",
          "Nhân cả tử & mẫu với biểu thức liên hợp ($\\sqrt{A} + \\sqrt{B}$).",
          "Thu gọn tử thành $A - B$ rồi đưa về dạng $\\frac{\\infty}{\\infty}$ hoặc rút $(x - x_0)$.",
        ],
        miniExample: "$\\lim_{x \\to +\\infty} (\\sqrt{x^2+2x} - x) = \\lim_{x \\to +\\infty} \\frac{2x}{\\sqrt{x^2+2x}+x} = \\frac{2}{1+1} = 1$",
      },
      {
        id: "lim-case-4",
        pattern: "Dạng $\\frac{L}{0}$ ($L \\ne 0$, mẫu tiến về 0)",
        badge: "Xét dấu 0⁺ / 0⁻",
        method: "Kết quả là $+\\infty$ hoặc $-\\infty$ — cần xét dấu tử và mẫu",
        steps: [
          "Tính giới hạn tử số $L$ và xác định dấu của $L$ ($L > 0$ hay $L < 0$).",
          "Xét dấu mẫu số khi $x \\to x_0^+$ hoặc $x \\to x_0^-$.",
          "Cùng dấu $\\Rightarrow +\\infty$; trái dấu $\\Rightarrow -\\infty$.",
        ],
        miniExample: "$\\lim_{x \\to 1^+} \\frac{2x + 1}{x - 1} = +\\infty$ (vì tử $\\to 3 > 0$, mẫu $\\to 0^+$)",
      },
      {
        id: "lim-case-5",
        pattern: "Dãy chứa lũy thừa mũ $n$ (VD: $\\frac{3^n + 2^n}{3^{n+1} - 1}$)",
        badge: "Chia cơ số lớn nhất",
        method: "Chia cả tử và mẫu cho $a^n$ với $|a|$ lớn nhất",
        steps: [
          "Đưa các lũy thừa về cùng số mũ $n$ (VD: $3^{n+1} = 3 \\cdot 3^n$).",
          "Chia tử & mẫu cho $a^n$ có cơ số lớn nhất.",
          "Dùng $\\lim q^n = 0$ với $|q| < 1$.",
        ],
        miniExample: "$\\lim \\frac{3^n + 2^n}{3^{n+1} - 1} = \\lim \\frac{1 + (\\frac{2}{3})^n}{3 - (\\frac{1}{3})^n} = \\frac{1}{3}$",
      },
    ],
  };
}

export function getGroupedDataFormulaGroup(): FormulaGroup {
  return {
    id: "fg-grouped",
    topic: "Mẫu số liệu ghép nhóm (Thống kê)",
    color: "amber",
    tagline: "Nắm chắc 4 số đặc trưng đo xu thế trung tâm: x̄, Mₑ, Q₁–Q₂–Q₃ và M₀",
    mnemonic:
      "Thần chú ghép nhóm: \"Trung bình lấy GIÁ TRỊ ĐẠI DIỆN cᵢ; Trung vị/Tứ phân vị = Đầu mút trái + (Vị trí − Tần số tích lũy trước) ÷ Tần số nhóm × Độ dài nhóm\"",
    items: [
      {
        id: "grp-1",
        name: "Giá trị đại diện & Số trung bình cộng",
        latex: "\\begin{gathered} c_i = \\frac{a_i + a_{i+1}}{2} \\\\[4pt] \\bar{x} = \\frac{m_1 c_1 + m_2 c_2 + \\dots + m_k c_k}{n} \\end{gathered}",
        tip: "n = m₁ + m₂ + … + mₖ là cỡ mẫu. Luôn tính cột giá trị đại diện cᵢ trước khi bấm máy!",
      },
      {
        id: "grp-2",
        name: "Trung vị (Mₑ = Q₂)",
        latex: "M_e = u_m + \\frac{\\frac{n}{2} - C}{n_m} \\cdot (u_{m+1} - u_m)",
        tip: "Nhóm chứa Mₑ là nhóm đầu tiên có tần số tích lũy ≥ n/2. C là tổng tần số các nhóm ĐỨNG TRƯỚC nó.",
      },
      {
        id: "grp-3",
        name: "Tứ phân vị Q₁ và Q₃",
        latex: "\\begin{gathered} Q_1 = u_p + \\frac{\\frac{n}{4} - C_1}{n_p}(u_{p+1} - u_p) \\\\[4pt] Q_3 = u_q + \\frac{\\frac{3n}{4} - C_3}{n_q}(u_{q+1} - u_q) \\end{gathered}",
        tip: "Giống hệt công thức Mₑ! Chỉ thay n/2 bằng n/4 (cho Q₁) và 3n/4 (cho Q₃). Còn Q₂ chính là Mₑ.",
      },
      {
        id: "grp-4",
        name: "Mốt (M₀) của mẫu ghép nhóm",
        latex: "M_o = u_m + \\frac{n_m - n_{m-1}}{(n_m - n_{m-1}) + (n_m - n_{m+1})} \\cdot (u_{m+1} - u_m)",
        tip: "Nhóm chứa Mốt là nhóm có TẦN SỐ LỚN NHẤT (nₘ). Nếu nhóm đầu tiên có tần số lớn nhất thì quy ước n₀ = 0.",
      },
    ],
  };
}

export function getContinuityFormulaGroup(): FormulaGroup {
  return {
    id: "fg-continuity",
    topic: "Hàm số liên tục",
    color: "violet",
    tagline: "Hiểu bản chất \"đồ thị vẽ liền một nét không đứt\" và 3 dạng bài cốt lõi",
    mnemonic:
      "Thần chú liên tục tại x₀: \"Lim trái = Lim phải = Giá trị tại điểm\" (nếu hàm cho 2 nhánh) hoặc \"Lim = f(x₀)\"!",
    items: [
      {
        id: "cont-1",
        name: "Điều kiện liên tục tại điểm x₀",
        latex: "\\begin{gathered} \\lim_{x \\to x_0} f(x) = f(x_0) \\\\[4pt] \\iff \\lim_{x \\to x_0^+} f(x) = \\lim_{x \\to x_0^-} f(x) = f(x_0) \\end{gathered}",
        tip: "Phải kiểm tra đủ 3 thứ: f(x₀) tồn tại, lim tồn tại, và hai giá trị đó BẰNG NHAU.",
      },
      {
        id: "cont-2",
        name: "Liên tục trên khoảng & trên đoạn [a; b]",
        latex: "\\begin{gathered} f \\text{ liên tục trên } (a;b) \\\\[4pt] \\lim_{x \\to a^+} f(x) = f(a);\\quad \\lim_{x \\to b^-} f(x) = f(b) \\end{gathered}",
        tip: "Các hàm đa thức, phân thức hữu tỉ, lượng giác, căn thức luôn liên tục trên từng khoảng của TXĐ.",
      },
      {
        id: "cont-3",
        name: "Định lý chứng minh phương trình có nghiệm",
        latex: "\\begin{gathered} f \\text{ liên tục trên } [a;b] \\text{ và } f(a)\\cdot f(b) < 0 \\\\[4pt] \\implies \\exists\\, c \\in (a;b): f(c) = 0 \\end{gathered}",
        tip: "Muốn chứng minh có ít nhất k nghiệm → chia nhỏ thành k khoảng rời nhau mà ở mỗi khoảng f(a)·f(b) < 0!",
      },
    ],
  };
}

export function getSpaceGeoFormulaGroup(): FormulaGroup {
  return {
    id: "fg-spacegeo",
    topic: "Đường thẳng & Mặt phẳng trong không gian",
    color: "rose",
    tagline: "Nắm chắc Giao tuyến – Giao điểm – Song song để giải gọn mọi bài Hình 11",
    mnemonic:
      "Thần chú Hình không gian: \"Tìm giao tuyến → tìm 2 điểm chung\"; \"Tìm giao điểm d ∩ (α) → nhốt d vào mp phụ (β)\"; \"Chứng minh d ∥ (α) → tìm 1 đường d' trong (α) song song d\"!",
    items: [
      {
        id: "geo-1",
        name: "Tìm giao tuyến (α) ∩ (β)",
        latex: "\\begin{cases} A \\in (\\alpha) \\cap (\\beta) \\\\ B \\in (\\alpha) \\cap (\\beta) \\end{cases} \\implies (\\alpha) \\cap (\\beta) = AB",
        tip: "Hoặc dùng giao tuyến song song: có 1 điểm chung S và 2 đường thẳng song song nằm trong 2 mặt phẳng → giao tuyến qua S và song song 2 đường đó.",
      },
      {
        id: "geo-2",
        name: "Tìm giao điểm I = d ∩ (α)",
        latex: "\\begin{gathered} \\text{Chọn } (\\beta) \\supset d,\\; \\text{tìm } \\Delta = (\\alpha) \\cap (\\beta) \\\\[4pt] \\implies I = d \\cap \\Delta \\end{gathered}",
        tip: "Mẹo chọn mp phụ (β): chọn mặt phẳng chứa d sao cho dễ tìm giao tuyến Δ với (α) nhất (thường là mặt bên hoặc mặt chéo).",
      },
      {
        id: "geo-3",
        name: "Chứng minh đường thẳng song song mặt phẳng",
        latex: "\\begin{cases} d \\not\\subset (\\alpha) \\\\ d \\parallel d',\\; d' \\subset (\\alpha) \\end{cases} \\implies d \\parallel (\\alpha)",
        tip: "Đừng bao giờ quên ghi điều kiện d ⊄ (α) — rất dễ bị trừ 0,25 điểm trình bày!",
      },
      {
        id: "geo-4",
        name: "Chứng minh hai mặt phẳng song song",
        latex: "\\begin{cases} a, b \\subset (\\alpha),\\; a \\cap b = I \\\\ a \\parallel (\\beta),\\; b \\parallel (\\beta) \\end{cases} \\implies (\\alpha) \\parallel (\\beta)",
        tip: "Cần 2 đường thẳng CẮT NHAU trong (α) cùng song song với (β) (không được chọn 2 đường song song!).",
      },
      {
        id: "geo-5",
        name: "Định lý 3 mặt phẳng & Hệ quả song song",
        latex: "\\begin{cases} (\\alpha) \\parallel (\\beta) \\\\ (\\gamma) \\cap (\\alpha) = a,\\; (\\gamma) \\cap (\\beta) = b \\end{cases} \\implies a \\parallel b",
        tip: "Cực hữu ích khi dựng thiết diện song song: cắt mặt phẳng song song luôn tạo ra các cạnh đối song song!",
      },
    ],
  };
}

export function getSpaceGeoComparisonTable(): ComparisonTable {
  return {
    id: "cmp-space-geo",
    title: "Bảng Đối Chiếu Nhanh: Quan Hệ Song Song Trong Không Gian",
    subtitle: "Nhớ đúng điều kiện cần và đủ để không thiếu ý khi trình bày tự luận",
    columns: ["Chứng minh $d \\parallel (\\alpha)$", "Chứng minh $(\\alpha) \\parallel (\\beta)$"],
    rows: [
      {
        criteria: "Số đường cần tìm",
        values: ["Chỉ cần **1 đường** $d' \\subset (\\alpha)$", "Cần **2 đường cắt nhau** $a, b \\subset (\\alpha)$"],
      },
      {
        criteria: "Điều kiện song song",
        values: ["$d \\parallel d'$ (dùng đường trung bình, Talet, hình bình hành...)", "$a \\parallel (\\beta)$ và $b \\parallel (\\beta)$ (hoặc $a \\parallel a'$, $b \\parallel b'$ trong $(\\beta)$)"],
      },
      {
        criteria: "Điều kiện hay bị quên",
        values: ["Bắt buộc ghi $d \\not\\subset (\\alpha)$", "Bắt buộc ghi $a \\cap b = I$ (2 đường phải CẮT NHAU)"],
      },
      {
        criteria: "Hệ quả hay dùng nhất",
        values: ["Nếu $(\\beta) \\supset d$ và $(\\beta) \\cap (\\alpha) = \\Delta$ thì $\\Delta \\parallel d$", "Mặt phẳng $(\\gamma)$ cắt 2 mp song song theo 2 giao tuyến song song"],
      },
    ],
  };
}

export function getGroupedDataDecisionFlow(): DecisionFlow {
  return {
    id: "flow-grouped",
    title: "Quy Trình 3 Bước Xử Lý Mọi Bài Mẫu Số Liệu Ghép Nhóm",
    subtitle: "Kẻ thêm 2 cột phụ (Giá trị đại diện $c_i$ và Tần số tích lũy $cf_i$) là bấm ra hết!",
    cases: [
      {
        id: "grp-case-1",
        pattern: "Tính số trung bình cộng $\\bar{x}$",
        badge: "Cột đại diện cᵢ",
        method: "Lấy trung điểm từng nhóm $c_i = \\frac{a_i+a_{i+1}}{2}$ rồi tính trung bình có trọng số",
        steps: [
          "Tính $c_i = \\frac{\\text{đầu trái} + \\text{đầu phải}}{2}$ cho từng nhóm.",
          "Tính cỡ mẫu $n = \\sum m_i$.",
          "Áp dụng $\\bar{x} = \\frac{\\sum m_i c_i}{n}$ (có thể nhập chế độ Thống kê 1-Var trên máy tính Casio để kiểm tra).",
        ],
        miniExample: "Nhóm $[10; 20)$ có $c_1 = 15$; nếu $m_1=4, m_2=6$ ($c_2=25$) $\\Rightarrow \\bar{x} = \\frac{4\\cdot 15 + 6\\cdot 25}{10} = 21$",
      },
      {
        id: "grp-case-2",
        pattern: "Tìm Trung vị $M_e$ hoặc Tứ phân vị $Q_1, Q_2, Q_3$",
        badge: "Cột tích lũy cfᵢ",
        method: "Xác định mốc vị trí ($\\frac{n}{4}, \\frac{n}{2}, \\frac{3n}{4}$) → tra cột tần số tích lũy → thay công thức",
        steps: [
          "Tính cột tần số tích lũy cộng dồn từ trái sang phải.",
          "Tìm nhóm đầu tiên có tần số tích lũy $\\ge$ mốc vị trí ($\\frac{n}{4}$ cho $Q_1$, $\\frac{n}{2}$ cho $M_e$, $\\frac{3n}{4}$ cho $Q_3$).",
          "Lấy $u_m$ (đầu mút trái nhóm đó), $C$ (tích lũy nhóm NGAY TRƯỚC), $n_m$ (tần số nhóm đó) thay vào công thức.",
        ],
        miniExample: "Nếu $n = 40 \\Rightarrow Q_1$ tại mốc $10$, $M_e$ tại mốc $20$, $Q_3$ tại mốc $30$.",
      },
      {
        id: "grp-case-3",
        pattern: "Tìm Mốt $M_o$ của mẫu số liệu ghép nhóm",
        badge: "Tần số lớn nhất",
        method: "Khoanh tròn nhóm có tần số $n_m$ lớn nhất, lấy thêm 2 tần số hàng xóm $n_{m-1}, n_{m+1}$",
        steps: [
          "Tìm nhóm $[u_m; u_{m+1})$ có tần số $n_m$ lớn nhất.",
          "Tính hiệu bên trái $(n_m - n_{m-1})$ và hiệu bên phải $(n_m - n_{m+1})$.",
          "Thay vào $M_o = u_m + \\frac{n_m - n_{m-1}}{(n_m - n_{m-1}) + (n_m - n_{m+1})}(u_{m+1} - u_m)$.",
        ],
        miniExample: "Nhóm $[20;30)$ có $n_m = 12$ lớn nhất, $n_{m-1}=7, n_{m+1}=9 \\Rightarrow M_o = 20 + \\frac{5}{5+3}\\cdot 10 = 26,25$",
      },
    ],
  };
}

export function getContinuityDecisionFlow(): DecisionFlow {
  return {
    id: "flow-continuity",
    title: "Sơ Đồ 3 Dạng Bài Kinh Điển Về Hàm Số Liên Tục",
    subtitle: "Gặp bài liên tục luôn quy về tính giới hạn tại điểm chuyển nhánh $x_0$",
    cases: [
      {
        id: "cont-case-1",
        pattern: "Hàm cho 2 công thức theo $x \\ne x_0$ và $x = x_0$ (Xét liên tục / Tìm $m$)",
        badge: "Lim = f(x₀)",
        method: "Tính $\\lim_{x \\to x_0} f(x)$ (thường là dạng $\\frac{0}{0}$) rồi so sánh với $f(x_0)$",
        steps: [
          "Tính $f(x_0)$ từ nhánh $x = x_0$.",
          "Tính $L = \\lim_{x \\to x_0} f(x)$ từ nhánh $x \\ne x_0$ (khử dạng $\\frac{0}{0}$ bằng nhân tử hoặc liên hợp).",
          "Cho $L = f(x_0)$ để kết luận liên tục hoặc giải phương trình tìm $m$.",
        ],
        miniExample: "$f(x)=\\frac{x^2-1}{x-1}$ ($x\\ne 1$), $f(1)=m \\Rightarrow \\lim_{x\\to 1} f(x)=2 \\Rightarrow$ liên tục khi $m=2$.",
      },
      {
        id: "cont-case-2",
        pattern: "Hàm cho 2 nhánh theo $x > x_0$ và $x \\le x_0$ (hoặc chứa $|x - x_0|$)",
        badge: "Lim⁺ = Lim⁻ = f(x₀)",
        method: "Tính riêng giới hạn phải ($x \\to x_0^+$), giới hạn trái ($x \\to x_0^-$) và $f(x_0)$",
        steps: [
          "Tính $L_+ = \\lim_{x \\to x_0^+} f(x)$ bằng nhánh $x > x_0$.",
          "Tính $L_- = \\lim_{x \\to x_0^-} f(x)$ và $f(x_0)$ bằng nhánh $x \\le x_0$.",
          "Hàm liên tục tại $x_0 \\iff L_+ = L_- = f(x_0)$.",
        ],
        miniExample: "Nhánh $x > 2$: $2x+1 \\to 5$; nhánh $x \\le 2$: $x^2+m \\to 4+m \\Rightarrow 4+m = 5 \\Rightarrow m = 1$.",
      },
      {
        id: "cont-case-3",
        pattern: "Chứng minh phương trình $f(x) = 0$ có ít nhất 1 nghiệm trên $(a; b)$",
        badge: "f(a)·f(b) < 0",
        method: "Chỉ ra $f(x)$ liên tục trên $[a; b]$ và chọn 2 mốc $a, b$ sao cho $f(a) \\cdot f(b) < 0$",
        steps: [
          "Khẳng định $f(x)$ là hàm đa thức/lượng giác nên liên tục trên $\\mathbb{R} \\Rightarrow$ liên tục trên $[a; b]$.",
          "Tính $f(a)$ và $f(b)$ (nếu đề chưa cho sẵn khoảng thì chọn thử $0, \\pm 1, \\pm 2$ hoặc các mốc làm mất tham số $m$).",
          "Vì $f(a)\\cdot f(b) < 0$ nên phương trình có ít nhất 1 nghiệm $c \\in (a; b)$.",
        ],
        miniExample: "$x^3 - 3x + 1 = 0$: $f(0) = 1 > 0$, $f(1) = -1 < 0 \\Rightarrow$ có ít nhất 1 nghiệm trên $(0; 1)$.",
      },
    ],
  };
}

export function getSpaceGeoDecisionFlow(): DecisionFlow {
  return {
    id: "flow-spacegeo",
    title: "Sơ Đồ \"Nhìn Đề Hình Không Gian Biết Ngay Cách Kẻ\"",
    subtitle: "Luôn vẽ hình thoáng (nét đứt cho cạnh khuất) và bám sát 4 mẫu thao tác chuẩn",
    cases: [
      {
        id: "geo-case-1",
        pattern: "Tìm giao tuyến của hai mặt phẳng $(\\alpha)$ và $(\\beta)$",
        badge: "2 điểm chung",
        method: "Tìm 2 điểm chung phân biệt (hoặc 1 điểm chung + 2 đường thẳng song song)",
        steps: [
          "Nhìn tên 2 mặt phẳng xem có sẵn điểm chung thứ nhất không (VD: $(SAB)$ và $(SCD)$ có sẵn $S$).",
          "Chọn 2 đường thẳng lần lượt nằm trong $(\\alpha)$ và $(\\beta)$ sao cho chúng **đồng phẳng** (cùng nằm trong mặt đáy hoặc mặt bên) rồi cho cắt nhau tại điểm chung thứ 2.",
          "Nếu 2 đường đó song song → giao tuyến đi qua điểm chung thứ nhất và song song với 2 đường đó.",
        ],
        miniExample: "Hình chóp $S.ABCD$ đáy hình thang ($AB \\parallel CD$): $(SAB) \\cap (SCD) = Sx \\parallel AB \\parallel CD$.",
      },
      {
        id: "geo-case-2",
        pattern: "Tìm giao điểm $I = d \\cap (\\alpha)$",
        badge: "Mặt phẳng phụ",
        method: "Nhốt đường $d$ vào một mặt phẳng phụ $(\\beta)$, tìm giao tuyến $\\Delta = (\\alpha) \\cap (\\beta)$, lấy $I = d \\cap \\Delta$",
        steps: [
          "Chọn mặt phẳng phụ $(\\beta)$ chứa $d$ (ưu tiên mặt có sẵn nhiều giao điểm với $(\\alpha)$).",
          "Tìm giao tuyến $\\Delta = (\\alpha) \\cap (\\beta)$.",
          "Trong mặt phẳng $(\\beta)$, gọi $I = d \\cap \\Delta \\Rightarrow I = d \\cap (\\alpha)$.",
        ],
        miniExample: "Tìm $MN \\cap (SBD)$: nhốt $MN$ vào $(SAC)$, tìm $SO = (SAC)\\cap(SBD)$, lấy $I = MN \\cap SO$.",
      },
      {
        id: "geo-case-3",
        pattern: "Chứng minh $d \\parallel (\\alpha)$ hoặc $(\\alpha) \\parallel (\\beta)$",
        badge: "Song song",
        method: "Tìm đường thẳng song song nằm trong mặt phẳng đích (dùng đường trung bình, định lý Talet, tính chất hình bình hành)",
        steps: [
          "Đưa về tam giác/tứ giác phẳng chứa $d$ để chứng minh $d \\parallel d'$ (hay dùng nhất: đường trung bình tam giác!).",
          "Kiểm tra $d' \\subset (\\alpha)$ và $d \\not\\subset (\\alpha) \\Rightarrow d \\parallel (\\alpha)$.",
          "Với $(\\alpha) \\parallel (\\beta)$: làm lặp lại cho 2 đường cắt nhau $a, b \\subset (\\alpha)$.",
        ],
        miniExample: "$M, N$ là trung điểm $SA, SB \\Rightarrow MN \\parallel AB \\subset (ABCD) \\Rightarrow MN \\parallel (ABCD)$.",
      },
    ],
  };
}

export function getCoreMistakeAlerts(topics: {
  trig: boolean;
  seq: boolean;
  lim: boolean;
  groupedData?: boolean;
  continuity?: boolean;
  spaceGeo?: boolean;
}): MistakeAlert[] {
  const alerts: MistakeAlert[] = [];
  if (topics.trig) {
    alerts.push(
      {
        id: "err-trig-1",
        topic: "Lượng giác",
        wrong: "$\\cos(a + b) = \\cos a\\cos b + \\sin a\\sin b$",
        right: "$\\cos(a + b) = \\cos a\\cos b - \\sin a\\sin b$",
        reason: "Công thức cộng của Cos luôn ĐẢO dấu (+ thành −, − thành +).",
      },
      {
        id: "err-trig-2",
        topic: "Lượng giác",
        wrong: "$\\cos a - \\cos b = 2\\sin\\frac{a+b}{2}\\sin\\frac{a-b}{2}$",
        right: "$\\cos a - \\cos b = -2\\sin\\frac{a+b}{2}\\sin\\frac{a-b}{2}$",
        reason: "Rất hay quên dấu TRỪ (−2) trước công thức cos − cos!",
      }
    );
  }
  if (topics.seq) {
    alerts.push(
      {
        id: "err-seq-1",
        topic: "Cấp số cộng & nhân",
        wrong: "CSN viết $u_n = u_1 \\cdot q^n$ hoặc $S_n = u_1 \\cdot \\frac{1 - q^{n-1}}{1 - q}$",
        right: "$u_n = u_1 \\cdot q^{n-1}$ và $S_n = u_1 \\cdot \\frac{1 - q^n}{1 - q}$",
        reason: "Nhớ đối lập: $u_n$ mũ $(n-1)$, còn tổng $S_n$ mũ $n$ (đủ $n$ số hạng).",
      }
    );
  }
  if (topics.lim) {
    alerts.push(
      {
        id: "err-lim-1",
        topic: "Giới hạn (Lim)",
        wrong: "Khi $x \\to -\\infty$, rút $\\sqrt{x^2 + 1} = x\\sqrt{1 + \\frac{1}{x^2}}$",
        right: "Khi $x \\to -\\infty$, rút $\\sqrt{x^2 + 1} = -x\\sqrt{1 + \\frac{1}{x^2}}$",
        reason: "Vì $x < 0$ nên $|x| = -x$. Quên dấu trừ sẽ ra sai hoàn toàn dấu của kết quả!",
      },
      {
        id: "err-lim-2",
        topic: "Giới hạn (Lim)",
        wrong: "Thấy có căn là vội nhân liên hợp ngay cả khi hệ số không triệt tiêu",
        right: "Kiểm tra dạng trước: VD $\\lim_{x \\to -\\infty}(\\sqrt{x^2+x} - x)$ là dạng $(+\\infty) - (-\\infty) = +\\infty$, KHÔNG vô định!",
        reason: "Chỉ nhân liên hợp khi thực sự là dạng vô định $\\infty - \\infty$ hoặc $\\frac{0}{0}$.",
      }
    );
  }
  if (topics.groupedData) {
    alerts.push(
      {
        id: "err-grp-1",
        topic: "Mẫu số liệu ghép nhóm",
        wrong: "Lấy $C$ là tần số tích lũy của chính nhóm chứa $M_e$ (hoặc $Q_1, Q_3$)",
        right: "$C$ là tổng tần số của các nhóm **ĐỨNG TRƯỚC** nhóm chứa $M_e / Q_1 / Q_3$",
        reason: "Nếu lấy nhầm $C$ của chính nhóm đó thì tử số $\\frac{n}{2} - C$ sẽ bị âm!",
      }
    );
  }
  if (topics.continuity) {
    alerts.push(
      {
        id: "err-cont-1",
        topic: "Hàm số liên tục",
        wrong: "Chứng minh PT có nghiệm chỉ tính $f(a)\\cdot f(b) < 0$ mà quên nêu tính liên tục",
        right: "Luôn ghi rõ 2 dòng: (1) $f(x)$ liên tục trên $[a;b]$ và (2) $f(a)\\cdot f(b) < 0$",
        reason: "Nếu hàm bị gián đoạn trên $[a;b]$ thì $f(a)\\cdot f(b) < 0$ vẫn có thể vô nghiệm!",
      }
    );
  }
  if (topics.spaceGeo) {
    alerts.push(
      {
        id: "err-geo-1",
        topic: "Hình học không gian",
        wrong: "Cho 2 đường thẳng bất kỳ cắt nhau mà không kiểm tra chúng có cùng nằm trong một mặt phẳng không",
        right: "Chỉ được cho 2 đường thẳng cắt nhau khi chúng **ĐỒNG PHẲNG** (cùng nằm trong 1 mặt phẳng) và không song song",
        reason: "Trong không gian, 2 đường thẳng không song song vẫn có thể CHÉO NHAU (không hề cắt nhau)!",
      },
      {
        id: "err-geo-2",
        topic: "Hình học không gian",
        wrong: "Chứng minh $(\\alpha) \\parallel (\\beta)$ chỉ bằng 2 đường song song nhau trong $(\\alpha)$",
        right: "Phải chọn 2 đường thẳng **CẮT NHAU** ($a \\cap b = I$) cùng nằm trong $(\\alpha)$ và song song với $(\\beta)$",
        reason: "Hai đường song song không đủ xác định mặt phẳng song song với $(\\beta)$.",
      }
    );
  }
  return alerts;
}

export function getCoreFlashcards(topics: {
  trig: boolean;
  seq: boolean;
  lim: boolean;
  groupedData?: boolean;
  continuity?: boolean;
  spaceGeo?: boolean;
}): MemoryFlashcard[] {
  const cards: MemoryFlashcard[] = [];
  if (topics.trig) {
    cards.push(
      {
        id: "fc-trig-1",
        topic: "Lượng giác",
        front: "Công thức cộng $\\sin(a + b)$ và $\\cos(a + b)$?",
        back: "$\\sin(a+b) = \\sin a\\cos b + \\cos a\\sin b$\n$\\cos(a+b) = \\cos a\\cos b - \\sin a\\sin b$",
        hint: "Sin cùng dấu, Cos đảo dấu",
      },
      {
        id: "fc-trig-2",
        topic: "Lượng giác",
        front: "3 cách viết của công thức nhân đôi $\\cos 2a$?",
        back: "$\\cos 2a = \\cos^2 a - \\sin^2 a = 2\\cos^2 a - 1 = 1 - 2\\sin^2 a$",
        hint: "Cos bình trừ sin bình",
      },
      {
        id: "fc-trig-3",
        topic: "Lượng giác",
        front: "Công thức hạ bậc $\\sin^2 a$ và $\\cos^2 a$?",
        back: "$\\cos^2 a = \\frac{1 + \\cos 2a}{2}$; $\\quad \\sin^2 a = \\frac{1 - \\cos 2a}{2}$",
        hint: "Cos cộng, Sin trừ, chia 2",
      },
      {
        id: "fc-trig-4",
        topic: "Lượng giác",
        front: "$\\cos a - \\cos b = ?$",
        back: "$\\cos a - \\cos b = -2\\sin\\frac{a+b}{2}\\sin\\frac{a-b}{2}$",
        hint: "Cẩn thận dấu TRỪ ở đầu!",
      }
    );
  }
  if (topics.seq) {
    cards.push(
      {
        id: "fc-seq-1",
        topic: "CSC – CSN",
        front: "Công thức $u_n$ và $S_n$ của Cấp số cộng (CSC)?",
        back: "$u_n = u_1 + (n-1)d$\n$S_n = \\frac{n(u_1 + u_n)}{2} = \\frac{n[2u_1 + (n-1)d]}{2}$",
        hint: "Cộng d, nhân (n−1)",
      },
      {
        id: "fc-seq-2",
        topic: "CSC – CSN",
        front: "Công thức $u_n$ và $S_n$ của Cấp số nhân (CSN, $q \\ne 1$)?",
        back: "$u_n = u_1 \\cdot q^{n-1}$\n$S_n = u_1 \\cdot \\frac{1 - q^n}{1 - q}$",
        hint: "uₙ mũ (n−1), Sₙ mũ n",
      },
      {
        id: "fc-seq-3",
        topic: "CSC – CSN",
        front: "Điều kiện 3 số $a, b, c$ lập thành CSC vs CSN?",
        back: "CSC: $2b = a + c$ (hoặc $b = \\frac{a+c}{2}$)\nCSN: $b^2 = a \\cdot c$",
        hint: "Trung bình cộng vs Trung bình nhân",
      },
      {
        id: "fc-seq-4",
        topic: "CSC – CSN",
        front: "Tổng cấp số nhân lùi vô hạn ($|q| < 1$)?",
        back: "$S = \\frac{u_1}{1 - q}$",
        hint: "Vì $q^n \\to 0$",
      }
    );
  }
  if (topics.lim) {
    cards.push(
      {
        id: "fc-lim-1",
        topic: "Giới hạn (Lim)",
        front: "Gặp giới hạn phân thức dạng $\\frac{\\infty}{\\infty}$ ta làm bước gì?",
        back: "Chia cả tử và mẫu cho lũy thừa bậc cao nhất của $n$ (hoặc $x$).\nBậc tử < mẫu $\\to 0$; bằng bậc $\\to$ tỷ số hệ số đầu.",
        hint: "Nhìn bậc cao nhất",
      },
      {
        id: "fc-lim-2",
        topic: "Giới hạn (Lim)",
        front: "Gặp dạng $\\frac{0}{0}$ đa thức khi $x \\to x_0$ ta làm gì?",
        back: "Phân tích tử & mẫu thành nhân tử chứa $(x - x_0)$ rồi rút gọn trước khi thay số.",
        hint: "Khử nhân tử làm mẫu bằng 0",
      },
      {
        id: "fc-lim-3",
        topic: "Giới hạn (Lim)",
        front: "Khi $x \\to -\\infty$, rút $x^2$ ra khỏi $\\sqrt{x^2 + 3x}$ được gì?",
        back: "$\\sqrt{x^2 + 3x} = |x|\\sqrt{1 + \\frac{3}{x}} = -x\\sqrt{1 + \\frac{3}{x}}$",
        hint: "x âm nên |x| = −x",
      },
      {
        id: "fc-lim-4",
        topic: "Giới hạn (Lim)",
        front: "Khi nào dùng phương pháp Nhân Liên Hợp để tính $\\lim$?",
        back: "Khi gặp dạng vô định $\\frac{0}{0}$ hoặc $\\infty - \\infty$ có chứa căn thức ($\\sqrt{A} - \\sqrt{B}$).",
        hint: "Dùng $A - B = (\\sqrt{A}-\\sqrt{B})(\\sqrt{A}+\\sqrt{B})$",
      }
    );
  }
  if (topics.groupedData) {
    cards.push(
      {
        id: "fc-grp-1",
        topic: "Mẫu ghép nhóm",
        front: "Công thức Trung vị $M_e$ của mẫu số liệu ghép nhóm?",
        back: "$M_e = u_m + \\frac{\\frac{n}{2} - C}{n_m}(u_{m+1} - u_m)$\nVới $C$ là tổng tần số các nhóm ĐỨNG TRƯỚC nhóm chứa $M_e$.",
        hint: "Nhóm đầu tiên có tần số tích lũy ≥ n/2",
      },
      {
        id: "fc-grp-2",
        topic: "Mẫu ghép nhóm",
        front: "Công thức Mốt $M_o$ của mẫu số liệu ghép nhóm?",
        back: "$M_o = u_m + \\frac{n_m - n_{m-1}}{(n_m - n_{m-1}) + (n_m - n_{m+1})}(u_{m+1} - u_m)$",
        hint: "Nhóm có tần số nₘ lớn nhất",
      },
      {
        id: "fc-grp-3",
        topic: "Mẫu ghép nhóm",
        front: "Tứ phân vị $Q_1, Q_2, Q_3$ ứng với các mốc vị trí nào?",
        back: "$Q_1 \\leftrightarrow \\frac{n}{4}$; $\\quad Q_2 = M_e \\leftrightarrow \\frac{n}{2}$; $\\quad Q_3 \\leftrightarrow \\frac{3n}{4}$",
        hint: "Chia mẫu thành 4 phần bằng nhau",
      }
    );
  }
  if (topics.continuity) {
    cards.push(
      {
        id: "fc-cont-1",
        topic: "Hàm số liên tục",
        front: "Điều kiện để hàm số $y = f(x)$ liên tục tại điểm $x_0$?",
        back: "$\\lim_{x \\to x_0} f(x) = f(x_0)$\n(Nếu hàm 2 nhánh $x > x_0$ và $x \\le x_0$ thì $\\lim_{x \\to x_0^+} f(x) = \\lim_{x \\to x_0^-} f(x) = f(x_0)$)",
        hint: "Lim trái = Lim phải = Giá trị tại điểm",
      },
      {
        id: "fc-cont-2",
        topic: "Hàm số liên tục",
        front: "Định lý chứng minh phương trình $f(x) = 0$ có ít nhất 1 nghiệm trên $(a; b)$?",
        back: "1. $f(x)$ liên tục trên đoạn $[a; b]$\n2. $f(a) \\cdot f(b) < 0$\n$\\implies \\exists\\, c \\in (a; b)$ sao cho $f(c) = 0$.",
        hint: "Liên tục + Đổi dấu hai đầu mút",
      }
    );
  }
  if (topics.spaceGeo) {
    cards.push(
      {
        id: "fc-geo-1",
        topic: "Hình không gian",
        front: "3 bước tìm giao điểm $I = d \\cap (\\alpha)$ trong không gian?",
        back: "1. Chọn mp phụ $(\\beta) \\supset d$\n2. Tìm giao tuyến $\\Delta = (\\alpha) \\cap (\\beta)$\n3. Trong $(\\beta)$, lấy $I = d \\cap \\Delta$.",
        hint: "Nhốt d vào mặt phẳng phụ",
      },
      {
        id: "fc-geo-2",
        topic: "Hình không gian",
        front: "Điều kiện chứng minh $d \\parallel (\\alpha)$ và $(\\alpha) \\parallel (\\beta)$?",
        back: "$d \\parallel (\\alpha)$: $d \\not\\subset (\\alpha)$ và $d \\parallel d' \\subset (\\alpha)$.\n$(\\alpha) \\parallel (\\beta)$: có 2 đường **cắt nhau** $a, b \\subset (\\alpha)$ cùng song song $(\\beta)$.",
        hint: "Đừng quên d ⊄ (α) và a ∩ b = I",
      },
      {
        id: "fc-geo-3",
        topic: "Hình không gian",
        front: "Hai mặt phẳng $(\\alpha), (\\beta)$ có 1 điểm chung $S$ và lần lượt chứa $a \\parallel b$ thì giao tuyến là gì?",
        back: "Giao tuyến là đường thẳng $\\Delta$ đi qua $S$ và song song với cả $a$ và $b$ ($\\Delta \\parallel a \\parallel b$).",
        hint: "Định lý giao tuyến song song",
      }
    );
  }
  return cards;
}

export function buildZaloSummary(pack: Pick<StudyMemoryPack, "title" | "studentName" | "sessionDate" | "summaryBullets" | "homework" | "formulaGroups">): string {
  const greeting = pack.studentName
    ? `Chào ${pack.studentName} nhé!`
    : "Chào em nhé!";
  const topics = pack.formulaGroups.map((g) => `• ${g.topic}`).join("\n");
  const bullets = pack.summaryBullets.slice(0, 4).map((b) => `- ${b}`).join("\n");
  const hw = pack.homework?.trim()
    ? `\n📝 Bài tập & dặn dò về nhà:\n${pack.homework.trim()}`
    : "\n📝 Dặn dò: Em mở Phiếu Ghi Nhớ đính kèm, bấm lật hết bộ Flashcard 2 lượt trước buổi học tới nhé!";

  return [
    `${greeting} Gửi em **Phiếu Ghi Nhớ** buổi học ngày ${pack.sessionDate}:`,
    `📌 Chủ đề: ${pack.title}`,
    topics ? `\n📚 Các mảng kiến thức đã ôn:\n${topics}` : "",
    bullets ? `\n🎯 Trọng tâm cần thuộc:\n${bullets}` : "",
    hw,
    `\n💡 Mẹo: Mở file HTML đính kèm trên điện thoại để lật thẻ Flashcard & bật chế độ "Che công thức" tự dò bài cực nhanh nhé!`,
  ]
    .filter(Boolean)
    .join("\n");
}

// ============================================================================
// BẢN MẪU HOÀN CHỈNH ĐÚNG VÍ DỤ CỦA GIA SƯ: LƯỢNG GIÁC + CSC/CSN + TÍNH LIM
// ============================================================================

export function buildDemoTrigSeqLimPack(options?: {
  studentName?: string;
  tutorName?: string;
  sessionDate?: string;
  homework?: string;
}): StudyMemoryPack {
  const sessionDate = options?.sessionDate || new Date().toISOString().slice(0, 10);
  const tutorName = options?.tutorName || "Cô Mai";
  const studentName = options?.studentName;
  const homework =
    options?.homework ||
    "1. Học thuộc lòng 4 nhóm công thức lượng giác bằng chế độ Che công thức.\n2. Làm lại 5 bài tập tính lim các dạng 0/0, ∞/∞ và nhân liên hợp trong vở.\n3. Lật hết 12 thẻ Flashcard và đánh dấu 'Đã thuộc' trước buổi tới.";

  const pack: StudyMemoryPack = {
    version: 1,
    title: "Tổng ôn Học kỳ I Toán 11: Lượng giác – CSC/CSN – Mẫu ghép nhóm – Hình không gian – Lim & Liên tục",
    subtitle: "Phiếu ghi nhớ siêu tốc 6 chuyên đề trọng tâm theo phương pháp Active Recall • Toán 11 KNTT",
    studentName,
    sessionDate,
    tutorName,
    summaryBullets: [
      "Lượng giác: Nắm chắc 4 nhóm công thức cốt lõi (Cơ bản → Cộng → Nhân đôi/Hạ bậc → Tổng thành Tích) qua câu thần chú.",
      "CSC vs CSN: Học song song — CSC dùng phép cộng d & nhân (n−1), CSN nâng lên phép nhân q & mũ (n−1).",
      "Mẫu số liệu ghép nhóm: Kẻ thêm 2 cột phụ (giá trị đại diện cᵢ và tần số tích lũy) là tính nhanh x̄, Mₑ, Q₁–Q₃, M₀.",
      "Hình học không gian: Tìm giao tuyến (2 điểm chung), tìm giao điểm (mặt phẳng phụ), chứng minh song song (đường trung bình / 2 đường cắt nhau).",
      "Tính Lim & Hàm số liên tục: Nhận đúng 5 dạng vô định của Lim; liên tục tại x₀ khi Lim trái = Lim phải = f(x₀); PT có nghiệm khi liên tục và f(a)·f(b) < 0.",
    ],
    formulaGroups: [
      getTrigFormulaGroup(),
      getSeqFormulaGroup(),
      getGroupedDataFormulaGroup(),
      getSpaceGeoFormulaGroup(),
      getLimFormulaGroup(),
      getContinuityFormulaGroup(),
    ],
    comparisonTables: [getSeqComparisonTable(), getSpaceGeoComparisonTable()],
    decisionFlows: [
      getLimDecisionFlow(),
      getContinuityDecisionFlow(),
      getGroupedDataDecisionFlow(),
      getSpaceGeoDecisionFlow(),
    ],
    mistakeAlerts: getCoreMistakeAlerts({
      trig: true,
      seq: true,
      lim: true,
      groupedData: true,
      continuity: true,
      spaceGeo: true,
    }),
    flashcards: getCoreFlashcards({
      trig: true,
      seq: true,
      lim: true,
      groupedData: true,
      continuity: true,
      spaceGeo: true,
    }),
    checklist: [
      "Thuộc câu thần chú công thức cộng, nhân đôi, hạ bậc và tổng thành tích Lượng giác",
      "Phân biệt rành mạch uₙ và Sₙ giữa Cấp số cộng và Cấp số nhân",
      "Tính thành thạo x̄, Mₑ, Q₁, Q₃, M₀ cho bảng mẫu số liệu ghép nhóm",
      "Thuộc quy trình tìm giao tuyến, giao điểm d ∩ (α) và điều kiện d ∥ (α), (α) ∥ (β)",
      "Nhận diện ngay 5 dạng tính Lim và nhớ quy tắc √x² = −x khi x → −∞",
      "Biết cách xét hàm số liên tục tại x₀, tìm tham số m và dùng f(a)·f(b) < 0 chứng minh có nghiệm",
    ],
    homework,
    zaloMessage: "",
    generatedBy: "smart-engine",
  };

  pack.zaloMessage = buildZaloSummary(pack);
  return pack;
}

// ============================================================================
// HÀM SINH PHIẾU GHI NHỚ TỪ NOTE + CSDL + (TÙY CHỌN) GEMINI AI
// ============================================================================

export async function generateStudyMemoryPack(input: GeneratePackInput): Promise<StudyMemoryPack> {
  const tutor = await prisma.user.findFirst({ select: { displayName: true } });
  const tutorName = input.tutorName || tutor?.displayName || "Gia sư Toán 11";

  // 1. Tải dữ liệu các bài học đã chọn từ CSDL
  const lessons =
    input.selectedLessonIds.length > 0
      ? await prisma.lesson.findMany({
          where: { id: { in: input.selectedLessonIds } },
          include: {
            chapter: { select: { romanNumber: true, title: true } },
            mathTypes: { orderBy: { orderIndex: "asc" } },
          },
          orderBy: [{ chapter: { orderIndex: "asc" } }, { orderIndex: "asc" }],
        })
      : [];

  // 2. Phát hiện chủ đề trọng tâm từ tên bài, customTopics và rawNotes
  const combinedSearchText = normalizeText(
    [
      input.title,
      input.rawNotes,
      input.weakPoints,
      ...input.customTopics,
      ...lessons.map((l) => `${l.chapter.title} ${l.title}`),
    ].join(" ")
  );

  const hasTrig =
    combinedSearchText.includes("luong giac") ||
    combinedSearchText.includes("sin") ||
    combinedSearchText.includes("cos");
  const hasSeq =
    combinedSearchText.includes("cap so") ||
    combinedSearchText.includes("day so") ||
    combinedSearchText.includes("csc") ||
    combinedSearchText.includes("csn");
  const hasGroupedData =
    combinedSearchText.includes("ghep nhom") ||
    combinedSearchText.includes("trung vi") ||
    combinedSearchText.includes("tu phan vi") ||
    combinedSearchText.includes("thong ke") ||
    combinedSearchText.includes("xu the trung tam");
  const hasSpaceGeo =
    combinedSearchText.includes("khong gian") ||
    combinedSearchText.includes("mat phang") ||
    combinedSearchText.includes("giao tuyen") ||
    combinedSearchText.includes("song song");
  const hasLim =
    combinedSearchText.includes("gioi han") ||
    combinedSearchText.includes("lim");
  const hasContinuity =
    combinedSearchText.includes("lien tuc");

  const formulaGroups: FormulaGroup[] = [];
  const comparisonTables: ComparisonTable[] = [];
  const decisionFlows: DecisionFlow[] = [];
  const mistakeAlerts: MistakeAlert[] = [];
  const flashcards: MemoryFlashcard[] = [];
  const summaryBullets: string[] = [];
  const checklist: string[] = [];

  // 3. Bổ sung bộ chuẩn hóa siêu dễ nhớ cho 6 mảng lớn nếu khớp
  if (hasTrig) {
    formulaGroups.push(getTrigFormulaGroup());
    summaryBullets.push(
      "Lượng giác: Thuộc hệ thức cơ bản, công thức cộng, nhân đôi, hạ bậc và biến đổi tổng ↔ tích."
    );
    checklist.push("Thuộc công thức cộng, nhân đôi, hạ bậc và tổng thành tích lượng giác");
  }
  if (hasSeq) {
    formulaGroups.push(getSeqFormulaGroup());
    comparisonTables.push(getSeqComparisonTable());
    summaryBullets.push(
      "Cấp số cộng & Cấp số nhân: So sánh song song công thức uₙ, tính chất 3 số liên tiếp và tổng Sₙ."
    );
    checklist.push("Phân biệt chắc công thức uₙ và Sₙ của CSC và CSN");
  }
  if (hasGroupedData) {
    formulaGroups.push(getGroupedDataFormulaGroup());
    decisionFlows.push(getGroupedDataDecisionFlow());
    summaryBullets.push(
      "Mẫu số liệu ghép nhóm: Tính nhanh x̄ (giá trị đại diện), Mₑ, Q₁–Q₃ (tần số tích lũy) và M₀ (nhóm tần số lớn nhất)."
    );
    checklist.push("Tính đúng x̄, Mₑ, Q₁, Q₃, M₀ cho bảng mẫu số liệu ghép nhóm");
  }
  if (hasSpaceGeo) {
    formulaGroups.push(getSpaceGeoFormulaGroup());
    comparisonTables.push(getSpaceGeoComparisonTable());
    decisionFlows.push(getSpaceGeoDecisionFlow());
    summaryBullets.push(
      "Đường thẳng & Mặt phẳng không gian: Tìm giao tuyến, giao điểm bằng mp phụ, và chứng minh d ∥ (α), (α) ∥ (β)."
    );
    checklist.push("Thuộc quy trình tìm giao tuyến, giao điểm và điều kiện song song trong không gian");
  }
  if (hasLim) {
    formulaGroups.push(getLimFormulaGroup());
    decisionFlows.push(getLimDecisionFlow());
    summaryBullets.push(
      "Giới hạn (Lim): Nhận diện đúng dạng vô định (∞/∞, 0/0, ∞−∞) để áp dụng đúng phương pháp xử lý."
    );
    checklist.push("Nhận diện được 5 dạng tính Lim và quy tắc dấu khi x → −∞");
  }
  if (hasContinuity) {
    formulaGroups.push(getContinuityFormulaGroup());
    decisionFlows.push(getContinuityDecisionFlow());
    summaryBullets.push(
      "Hàm số liên tục: Kiểm tra Lim trái = Lim phải = f(x₀), tìm m để hàm liên tục và dùng f(a)·f(b) < 0 chứng minh có nghiệm."
    );
    checklist.push("Làm vững bài xét liên tục tại x₀, tìm m và chứng minh phương trình có nghiệm");
  }

  // 4. Bổ sung thêm dữ liệu trực tiếp từ các Lesson được chọn (những bài ngoài 6 nhóm trên hoặc có thêm công thức riêng)
  let colorIdx = formulaGroups.length;
  for (const lesson of lessons) {
    const lessonNorm = normalizeText(`${lesson.chapter.title} ${lesson.title}`);
    const alreadyCovered =
      (hasTrig && lessonNorm.includes("luong giac")) ||
      (hasSeq && (lessonNorm.includes("cap so") || lessonNorm.includes("day so"))) ||
      (hasGroupedData && (lessonNorm.includes("ghep nhom") || lessonNorm.includes("xu the trung tam"))) ||
      (hasSpaceGeo && (lessonNorm.includes("mat phang") || lessonNorm.includes("song song"))) ||
      (hasLim && lessonNorm.includes("gioi han")) ||
      (hasContinuity && lessonNorm.includes("lien tuc"));

    const dbFormulas = safeJsonParse<Array<{ name: string; latex: string; note?: string }>>(
      lesson.importantFormulas,
      []
    );
    const dbMistakes = safeJsonParse<Array<{ mistake: string; correction: string }>>(
      lesson.commonMistakes,
      []
    );

    if (!alreadyCovered && dbFormulas.length > 0) {
      formulaGroups.push({
        id: `fg-lesson-${lesson.id}`,
        topic: `${lesson.lessonNumber}. ${lesson.title}`,
        color: COLORS[colorIdx % COLORS.length],
        tagline: lesson.summary || `Tổng hợp trọng tâm Chương ${lesson.chapter.romanNumber}`,
        mnemonic: "Đọc kỹ công thức, tự che phần kết quả rồi viết lại ra nháp 2 lần để nhớ sâu.",
        items: dbFormulas.slice(0, 6).map((f, idx) => ({
          id: `f-${lesson.id}-${idx}`,
          name: f.name,
          latex: f.latex,
          tip: f.note || "Chú ý điều kiện áp dụng trước khi thay số.",
        })),
      });
      colorIdx++;
      summaryBullets.push(`${lesson.lessonNumber}. ${lesson.title}: Nắm vững ${dbFormulas.length} công thức trọng tâm.`);
      checklist.push(`Thuộc công thức bài "${lesson.title}"`);

      for (let i = 0; i < Math.min(3, dbFormulas.length); i++) {
        flashcards.push({
          id: `fc-db-${lesson.id}-${i}`,
          topic: lesson.title,
          front: `Nêu công thức: ${dbFormulas[i].name}?`,
          back: `$${dbFormulas[i].latex}$${dbFormulas[i].note ? `\nLưu ý: ${dbFormulas[i].note}` : ""}`,
        });
      }
    }

    // Dạng toán từ DB cho các bài chưa có DecisionFlow
    if (!alreadyCovered && lesson.mathTypes.length > 0) {
      decisionFlows.push({
        id: `flow-lesson-${lesson.id}`,
        title: `Sơ đồ nhận diện dạng toán: ${lesson.title}`,
        subtitle: "Nhìn dấu hiệu đề bài → chọn đúng hướng giải",
        cases: lesson.mathTypes.slice(0, 4).map((mt, idx) => ({
          id: `mt-${mt.id}-${idx}`,
          pattern: mt.recognitionSigns || mt.name,
          badge: mt.name,
          method: mt.method || "Áp dụng trực tiếp công thức trọng tâm của bài.",
          steps: safeJsonParse<string[]>(mt.solvingSteps, []).slice(0, 4),
          miniExample: mt.tips || "",
        })),
      });
    }

    for (let i = 0; i < Math.min(2, dbMistakes.length); i++) {
      mistakeAlerts.push({
        id: `err-db-${lesson.id}-${i}`,
        topic: lesson.title,
        wrong: dbMistakes[i].mistake,
        right: dbMistakes[i].correction,
        reason: "Lỗi phổ biến trong bài học này — cần kiểm tra kỹ bước cuối.",
      });
    }
  }

  // 5. Thêm lỗi sai và flashcard lõi từ Mnemonic Library
  const topicFlags = {
    trig: hasTrig,
    seq: hasSeq,
    lim: hasLim,
    groupedData: hasGroupedData,
    continuity: hasContinuity,
    spaceGeo: hasSpaceGeo,
  };
  mistakeAlerts.push(...getCoreMistakeAlerts(topicFlags));
  flashcards.push(...getCoreFlashcards(topicFlags));

  // 6. Cá nhân hóa từ weakPoints của gia sư ghi sau buổi học
  if (input.weakPoints.trim()) {
    const weakLines = input.weakPoints
      .split(/\r?\n|;/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 4);
    weakLines.forEach((line, idx) => {
      mistakeAlerts.unshift({
        id: uid("err-personal", idx),
        topic: "Lưu ý riêng buổi học này",
        wrong: line,
        right: "Đọc lại công thức tương ứng ở mục trên và làm chậm từng bước, không làm tắt.",
        reason: "Gia sư ghi nhận trực tiếp trong buổi học — ưu tiên sửa ngay!",
      });
    });
  }

  // 7. Nếu gia sư chỉ nhập rawNotes/customTopics mà không khớp bài nào
  if (formulaGroups.length === 0) {
    const notesLines = input.rawNotes
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    formulaGroups.push({
      id: "fg-custom-1",
      topic: input.customTopics[0] || input.title || "Kiến thức trọng tâm buổi học",
      color: "sky",
      tagline: "Tổng hợp từ ghi chú sau buổi học của gia sư",
      mnemonic: "Tự đọc lại và gạch chân từ khóa quan trọng trước khi làm bài tập về nhà.",
      items:
        notesLines.length > 0
          ? notesLines.slice(0, 6).map((line, i) => ({
              id: `custom-item-${i}`,
              name: `Trọng tâm ${i + 1}`,
              latex: "",
              tip: line,
            }))
          : [
              {
                id: "custom-item-0",
                name: "Ghi chú buổi học",
                latex: "",
                tip: input.rawNotes || "Gia sư có thể thêm công thức trực tiếp bằng nút chỉnh sửa bên phải.",
              },
            ],
    });
  }

  if (summaryBullets.length === 0) {
    summaryBullets.push(
      ...(input.rawNotes
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 6)
        .slice(0, 4))
    );
  }
  if (summaryBullets.length === 0) {
    summaryBullets.push("Ôn lại toàn bộ công thức và ví dụ đã học trong buổi.");
  }

  if (checklist.length === 0) {
    checklist.push("Đọc lại toàn bộ Phiếu Ghi Nhớ 1 lượt", "Tự kiểm tra lại bằng bộ thẻ Flashcard");
  }

  let pack: StudyMemoryPack = {
    version: 1,
    title: input.title.trim() || "Phiếu Ghi Nhớ Sau Buổi Học",
    subtitle: "Tóm tắt siêu nhớ • So sánh trực quan • Thẻ Flashcard tự dò bài",
    studentName: input.studentName,
    sessionDate: input.sessionDate,
    tutorName,
    summaryBullets: summaryBullets.slice(0, 7),
    formulaGroups,
    comparisonTables,
    decisionFlows,
    mistakeAlerts: mistakeAlerts.slice(0, 12),
    flashcards: flashcards.slice(0, 24),
    checklist: checklist.slice(0, 8),
    homework: input.homeworkNotes.trim(),
    zaloMessage: "",
    generatedBy: "smart-engine",
  };

  // 8. Nâng cấp bằng Gemini AI nếu có GEMINI_API_KEY và được bật
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (apiKey && input.useAiIfAvailable !== false && (input.rawNotes.trim() || input.weakPoints.trim())) {
    try {
      const enhanced = await enhancePackWithGemini(apiKey, pack, input);
      if (enhanced) {
        pack = enhanced;
      }
    } catch {
      // Fallback an toàn về smart-engine
    }
  }

  pack.zaloMessage = buildZaloSummary(pack);
  return pack;
}

async function enhancePackWithGemini(
  apiKey: string,
  basePack: StudyMemoryPack,
  input: GeneratePackInput
): Promise<StudyMemoryPack | null> {
  const prompt = [
    "Bạn là chuyên gia sư phạm Toán 11 (SGK Kết nối tri thức). Hãy cá nhân hóa thêm cho Phiếu Ghi Nhớ sau buổi học dựa trên ghi chú thực tế của gia sư.",
    `Tiêu đề buổi học: ${input.title}`,
    `Ghi chú của gia sư: ${input.rawNotes || "(không có)"}`,
    `Điểm học sinh còn yếu/hay sai: ${input.weakPoints || "(không có)"}`,
    `Bài tập về nhà: ${input.homeworkNotes || "(không có)"}`,
    "",
    "Hãy trả về DUY NHẤT một JSON hợp lệ (không bọc markdown) với cấu trúc:",
    `{"summaryBullets": ["...3-4 ý ngắn gọn dễ hiểu..."], "extraMistakes": [{"topic": "...", "wrong": "...", "right": "...", "reason": "..."}], "extraFlashcards": [{"topic": "...", "front": "...", "back": "...", "hint": "..."}]}`,
    "Quy tắc: Mọi công thức toán phải viết bằng LaTeX đặt trong $...$. Ngắn gọn, dễ học thuộc, khích lệ học sinh.",
  ].join("\n");

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.35, maxOutputTokens: 1200 },
      }),
    }
  );

  if (!res.ok) return null;
  const data = await res.json();
  const rawText: string =
    data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || "").join("") || "";
  const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  const parsed = safeJsonParse<{
    summaryBullets?: string[];
    extraMistakes?: Array<{ topic: string; wrong: string; right: string; reason: string }>;
    extraFlashcards?: Array<{ topic: string; front: string; back: string; hint?: string }>;
  } | null>(cleaned, null);

  if (!parsed) return null;

  return {
    ...basePack,
    summaryBullets:
      parsed.summaryBullets && parsed.summaryBullets.length > 0
        ? parsed.summaryBullets.slice(0, 5)
        : basePack.summaryBullets,
    mistakeAlerts: [
      ...(parsed.extraMistakes || []).slice(0, 3).map((m, idx) => ({
        id: `err-ai-${idx}`,
        topic: m.topic || "Lưu ý buổi học",
        wrong: m.wrong,
        right: m.right,
        reason: m.reason,
      })),
      ...basePack.mistakeAlerts,
    ].slice(0, 8),
    flashcards: [
      ...basePack.flashcards,
      ...(parsed.extraFlashcards || []).slice(0, 4).map((c, idx) => ({
        id: `fc-ai-${idx}`,
        topic: c.topic || "Ôn tập",
        front: c.front,
        back: c.back,
        hint: c.hint,
      })),
    ].slice(0, 16),
    generatedBy: "gemini",
  };
}
