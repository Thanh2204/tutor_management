import type { RichMathTypeSeed } from "./types";

export const CH3_MATH_TYPES: RichMathTypeSeed[] = [
  // BÀI 8: Mẫu số liệu ghép nhóm
  {
    lessonCode: "T11-HK1-C3-B08",
    code: "MT-B08-01",
    name: "Lập bảng tần số ghép nhóm, tìm giá trị đại diện và tần số tích lũy",
    recognitionSigns: "Cho dãy số liệu rời rạc hoặc bảng ghép nhóm, yêu cầu chia nhóm $[a_i; a_{i+1})$, tính giá trị đại diện $c_i$ và tần số tích lũy $cf_i$.",
    method: "Đếm số phần tử thỏa mãn $a_i \\le x < a_{i+1}$ cho mỗi nhóm; tính $c_i = \\frac{a_i + a_{i+1}}{2}$ và cộng dồn tần số để ra tần số tích lũy.",
    formulas: ["c_i = \\frac{a_i + a_{i+1}}{2}", "cf_k = m_1 + m_2 + \\dots + m_k"],
    solvingSteps: [
      "Bước 1: Kiểm tra độ dài mỗi nhóm $L = a_{i+1} - a_i$ và tính giá trị đại diện $c_i$.",
      "Bước 2: Đếm cẩn thận từng giá trị (chú ý đầu mút trái lấy '[', đầu mút phải không lấy ')').",
      "Bước 3: Cộng tổng các tần số để đối chiếu bằng đúng cỡ mẫu n.",
    ],
    basicExample: {
      problem: "Cho nhóm $[20; 30)$ có tần số $8$ và nhóm $[30; 40)$ có tần số $12$. Tìm giá trị đại diện và tần số tích lũy đến hết nhóm thứ 2.",
      solution: "Giá trị đại diện: $c_1 = 25$, $c_2 = 35$. Tần số tích lũy đến hết nhóm 2 là $8 + 12 = 20$.",
    },
    tips: "Nếu bảng ghép nhóm cho dạng rời rạc kiểu [10; 19], [20; 29] thì hiệu chỉnh lại thành [9,5; 19,5), [19,5; 29,5) trước khi tính trung vị và mốt!",
    commonMistakes: "Đếm nhầm phần tử nằm đúng biên $a_{i+1}$ vào cả hai nhóm liên tiếp.",
    difficultyScope: "Nhận biết – Thông hiểu",
  },
  // BÀI 9: Các số đặc trưng đo xu thế trung tâm
  {
    lessonCode: "T11-HK1-C3-B09",
    code: "MT-B09-01",
    name: "Tính số trung bình cộng của mẫu số liệu ghép nhóm",
    recognitionSigns: "Cho bảng tần số ghép nhóm yêu cầu tính số trung bình x̄ (hoặc so sánh mức trung bình của hai tập dữ liệu).",
    method: "Tính giá trị đại diện $c_i$ của từng nhóm rồi lấy tổng Σ($m_i$ · $c_i$) chia cho tổng tần số n.",
    formulas: ["\\bar{x} = \\frac{m_1c_1 + m_2c_2 + \\dots + m_kc_k}{n}"],
    solvingSteps: [
      "Bước 1: Tính giá trị đại diện $c_i = \\frac{u_i + u_{i+1}}{2}$ cho từng nhóm.",
      "Bước 2: Tính tổng n = Σ$m_i$ và tổng tích Σ$m_i$ $c_i$.",
      "Bước 3: Chia ra x̄ và làm tròn theo yêu cầu đề bài.",
    ],
    basicExample: {
      problem: "Bảng thời gian đọc sách (phút): $[0; 20)$: 4 HS; $[20; 40)$: 10 HS; $[40; 60)$: 6 HS. Tính thời gian trung bình.",
      solution: "Giá trị đại diện: $10, 30, 50$; $n = 20$. $\\bar{x} = \\frac{4\\cdot 10 + 10\\cdot 30 + 6\\cdot 50}{20} = \\frac{640}{20} = 32$ phút.",
    },
    tips: "Bấm nhanh bằng chế độ Thống kê (MENU 6 → 1 → bật Frequency) trên Casio fx-580VN X: nhập cột X là $c_i$, cột Freq là $m_i$!",
    commonMistakes: "Lấy đầu mút trái $u_i$ thay vì giá trị đại diện $c_i$ để nhân với tần số.",
    difficultyScope: "Nhận biết – Thông hiểu",
  },
  {
    lessonCode: "T11-HK1-C3-B09",
    code: "MT-B09-02",
    name: "Tính trung vị (Mₑ) và tứ phân vị (Q₁, Q₂, Q₃) của mẫu số liệu ghép nhóm",
    recognitionSigns: "Yêu cầu tìm trung vị $M_e$, tứ phân vị $Q_1$, $Q_2$, $Q_3$ hoặc tìm ngưỡng phân loại top 25% / 50% / 75% của bảng ghép nhóm.",
    method: "Xác định nhóm chứa $Q_k$ nhờ cột tần số tích lũy (với $Q_1$ dùng n/4, $Q_2$ = $M_e$ dùng n/2, $Q_3$ dùng 3n/4) rồi áp dụng công thức nội suy tuyến tính.",
    formulas: ["Q_1 = u_p + \\frac{\\frac{n}{4} - C}{n_p}(u_{p+1} - u_p)", "M_e = Q_2 = u_m + \\frac{\\frac{n}{2} - C}{n_m}(u_{m+1} - u_m)", "Q_3 = u_q + \\frac{\\frac{3n}{4} - C}{n_q}(u_{q+1} - u_q)"],
    solvingSteps: [
      "Bước 1: Tính tổng cỡ mẫu n và lập hàng tần số tích lũy.",
      "Bước 2: Tính ngưỡng k·n/4 (k = 1, 2, 3) và chọn nhóm đầu tiên có tần số tích lũy ≥ ngưỡng đó.",
      "Bước 3: Xác định $u_m$ (đầu mút trái), $n_m$ (tần số nhóm đó), C (tần số tích lũy của nhóm LIỀN TRƯỚC) và thay vào công thức.",
    ],
    basicExample: {
      problem: "Với bảng số liệu 40 HS ($[150;155)$: 5; $[155;160)$: 12; $[160;165)$: 15; $[165;170)$: 8), tính $Q_1$ và $Q_3$.",
      solution: "$\\frac{n}{4} = 10$ thuộc nhóm $[155;160)$ ($C=5, n_p=12$) $\\Rightarrow Q_1 = 155 + \\frac{10-5}{12}\\cdot 5 \\approx 157,08$. $\\frac{3n}{4} = 30$ thuộc nhóm $[160;165)$ ($C=17, n_q=15$) $\\Rightarrow Q_3 = 160 + \\frac{30-17}{15}\\cdot 5 \\approx 164,33$.",
    },
    tips: "Mẹo kiểm tra không bao giờ sai: Giá trị $Q_1$, $M_e$, $Q_3$ tính ra BẮT BUỘC phải nằm lọt trong khoảng [$u_m$; $u_{m+1}$] của chính nhóm chứa nó!",
    commonMistakes: "Lấy C là tần số tích lũy của chính nhóm chứa trung vị dẫn đến tử số bị âm.",
    difficultyScope: "Thông hiểu – Vận dụng",
  },
  {
    lessonCode: "T11-HK1-C3-B09",
    code: "MT-B09-03",
    name: "Tính Mốt (Mₒ) của mẫu số liệu ghép nhóm và ý nghĩa thực tiễn",
    recognitionSigns: "Yêu cầu tìm mốt $M_o$ (giá trị phổ biến nhất) từ bảng phân bố tần số ghép nhóm.",
    method: "Tìm nhóm có tần số lớn nhất (nhóm chứa mốt) rồi áp dụng công thức $M_o$ dựa trên tần số nhóm liền trước và liền sau.",
    formulas: ["M_o = u_m + \\frac{n_m - n_{m-1}}{(n_m - n_{m-1}) + (n_m - n_{m+1})}(u_{m+1} - u_m)"],
    solvingSteps: [
      "Bước 1: Tìm nhóm có tần số $n_m$ lớn nhất.",
      "Bước 2: Đọc $n_{m-1}$ (nếu nhóm đầu thì $n_{m-1}$ = 0) và $n_{m+1}$ (nếu nhóm cuối thì $n_{m+1}$ = 0).",
      "Bước 3: Thay vào công thức tính $M_o$.",
    ],
    basicExample: {
      problem: "Tìm mốt của bảng: $[0; 10)$: 3; $[10; 20)$: 14; $[20; 30)$: 9; $[30; 40)$: 4.",
      solution: "Nhóm chứa mốt là $[10; 20)$ ($n_m = 14, n_{m-1} = 3, n_{m+1} = 9$). $M_o = 10 + \\frac{14-3}{(14-3)+(14-9)}\\cdot 10 = 10 + \\frac{11}{16}\\cdot 10 = 16,875$.",
    },
    tips: "Mốt luôn lệch về phía nhóm hàng xóm có tần số lớn hơn (ở ví dụ trên 9 > 3 nên $M_o$ = 16,875 lệch về phía 20).",
    commonMistakes: "Quên quy ước $n_{m-1}$ = 0 khi nhóm chứa mốt là nhóm đầu tiên (hoặc $n_{m+1}$ = 0 khi là nhóm cuối).",
    difficultyScope: "Thông hiểu – Vận dụng",
  },
];
