import type { RichMathTypeSeed } from "./types";

export const CH7_MATH_TYPES: RichMathTypeSeed[] = [
  // BÀI 22: Hai đường thẳng vuông góc
  {
    lessonCode: "T11-HK2-C7-B22",
    code: "MT-B22-01",
    name: "Tính góc giữa hai đường thẳng chéo nhau trong không gian",
    recognitionSigns: "Cho hình lập phương, hình chóp đều, tứ diện đều yêu cầu tính góc (a, b) giữa hai đường thẳng chéo nhau.",
    method: "Từ một điểm O thích hợp (thường là 1 đỉnh của hình), dựng đường thẳng a' // a và b' // b để đưa về góc giữa hai đường cắt nhau; áp dụng định lí côsin và nhớ lấy góc nhọn ≤ 90°.",
    formulas: ["\\cos(a, b) = |\\cos(\\vec{u}, \\vec{v})|"],
    solvingSteps: [
      "Bước 1: Chọn đỉnh hoặc trung điểm thuận tiện để dựng đường song song với một trong hai đường thẳng.",
      "Bước 2: Tính độ dài 3 cạnh tam giác tạo thành và dùng định lí côsin.",
      "Bước 3: Nếu cos < 0 thì lấy góc bù (180° - góc tìm được) vì góc giữa 2 đường thẳng luôn ∈ [0°; 90°].",
    ],
    basicExample: {
      problem: "Cho hình lập phương $ABCD.A'B'C'D'$. Tính góc giữa hai đường thẳng $AC$ và $A'D$.",
      solution: "Ta có $A'D \\parallel B'C$ nên $(AC, A'D) = (AC, B'C)$. Vì $\\triangle AB'C$ có 3 cạnh đều là đường chéo các mặt vuông bằng nhau nên $\\triangle AB'C$ đều $\\Rightarrow (AC, B'C) = 60^\\circ$.",
    },
    tips: "Trong hình lập phương, hãy dịch chuyển cạnh về cùng một mặt hoặc dùng tam giác đều tạo bởi 3 đường chéo các mặt vuông!",
    commonMistakes: "Kết luận góc giữa hai đường thẳng bằng 120° (phải lấy 180° - 120° = 60°).",
    difficultyScope: "Thông hiểu – Vận dụng",
  },

  // BÀI 23: Đường thẳng vuông góc với mặt phẳng
  {
    lessonCode: "T11-HK2-C7-B23",
    code: "MT-B23-01",
    name: "Chứng minh đường thẳng vuông góc với mặt phẳng và vuông góc với đường thẳng",
    recognitionSigns: "Chứng minh d ⊥ (P) hoặc chứng minh hai đường thẳng vuông góc bằng cách chứng minh một đường vuông góc mặt phẳng chứa đường kia.",
    method: "Chỉ ra d vuông góc với hai đường thẳng cắt nhau a, b cùng nằm trong (P); từ d ⊥ (P) suy ra d ⊥ m với mọi m ⊂ (P).",
    formulas: ["\\begin{cases} d \\perp a,\\; d \\perp b \\\\ a, b \\subset (P),\\; a\\cap b = I \\end{cases} \\Rightarrow d \\perp (P)"],
    solvingSteps: [
      "Bước 1: Tìm 2 đường cắt nhau a, b nằm trong (P) mà d lần lượt vuông góc (thường một đường do giả thiết đường cao SA ⊥ đáy, một đường do đáy là hình vuông/chữ nhật/tam giác vuông).",
      "Bước 2: Kết luận d ⊥ (P) rồi suy ra d vuông góc với cạnh cần chứng minh nằm trong (P).",
    ],
    basicExample: {
      problem: "Cho hình chóp $S.ABCD$ đáy hình vuông $ABCD$, $SA \\perp (ABCD)$. Chứng minh $BD \\perp (SAC)$ và $BD \\perp SC$.",
      solution: "Ta có $BD \\perp AC$ (hai đường chéo hình vuông) và $BD \\perp SA$ (vì $SA \\perp (ABCD)$). Mà $AC \\cap SA = A$ trong $(SAC)$ nên $BD \\perp (SAC)$, suy ra $BD \\perp SC$.",
    },
    tips: "Kinh nghiệm vàng hình chóp có SA ⊥ đáy: Mọi đường thẳng nằm dưới đáy đều vuông góc với SA!",
    commonMistakes: "Quên nêu điều kiện 2 đường thẳng a, b cắt nhau cùng nằm trong mặt phẳng (P).",
    difficultyScope: "Nhận biết – Vận dụng",
  },

  // BÀI 24: Phép chiếu vuông góc. Góc giữa đường thẳng và mặt phẳng
  {
    lessonCode: "T11-HK2-C7-B24",
    code: "MT-B24-01",
    name: "Xác định và tính góc giữa đường thẳng và mặt phẳng",
    recognitionSigns: "Tính góc giữa cạnh bên (SB, SC, SD) với mặt đáy, hoặc giữa cạnh bên với một mặt bên.",
    method: "Áp dụng quy trình 3 bước: (1) Tìm giao điểm I = d ∩ (P); (2) Chọn A ∈ d và tìm hình chiếu vuông góc H của A lên (P); (3) Góc cần tìm là góc AIH (tính bằng tan = AH/IH hoặc sin = AH/AI).",
    formulas: ["\\tan\\varphi = \\frac{AH}{IH},\\qquad \\sin\\varphi = \\frac{AH}{AI}"],
    solvingSteps: [
      "Bước 1: Xác định giao điểm I = d ∩ (P).",
      "Bước 2: Tìm chân đường vuông góc H của điểm A ∈ d xuống (P).",
      "Bước 3: Xét tam giác vuông AIH tại H để tính góc AIH.",
    ],
    basicExample: {
      problem: "Cho hình chóp $S.ABC$ có $SA \\perp (ABC)$, $SA = a$, đáy vuông tại $B$ có $AB = a, BC = a\\sqrt{2}$. Tính góc giữa $SC$ và $(ABC)$.",
      solution: "Giao điểm là $C$, hình chiếu của $S$ lên $(ABC)$ là $A$, suy ra góc là $\\widehat{SCA}$. Ta có $AC = \\sqrt{a^2 + 2a^2} = a\\sqrt{3} \\Rightarrow \\tan\\widehat{SCA} = \\frac{SA}{AC} = \\frac{1}{\\sqrt{3}} \\Rightarrow \\widehat{SCA} = 30^\\circ$.",
    },
    tips: "Mẹo đọc nhanh 3 chữ cái của góc: [Điểm trên đường] – [Giao điểm] – [Chân đường cao] → VD: S – C – A = góc SCA!",
    commonMistakes: "Lấy nhầm góc tại đỉnh S (góc CSA) thay vì tại giao điểm C (góc SCA).",
    difficultyScope: "Thông hiểu – Vận dụng",
  },

  // BÀI 25: Hai mặt phẳng vuông góc
  {
    lessonCode: "T11-HK2-C7-B25",
    code: "MT-B25-01",
    name: "Xác định và tính góc phẳng nhị diện [P, d, Q] và góc giữa hai mặt phẳng",
    recognitionSigns: "Tính số đo góc phẳng nhị diện [S, BC, A] hoặc góc giữa mặt bên và mặt đáy của hình chóp.",
    method: "Từ chân đường cao H hạ HM vuông góc với giao tuyến d (M ∈ d), nối SM; khi đó góc phẳng nhị diện [S, d, H] chính là góc SMH.",
    formulas: ["\\tan\\widehat{SMH} = \\frac{SH}{HM}"],
    solvingSteps: [
      "Bước 1: Xác định giao tuyến d của hai mặt phẳng.",
      "Bước 2: Từ chân đường cao H, kẻ HM ⊥ d (M ∈ d) và nối SM (theo định lí 3 đường vuông góc thì SM ⊥ d).",
      "Bước 3: Tính góc SMH trong tam giác vuông SHM tại H.",
    ],
    basicExample: {
      problem: "Cho hình chóp đều $S.ABCD$ cạnh đáy $a$, chiều cao $SO = \\frac{a\\sqrt{3}}{2}$. Tính góc phẳng nhị diện $[S, CD, O]$.",
      solution: "Gọi $M$ là trung điểm $CD \\Rightarrow OM \\perp CD$ và $OM = \\frac{a}{2}$. Góc phẳng nhị diện là $\\widehat{SMO}$: $\\tan\\widehat{SMO} = \\frac{SO}{OM} = \\sqrt{3} \\Rightarrow \\widehat{SMO} = 60^\\circ$.",
    },
    tips: "Kỹ thuật 'Chân đường cao → Giao tuyến → Đỉnh': Từ chân đường cao H hạ vuông góc xuống cạnh giao tuyến tại M, nối lên đỉnh S là ra ngay góc SMH!",
    commonMistakes: "Quên phân biệt góc phẳng nhị diện (có thể là góc tù ∈ [0°; 180°]) với góc giữa hai mặt phẳng (luôn ∈ [0°; 90°]).",
    difficultyScope: "Thông hiểu – Vận dụng cao",
  },

  // BÀI 26: Khoảng cách
  {
    lessonCode: "T11-HK2-C7-B26",
    code: "MT-B26-01",
    name: "Tính khoảng cách từ một điểm đến mặt phẳng (quy tắc 3 nét & đổi điểm)",
    recognitionSigns: "Tính d(H, (SAB)) từ chân đường cao H hoặc d(M, (SAB)) từ điểm bất kỳ đến mặt bên hình chóp.",
    method: "Từ chân đường cao H kẻ 3 nét: (1) HM ⊥ AB, (2) nối SM, (3) HK ⊥ SM ⇒ d(H, (SAB)) = HK; với điểm M khác H dùng công thức tỉ số đổi điểm.",
    formulas: ["\\frac{1}{HK^2} = \\frac{1}{SH^2} + \\frac{1}{HM^2}", "\\frac{d(M, (P))}{d(H, (P))} = \\frac{MI}{HI}\\;(MH\\cap(P)=I)"],
    solvingSteps: [
      "Bước 1: Nếu điểm tính khoảng cách chưa phải chân đường cao H, nối MH cắt (P) tại I (hoặc dùng MH // (P)) để quy về d(H, (P)).",
      "Bước 2: Từ H áp dụng quy tắc 3 nét vẽ dựng đoạn HK ⊥ (SAB).",
      "Bước 3: Tính HK bằng 1/HK² = 1/SH² + 1/HM².",
    ],
    basicExample: {
      problem: "Cho hình chóp $S.ABC$ có $SA \\perp (ABC)$, $SA = a$, đáy vuông cân tại $B$ với $AB = BC = a$. Tính $d(A, (SBC))$.",
      solution: "Vì $AB \\perp BC$ nên điểm $M$ trùng $B$. Kẻ $AK \\perp SB$ thì $AK \\perp (SBC)$. $AK = \\frac{SA\\cdot AB}{\\sqrt{SA^2+AB^2}} = \\frac{a\\sqrt{2}}{2}$.",
    },
    tips: "Mẹo cực hay: Nếu đường thẳng đi qua M song song với mặt phẳng (P) thì d(M, (P)) = d(H, (P)) mà không cần tính tỉ số!",
    commonMistakes: "Hạ nhầm HM không vuông góc với cạnh đáy AB (chỉ nối trung điểm dù tam giác đáy không cân).",
    difficultyScope: "Vận dụng – Vận dụng cao",
  },
  {
    lessonCode: "T11-HK2-C7-B26",
    code: "MT-B26-02",
    name: "Tính khoảng cách giữa hai đường thẳng chéo nhau",
    recognitionSigns: "Tính d(a, b) giữa hai đường thẳng chéo nhau trong hình chóp hoặc lăng trụ.",
    method: "Cách 1: Dựng đoạn vuông góc chung khi a ⊥ (P) chứa b; Cách 2: Dựng mặt phẳng (P) chứa b và song song với a, khi đó d(a, b) = d(a, (P)) = d(A, (P)).",
    formulas: ["a \\parallel (P),\\; b \\subset (P) \\Rightarrow d(a, b) = d(a, (P))"],
    solvingSteps: [
      "Bước 1: Kiểm tra xem có mặt phẳng nào vuông góc với một đường và chứa đường kia không.",
      "Bước 2: Nếu không, dựng đường song song với a cắt b để tạo mặt phẳng (P) chứa b và song song a.",
      "Bước 3: Quy về bài toán tính khoảng cách từ chân đường cao đến (P).",
    ],
    basicExample: {
      problem: "Cho hình chóp $S.ABCD$ đáy hình vuông cạnh $a$, $SA \\perp (ABCD)$, $SA = a$. Tính $d(AD, SB)$.",
      solution: "Vì $AD \\parallel BC$ nên $AD \\parallel (SBC) \\Rightarrow d(AD, SB) = d(AD, (SBC)) = d(A, (SBC)) = \\frac{a\\sqrt{2}}{2}$.",
    },
    tips: "Trong hình chóp đáy hình vuông/chữ nhật/hình bình hành, cạnh đáy đối diện luôn song song sẵn với mặt bên đối diện!",
    commonMistakes: "Lấy độ dài đoạn nối hai trung điểm mà chưa chứng minh nó vuông góc với cả hai đường thẳng.",
    difficultyScope: "Vận dụng – Vận dụng cao",
  },

  // BÀI 27: Thể tích
  {
    lessonCode: "T11-HK2-C7-B27",
    code: "MT-B27-01",
    name: "Tính thể tích khối chóp, khối lăng trụ và khối chóp cụt đều",
    recognitionSigns: "Tính thể tích V của khối chóp S.ABC, S.ABCD, khối lăng trụ đứng/xiên, hoặc chóp cụt đều.",
    method: "Xác định diện tích đáy B và chiều cao h (thường tìm h nhờ góc giữa cạnh bên/mặt bên với đáy), rồi thay vào công thức thể tích.",
    formulas: ["V_{\\text{chóp}} = \\frac{1}{3}Bh", "V_{\\text{lăng trụ}} = Bh", "V_{\\text{chóp cụt}} = \\frac{1}{3}h(B + \\sqrt{BB'} + B')"],
    solvingSteps: [
      "Bước 1: Tính diện tích đáy B (tam giác đều a²√3/4, hình vuông a², hình thoi (1/2)d₁d₂).",
      "Bước 2: Xác định chân đường cao H và tính chiều cao h = SH.",
      "Bước 3: Thay vào công thức V (chú ý có hay không có 1/3).",
    ],
    basicExample: {
      problem: "Tính thể tích khối lăng trụ tam giác đều có cạnh đáy $a$ và cạnh bên $2a$.",
      solution: "Diện tích đáy $B = \\frac{a^2\\sqrt{3}}{4}$, chiều cao $h = 2a$. Vậy $V = B\\cdot h = \\frac{a^3\\sqrt{3}}{2}$.",
    },
    tips: "Với khối chóp có tỉ số thể tích (chóp tam giác S.A'B'C' trên S.ABC): dùng công thức Simson V'/V = (SA'/SA)·(SB'/SB)·(SC'/SC)!",
    commonMistakes: "Quên nhân 1/3 ở thể tích khối chóp hoặc nhầm diện tích tam giác đều thành a²√3/2.",
    difficultyScope: "Nhận biết – Vận dụng cao",
  },
];
