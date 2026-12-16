import type { RichMathTypeSeed } from "./types";

export const CH4_MATH_TYPES: RichMathTypeSeed[] = [
  // BÀI 10: Đường thẳng và mặt phẳng trong không gian
  {
    lessonCode: "T11-HK1-C4-B10",
    code: "MT-B10-01",
    name: "Tìm giao tuyến của hai mặt phẳng",
    recognitionSigns: "Cho hình chóp/tứ diện, yêu cầu tìm giao tuyến của hai mặt phẳng (P) và (Q).",
    method: "Tìm 2 điểm chung phân biệt của (P) và (Q); nối 2 điểm đó được giao tuyến cần tìm.",
    formulas: ["A, B \\in (P) \\cap (Q) \\Rightarrow (P) \\cap (Q) = AB"],
    solvingSteps: [
      "Bước 1: Tìm điểm chung thứ nhất dễ thấy (thường là đỉnh chung S hoặc điểm cho sẵn trên giao của 2 cạnh).",
      "Bước 2: Chọn 2 đường thẳng a ⊂ (P) và b ⊂ (Q) CÙNG NẰM TRONG MỘT MẶT PHẲNG thứ ba (thường là mặt đáy) để lấy giao điểm I = a ∩ b.",
      "Bước 3: Kết luận giao tuyến là đường thẳng đi qua 2 điểm chung vừa tìm.",
    ],
    basicExample: {
      problem: "Cho hình chóp $S.ABCD$ có đáy $ABCD$ là tứ giác có $AB$ cắt $CD$ tại $E$. Tìm giao tuyến của $(SAB)$ và $(SCD)$.",
      solution: "Ta có $S$ là điểm chung thứ nhất. Trong $(ABCD)$, $E = AB \\cap CD$ nên $E \\in (SAB) \\cap (SCD)$. Vậy $(SAB) \\cap (SCD) = SE$.",
    },
    tips: "Mẹo vàng: Luôn nhìn xuống MẶT ĐÁY trước để tìm cặp đường thẳng đồng phẳng cắt nhau!",
    commonMistakes: "Kéo dài hai đường thẳng chéo nhau (không cùng thuộc một mặt phẳng) rồi cho chúng cắt nhau.",
    difficultyScope: "Nhận biết – Vận dụng",
  },
  {
    lessonCode: "T11-HK1-C4-B10",
    code: "MT-B10-02",
    name: "Tìm giao điểm của đường thẳng và mặt phẳng",
    recognitionSigns: "Yêu cầu tìm giao điểm của đường thẳng d với mặt phẳng (P) trong hình chóp hoặc tứ diện.",
    method: "Chọn mặt phẳng phụ (Q) chứa d sao cho dễ tìm giao tuyến Δ = (P) ∩ (Q); khi đó giao điểm cần tìm là I = d ∩ Δ.",
    formulas: ["d \\subset (Q),\\; \\Delta = (P)\\cap(Q) \\Rightarrow d\\cap(P) = d\\cap\\Delta"],
    solvingSteps: [
      "Bước 1: Kiểm tra xem trong (P) đã có sẵn đường thẳng nào đồng phẳng và cắt d chưa. Nếu có thì đó chính là giao điểm.",
      "Bước 2: Nếu chưa có, chọn mặt phẳng phụ (Q) chứa d (ưu tiên mặt phẳng chứa cạnh bên hoặc đi qua đỉnh S).",
      "Bước 3: Tìm giao tuyến Δ = (P) ∩ (Q), rồi trong (Q) lấy giao điểm I = d ∩ Δ.",
    ],
    basicExample: {
      problem: "Cho tứ diện $ABCD$. Lấy $M \\in AB, N \\in AC$ sao cho $MN$ không song song $BC$, và $P$ thuộc miền trong $\\triangle BCD$. Tìm $MN \\cap (BCD)$.",
      solution: "Chọn mặt phụ $(ABC)$ chứa $MN$. Giao tuyến $(ABC) \\cap (BCD) = BC$. Trong $(ABC)$, gọi $I = MN \\cap BC \\Rightarrow I = MN \\cap (BCD)$.",
    },
    tips: "Quy tắc chọn mặt phẳng phụ (Q) chứa d: nếu d là cạnh nối từ đỉnh S hoặc đi qua 2 điểm trên 2 cạnh xuất phát từ S, hãy chọn mặt phẳng chứa đỉnh S!",
    commonMistakes: "Lấy giao điểm của d với một đường nằm ngoài mặt phẳng (P).",
    difficultyScope: "Thông hiểu – Vận dụng",
  },
  {
    lessonCode: "T11-HK1-C4-B10",
    code: "MT-B10-03",
    name: "Chứng minh ba điểm thẳng hàng và ba đường thẳng đồng quy",
    recognitionSigns: "Yêu cầu chứng minh 3 điểm I, J, K thẳng hàng hoặc 3 đường thẳng d₁, d₂, d₃ đồng quy.",
    method: "Chứng minh 3 điểm cùng thuộc giao tuyến của hai mặt phẳng phân biệt (P) và (Q); để chứng minh 3 đường đồng quy, lấy giao điểm 2 đường rồi chứng minh nằm trên đường thứ 3.",
    formulas: ["I, J, K \\in (P) \\cap (Q) \\Rightarrow I, J, K \\text{ thẳng hàng}"],
    solvingSteps: [
      "Bước 1: Chỉ ra hai mặt phẳng phân biệt (P) và (Q) mà cả 3 điểm I, J, K đều thuộc.",
      "Bước 2: Kết luận 3 điểm cùng nằm trên giao tuyến (P) ∩ (Q) nên thẳng hàng.",
    ],
    basicExample: {
      problem: "Cho hình chóp $S.ABCD$, mặt phẳng $(P)$ cắt $SA, SB, SC, SD$ tại $A', B', C', D'$. Gọi $E = AB \\cap CD$, $F = A'B' \\cap C'D'$. Chứng minh $S, E, F$ thẳng hàng.",
      solution: "Cả $S, E, F$ đều thuộc hai mặt phẳng phân biệt $(SAB)$ và $(SCD)$ nên chúng cùng nằm trên giao tuyến $SE$, suy ra thẳng hàng.",
    },
    tips: "Muốn tìm 2 mặt phẳng (P) và (Q), hãy xem mỗi điểm là giao của cặp đường thẳng nào rồi gom các đường thẳng vào 2 mặt phẳng tương ứng.",
    commonMistakes: "Quên khẳng định hai mặt phẳng (P) và (Q) phân biệt.",
    difficultyScope: "Vận dụng – Vận dụng cao",
  },

  // BÀI 11: Hai đường thẳng song song
  {
    lessonCode: "T11-HK1-C4-B11",
    code: "MT-B11-01",
    name: "Chứng minh hai đường thẳng song song và tìm giao tuyến bằng định lí giao tuyến song song",
    recognitionSigns: "Hai mặt phẳng (P) và (Q) có 1 điểm chung S và lần lượt chứa hai đường thẳng song song a // b.",
    method: "Áp dụng định lí: giao tuyến của (P) và (Q) là đường thẳng đi qua điểm chung S và song song với cả a và b.",
    formulas: ["S \\in (P)\\cap(Q),\\; a\\subset(P),\\; b\\subset(Q),\\; a\\parallel b \\Rightarrow (P)\\cap(Q) = Sx \\parallel a \\parallel b"],
    solvingSteps: [
      "Bước 1: Chỉ ra 1 điểm chung S của hai mặt phẳng (P) và (Q).",
      "Bước 2: Chỉ ra hai đường thẳng a ⊂ (P), b ⊂ (Q) sao cho a // b.",
      "Bước 3: Kết luận giao tuyến là đường thẳng qua S song song với a và b.",
    ],
    basicExample: {
      problem: "Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành. Tìm giao tuyến của $(SAB)$ và $(SCD)$.",
      solution: "Ta có $S \\in (SAB)\\cap(SCD)$, $AB \\subset (SAB)$, $CD \\subset (SCD)$ và $AB \\parallel CD$. Vậy giao tuyến là đường thẳng $Sx$ đi qua $S$ và song song với $AB, CD$.",
    },
    tips: "Trong hình chóp đáy hình bình hành hoặc hình thang, 90% bài tìm giao tuyến giữa 2 mặt bên đối diện dùng định lí giao tuyến song song!",
    commonMistakes: "Cố gắng kéo dài AB và CD cắt nhau dù đáy là hình bình hành (AB // CD không cắt nhau).",
    difficultyScope: "Nhận biết – Vận dụng",
  },

  // BÀI 12: Đường thẳng và mặt phẳng song song
  {
    lessonCode: "T11-HK1-C4-B12",
    code: "MT-B12-01",
    name: "Chứng minh đường thẳng song song với mặt phẳng",
    recognitionSigns: "Yêu cầu chứng minh d // (P) trong hình chóp, lăng trụ, tứ diện.",
    method: "Tìm một đường thẳng d' nằm trong (P) sao cho d // d' (thường dùng đường trung bình, định lí Thales hoặc hình bình hành) và khẳng định d ⊄ (P).",
    formulas: ["\\begin{cases} d \\not\\subset (P) \\\\ d' \\subset (P) \\\\ d \\parallel d' \\end{cases} \\Rightarrow d \\parallel (P)"],
    solvingSteps: [
      "Bước 1: Dùng đường trung bình / Thales / trọng tâm để tìm d' ⊂ (P) thỏa mãn d // d'.",
      "Bước 2: Kiểm tra và ghi rõ đủ 3 ý: d ⊄ (P), d' ⊂ (P), d // d'.",
      "Bước 3: Kết luận d // (P).",
    ],
    basicExample: {
      problem: "Cho tứ diện $ABCD$ có $G_1, G_2$ là trọng tâm $\\triangle ABC, \\triangle ABD$. Chứng minh $G_1G_2 \\parallel (BCD)$.",
      solution: "Gọi $M$ là trung điểm $AB$. Trong $\\triangle MCD$ có $\\frac{MG_1}{MC} = \\frac{MG_2}{MD} = \\frac{1}{3} \\Rightarrow G_1G_2 \\parallel CD$. Vì $G_1G_2 \\not\\subset (BCD)$ và $CD \\subset (BCD)$ nên $G_1G_2 \\parallel (BCD)$.",
    },
    tips: "Gặp bài có 2 trọng tâm G₁, G₂ của hai mặt chung cạnh → gọi ngay trung điểm M của cạnh chung để dùng định lí Thales tỉ số 1/3!",
    commonMistakes: "Thiếu dòng d ⊄ (P) khi trình bày tự luận dẫn đến bị trừ điểm.",
    difficultyScope: "Nhận biết – Vận dụng",
  },

  // BÀI 13: Hai mặt phẳng song song
  {
    lessonCode: "T11-HK1-C4-B13",
    code: "MT-B13-01",
    name: "Chứng minh hai mặt phẳng song song và vận dụng định lí Thales trong không gian",
    recognitionSigns: "Yêu cầu chứng minh (P) // (Q), tìm thiết diện song song với mặt phẳng, hoặc tính tỉ số đoạn thẳng trên cát tuyến.",
    method: "Chứng minh trong (P) có 2 đường thẳng cắt nhau a, b cùng song song với (Q).",
    formulas: ["a, b \\subset (P),\\; a \\cap b = I,\\; a \\parallel (Q),\\; b \\parallel (Q) \\Rightarrow (P) \\parallel (Q)"],
    solvingSteps: [
      "Bước 1: Chọn 2 đường thẳng cắt nhau a, b trong mặt phẳng (P).",
      "Bước 2: Chứng minh lần lượt a // (Q) và b // (Q).",
      "Bước 3: Kết luận (P) // (Q) và suy ra giao tuyến song song nếu có mặt phẳng thứ ba cắt cả hai.",
    ],
    basicExample: {
      problem: "Cho hình chóp $S.ABCD$ đáy hình bình hành, $M, N, P$ lần lượt là trung điểm $SA, SB, SC$. Chứng minh $(MNP) \\parallel (ABCD)$.",
      solution: "$MN \\parallel AB \\Rightarrow MN \\parallel (ABCD)$; $NP \\parallel BC \\Rightarrow NP \\parallel (ABCD)$. Mà $MN \\cap NP = N$ cùng nằm trong $(MNP)$ nên $(MNP) \\parallel (ABCD)$.",
    },
    tips: "Hệ quả cực mạnh: Muốn chứng minh đường d // (Q) ở bài nâng cao, đôi khi chỉ cần gắn d vào một mặt phẳng (P) // (Q)!",
    commonMistakes: "Chọn 2 đường thẳng trong (P) song song nhau thay vì cắt nhau.",
    difficultyScope: "Thông hiểu – Vận dụng cao",
  },

  // BÀI 14: Phép chiếu song song
  {
    lessonCode: "T11-HK1-C4-B14",
    code: "MT-B14-01",
    name: "Xác định hình chiếu song song và vận dụng tính chất bảo toàn tỉ số",
    recognitionSigns: "Hỏi hình chiếu song song của hình vuông, hình thoi, đường tròn, trung điểm hoặc tỉ số độ dài trên hai đoạn thẳng song song.",
    method: "Vận dụng các tính chất bất biến: bảo toàn thẳng hàng, thứ tự, song song, trung điểm và tỉ số đoạn thẳng cùng phương; không bảo toàn góc vuông và độ dài.",
    formulas: ["\\frac{A'B'}{C'D'} = \\frac{AB}{CD} \\quad (AB \\parallel CD)"],
    solvingSteps: [
      "Bước 1: Xác định mặt phẳng chiếu (P) và phương chiếu l.",
      "Bước 2: Dựng ảnh của các đỉnh theo đường thẳng song song với l.",
      "Bước 3: Vận dụng tính chất bảo toàn trung điểm/tỉ số để suy ra hình chiếu.",
    ],
    basicExample: {
      problem: "Hình chiếu song song của một hình vuông (không song song phương chiếu) có thể là hình gì?",
      solution: "Vì phép chiếu song song bảo toàn tính song song nhưng không bảo toàn góc vuông và độ dài cạnh nên hình chiếu của hình vuông là một **hình bình hành** (trường hợp đặc biệt có thể là hình chữ nhật, hình thoi, hình vuông hoặc đoạn thẳng).",
    },
    tips: "Nhớ: Phép chiếu song song GIỮ NGUYÊN song song & tỉ số cùng phương, KHÔNG GIỮ NGUYÊN góc vuông!",
    commonMistakes: "Nghĩ hình chiếu song song của hình vuông luôn là hình vuông hoặc hình chữ nhật.",
    difficultyScope: "Nhận biết – Thông hiểu",
  },
];
