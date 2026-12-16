import type { RichKnowledgeSeed } from "./types";

/**
 * Ngân hàng lý thuyết & bảng công thức trọng tâm — TOÁN 11 KNTT HỌC KỲ I (Chương I → Chương V)
 * Tổng hợp chuẩn xác theo SGK Kết nối tri thức, Hệ thống lý thuyết Toán 11 & Đề cương HK1 (CV 7991).
 */
export const THEORY_HK1_SEEDS: RichKnowledgeSeed[] = [
  // ==================== CHƯƠNG I: HÀM SỐ LƯỢNG GIÁC & PHƯƠNG TRÌNH LƯỢNG GIÁC ====================
  {
    lessonCode: "T11-HK1-C1-B01",
    sectionType: "THEORY",
    title: "1. Góc lượng giác, đơn vị Radian & Đường tròn lượng giác",
    orderIndex: 1,
    tutorNote: "Nhắc học sinh phân biệt chiều dương (ngược chiều kim đồng hồ) và chiều âm (cùng chiều kim đồng hồ).",
    content: [
      "• **Góc lượng giác $(Ou, Ov)$:** Tia $Om$ quay từ tia đầu $Ou$ đến tia cuối $Ov$. Nếu $\\alpha$ là một số đo thì mọi số đo đều có dạng $\\alpha + k\\cdot 360^\\circ$ (hoặc $\\alpha + k2\\pi$), với $k \\in \\mathbb{Z}$.",
      "• **Hệ thức Chasles:** Với ba tia $Ou, Ov, Ow$ bất kì: $(Ou, Ov) + (Ov, Ow) = (Ou, Ow) + k2\\pi$ ($k \\in \\mathbb{Z}$).",
      "• **Đổi đơn vị độ và radian:** $180^\\circ = \\pi\\text{ rad} \\Rightarrow 1^\\circ = \\frac{\\pi}{180}\\text{ rad}$ và $1\\text{ rad} = \\left(\\frac{180}{\\pi}\\right)^\\circ$.",
      "• **Độ dài cung tròn:** Cung bán kính $R$ chắn góc ở tâm $\\alpha$ (tính bằng radian) có độ dài $l = R\\alpha$.",
      "• **Đường tròn lượng giác:** Đường tròn tâm $O(0;0)$, bán kính $R=1$, điểm gốc $A(1;0)$. Điểm $M(x_M; y_M)$ biểu diễn góc $\\alpha$ thỏa mãn $\\cos\\alpha = x_M$, $\\sin\\alpha = y_M$, $\\tan\\alpha = \\frac{\\sin\\alpha}{\\cos\\alpha}$ ($\\cos\\alpha \\ne 0$), $\\cot\\alpha = \\frac{\\cos\\alpha}{\\sin\\alpha}$ ($\\sin\\alpha \\ne 0$).",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK1-C1-B01",
    sectionType: "FORMULA_TABLE",
    title: "2. Hệ thức lượng giác cơ bản & Bảng cung liên kết",
    orderIndex: 2,
    tutorNote: "Câu thần chú kinh điển: 'Cos đối — Sin bù — Phụ chéo — Hơn kém pi tan, cot'.",
    content: [
      "**A. Hệ thức lượng giác cơ bản:**",
      "$$\\sin^2\\alpha + \\cos^2\\alpha = 1 \\qquad \\tan\\alpha \\cdot \\cot\\alpha = 1$$",
      "$$1 + \\tan^2\\alpha = \\frac{1}{\\cos^2\\alpha} \\;\\left(\\alpha \\ne \\frac{\\pi}{2} + k\\pi\\right) \\qquad 1 + \\cot^2\\alpha = \\frac{1}{\\sin^2\\alpha} \\;(\\alpha \\ne k\\pi)$$",
      "**B. Giá trị lượng giác của các góc có liên quan đặc biệt:**",
      "• **Hai góc đối nhau ($\\alpha$ và $-\\alpha$):** $\\cos(-\\alpha) = \\cos\\alpha$; $\\sin(-\\alpha) = -\\sin\\alpha$; $\\tan(-\\alpha) = -\\tan\\alpha$; $\\cot(-\\alpha) = -\\cot\\alpha$.",
      "• **Hai góc bù nhau ($\\alpha$ và $\\pi - \\alpha$):** $\\sin(\\pi - \\alpha) = \\sin\\alpha$; $\\cos(\\pi - \\alpha) = -\\cos\\alpha$; $\\tan(\\pi - \\alpha) = -\\tan\\alpha$; $\\cot(\\pi - \\alpha) = -\\cot\\alpha$.",
      "• **Hai góc phụ nhau ($\\alpha$ và $\\frac{\\pi}{2} - \\alpha$):** $\\sin\\left(\\frac{\\pi}{2} - \\alpha\\right) = \\cos\\alpha$; $\\cos\\left(\\frac{\\pi}{2} - \\alpha\\right) = \\sin\\alpha$; $\\tan\\left(\\frac{\\pi}{2} - \\alpha\\right) = \\cot\\alpha$; $\\cot\\left(\\frac{\\pi}{2} - \\alpha\\right) = \\tan\\alpha$.",
      "• **Hai góc hơn kém $\\pi$ ($\\alpha$ và $\\pi + \\alpha$):** $\\sin(\\pi + \\alpha) = -\\sin\\alpha$; $\\cos(\\pi + \\alpha) = -\\cos\\alpha$; $\\tan(\\pi + \\alpha) = \\tan\\alpha$; $\\cot(\\pi + \\alpha) = \\cot\\alpha$.",
      "• **Hai góc hơn kém $\\frac{\\pi}{2}$ ($\\alpha$ và $\\frac{\\pi}{2} + \\alpha$):** $\\sin\\left(\\frac{\\pi}{2} + \\alpha\\right) = \\cos\\alpha$; $\\cos\\left(\\frac{\\pi}{2} + \\alpha\\right) = -\\sin\\alpha$; $\\tan\\left(\\frac{\\pi}{2} + \\alpha\\right) = -\\cot\\alpha$.",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK1-C1-B01",
    sectionType: "TIPS",
    title: "3. Bảng dấu 4 góc phần tư & Mẹo làm nhanh",
    orderIndex: 3,
    content: [
      "• **Góc phần tư I** ($0 < \\alpha < \\frac{\\pi}{2}$): $\\sin\\alpha > 0, \\cos\\alpha > 0, \\tan\\alpha > 0, \\cot\\alpha > 0$.",
      "• **Góc phần tư II** ($\\frac{\\pi}{2} < \\alpha < \\pi$): $\\sin\\alpha > 0$; $\\cos\\alpha, \\tan\\alpha, \\cot\\alpha < 0$.",
      "• **Góc phần tư III** ($\\pi < \\alpha < \\frac{3\\pi}{2}$): $\\tan\\alpha > 0, \\cot\\alpha > 0$; $\\sin\\alpha, \\cos\\alpha < 0$.",
      "• **Góc phần tư IV** ($\\frac{3\\pi}{2} < \\alpha < 2\\pi$): $\\cos\\alpha > 0$; $\\sin\\alpha, \\tan\\alpha, \\cot\\alpha < 0$.",
      "• **Mẹo nhớ:** 'Nhất cả — Nhì sin — Tam tan — Tứ cos' (chỉ các hàm dương tương ứng từng góc phần tư).",
    ].join("\n\n"),
  },

  {
    lessonCode: "T11-HK1-C1-B02",
    sectionType: "FORMULA_TABLE",
    title: "Tổng hợp đầy đủ 4 nhóm Công thức lượng giác (Cộng, Nhân đôi, Hạ bậc, Tích ↔ Tổng)",
    orderIndex: 2,
    tutorNote: "Cho học sinh dán bảng này vào bìa vở để dùng xuyên suốt Toán 11 và Giải tích 12.",
    content: [
      "**1. Công thức cộng:**",
      "$$\\sin(a \\pm b) = \\sin a\\cos b \\pm \\cos a\\sin b \\qquad \\cos(a \\pm b) = \\cos a\\cos b \\mp \\sin a\\sin b$$",
      "$$\\tan(a \\pm b) = \\frac{\\tan a \\pm \\tan b}{1 \\mp \\tan a\\tan b}$$",
      "**2. Công thức nhân đôi & nhân ba (mở rộng):**",
      "$$\\sin 2a = 2\\sin a\\cos a \\qquad \\cos 2a = \\cos^2 a - \\sin^2 a = 2\\cos^2 a - 1 = 1 - 2\\sin^2 a$$",
      "$$\\tan 2a = \\frac{2\\tan a}{1 - \\tan^2 a} \\qquad \\sin 3a = 3\\sin a - 4\\sin^3 a \\qquad \\cos 3a = 4\\cos^3 a - 3\\cos a$$",
      "**3. Công thức hạ bậc:**",
      "$$\\sin^2 a = \\frac{1 - \\cos 2a}{2} \\qquad \\cos^2 a = \\frac{1 + \\cos 2a}{2} \\qquad \\tan^2 a = \\frac{1 - \\cos 2a}{1 + \\cos 2a}$$",
      "**4. Công thức biến đổi tích thành tổng:**",
      "$$\\cos a\\cos b = \\frac{1}{2}[\\cos(a-b) + \\cos(a+b)] \\qquad \\sin a\\sin b = \\frac{1}{2}[\\cos(a-b) - \\cos(a+b)]$$",
      "$$\\sin a\\cos b = \\frac{1}{2}[\\sin(a-b) + \\sin(a+b)]$$",
      "**5. Công thức biến đổi tổng thành tích:**",
      "$$\\cos u + \\cos v = 2\\cos\\frac{u+v}{2}\\cos\\frac{u-v}{2} \\qquad \\cos u - \\cos v = -2\\sin\\frac{u+v}{2}\\sin\\frac{u-v}{2}$$",
      "$$\\sin u + \\sin v = 2\\sin\\frac{u+v}{2}\\cos\\frac{u-v}{2} \\qquad \\sin u - \\sin v = 2\\cos\\frac{u+v}{2}\\sin\\frac{u-v}{2}$$",
    ].join("\n\n"),
  },

  {
    lessonCode: "T11-HK1-C1-B03",
    sectionType: "THEORY",
    title: "1. Tính chất 4 hàm số lượng giác cơ bản (Định nghĩa, TXĐ, TGT, Chẵn lẻ, Chu kì)",
    orderIndex: 1,
    tutorNote: "Nhấn mạnh: chỉ có y = cos x là hàm số CHẴN; ba hàm y = sin x, y = tan x, y = cot x đều là hàm số LẺ.",
    content: [
      "• **$y = \\sin x$:** Tập xác định $D = \\mathbb{R}$; tập giá trị $T = [-1; 1]$; là **hàm số lẻ** (đồ thị đối xứng qua gốc tọa độ $O$); tuần hoàn với chu kì $T_0 = 2\\pi$. Đồng biến trên $\\left(-\\frac{\\pi}{2}+k2\\pi; \\frac{\\pi}{2}+k2\\pi\\right)$, nghịch biến trên $\\left(\\frac{\\pi}{2}+k2\\pi; \\frac{3\\pi}{2}+k2\\pi\\right)$.",
      "• **$y = \\cos x$:** Tập xác định $D = \\mathbb{R}$; tập giá trị $T = [-1; 1]$; là **hàm số chẵn** (đồ thị đối xứng qua trục tung $Oy$); tuần hoàn với chu kì $T_0 = 2\\pi$. Đồng biến trên $(-\\pi+k2\\pi; k2\\pi)$, nghịch biến trên $(k2\\pi; \\pi+k2\\pi)$.",
      "• **$y = \\tan x$:** Tập xác định $D = \\mathbb{R} \\setminus \\left\\{\\frac{\\pi}{2} + k\\pi \\mid k \\in \\mathbb{Z}\\right\\}$; tập giá trị $\\mathbb{R}$; là **hàm số lẻ**; tuần hoàn với chu kì $T_0 = \\pi$; **luôn đồng biến** trên mỗi khoảng $\\left(-\\frac{\\pi}{2}+k\\pi; \\frac{\\pi}{2}+k\\pi\\right)$.",
      "• **$y = \\cot x$:** Tập xác định $D = \\mathbb{R} \\setminus \\{k\\pi \\mid k \\in \\mathbb{Z}\\}$; tập giá trị $\\mathbb{R}$; là **hàm số lẻ**; tuần hoàn với chu kì $T_0 = \\pi$; **luôn nghịch biến** trên mỗi khoảng $(k\\pi; \\pi+k\\pi)$.",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK1-C1-B03",
    sectionType: "TIPS",
    title: "2. Mẹo tìm nhanh Chu kì & Giá trị lớn nhất / nhỏ nhất",
    orderIndex: 2,
    content: [
      "• **Chu kì hàm hợp:** Hàm $y = \\sin(ax+b)$ và $y = \\cos(ax+b)$ có chu kì $T = \\frac{2\\pi}{|a|}$. Hàm $y = \\tan(ax+b)$ và $y = \\cot(ax+b)$ có chu kì $T = \\frac{\\pi}{|a|}$.",
      "• **Đánh giá GTLN/GTNN cơ bản:** Xuất phát từ $-1 \\le \\sin u \\le 1$, $-1 \\le \\cos u \\le 1$ hoặc $0 \\le \\sin^2 u \\le 1$, $0 \\le |\\sin u| \\le 1$.",
      "• **Biểu thức bậc nhất theo $\\sin x, \\cos x$:** Với $y = a\\sin x + b\\cos x + c$, ta luôn có $-\\sqrt{a^2+b^2} + c \\le y \\le \\sqrt{a^2+b^2} + c$.",
    ].join("\n\n"),
  },

  {
    lessonCode: "T11-HK1-C1-B04",
    sectionType: "FORMULA_TABLE",
    title: "Bảng công thức nghiệm Phương trình lượng giác cơ bản & Trường hợp đặc biệt",
    orderIndex: 3,
    tutorNote: "Nhắc học sinh kiểm tra điều kiện |m| ≤ 1 trước khi giải sin x = m hoặc cos x = m.",
    content: [
      "**1. Công thức tổng quát ($k \\in \\mathbb{Z}$):**",
      "$$\\sin x = \\sin\\alpha \\Leftrightarrow \\left[\\begin{array}{l} x = \\alpha + k2\\pi \\\\ x = \\pi - \\alpha + k2\\pi \\end{array}\\right. \\qquad \\cos x = \\cos\\alpha \\Leftrightarrow \\left[\\begin{array}{l} x = \\alpha + k2\\pi \\\\ x = -\\alpha + k2\\pi \\end{array}\\right.$$",
      "$$\\tan x = \\tan\\alpha \\Leftrightarrow x = \\alpha + k\\pi \\qquad \\cot x = \\cot\\alpha \\Leftrightarrow x = \\alpha + k\\pi$$",
      "**2. Các trường hợp đặc biệt cần nhớ ngay:**",
      "• $\\sin x = 0 \\Leftrightarrow x = k\\pi$; $\\quad \\sin x = 1 \\Leftrightarrow x = \\frac{\\pi}{2} + k2\\pi$; $\\quad \\sin x = -1 \\Leftrightarrow x = -\\frac{\\pi}{2} + k2\\pi$.",
      "• $\\cos x = 0 \\Leftrightarrow x = \\frac{\\pi}{2} + k\\pi$; $\\quad \\cos x = 1 \\Leftrightarrow x = k2\\pi$; $\\quad \\cos x = -1 \\Leftrightarrow x = \\pi + k2\\pi$.",
      "• $\\tan x = 0 \\Leftrightarrow x = k\\pi$; $\\quad \\tan x = 1 \\Leftrightarrow x = \\frac{\\pi}{4} + k\\pi$; $\\quad \\cot x = 0 \\Leftrightarrow x = \\frac{\\pi}{2} + k\\pi$; $\\quad \\cot x = 1 \\Leftrightarrow x = \\frac{\\pi}{4} + k\\pi$.",
    ].join("\n\n"),
  },

  // ==================== CHƯƠNG II: DÃY SỐ, CẤP SỐ CỘNG & CẤP SỐ NHÂN ====================
  {
    lessonCode: "T11-HK1-C2-B05",
    sectionType: "THEORY",
    title: "1. Khái niệm Dãy số, Dãy tăng/giảm và Dãy bị chặn",
    orderIndex: 1,
    content: [
      "• **Định nghĩa:** Dãy số vô hạn $(u_n)$ là một hàm số xác định trên tập số nguyên dương $\\mathbb{N}^*$, mỗi $n \\in \\mathbb{N}^*$ ứng với một số thực $u_n = u(n)$.",
      "• **Các cách cho dãy số:** (1) Liệt kê các số hạng; (2) Cho bằng công thức số hạng tổng quát $u_n = f(n)$; (3) Cho bằng hệ thức truy hồi (biết $u_1$ và công thức tính $u_{n+1}$ theo $u_n$); (4) Diễn đạt bằng lời.",
      "• **Dãy số tăng / giảm:** $(u_n)$ tăng nếu $u_{n+1} > u_n$ ($\\forall n \\in \\mathbb{N}^*$); giảm nếu $u_{n+1} < u_n$ ($\\forall n \\in \\mathbb{N}^*$).",
      "• **Dãy số bị chặn:** Bị chặn trên nếu $\\exists M: u_n \\le M$; bị chặn dưới nếu $\\exists m: u_n \\ge m$; bị chặn nếu vừa bị chặn trên vừa bị chặn dưới ($m \\le u_n \\le M, \\forall n \\in \\mathbb{N}^*$).",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK1-C2-B05",
    sectionType: "TIPS",
    title: "2. Hai phương pháp chuẩn xét tính đơn điệu của dãy số",
    orderIndex: 2,
    content: [
      "• **Cách 1 (Xét hiệu):** Tính $H = u_{n+1} - u_n$. Nếu $H > 0 \\;(\\forall n \\ge 1)$ thì dãy tăng; nếu $H < 0$ thì dãy giảm. Dùng hiệu quả cho dãy đa thức, phân thức.",
      "• **Cách 2 (Xét thương — khi $u_n > 0$ với mọi $n$):** Tính $T = \\frac{u_{n+1}}{u_n}$. Nếu $T > 1$ thì dãy tăng; nếu $T < 1$ thì dãy giảm. Rất mạnh với dãy chứa lũy thừa $a^n$ hoặc giai thừa $n!$.",
    ].join("\n\n"),
  },

  {
    lessonCode: "T11-HK1-C2-B06",
    sectionType: "FORMULA_TABLE",
    title: "Bảng công thức cốt lõi Cấp số cộng (CSC)",
    orderIndex: 2,
    tutorNote: "Mọi bài toán tìm u₁ và d đều đưa về hệ phương trình bậc nhất hai ẩn.",
    content: [
      "• **Định nghĩa:** $(u_n)$ là CSC với công sai $d$ khi và chỉ khi $u_{n+1} = u_n + d$ ($\\forall n \\in \\mathbb{N}^*$).",
      "• **Số hạng tổng quát:** $$u_n = u_1 + (n - 1)d \\qquad (n \\ge 2)$$",
      "• **Tính chất 3 số hạng liên tiếp:** $a, b, c$ lập thành CSC $\\Leftrightarrow a + c = 2b$ (tổng quát: $u_k = \\frac{u_{k-1} + u_{k+1}}{2}$).",
      "• **Tổng $n$ số hạng đầu tiên:** $$S_n = \\frac{n(u_1 + u_n)}{2} = \\frac{n\\,[2u_1 + (n - 1)d]}{2}$$",
      "• **Tính chất nhanh:** $u_m - u_k = (m - k)d$; với 4 chỉ số $m + n = p + q$ thì $u_m + u_n = u_p + u_q$.",
    ].join("\n\n"),
  },

  {
    lessonCode: "T11-HK1-C2-B07",
    sectionType: "THEORY",
    title: "1. Khái niệm và Công thức trọng tâm Cấp số nhân (CSN)",
    orderIndex: 1,
    content: [
      "• **Định nghĩa:** $(u_n)$ là CSN với công bội $q$ khi và chỉ khi $u_{n+1} = u_n \\cdot q$ ($\\forall n \\in \\mathbb{N}^*$).",
      "• **Số hạng tổng quát:** $$u_n = u_1 \\cdot q^{n-1} \\qquad (n \\ge 2)$$",
      "• **Tính chất 3 số hạng liên tiếp:** $a, b, c$ lập thành CSN $\\Leftrightarrow b^2 = a \\cdot c$ (tổng quát: $u_k^2 = u_{k-1}\\cdot u_{k+1}$).",
      "• **Tổng $n$ số hạng đầu tiên:**",
      "$$S_n = \\begin{cases} n u_1 & \\text{nếu } q = 1 \\\\ u_1 \\cdot \\dfrac{1 - q^n}{1 - q} & \\text{nếu } q \\ne 1 \\end{cases}$$",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK1-C2-B07",
    sectionType: "DISTINCTION",
    title: "2. Bảng so sánh nhanh Cấp số cộng và Cấp số nhân",
    orderIndex: 2,
    content: [
      "• **Quy luật:** CSC cộng thêm hằng số $d$ ($u_{n+1} - u_n = d$); CSN nhân thêm hằng số $q$ ($\\frac{u_{n+1}}{u_n} = q$).",
      "• **Số hạng tổng quát:** CSC là hàm bậc nhất theo $n$ ($u_n = dn + (u_1 - d)$); CSN là hàm mũ theo $n$ ($u_n = u_1 q^{n-1}$).",
      "• **Trung bình:** Số hạng giữa là trung bình cộng (CSC: $u_k = \\frac{u_{k-1}+u_{k+1}}{2}$) vs trung bình nhân (CSN: $u_k^2 = u_{k-1}u_{k+1}$).",
      "• **Ứng dụng thực tế:** Lãi đơn → CSC; Lãi kép, tăng trưởng dân số, phân bào, giảm giá theo % → CSN.",
    ].join("\n\n"),
  },

  // ==================== CHƯƠNG III: CÁC SỐ ĐẶC TRƯNG ĐO XU THẾ TRUNG TÂM ====================
  {
    lessonCode: "T11-HK1-C3-B08",
    sectionType: "THEORY",
    title: "Mẫu số liệu ghép nhóm: Nhóm số liệu, Tần số & Giá trị đại diện",
    orderIndex: 1,
    content: [
      "• **Nhóm số liệu:** Thường viết dưới dạng nửa khoảng $[a_i; a_{i+1})$ gồm các giá trị $x$ thỏa mãn $a_i \\le x < a_{i+1}$. Độ dài nhóm là $a_{i+1} - a_i$.",
      "• **Giá trị đại diện của nhóm $[a_i; a_{i+1})$:** $$c_i = \\frac{a_i + a_{i+1}}{2}$$",
      "• **Tần số tích lũy:** Tần số tích lũy của nhóm $i$ là tổng tần số các nhóm từ nhóm $1$ đến nhóm $i$: $cf_i = m_1 + m_2 + \\dots + m_i$, với cỡ mẫu $n = m_1 + m_2 + \\dots + m_k$.",
      "• **Hiệu chỉnh nhóm rời rạc (số nguyên):** Nếu bảng cho dạng $a_i - b_i$ (VD: $10-19$, $20-29$), cần hiệu chỉnh thành $[a_i - 0{,}5; b_i + 0{,}5)$ (tức $[9{,}5; 19{,}5)$, $[19{,}5; 29{,}5)$) trước khi tính trung vị, tứ phân vị và mốt!",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK1-C3-B09",
    sectionType: "FORMULA_TABLE",
    title: "Trọn bộ 4 công thức đo xu thế trung tâm của mẫu số liệu ghép nhóm",
    orderIndex: 1,
    tutorNote: "Nhấn mạnh thứ tự làm bài: (1) Tính cỡ mẫu n → (2) Lập dòng tần số tích lũy → (3) Xác định đúng nhóm chứa Mₑ, Q₁, Q₃, Mₒ → (4) Thay công thức.",
    content: [
      "**1. Số trung bình cộng ($\\bar{x}$):**",
      "$$\\bar{x} = \\frac{m_1 c_1 + m_2 c_2 + \\dots + m_k c_k}{n}, \\qquad n = m_1 + m_2 + \\dots + m_k$$",
      "**2. Trung vị ($M_e = Q_2$):** Giả sử nhóm $[u_m; u_{m+1})$ là nhóm đầu tiên có tần số tích lũy $\\ge \\frac{n}{2}$:",
      "$$M_e = u_m + \\frac{\\dfrac{n}{2} - C}{n_m} \\cdot (u_{m+1} - u_m)$$",
      "trong đó $C = m_1 + \\dots + m_{m-1}$ là tần số tích lũy của nhóm liền trước, $n_m$ là tần số nhóm chứa trung vị.",
      "**3. Tứ phân vị ($Q_1, Q_2, Q_3$):**",
      "• $Q_1$ (nhóm đầu tiên có $cf \\ge \\frac{n}{4}$): $$Q_1 = u_p + \\frac{\\dfrac{n}{4} - C_p}{n_p} \\cdot (u_{p+1} - u_p)$$",
      "• $Q_2 = M_e$ (tương ứng $\\frac{n}{2}$).",
      "• $Q_3$ (nhóm đầu tiên có $cf \\ge \\frac{3n}{4}$): $$Q_3 = u_q + \\frac{\\dfrac{3n}{4} - C_q}{n_q} \\cdot (u_{q+1} - u_q)$$",
      "**4. Mốt ($M_o$):** Gọi $[u_m; u_{m+1})$ là nhóm có tần số lớn nhất $n_m$ (quy ước $n_0 = 0$ nếu $m=1$, $n_{k+1} = 0$ nếu $m=k$):",
      "$$M_o = u_m + \\frac{n_m - n_{m-1}}{(n_m - n_{m-1}) + (n_m - n_{m+1})} \\cdot (u_{m+1} - u_m)$$",
    ].join("\n\n"),
  },

  // ==================== CHƯƠNG IV: QUAN HỆ SONG SONG TRONG KHÔNG GIAN ====================
  {
    lessonCode: "T11-HK1-C4-B10",
    sectionType: "THEORY",
    title: "Các tính chất thừa nhận, Cách xác định mặt phẳng & Hình chóp/Tứ diện",
    orderIndex: 1,
    content: [
      "• **4 cách xác định một mặt phẳng:** (1) Qua 3 điểm không thẳng hàng; (2) Qua 1 đường thẳng và 1 điểm không thuộc nó; (3) Qua 2 đường thẳng cắt nhau; (4) Qua 2 đường thẳng song song.",
      "• **Giao tuyến hai mặt phẳng:** Nếu hai mặt phẳng phân biệt có một điểm chung thì chúng có một đường thẳng chung duy nhất chứa tất cả các điểm chung của chúng.",
      "• **Quy tắc tìm giao điểm $I = d \\cap (P)$:** Chọn mặt phẳng phụ $(Q) \\supset d$ sao cho dễ tìm giao tuyến $\\Delta = (P) \\cap (Q)$. Khi đó $I = d \\cap \\Delta$ (trong mặt phẳng $(Q)$).",
      "• **Chứng minh 3 điểm thẳng hàng:** Chứng minh 3 điểm đó cùng thuộc giao tuyến của hai mặt phẳng phân biệt $(P)$ và $(Q)$.",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK1-C4-B11",
    sectionType: "THEORY",
    title: "Vị trí tương đối của 2 đường thẳng & Định lí giao tuyến song song",
    orderIndex: 1,
    content: [
      "• **4 vị trí tương đối của $a, b$ trong không gian:** Đồng phẳng (trùng nhau, cắt nhau, song song) và **chéo nhau** (không cùng nằm trong bất kì mặt phẳng nào).",
      "• **Tính chất bắc cầu:** Hai đường thẳng phân biệt cùng song song với đường thẳng thứ ba thì song song với nhau.",
      "• **Định lí về giao tuyến của ba mặt phẳng (Định lí 2):** Nếu ba mặt phẳng đôi một cắt nhau theo ba giao tuyến phân biệt thì ba giao tuyến ấy hoặc đồng quy hoặc đôi một song song.",
      "• **Hệ quả giao tuyến song song (rất hay dùng thi):** Nếu hai mặt phẳng $(P)$ và $(Q)$ lần lượt chứa hai đường thẳng song song $a$ và $b$, và có điểm chung $S$, thì giao tuyến của $(P)$ và $(Q)$ là đường thẳng đi qua $S$ và song song với $a, b$.",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK1-C4-B12",
    sectionType: "THEORY",
    title: "Đường thẳng song song với mặt phẳng: Dấu hiệu & Tính chất",
    orderIndex: 1,
    content: [
      "• **Định nghĩa:** $d \\parallel (P) \\Leftrightarrow d \\cap (P) = \\emptyset$.",
      "• **Định lí 1 (Dấu hiệu chứng minh $d \\parallel (P)$):** Nếu $d \\not\\subset (P)$ và $d$ song song với một đường thẳng $d'$ nằm trong $(P)$ thì $d \\parallel (P)$.",
      "• **Định lí 2 (Tìm giao tuyến song song):** Nếu $d \\parallel (P)$ và mặt phẳng $(Q)$ chứa $d$ cắt $(P)$ theo giao tuyến $d'$ thì $d' \\parallel d$.",
      "• **Hệ quả:** Nếu hai mặt phẳng cắt nhau cùng song song với một đường thẳng $d$ thì giao tuyến của chúng cũng song song với $d$.",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK1-C4-B13",
    sectionType: "THEORY",
    title: "Hai mặt phẳng song song, Định lí Thales không gian & Hình lăng trụ",
    orderIndex: 1,
    content: [
      "• **Định lí 1 (Dấu hiệu chứng minh $(P) \\parallel (Q)$):** Nếu mặt phẳng $(P)$ chứa hai đường thẳng cắt nhau $a, b$ cùng song song với mặt phẳng $(Q)$ thì $(P) \\parallel (Q)$.",
      "• **Định lí 2 (Giao tuyến của mặt phẳng thứ ba):** Nếu $(P) \\parallel (Q)$ và mặt phẳng $(R)$ cắt $(P), (Q)$ theo hai giao tuyến $a, b$ thì $a \\parallel b$.",
      "• **Định lí Thales trong không gian:** Ba mặt phẳng đôi một song song chắn trên hai cát tuyến bất kì những đoạn thẳng tương ứng tỉ lệ: $\\frac{AB}{A'B'} = \\frac{BC}{B'C'} = \\frac{AC}{A'C'}$.",
      "• **Hình lăng trụ & Hình hộp:** Lăng trụ có hai đáy là hai đa giác bằng nhau nằm trên hai mặt phẳng song song, các mặt bên là hình bình hành, các cạnh bên song song và bằng nhau. Hình hộp là lăng trụ có đáy là hình bình hành (4 đường chéo cắt nhau tại trung điểm mỗi đường).",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK1-C4-B14",
    sectionType: "THEORY",
    title: "Phép chiếu song song & Hình biểu diễn của hình không gian",
    orderIndex: 1,
    content: [
      "• **Định nghĩa:** Cho mặt phẳng $(P)$ và đường thẳng $l$ cắt $(P)$. Phép chiếu song song lên $(P)$ theo phương $l$ biến mỗi điểm $M$ thành giao điểm $M'$ của đường thẳng qua $M$ song song $l$ với $(P)$.",
      "• **Các tính chất bất biến quan trọng:**",
      "  1. Biến đường thẳng thành đường thẳng (trừ đường song song phương chiếu biến thành 1 điểm); biến tia thành tia, đoạn thẳng thành đoạn thẳng.",
      "  2. Biến hai đường thẳng song song thành hai đường thẳng song song hoặc trùng nhau.",
      "  3. **Bảo toàn tỉ số độ dài** của hai đoạn thẳng cùng nằm trên một đường thẳng hoặc trên hai đường thẳng song song: $\\frac{A'B'}{C'D'} = \\frac{AB}{CD}$ (do đó trung điểm biến thành trung điểm, trọng tâm tam giác biến thành trọng tâm).",
      "• **Lưu ý:** Phép chiếu song song nói chung **KHÔNG** bảo toàn độ dài đoạn thẳng và **KHÔNG** bảo toàn số đo góc (hình vuông/chữ nhật/thoi thường được biểu diễn thành hình bình hành; đường tròn thành elip).",
    ].join("\n\n"),
  },

  // ==================== CHƯƠNG V: GIỚI HẠN & HÀM SỐ LIÊN TỤC ====================
  {
    lessonCode: "T11-HK1-C5-B15",
    sectionType: "FORMULA_TABLE",
    title: "Giới hạn dãy số cơ bản & Tổng cấp số nhân lùi vô hạn",
    orderIndex: 1,
    tutorNote: "Lưu ý sửa lỗi hay nhầm: lim q^n = +∞ khi q > 1 (nhiều tài liệu in nhầm |q| > 1; nếu q ≤ -1 thì dãy không có giới hạn!).",
    content: [
      "**1. Các giới hạn cơ bản cần thuộc:**",
      "$$\\lim \\frac{1}{n^k} = 0 \\; (k \\in \\mathbb{N}^*) \\qquad \\lim \\frac{c}{n^k} = 0 \\qquad \\lim c = c$$",
      "$$\\lim q^n = 0 \\;\\text{nếu } |q| < 1 \\qquad \\lim q^n = +\\infty \\;\\text{nếu } q > 1$$",
      "**2. Tổng cấp số nhân lùi vô hạn ($|q| < 1$):**",
      "$$S = u_1 + u_1 q + u_1 q^2 + \\dots = \\frac{u_1}{1 - q} \\qquad (|q| < 1)$$",
      "**3. Quy tắc tính nhanh giới hạn phân thức hữu tỉ $\\lim \\frac{P(n)}{Q(n)}$:** Chia cả tử và mẫu cho lũy thừa bậc cao nhất của $n$ ở mẫu.",
      "• Nếu $\\deg P < \\deg Q \\Rightarrow \\lim = 0$.",
      "• Nếu $\\deg P = \\deg Q \\Rightarrow \\lim = \\frac{a_m}{b_m}$ (tỉ số hệ số bậc cao nhất).",
      "• Nếu $\\deg P > \\deg Q \\Rightarrow \\lim = \\pm\\infty$ (xét dấu hệ số bậc cao nhất).",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK1-C5-B16",
    sectionType: "TIPS",
    title: "Các dạng vô định của Giới hạn hàm số & Chiến thuật khử nhanh",
    orderIndex: 2,
    content: [
      "• **Dạng $\\frac{0}{0}$ (đa thức):** Phân tích tử và mẫu chứa nhân tử $(x - x_0)$ bằng lược đồ Horner hoặc nghiệm phương trình bậc hai rồi rút gọn.",
      "• **Dạng $\\frac{0}{0}$ (chứa căn):** Nhân cả tử và mẫu với biểu thức liên hợp: $\\sqrt{A} - \\sqrt{B} = \\frac{A - B}{\\sqrt{A} + \\sqrt{B}}$, $\\sqrt[3]{A} - B = \\frac{A - B^3}{\\sqrt[3]{A^2} + B\\sqrt[3]{A} + B^2}$.",
      "• **Dạng $\\frac{\\infty}{\\infty}$ khi $x \\to \\pm\\infty$:** Chia tử và mẫu cho bậc cao nhất của $x$. **Bẫy kinh điển:** Khi đưa $x^2$ ra khỏi căn $\\sqrt{x^2} = |x|$ thì nếu $x \\to +\\infty$ viết $+x$, còn nếu $x \\to -\\infty$ BẮT BUỘC viết $-x$!",
      "• **Giới hạn một bên & điều kiện tồn tại:** $\\lim_{x \\to x_0} f(x) = L \\Leftrightarrow \\lim_{x \\to x_0^+} f(x) = \\lim_{x \\to x_0^-} f(x) = L$.",
    ].join("\n\n"),
  },
  {
    lessonCode: "T11-HK1-C5-B17",
    sectionType: "THEORY",
    title: "Hàm số liên tục tại một điểm, trên khoảng & Định lí giá trị trung gian",
    orderIndex: 1,
    content: [
      "• **Liên tục tại điểm $x_0$:** Hàm số $y = f(x)$ xác định trên khoảng $K$ chứa $x_0$ được gọi là liên tục tại $x_0$ nếu: $$\\lim_{x \\to x_0} f(x) = f(x_0)$$",
      "  Với hàm cho bởi nhiều công thức (hàm rẽ nhánh tại $x_0$), điều kiện cần và đủ là: $\\lim_{x \\to x_0^+} f(x) = \\lim_{x \\to x_0^-} f(x) = f(x_0)$.",
      "• **Tính liên tục của các hàm sơ cấp:** Hàm đa thức liên tục trên $\\mathbb{R}$; hàm phân thức hữu tỉ và hàm lượng giác liên tục trên từng khoảng của tập xác định của chúng.",
      "• **Ứng dụng chứng minh phương trình có nghiệm (Hệ quả Định lí giá trị trung gian):** Nếu hàm số $y = f(x)$ liên tục trên đoạn $[a; b]$ và $f(a)\\cdot f(b) < 0$ thì phương trình $f(x) = 0$ có ít nhất một nghiệm $c \\in (a; b)$.",
    ].join("\n\n"),
  },
];
