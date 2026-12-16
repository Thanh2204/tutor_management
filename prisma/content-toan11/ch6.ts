import type { RichMathTypeSeed } from "./types";

export const CH6_MATH_TYPES: RichMathTypeSeed[] = [
  // BÀI 18: Lũy thừa với số mũ thực
  {
    lessonCode: "T11-HK2-C6-B18",
    code: "MT-B18-01",
    name: "Rút gọn biểu thức lũy thừa, căn thức bậc n và so sánh hai lũy thừa",
    recognitionSigns: "Biểu thức chứa nhiều căn bậc n lồng nhau, số mũ hữu tỉ/vô tỉ, hoặc yêu cầu so sánh $a^m$ với $a^n$.",
    method: "Chuyển toàn bộ căn bậc n về lũy thừa số mũ phân số $a^{m/n}$ (với a > 0), áp dụng quy tắc cộng/nhân số mũ; khi so sánh xét cơ số > 1 hay ∈ (0; 1).",
    formulas: ["\\sqrt[n]{a^m} = a^{\\frac{m}{n}}", "(a^\\alpha)^\\beta = a^{\\alpha\\beta}", "a^\\alpha \\cdot a^\\beta = a^{\\alpha+\\beta}"],
    solvingSteps: [
      "Bước 1: Đưa mọi căn thức về dạng lũy thừa $a^{m/n}$.",
      "Bước 2: Áp dụng quy tắc nhân/chia cùng cơ số để cộng/trừ số mũ.",
      "Bước 3: Rút gọn phân số mũ về tối giản.",
    ],
    basicExample: {
      problem: "Rút gọn $P = a^{\\frac{1}{3}}\\cdot\\sqrt{a}$ với $a > 0$.",
      solution: "$P = a^{\\frac{1}{3}}\\cdot a^{\\frac{1}{2}} = a^{\\frac{1}{3}+\\frac{1}{2}} = a^{\\frac{5}{6}}$.",
    },
    tips: "Mẹo kiểm tra trắc nghiệm: thay a = 2 vào đề bài và vào từng đáp án để so sánh giá trị thập phân!",
    commonMistakes: "Cộng nhầm số mũ khi lũy thừa của lũy thừa: (a²)³ = a⁶, KHÔNG phải a⁵.",
    difficultyScope: "Nhận biết – Thông hiểu",
  },

  // BÀI 19: Lôgarit
  {
    lessonCode: "T11-HK2-C6-B19",
    code: "MT-B19-01",
    name: "Tính giá trị, rút gọn và biểu diễn lôgarit theo các lôgarit cho trước",
    recognitionSigns: "Cho a = $\\log_2$ 3, b = $\\log_2$ 5 yêu cầu biểu diễn $\\log_6$ 45 theo a, b; hoặc rút gọn biểu thức chứa log, ln.",
    method: "Phân tích các số thành thừa số nguyên tố rồi dùng công thức đổi cơ số và log tích/thương/lũy thừa.",
    formulas: ["\\log_a(bc) = \\log_a b + \\log_a c", "\\log_{a^\\alpha} b^\\beta = \\frac{\\beta}{\\alpha}\\log_a b", "\\log_a b = \\frac{\\log_c b}{\\log_c a}"],
    solvingSteps: [
      "Bước 1: Chọn cơ số chung c xuất hiện nhiều nhất trong giả thiết.",
      "Bước 2: Đổi toàn bộ lôgarit cần tính về cơ số c.",
      "Bước 3: Phân tích số bên trong log thành tích thừa số nguyên tố rồi thay giả thiết a, b.",
    ],
    basicExample: {
      problem: "Đặt $a = \\log_2 3$. Biểu diễn $\\log_4 27$ theo $a$.",
      solution: "$\\log_4 27 = \\log_{2^2} 3^3 = \\frac{3}{2}\\log_2 3 = \\frac{3a}{2}$.",
    },
    tips: "Công thức vàng rút gọn siêu nhanh: $\\log_{a^α}$(b^β) = (β/α)·$\\log_a$ b — số mũ trên đi lên tử, số mũ cơ số đi xuống mẫu!",
    commonMistakes: "Nhầm $\\log_a$(b + c) thành $\\log_a$ b + $\\log_a$ c.",
    difficultyScope: "Nhận biết – Vận dụng",
  },

  // BÀI 20: Hàm số mũ và hàm số lôgarit
  {
    lessonCode: "T11-HK2-C6-B20",
    code: "MT-B20-01",
    name: "Tìm tập xác định và nhận diện đồ thị hàm số mũ – lôgarit",
    recognitionSigns: "Tìm TXĐ của y = $\\log_a$ f(x) hoặc cho hình vẽ 2–3 đồ thị $y = a^x$, y = $b^x$, y = $\\log_c$ x yêu cầu so sánh cơ số a, b, c.",
    method: "TXĐ của y = $\\log_a$ f(x) là f(x) > 0; nhận diện đồ thị nhờ chiều đồng biến (a > 1) / nghịch biến (0 < a < 1) và kẻ đường x = 1 (với hàm mũ) hoặc y = 1 (với hàm log).",
    formulas: ["y = \\log_a f(x) \\text{ xác định} \\iff f(x) > 0"],
    solvingSteps: [
      "Bước 1: Với đồ thị hàm mũ $y = a^x$, kẻ đường thẳng đứng x = 1 cắt đồ thị tại tung độ y = a để so sánh trực tiếp.",
      "Bước 2: Với đồ thị hàm log $y = \\log_a x$, kẻ đường nằm ngang y = 1 cắt đồ thị tại hoành độ x = a để so sánh trực tiếp.",
    ],
    basicExample: {
      problem: "Tìm tập xác định của hàm số $y = \\log_3(x^2 - 4x + 3)$.",
      solution: "Điều kiện: $x^2 - 4x + 3 > 0 \\iff x < 1$ hoặc $x > 3$. Vậy $D = (-\\infty; 1) \\cup (3; +\\infty)$.",
    },
    tips: "Mẹo đọc đồ thị trong 3 giây: Hàm mũ kẻ x = 1 đọc tung độ; Hàm log kẻ y = 1 đọc hoành độ!",
    commonMistakes: "Lấy dấu '≥ 0' thay vì '> 0' cho biểu thức bên trong lôgarit.",
    difficultyScope: "Nhận biết – Thông hiểu",
  },

  // BÀI 21: Phương trình, bất phương trình mũ và lôgarit
  {
    lessonCode: "T11-HK2-C6-B21",
    code: "MT-B21-01",
    name: "Giải phương trình mũ và phương trình lôgarit (cùng cơ số & đặt ẩn phụ)",
    recognitionSigns: "Phương trình dạng $a^{f(x)}$ = b, $a^{f(x)}$ = $a^{g(x)}$, $\\log_a$ f(x) = b, hoặc bậc hai theo t = $a^x$ (t > 0), t = $\\log_a$ x.",
    method: "Đưa về cùng cơ số hoặc đặt ẩn phụ t (nhớ t = $a^x$ > 0), luôn đặt điều kiện xác định f(x) > 0 với phương trình lôgarit.",
    formulas: ["a^{f(x)} = a^{g(x)} \\iff f(x) = g(x)", "\\log_a f(x) = b \\iff f(x) = a^b"],
    solvingSteps: [
      "Bước 1: Đặt điều kiện xác định (nếu có lôgarit hoặc mẫu/căn).",
      "Bước 2: Đưa về cùng cơ số, lôgarit hóa hoặc đặt ẩn phụ.",
      "Bước 3: Đối chiếu điều kiện xác định và kết luận nghiệm.",
    ],
    basicExample: {
      problem: "Giải phương trình $4^x - 5\\cdot 2^x + 4 = 0$.",
      solution: "Đặt $t = 2^x > 0$: $t^2 - 5t + 4 = 0 \\iff t = 1$ hoặc $t = 4 \\iff x = 0$ hoặc $x = 2$.",
    },
    tips: "Khi giải phương trình có tổng $\\log_a$ f(x) + $\\log_a$ g(x) = c, ĐẶT ĐIỀU KIỆN f(x) > 0 VÀ g(x) > 0 TRƯỚC khi gộp thành $\\log_a$[f(x)g(x)]!",
    commonMistakes: "Gộp $\\log_a$(x-1) + $\\log_a$(x-3) thành $\\log_a$[(x-1)(x-3)] trước khi đặt điều kiện dẫn đến nhận nghiệm ngoại lai làm cả hai cùng âm.",
    difficultyScope: "Thông hiểu – Vận dụng",
  },
  {
    lessonCode: "T11-HK2-C6-B21",
    code: "MT-B21-02",
    name: "Giải bất phương trình mũ, bất phương trình lôgarit và bài toán thực tế",
    recognitionSigns: "Bất phương trình chứa ẩn ở mũ hoặc trong lôgarit, hoặc bài toán thực tế hỏi sau bao nhiêu năm tiền vượt mức X / độ pH / độ lớn động đất.",
    method: "Kiểm tra cơ số a > 1 (giữ chiều) hay 0 < a < 1 (đổi chiều); với bất phương trình lôgarit không quên chặn đầu dương f(x) > 0.",
    formulas: ["a>1: \\log_a f(x) < b \\iff 0 < f(x) < a^b", "0<a<1: \\log_a f(x) < b \\iff f(x) > a^b"],
    solvingSteps: [
      "Bước 1: Đặt điều kiện xác định biểu thức trong log > 0.",
      "Bước 2: Đưa về cùng cơ số và xác định giữ chiều hay đảo chiều.",
      "Bước 3: Giao tập nghiệm với điều kiện xác định.",
    ],
    basicExample: {
      problem: "Giải bất phương trình $\\left(\\frac{1}{3}\\right)^{2x - 1} \\ge 9$.",
      solution: "Viết $9 = \\left(\\frac{1}{3}\\right)^{-2}$. Vì $0 < \\frac{1}{3} < 1$ nên đổi chiều: $2x - 1 \\le -2 \\iff x \\le -\\frac{1}{2}$.",
    },
    tips: "Mẹo tránh sai đổi chiều: nếu gặp cơ số 1/2 hoặc 1/3, có thể viết thành $2^{-1}$, $3^{-1}$ để đưa về cơ số > 1 cho đỡ quên đổi chiều!",
    commonMistakes: "Quên điều kiện f(x) > 0 khi giải $\\log_2$(x - 1) < 3 (ra x < 9 mà thiếu 1 < x < 9).",
    difficultyScope: "Thông hiểu – Vận dụng cao",
  },
];
