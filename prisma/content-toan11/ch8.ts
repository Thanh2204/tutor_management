import type { RichMathTypeSeed } from "./types";

export const CH8_MATH_TYPES: RichMathTypeSeed[] = [
  // BÀI 28: Biến cố hợp, biến cố giao, biến cố độc lập
  {
    lessonCode: "T11-HK2-C8-B28",
    code: "MT-B28-01",
    name: "Mô tả biến cố hợp, biến cố giao và xét tính xung khắc / độc lập",
    recognitionSigns: "Cho phép thử và 2 biến cố A, B, yêu cầu mô tả A ∪ B, AB, kiểm tra A, B có xung khắc hay độc lập không.",
    method: "A ∪ B là 'ít nhất một trong hai xảy ra'; AB là 'cả hai cùng xảy ra'; xung khắc ⇔ A ∩ B = ∅; độc lập ⇔ P(AB) = P(A)·P(B).",
    formulas: ["A \\cap B = \\emptyset \\iff A, B \\text{ xung khắc}", "P(AB) = P(A)P(B) \\iff A, B \\text{ độc lập}"],
    solvingSteps: [
      "Bước 1: Liệt kê các kết quả thuận lợi của A và B (hoặc tính P(A), P(B), P(AB)).",
      "Bước 2: Kiểm tra A ∩ B có rỗng không để kết luận xung khắc; kiểm tra P(AB) = P(A)P(B) để kết luận độc lập.",
    ],
    basicExample: {
      problem: "Gieo 1 con xúc xắc. A: 'ra số chẵn', B: 'ra số chia hết cho 3'. Xét tính độc lập của A và B.",
      solution: "$A = \\{2,4,6\\} \\Rightarrow P(A)=\\frac{1}{2}$; $B = \\{3,6\\} \\Rightarrow P(B)=\\frac{1}{3}$; $AB = \\{6\\} \\Rightarrow P(AB)=\\frac{1}{6} = P(A)\\cdot P(B)$. Vậy A và B ĐỘC LẬP.",
    },
    tips: "Nhớ kỹ: Xung khắc ≠ Độc lập! Hai biến cố có xác suất > 0 mà xung khắc thì CHẮC CHẮN KHÔNG độc lập.",
    commonMistakes: "Nhầm câu 'cả hai đều xảy ra' (biến cố giao AB) với 'ít nhất một xảy ra' (biến cố hợp A ∪ B).",
    difficultyScope: "Nhận biết – Thông hiểu",
  },

  // BÀI 29: Công thức cộng xác suất
  {
    lessonCode: "T11-HK2-C8-B29",
    code: "MT-B29-01",
    name: "Vận dụng công thức cộng xác suất (xung khắc và tổng quát)",
    recognitionSigns: "Cho P(A), P(B), P(AB) hoặc bài toán chọn học sinh giỏi ít nhất 1 trong 2 môn Toán/Anh, chọn thẻ chia hết cho 2 hoặc 3.",
    method: "Dùng P(A ∪ B) = P(A) + P(B) - P(AB); nếu A, B xung khắc thì P(AB) = 0.",
    formulas: ["P(A \\cup B) = P(A) + P(B) - P(AB)"],
    solvingSteps: [
      "Bước 1: Đặt tên hai biến cố thành phần A, B và xác định biến cố giao AB.",
      "Bước 2: Tính P(A), P(B), P(AB) rồi thay vào công thức cộng.",
    ],
    basicExample: {
      problem: "Chọn ngẫu nhiên 1 số từ 1 đến 30. Tính xác suất chọn được số chia hết cho 3 hoặc chia hết cho 5.",
      solution: "$P(A) = \\frac{10}{30}$, $P(B) = \\frac{6}{30}$, $P(AB) = \\frac{2}{30}$ (số 15, 30). Vậy $P(A \\cup B) = \\frac{10+6-2}{30} = \\frac{7}{15}$.",
    },
    tips: "Mẹo kiểm tra: Kết quả xác suất luôn nằm trong [0; 1]; nếu cộng ra > 1 là chắc chắn quên trừ P(AB)!",
    commonMistakes: "Cộng trực tiếp P(A) + P(B) mà quên trừ phần giao P(AB) khi A và B không xung khắc.",
    difficultyScope: "Nhận biết – Vận dụng",
  },

  // BÀI 30: Công thức nhân xác suất cho hai biến cố độc lập
  {
    lessonCode: "T11-HK2-C8-B30",
    code: "MT-B30-01",
    name: "Tính xác suất bằng quy tắc nhân độc lập kết hợp biến cố đối",
    recognitionSigns: "Hai hoặc nhiều người bắn bia, thi đỗ, mạch điện nối tiếp/song song, gieo đồng xu/xúc xắc độc lập nhiều lần.",
    method: "Biểu diễn biến cố cần tính qua phép giao/hợp của các biến cố độc lập A, B, Ā, B̄ rồi nhân xác suất; với 'ít nhất một' dùng biến cố đối 1 - P(Ā)P(B̄).",
    formulas: ["P(AB) = P(A)P(B)", "P(A \\cup B) = 1 - P(\\overline{A})P(\\overline{B})"],
    solvingSteps: [
      "Bước 1: Đặt biến cố độc lập cho từng đối tượng và tính xác suất đối P(Ā) = 1 - P(A).",
      "Bước 2: Chia các trường hợp xung khắc (VD: đúng 1 người trúng = AB̄ ∪ ĀB) hoặc dùng biến cố đối cho 'ít nhất 1'.",
      "Bước 3: Áp dụng quy tắc nhân rồi cộng các trường hợp.",
    ],
    basicExample: {
      problem: "Xác suất thi đỗ của An là $0,8$, của Bình là $0,75$ (độc lập). Tính xác suất để có đúng một bạn thi đỗ.",
      solution: "$P = P(A\\overline{B}) + P(\\overline{A}B) = 0,8\\cdot 0,25 + 0,2\\cdot 0,75 = 0,2 + 0,15 = 0,35$.",
    },
    tips: "Gặp cụm từ 'ít nhất một' trong bài độc lập → 100% dùng biến cố đối: 1 - (tích xác suất tất cả cùng KHÔNG xảy ra)!",
    commonMistakes: "Tính 'đúng 1 người trúng' chỉ tính P(AB̄) mà quên cộng thêm trường hợp P(ĀB).",
    difficultyScope: "Thông hiểu – Vận dụng cao",
  },
];
