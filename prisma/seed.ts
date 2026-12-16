import { PrismaClient } from "@prisma/client";
import { TOAN_11_KNTT_CURRICULUM } from "./seed-data/curriculum";

const prisma = new PrismaClient();

async function main() {
  console.log("Bắt đầu khởi tạo dữ liệu AI Math Tutor — Toán 11 KNTT...");

  // 1. Tài khoản gia sư duy nhất (không có tài khoản học sinh)
  await prisma.user.upsert({
    where: { email: "gia.su@mathtutor11.vn" },
    update: {},
    create: {
      email: "gia.su@mathtutor11.vn",
      fullName: "Nguyễn Ngọc Mai",
      displayName: "cô Mai",
      schoolYear: "2025–2026",
      role: "TUTOR",
    },
  });

  // 2. Chương trình Toán 11 - Kết nối tri thức với cuộc sống
  const course = await prisma.course.upsert({
    where: { code: "TOAN-11-KNTT" },
    update: {},
    create: {
      code: "TOAN-11-KNTT",
      name: "Toán 11",
      textbook: "Kết nối tri thức với cuộc sống",
      grade: 11,
      description:
        "Chương trình chính thức Toán lớp 11 (Tập 1 & Tập 2) theo SGK Kết nối tri thức với cuộc sống của Bộ GD&ĐT, kèm 3 chuyên đề học tập.",
    },
  });

  const lessonMap = new Map<string, string>();
  const chapterMap = new Map<string, string>();

  for (const sem of TOAN_11_KNTT_CURRICULUM) {
    const semester = await prisma.semester.upsert({
      where: { code: sem.code },
      update: {
        name: sem.name,
        volumeName: sem.volumeName,
        subtitle: sem.subtitle,
        orderIndex: sem.orderIndex,
      },
      create: {
        courseId: course.id,
        code: sem.code,
        name: sem.name,
        volumeName: sem.volumeName,
        subtitle: sem.subtitle,
        orderIndex: sem.orderIndex,
      },
    });

    for (let cIdx = 0; cIdx < sem.chapters.length; cIdx++) {
      const ch = sem.chapters[cIdx];
      const chapter = await prisma.chapter.upsert({
        where: { code: ch.code },
        update: {
          romanNumber: ch.romanNumber,
          title: ch.title,
          description: ch.description,
          isOfficial: ch.isOfficial,
          category: ch.category,
          orderIndex: cIdx + 1,
        },
        create: {
          semesterId: semester.id,
          code: ch.code,
          romanNumber: ch.romanNumber,
          title: ch.title,
          description: ch.description,
          isOfficial: ch.isOfficial,
          category: ch.category,
          orderIndex: cIdx + 1,
        },
      });
      chapterMap.set(ch.code, chapter.id);

      for (let lIdx = 0; lIdx < ch.lessons.length; lIdx++) {
        const ls = ch.lessons[lIdx];
        const lesson = await prisma.lesson.upsert({
          where: { code: ls.code },
          update: {
            lessonNumber: ls.lessonNumber,
            title: ls.title,
            summary: ls.summary,
            isOfficial: ls.isOfficial,
            lessonKind: ls.lessonKind,
            status: ls.status,
            estimatedPeriods: ls.estimatedPeriods,
            orderIndex: lIdx + 1,
            objectives: JSON.stringify(ls.objectives),
            keyKnowledge: JSON.stringify(ls.keyKnowledge),
            importantFormulas: JSON.stringify(ls.importantFormulas),
            commonMistakes: JSON.stringify(ls.commonMistakes),
            prerequisites: JSON.stringify(ls.prerequisites),
            relatedLessons: JSON.stringify(ls.relatedLessons),
            tutorNotes: ls.tutorNotes,
          },
          create: {
            chapterId: chapter.id,
            code: ls.code,
            lessonNumber: ls.lessonNumber,
            title: ls.title,
            summary: ls.summary,
            isOfficial: ls.isOfficial,
            lessonKind: ls.lessonKind,
            status: ls.status,
            estimatedPeriods: ls.estimatedPeriods,
            orderIndex: lIdx + 1,
            objectives: JSON.stringify(ls.objectives),
            keyKnowledge: JSON.stringify(ls.keyKnowledge),
            importantFormulas: JSON.stringify(ls.importantFormulas),
            commonMistakes: JSON.stringify(ls.commonMistakes),
            prerequisites: JSON.stringify(ls.prerequisites),
            relatedLessons: JSON.stringify(ls.relatedLessons),
            tutorNotes: ls.tutorNotes,
          },
        });
        lessonMap.set(ls.code, lesson.id);
      }
    }
  }

  // 3. Seed nội dung kiến thức & dạng toán chuyên sâu Toán 11
  const b02 = lessonMap.get("T11-HK1-C1-B02")!;
  const b04 = lessonMap.get("T11-HK1-C1-B04")!;
  const b06 = lessonMap.get("T11-HK1-C2-B06")!;
  const b07 = lessonMap.get("T11-HK1-C2-B07")!;
  const b09 = lessonMap.get("T11-HK1-C3-B09")!;
  const b12 = lessonMap.get("T11-HK1-C4-B12")!;
  const b16 = lessonMap.get("T11-HK1-C5-B16")!;
  const b19 = lessonMap.get("T11-HK2-C6-B19")!;
  const b21 = lessonMap.get("T11-HK2-C6-B21")!;
  const b25 = lessonMap.get("T11-HK2-C7-B25")!;
  const b26 = lessonMap.get("T11-HK2-C7-B26")!;
  const b27 = lessonMap.get("T11-HK2-C7-B27")!;
  const b29 = lessonMap.get("T11-HK2-C8-B29")!;
  const b30 = lessonMap.get("T11-HK2-C8-B30")!;
  const b31 = lessonMap.get("T11-HK2-C9-B31")!;
  const b32 = lessonMap.get("T11-HK2-C9-B32")!;

  const existingKC = await prisma.knowledgeContent.count();
  if (existingKC === 0) {
    await prisma.knowledgeContent.createMany({
      data: [
        {
          lessonId: b04,
          sectionType: "THEORY",
          title: "4 phương trình lượng giác cơ bản và công thức nghiệm",
          content:
            "Với $k \\in \\mathbb{Z}$:\n- **Phương trình sin**: $\\sin x = \\sin \\alpha \\iff x = \\alpha + k2\\pi$ hoặc $x = \\pi - \\alpha + k2\\pi$\n- **Phương trình cos**: $\\cos x = \\cos \\alpha \\iff x = \\pm \\alpha + k2\\pi$\n- **Phương trình tan**: $\\tan x = \\tan \\alpha \\iff x = \\alpha + k\\pi$ (ĐK: $x \\ne \\frac{\\pi}{2} + k\\pi$)\n- **Phương trình cot**: $\\cot x = \\cot \\alpha \\iff x = \\alpha + k\\pi$ (ĐK: $x \\ne k\\pi$).",
          tutorNote: "Nhắc học sinh kiểm tra điều kiện |m| ≤ 1 trước khi bấm shift sin/cos.",
          orderIndex: 1,
        },
        {
          lessonId: b04,
          sectionType: "TIPS",
          title: "3 trường hợp đặc biệt chỉ có 1 họ nghiệm",
          content:
            "- $\\sin x = 0 \\iff x = k\\pi$; $\\sin x = 1 \\iff x = \\frac{\\pi}{2} + k2\\pi$; $\\sin x = -1 \\iff x = -\\frac{\\pi}{2} + k2\\pi$\n- $\\cos x = 0 \\iff x = \\frac{\\pi}{2} + k\\pi$; $\\cos x = 1 \\iff x = k2\\pi$; $\\cos x = -1 \\iff x = \\pi + k2\\pi$.",
          orderIndex: 2,
        },
        {
          lessonId: b02,
          sectionType: "FORMULA_TABLE",
          title: "Bảng tổng hợp công thức cộng, nhân đôi và hạ bậc",
          content:
            "- **Công thức cộng**: $\\sin(a\\pm b) = \\sin a\\cos b \\pm \\cos a\\sin b$; $\\cos(a\\pm b) = \\cos a\\cos b \\mp \\sin a\\sin b$\n- **Công thức nhân đôi**: $\\sin 2a = 2\\sin a\\cos a$; $\\cos 2a = 2\\cos^2 a - 1 = 1 - 2\\sin^2 a$\n- **Công thức hạ bậc**: $\\cos^2 a = \\frac{1 + \\cos 2a}{2}$; $\\sin^2 a = \\frac{1 - \\cos 2a}{2}$.",
          orderIndex: 1,
        },
        {
          lessonId: b06,
          sectionType: "THEORY",
          title: "Tính chất và công thức tổng của Cấp số cộng",
          content:
            "Dãy số $(u_n)$ là cấp số cộng công sai $d$ khi $u_{n+1} = u_n + d$.\n- Số hạng tổng quát: $$u_n = u_1 + (n - 1)d$$\n- Tổng $n$ số hạng đầu: $$S_n = \\frac{n(u_1 + u_n)}{2} = \\frac{n[2u_1 + (n-1)d]}{2}$$",
          orderIndex: 1,
        },
        {
          lessonId: b16,
          sectionType: "DISTINCTION",
          title: "Phân biệt khử dạng vô định 0/0 và ∞/∞ khi x → -∞",
          content:
            "- **Dạng $0/0$**: Phân tích đa thức thành nhân tử để triệt tiêu $(x - x_0)$ hoặc nhân lượng liên hợp nếu có căn.\n- **Dạng $\\infty/\\infty$ khi $x \\to -\\infty$**: Luôn nhớ $\\sqrt{x^2} = |x| = -x$ khi chia tử và mẫu cho $x$.",
          orderIndex: 1,
        },
        {
          lessonId: b21,
          sectionType: "THEORY",
          title: "Nguyên tắc giải bất phương trình mũ và lôgarit",
          content:
            "- **Cơ số $a > 1$**: Giữ nguyên chiều bất phương trình.\n- **Cơ số $0 < a < 1$**: **Đổi chiều** bất phương trình.\n- Với bất phương trình lôgarit $\\log_a f(x) < b$, luôn kèm điều kiện $f(x) > 0$.",
          orderIndex: 1,
        },
        {
          lessonId: b32,
          sectionType: "FORMULA_TABLE",
          title: "Bảng đạo hàm hàm hợp quan trọng nhất Toán 11",
          content:
            "- $(u^n)' = n u^{n-1} u'$; $(\\sqrt{u})' = \\frac{u'}{2\\sqrt{u}}$\n- $(\\sin u)' = u'\\cos u$; $(\\cos u)' = -u'\\sin u$; $(\\tan u)' = \\frac{u'}{\\cos^2 u}$\n- $(e^u)' = u'e^u$; $(a^u)' = u'a^u\\ln a$; $(\\ln u)' = \\frac{u'}{u}$.",
          orderIndex: 1,
        },
      ],
    });
  }

  // Dạng toán chuẩn 10 thành phần
  const mtB04 = await prisma.mathType.upsert({
    where: { code: "DT-T11-B04-01" },
    update: {},
    create: {
      lessonId: b04,
      code: "DT-T11-B04-01",
      name: "Giải phương trình lượng giác cơ bản và tìm nghiệm trên khoảng (a; b)",
      recognitionSigns: "Phương trình có dạng sin(ux + v) = m, cos(ux + v) = m hoặc yêu cầu đếm số nghiệm trên đoạn [a; b].",
      method: "Đưa về cùng hàm lượng giác chuẩn, áp dụng công thức nghiệm rồi giải bất đẳng thức chặn k ∈ ℤ để tìm các nghiệm thuộc khoảng.",
      formulas: JSON.stringify([
        "\\sin u = \\sin\\alpha \\iff u = \\alpha + k2\\pi \\text{ hoặc } u = \\pi - \\alpha + k2\\pi",
        "\\cos u = \\cos\\alpha \\iff u = \\pm\\alpha + k2\\pi",
      ]),
      solvingSteps: JSON.stringify([
        "Bước 1: Đặt điều kiện xác định (nếu có tan, cot hoặc mẫu số).",
        "Bước 2: Đưa phương trình về dạng cơ bản và tìm các họ nghiệm theo k ∈ ℤ.",
        "Bước 3: Cho họ nghiệm nằm trong khoảng (a; b) để giải bất đẳng thức tìm các giá trị nguyên của k.",
      ]),
      basicExample: JSON.stringify({
        problem: "Giải phương trình $\\sin\\left(2x - \\frac{\\pi}{3}\\right) = \\frac{\\sqrt{3}}{2}$.",
        solution: "Ta có $\\frac{\\sqrt{3}}{2} = \\sin\\frac{\\pi}{3}$. Suy ra $2x - \\frac{\\pi}{3} = \\frac{\\pi}{3} + k2\\pi \\Rightarrow x = \\frac{\\pi}{3} + k\\pi$, hoặc $2x - \\frac{\\pi}{3} = \\frac{2\\pi}{3} + k2\\pi \\Rightarrow x = \\frac{\\pi}{2} + k\\pi$ ($k \\in \\mathbb{Z}$).",
      }),
      appliedExample: JSON.stringify({
        problem: "Tìm số nghiệm của phương trình $\\cos 2x = \\frac{1}{2}$ trên đoạn $[0; 2\\pi]$.",
        solution: "$\\cos 2x = \\cos\\frac{\\pi}{3} \\iff x = \\pm\\frac{\\pi}{6} + k\\pi$. Chặn $0 \\le x \\le 2\\pi$ ta thu được 4 nghiệm: $\\frac{\\pi}{6}, \\frac{5\\pi}{6}, \\frac{7\\pi}{6}, \\frac{11\\pi}{6}$.",
      }),
      advancedExample: JSON.stringify({
        problem: "Tìm tham số $m$ để phương trình $(m - 1)\\cos x = 2m + 1$ có nghiệm.",
        solution: "Với $m = 1$: $0 = 3$ (vô nghiệm). Với $m \\ne 1$: $|\\cos x| \\le 1 \\iff |2m + 1| \\le |m - 1| \\iff (2m+1)^2 \\le (m-1)^2 \\iff 3m^2 + 6m \\le 0 \\iff -2 \\le m \\le 0$.",
      }),
      orderIndex: 1,
    },
  });

  const mtB06 = await prisma.mathType.upsert({
    where: { code: "DT-T11-B06-01" },
    update: {},
    create: {
      lessonId: b06,
      code: "DT-T11-B06-01",
      name: "Tìm số hạng đầu u₁, công sai d và tính tổng Sₙ của Cấp số cộng",
      recognitionSigns: "Đề bài cho 2 hệ thức giữa các số hạng hoặc tổng của cấp số cộng.",
      method: "Biểu diễn toàn bộ các số hạng theo u₁ và d bằng công thức uₙ = u₁ + (n - 1)d rồi giải hệ phương trình bậc nhất hai ẩn.",
      formulas: JSON.stringify(["u_n = u_1 + (n-1)d", "S_n = \\frac{n[2u_1 + (n-1)d]}{2}"]),
      solvingSteps: JSON.stringify([
        "Bước 1: Chuyển mọi uₖ về dạng u₁ + (k - 1)d.",
        "Bước 2: Giải hệ 2 phương trình tìm u₁ và d.",
        "Bước 3: Thay u₁, d vào công thức tính uₙ hoặc Sₙ theo yêu cầu.",
      ]),
      basicExample: JSON.stringify({
        problem: "Cho cấp số cộng $(u_n)$ có $u_1 = 3$ và công sai $d = 4$. Tính $u_{10}$ và $S_{10}$.",
        solution: "$u_{10} = 3 + 9\\cdot 4 = 39$; $S_{10} = \\frac{10(3 + 39)}{2} = 210$.",
      }),
      orderIndex: 1,
    },
  });

  const mtB32 = await prisma.mathType.upsert({
    where: { code: "DT-T11-B32-01" },
    update: {},
    create: {
      lessonId: b32,
      code: "DT-T11-B32-01",
      name: "Tính đạo hàm hàm hợp và viết phương trình tiếp tuyến",
      recognitionSigns: "Yêu cầu tính f'(x) của hàm đa thức, phân thức, căn, lượng giác, mũ/lôgarit hoặc lập phương trình tiếp tuyến.",
      method: "Áp dụng quy tắc tổng/tích/thương kết hợp đạo hàm hàm hợp (f(u))' = f'(u)·u'.",
      formulas: JSON.stringify(["(f(u))' = f'(u)\\cdot u'", "y = f'(x_0)(x - x_0) + f(x_0)"]),
      solvingSteps: JSON.stringify([
        "Bước 1: Nhận diện cấu trúc ngoài cùng của hàm số (tích, thương, hay hàm hợp).",
        "Bước 2: Tính đạo hàm theo công thức bảng và nhân thêm u'.",
        "Bước 3: Thu gọn kết quả và thay x₀ (nếu viết tiếp tuyến).",
      ]),
      basicExample: JSON.stringify({
        problem: "Tính đạo hàm của hàm số $y = \\sin(3x - 1) + e^{2x}$.",
        solution: "$y' = 3\\cos(3x - 1) + 2e^{2x}$.",
      }),
      orderIndex: 1,
    },
  });

  // 4. Ngân hàng 16 câu hỏi Toán 11 KNTT thực tế (đủ 4 mức độ, nhiều hình thức, lời giải từng bước)
  const sampleQuestions = [
    {
      code: "Q-T11-001",
      lessonId: b04,
      mathTypeId: mtB04.id,
      content: "Nghiệm của phương trình $\\sin x = \\frac{1}{2}$ là:",
      difficulty: "NHAN_BIET",
      questionType: "TRAC_NGHIEM",
      correctAnswer: "A",
      stepByStepSolution:
        "Ta có $\\frac{1}{2} = \\sin\\frac{\\pi}{6}$. Áp dụng công thức nghiệm phương trình sin:\n$$\\sin x = \\sin\\frac{\\pi}{6} \\iff \\left[\\begin{array}{l} x = \\frac{\\pi}{6} + k2\\pi \\\\ x = \\frac{5\\pi}{6} + k2\\pi \\end{array}\\right. \\;(k \\in \\mathbb{Z})$$",
      appliedFormulas: ["\\sin x = \\sin\\alpha \\iff x = \\alpha + k2\\pi \\text{ hoặc } x = \\pi - \\alpha + k2\\pi"],
      solvingMethod: "Áp dụng trực tiếp công thức nghiệm phương trình sin cơ bản.",
      distractorAnalysis: "B là công thức nghiệm của cos; C sai chu kì kπ; D sai giá trị góc đặc biệt.",
      estimatedMinutes: 2,
      source: "SGK Toán 11 KNTT",
      isImportant: true,
      answers: [
        { label: "A", content: "$x = \\frac{\\pi}{6} + k2\\pi$ hoặc $x = \\frac{5\\pi}{6} + k2\\pi$ ($k \\in \\mathbb{Z}$)", isCorrect: true },
        { label: "B", content: "$x = \\pm\\frac{\\pi}{6} + k2\\pi$ ($k \\in \\mathbb{Z}$)", isCorrect: false },
        { label: "C", content: "$x = \\frac{\\pi}{6} + k\\pi$ ($k \\in \\mathbb{Z}$)", isCorrect: false },
        { label: "D", content: "$x = \\frac{\\pi}{3} + k2\\pi$ hoặc $x = \\frac{2\\pi}{3} + k2\\pi$ ($k \\in \\mathbb{Z}$)", isCorrect: false },
      ],
    },
    {
      code: "Q-T11-002",
      lessonId: b02,
      mathTypeId: null,
      content: "Cho $\\sin \\alpha = \\frac{3}{5}$ và $\\frac{\\pi}{2} < \\alpha < \\pi$. Tính giá trị của $\\cos 2\\alpha$ và $\\sin 2\\alpha$.",
      difficulty: "THONG_HIEU",
      questionType: "TRAC_NGHIEM",
      correctAnswer: "C",
      stepByStepSolution:
        "Vì $\\frac{\\pi}{2} < \\alpha < \\pi$ nên $\\cos\\alpha < 0$, suy ra $\\cos\\alpha = -\\sqrt{1 - \\sin^2\\alpha} = -\\frac{4}{5}$.\n- $\\sin 2\\alpha = 2\\sin\\alpha\\cos\\alpha = 2\\cdot\\frac{3}{5}\\cdot\\left(-\\frac{4}{5}\\right) = -\\frac{24}{25}$.\n- $\\cos 2\\alpha = 1 - 2\\sin^2\\alpha = 1 - 2\\cdot\\frac{9}{25} = \\frac{7}{25}$.",
      appliedFormulas: ["\\sin 2\\alpha = 2\\sin\\alpha\\cos\\alpha", "\\cos 2\\alpha = 1 - 2\\sin^2\\alpha"],
      solvingMethod: "Xác định dấu cos α trên góc phần tư thứ II rồi dùng công thức nhân đôi.",
      distractorAnalysis: "A sai dấu của cos α (lấy dương); B tính nhầm cos 2α.",
      estimatedMinutes: 3,
      source: "SGK Toán 11 KNTT",
      isImportant: true,
      answers: [
        { label: "A", content: "$\\sin 2\\alpha = \\frac{24}{25},\\; \\cos 2\\alpha = \\frac{7}{25}$", isCorrect: false },
        { label: "B", content: "$\\sin 2\\alpha = -\\frac{24}{25},\\; \\cos 2\\alpha = -\\frac{7}{25}$", isCorrect: false },
        { label: "C", content: "$\\sin 2\\alpha = -\\frac{24}{25},\\; \\cos 2\\alpha = \\frac{7}{25}$", isCorrect: true },
        { label: "D", content: "$\\sin 2\\alpha = -\\frac{12}{25},\\; \\cos 2\\alpha = \\frac{7}{25}$", isCorrect: false },
      ],
    },
    {
      code: "Q-T11-003",
      lessonId: b06,
      mathTypeId: mtB06.id,
      content: "Cho cấp số cộng $(u_n)$ có $u_2 = 5$ và $u_5 = 14$. Số hạng $u_{10}$ bằng:",
      difficulty: "NHAN_BIET",
      questionType: "TRAC_NGHIEM",
      correctAnswer: "B",
      stepByStepSolution:
        "Ta có $u_5 - u_2 = 3d \\iff 14 - 5 = 3d \\iff d = 3$.\nSuy ra $u_1 = u_2 - d = 2$.\nVậy $u_{10} = u_1 + 9d = 2 + 9\\cdot 3 = 29$.",
      appliedFormulas: ["u_n = u_1 + (n-1)d"],
      solvingMethod: "Tìm công sai d từ hiệu u₅ - u₂ = 3d rồi suy ra u₁₀.",
      distractorAnalysis: "A nhầm u₁₀ = u₁ + 10d.",
      estimatedMinutes: 2,
      source: "SGK Toán 11 KNTT",
      isImportant: true,
      answers: [
        { label: "A", content: "$32$", isCorrect: false },
        { label: "B", content: "$29$", isCorrect: true },
        { label: "C", content: "$26$", isCorrect: false },
        { label: "D", content: "$35$", isCorrect: false },
      ],
    },
    {
      code: "Q-T11-004",
      lessonId: b07,
      mathTypeId: null,
      content: "Cho cấp số nhân $(u_n)$ với $u_1 = 2$ và công bội $q = 3$. Tổng 5 số hạng đầu $S_5$ bằng:",
      difficulty: "NHAN_BIET",
      questionType: "TRA_LOI_NGAN",
      correctAnswer: "$242$",
      stepByStepSolution:
        "Áp dụng công thức tổng $n$ số hạng đầu của cấp số nhân:\n$$S_5 = u_1\\cdot\\frac{1 - q^5}{1 - q} = 2\\cdot\\frac{1 - 3^5}{1 - 3} = 2\\cdot\\frac{-242}{-2} = 242$$",
      appliedFormulas: ["S_n = u_1\\frac{1 - q^n}{1 - q}"],
      solvingMethod: "Thay trực tiếp u₁ = 2, q = 3, n = 5 vào công thức Sₙ.",
      distractorAnalysis: "",
      estimatedMinutes: 2,
      source: "SGK Toán 11 KNTT",
      isImportant: false,
      answers: [],
    },
    {
      code: "Q-T11-005",
      lessonId: b09,
      mathTypeId: null,
      content: "Khảo sát chiều cao (cm) của 40 học sinh lớp 11A1 cho bảng ghép nhóm: $[150; 155)$: 5 HS; $[155; 160)$: 12 HS; $[160; 165)$: 15 HS; $[165; 170)$: 8 HS. Xét tính Đúng/Sai của các mệnh đề sau:",
      difficulty: "THONG_HIEU",
      questionType: "DUNG_SAI",
      correctAnswer: "a) Đúng, b) Đúng, c) Sai, d) Đúng",
      stepByStepSolution:
        "- Cỡ mẫu $n = 5 + 12 + 15 + 8 = 40$ nên $\\frac{n}{2} = 20$.\n- Tần số tích lũy: $5, 17, 32, 40$. Nhóm chứa trung vị là $[160; 165)$ (Đúng).\n- $M_e = 160 + \\frac{20 - 17}{15}\\cdot 5 = 161$ (Đúng).\n- Nhóm chứa mốt là $[160; 165)$ có tần số lớn nhất là $15$, không phải $[155; 160)$ (c Sai).\n- $M_o = 160 + \\frac{15 - 12}{(15 - 12) + (15 - 8)}\\cdot 5 = 161,5$ (d Đúng).",
      appliedFormulas: ["M_e = u_m + \\frac{\\frac{n}{2} - C}{n_m}(u_{m+1} - u_m)"],
      solvingMethod: "Lập cột tần số tích lũy rồi áp dụng công thức nội suy trung vị và mốt.",
      distractorAnalysis: "",
      estimatedMinutes: 5,
      source: "Cấu trúc mới 2025",
      isImportant: true,
      answers: [
        { label: "a", content: "Nhóm chứa trung vị là $[160; 165)$.", isCorrect: true },
        { label: "b", content: "Trung vị của mẫu số liệu ghép nhóm là $M_e = 161$.", isCorrect: true },
        { label: "c", content: "Nhóm chứa mốt là $[155; 160)$.", isCorrect: false },
        { label: "d", content: "Mốt của mẫu số liệu ghép nhóm là $M_o = 161,5$.", isCorrect: true },
      ],
    },
    {
      code: "Q-T11-006",
      lessonId: b12,
      mathTypeId: null,
      content: "Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành. Gọi $M, N$ lần lượt là trung điểm của $SA$ và $SD$. Chứng minh đường thẳng $MN$ song song với mặt phẳng $(SBC)$.",
      difficulty: "THONG_HIEU",
      questionType: "CHUNG_MINH",
      correctAnswer: "$MN \\parallel (SBC)$",
      stepByStepSolution:
        "- Trong $\\triangle SAD$, $M, N$ là trung điểm $SA, SD$ nên $MN$ là đường trung bình $\\Rightarrow MN \\parallel AD$.\n- Vì $ABCD$ là hình bình hành nên $AD \\parallel BC$. Từ đó suy ra $MN \\parallel BC$.\n- Ta có $MN \\not\\subset (SBC)$, $BC \\subset (SBC)$ và $MN \\parallel BC$. Vậy $MN \\parallel (SBC)$.",
      appliedFormulas: [],
      solvingMethod: "Dùng tính chất đường trung bình và tính bắc cầu của quan hệ song song.",
      distractorAnalysis: "",
      estimatedMinutes: 5,
      source: "SGK Toán 11 KNTT",
      isImportant: true,
      answers: [],
    },
    {
      code: "Q-T11-007",
      lessonId: b16,
      mathTypeId: null,
      content: "Tính giới hạn $L = \\lim_{x \\to 2} \\frac{x^2 - 5x + 6}{x - 2}$.",
      difficulty: "NHAN_BIET",
      questionType: "TRAC_NGHIEM",
      correctAnswer: "D",
      stepByStepSolution:
        "Phân tích tử thức thành nhân tử để khử dạng vô định $\\frac{0}{0}$:\n$$L = \\lim_{x \\to 2} \\frac{(x - 2)(x - 3)}{x - 2} = \\lim_{x \\to 2}(x - 3) = 2 - 3 = -1$$",
      appliedFormulas: [],
      solvingMethod: "Phân tích nhân tử khử (x - 2) ở tử và mẫu.",
      distractorAnalysis: "A, B, C do nhầm dấu khi phân tích nhân tử.",
      estimatedMinutes: 2,
      source: "SGK Toán 11 KNTT",
      isImportant: true,
      answers: [
        { label: "A", content: "$1$", isCorrect: false },
        { label: "B", content: "$5$", isCorrect: false },
        { label: "C", content: "$0$", isCorrect: false },
        { label: "D", content: "$-1$", isCorrect: true },
      ],
    },
    {
      code: "Q-T11-008",
      lessonId: b16,
      mathTypeId: null,
      content: "Một học sinh tính $L = \\lim_{x \\to -\\infty}\\frac{\\sqrt{4x^2 + 1}}{x - 1}$ như sau: chia tử và mẫu cho $x$ được $\\frac{\\sqrt{4 + 1/x^2}}{1 - 1/x} \\to 2$. Hãy chỉ ra lỗi sai và sửa lại kết quả đúng.",
      difficulty: "THONG_HIEU",
      questionType: "TIM_LOI_SAI",
      correctAnswer: "Sai khi đưa $x$ vào trong căn lúc $x \\to -\\infty$ ($x < 0$). Kết quả đúng là $L = -2$.",
      stepByStepSolution:
        "Khi $x \\to -\\infty$ thì $x < 0$, do đó $\\sqrt{4x^2 + 1} = |x|\\sqrt{4 + \\frac{1}{x^2}} = -x\\sqrt{4 + \\frac{1}{x^2}}$.\nChia tử và mẫu cho $x$:\n$$L = \\lim_{x \\to -\\infty} \\frac{-\\sqrt{4 + 1/x^2}}{1 - 1/x} = \\frac{-2}{1} = -2$$",
      appliedFormulas: ["\\sqrt{x^2} = |x| = -x \\text{ khi } x < 0"],
      solvingMethod: "Chú ý dấu âm khi đưa x² ra ngoài căn bậc hai lúc x → -∞.",
      distractorAnalysis: "",
      estimatedMinutes: 4,
      source: "Tổng hợp lỗi sai phổ biến",
      isImportant: true,
      answers: [],
    },
    {
      code: "Q-T11-009",
      lessonId: b19,
      mathTypeId: null,
      content: "Với mọi số thực dương $a, b$ thỏa mãn $\\log_2 a - 2\\log_2 b = 3$, mệnh đề nào sau đây đúng?",
      difficulty: "THONG_HIEU",
      questionType: "TRAC_NGHIEM",
      correctAnswer: "B",
      stepByStepSolution:
        "Ta có $\\log_2 a - 2\\log_2 b = 3 \\iff \\log_2\\frac{a}{b^2} = 3 \\iff \\frac{a}{b^2} = 2^3 = 8 \\iff a = 8b^2$.",
      appliedFormulas: ["\\log_a x - \\log_a y = \\log_a\\frac{x}{y}"],
      solvingMethod: "Gộp hiệu lôgarit thành lôgarit của thương rồi mũ hóa cơ số 2.",
      distractorAnalysis: "A nhầm 2³ = 6; C quên bình phương b.",
      estimatedMinutes: 2,
      source: "SGK Toán 11 KNTT",
      isImportant: false,
      answers: [
        { label: "A", content: "$a = 6b^2$", isCorrect: false },
        { label: "B", content: "$a = 8b^2$", isCorrect: true },
        { label: "C", content: "$a = 8b$", isCorrect: false },
        { label: "D", content: "$a = 9b^2$", isCorrect: false },
      ],
    },
    {
      code: "Q-T11-010",
      lessonId: b21,
      mathTypeId: null,
      content: "Tập nghiệm của bất phương trình $\\log_{\\frac{1}{2}}(x - 1) > -2$ là:",
      difficulty: "VAN_DUNG",
      questionType: "TRAC_NGHIEM",
      correctAnswer: "A",
      stepByStepSolution:
        "Điều kiện xác định: $x - 1 > 0 \\iff x > 1$.\nVì cơ số $\\frac{1}{2} \\in (0; 1)$ nên bất phương trình **đổi chiều**:\n$$x - 1 < \\left(\\frac{1}{2}\\right)^{-2} = 4 \\iff x < 5$$\nKết hợp điều kiện: $1 < x < 5$, tức $S = (1; 5)$.",
      appliedFormulas: ["0 < a < 1: \\log_a f(x) > b \\iff 0 < f(x) < a^b"],
      solvingMethod: "Đặt điều kiện xác định và đảo chiều bất phương trình vì cơ số 1/2 < 1.",
      distractorAnalysis: "B quên điều kiện x > 1; C quên đảo chiều bất phương trình.",
      estimatedMinutes: 3,
      source: "Đề kiểm tra Giữa HK2",
      isImportant: true,
      answers: [
        { label: "A", content: "$(1; 5)$", isCorrect: true },
        { label: "B", content: "$(-\\infty; 5)$", isCorrect: false },
        { label: "C", content: "$(5; +\\infty)$", isCorrect: false },
        { label: "D", content: "$(1; 3)$", isCorrect: false },
      ],
    },
    {
      code: "Q-T11-011",
      lessonId: b25,
      mathTypeId: null,
      content: "Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $a$, $SA \\perp (ABCD)$ và $SA = a\\sqrt{3}$. Số đo góc phẳng nhị diện $[S, BC, A]$ bằng:",
      difficulty: "VAN_DUNG",
      questionType: "TRAC_NGHIEM",
      correctAnswer: "C",
      stepByStepSolution:
        "Ta có $BC \\perp AB$ và $BC \\perp SA \\Rightarrow BC \\perp (SAB) \\Rightarrow BC \\perp SB$.\nDo đó góc phẳng nhị diện $[S, BC, A]$ là $\\widehat{SBA}$.\nTrong tam giác vuông $SAB$: $\\tan\\widehat{SBA} = \\frac{SA}{AB} = \\frac{a\\sqrt{3}}{a} = \\sqrt{3} \\Rightarrow \\widehat{SBA} = 60^\\circ$.",
      appliedFormulas: ["\\tan\\varphi = \\frac{SA}{AB}"],
      solvingMethod: "Chứng minh BC ⊥ (SAB) để xác định góc phẳng nhị diện là góc SBA.",
      distractorAnalysis: "A nhầm tan = 1/√3; B là góc 45°.",
      estimatedMinutes: 4,
      source: "SGK Toán 11 KNTT",
      isImportant: true,
      answers: [
        { label: "A", content: "$30^\\circ$", isCorrect: false },
        { label: "B", content: "$45^\\circ$", isCorrect: false },
        { label: "C", content: "$60^\\circ$", isCorrect: true },
        { label: "D", content: "$90^\\circ$", isCorrect: false },
      ],
    },
    {
      code: "Q-T11-012",
      lessonId: b27,
      mathTypeId: null,
      content: "Tính thể tích khối chóp $S.ABC$ có đáy $ABC$ là tam giác đều cạnh $2a$, $SA \\perp (ABC)$ và $SA = 3a$.",
      difficulty: "NHAN_BIET",
      questionType: "TRAC_NGHIEM",
      correctAnswer: "B",
      stepByStepSolution:
        "Diện tích tam giác đều cạnh $2a$: $B = \\frac{(2a)^2\\sqrt{3}}{4} = a^2\\sqrt{3}$.\nThể tích khối chóp: $$V = \\frac{1}{3} B \\cdot SA = \\frac{1}{3}\\cdot a^2\\sqrt{3}\\cdot 3a = a^3\\sqrt{3}$$",
      appliedFormulas: ["V = \\frac{1}{3}Bh"],
      solvingMethod: "Tính diện tích đáy tam giác đều rồi áp dụng V = (1/3)Bh.",
      distractorAnalysis: "A quên nhân 1/3.",
      estimatedMinutes: 3,
      source: "SGK Toán 11 KNTT",
      isImportant: false,
      answers: [
        { label: "A", content: "$3a^3\\sqrt{3}$", isCorrect: false },
        { label: "B", content: "$a^3\\sqrt{3}$", isCorrect: true },
        { label: "C", content: "$\\frac{a^3\\sqrt{3}}{3}$", isCorrect: false },
        { label: "D", content: "$2a^3\\sqrt{3}$", isCorrect: false },
      ],
    },
    {
      code: "Q-T11-013",
      lessonId: b26,
      mathTypeId: null,
      content: "Cho hình chóp $S.ABC$ có đáy $ABC$ là tam giác vuông cân tại $B$, $AB = BC = a$, $SA \\perp (ABC)$ và $SA = a$. Tính khoảng cách từ $A$ đến mặt phẳng $(SBC)$.",
      difficulty: "VAN_DUNG_CAO",
      questionType: "TU_LUAN",
      correctAnswer: "$d(A, (SBC)) = \\frac{a\\sqrt{2}}{2}$",
      stepByStepSolution:
        "- Ta có $BC \\perp AB$ và $BC \\perp SA \\Rightarrow BC \\perp (SAB)$.\n- Kẻ $AH \\perp SB$ tại $H$. Vì $AH \\subset (SAB)$ nên $BC \\perp AH$.\n- Suy ra $AH \\perp (SBC)$, do đó $d(A, (SBC)) = AH$.\n- Trong tam giác vuông cân $SAB$ có $SA = AB = a$: $$\\frac{1}{AH^2} = \\frac{1}{SA^2} + \\frac{1}{AB^2} = \\frac{2}{a^2} \\Rightarrow AH = \\frac{a\\sqrt{2}}{2}$$",
      appliedFormulas: ["\\frac{1}{AH^2} = \\frac{1}{SA^2} + \\frac{1}{AB^2}"],
      solvingMethod: "Dựng hình chiếu vuông góc AH ⊥ SB theo quy tắc 3 nét từ chân đường cao.",
      distractorAnalysis: "",
      estimatedMinutes: 6,
      source: "Đề ôn tập Cuối HK2",
      isImportant: true,
      answers: [],
    },
    {
      code: "Q-T11-014",
      lessonId: b30,
      mathTypeId: null,
      content: "Hai xạ thủ A và B độc lập nhau cùng bắn vào bia. Xác suất bắn trúng đích của A là $0,7$ và của B là $0,8$. Tính xác suất để có ít nhất một xạ thủ bắn trúng đích.",
      difficulty: "THONG_HIEU",
      questionType: "THUC_TE",
      correctAnswer: "$0,94$",
      stepByStepSolution:
        "Gọi $A, B$ lần lượt là biến cố xạ thủ A, B bắn trúng đích ($A, B$ độc lập).\nBiến cố đối \"cả hai xạ thủ đều bắn trượt\" là $\\overline{A}\\,\\overline{B}$:\n$$P(\\overline{A}\\,\\overline{B}) = P(\\overline{A})\\cdot P(\\overline{B}) = (1 - 0,7)(1 - 0,8) = 0,3 \\cdot 0,2 = 0,06$$\nVậy xác suất có ít nhất một người bắn trúng là $1 - 0,06 = 0,94$.",
      appliedFormulas: ["P(A \\cup B) = 1 - P(\\overline{A})P(\\overline{B})"],
      solvingMethod: "Sử dụng biến cố đối kết hợp công thức nhân xác suất hai biến cố độc lập.",
      distractorAnalysis: "",
      estimatedMinutes: 3,
      source: "SGK Toán 11 KNTT",
      isImportant: true,
      answers: [],
    },
    {
      code: "Q-T11-015",
      lessonId: b32,
      mathTypeId: mtB32.id,
      content: "Đạo hàm của hàm số $y = \\sin(2x + 1)$ là:",
      difficulty: "NHAN_BIET",
      questionType: "TRAC_NGHIEM",
      correctAnswer: "C",
      stepByStepSolution:
        "Áp dụng công thức đạo hàm hàm hợp $(\\sin u)' = u'\\cos u$ với $u = 2x + 1$:\n$$y' = (2x + 1)'\\cos(2x + 1) = 2\\cos(2x + 1)$$",
      appliedFormulas: ["(\\sin u)' = u'\\cos u"],
      solvingMethod: "Dùng công thức đạo hàm hàm hợp sin u.",
      distractorAnalysis: "A quên nhân u' = 2; B sai dấu trừ.",
      estimatedMinutes: 2,
      source: "SGK Toán 11 KNTT",
      isImportant: true,
      answers: [
        { label: "A", content: "$y' = \\cos(2x + 1)$", isCorrect: false },
        { label: "B", content: "$y' = -2\\cos(2x + 1)$", isCorrect: false },
        { label: "C", content: "$y' = 2\\cos(2x + 1)$", isCorrect: true },
        { label: "D", content: "$y' = 2\\sin(2x + 1)$", isCorrect: false },
      ],
    },
    {
      code: "Q-T11-016",
      lessonId: b31,
      mathTypeId: mtB32.id,
      content: "Viết phương trình tiếp tuyến của đồ thị hàm số $y = x^3 - 3x + 1$ tại điểm $M(2; 3)$.",
      difficulty: "THONG_HIEU",
      questionType: "TU_LUAN",
      correctAnswer: "$y = 9x - 15$",
      stepByStepSolution:
        "Ta có $y' = 3x^2 - 3$.\nHệ số góc tiếp tuyến tại $x_0 = 2$ là: $k = y'(2) = 3\\cdot 2^2 - 3 = 9$.\nPhương trình tiếp tuyến tại $M(2; 3)$:\n$$y = 9(x - 2) + 3 \\iff y = 9x - 15$$",
      appliedFormulas: ["y = f'(x_0)(x - x_0) + f(x_0)"],
      solvingMethod: "Tính f'(x₀) rồi thay vào phương trình tiếp tuyến tại điểm.",
      distractorAnalysis: "",
      estimatedMinutes: 4,
      source: "SGK Toán 11 KNTT",
      isImportant: true,
      answers: [],
    },
  ];

  const questionIds: string[] = [];
  for (const q of sampleQuestions) {
    const existing = await prisma.question.findUnique({ where: { code: q.code } });
    if (!existing) {
      const created = await prisma.question.create({
        data: {
          code: q.code,
          lessonId: q.lessonId,
          mathTypeId: q.mathTypeId,
          content: q.content,
          difficulty: q.difficulty,
          questionType: q.questionType,
          correctAnswer: q.correctAnswer,
          stepByStepSolution: q.stepByStepSolution,
          appliedFormulas: JSON.stringify(q.appliedFormulas),
          solvingMethod: q.solvingMethod,
          distractorAnalysis: q.distractorAnalysis,
          estimatedMinutes: q.estimatedMinutes,
          source: q.source,
          isImportant: q.isImportant,
          answers: {
            create: q.answers.map((a, idx) => ({
              label: a.label,
              content: a.content,
              isCorrect: a.isCorrect,
              explanation: "",
              orderIndex: idx,
            })),
          },
        },
      });
      questionIds.push(created.id);
    } else {
      questionIds.push(existing.id);
    }
  }

  // 5. Seed Học sinh lớp 11 (quản lý nội bộ bởi gia sư)
  const existingStudents = await prisma.student.count();
  if (existingStudents === 0) {
    const s1 = await prisma.student.create({
      data: {
        fullName: "Nguyễn Minh Anh",
        className: "11A1",
        contactInfo: "0912 345 678",
        parentContact: "Chị Lan (Mẹ) — 0912 888 999",
        learningGoal: "Đạt 9.0+ Toán 11 và nắm chắc nền tảng Lượng giác – Đạo hàm lên lớp 12",
        currentLevel: "Khá",
        needsAttention: true,
        attentionTag: "Hình không gian",
        attentionNote: "Cần ôn tìm giao tuyến & đường song song mặt trước buổi học",
        notes: "Giải tích tốt, cần rèn thêm kỹ năng vẽ hình không gian 3D.",
      },
    });
    const s2 = await prisma.student.create({
      data: {
        fullName: "Trần Gia Huy",
        className: "11A3",
        contactInfo: "0988 221 334",
        parentContact: "Anh Hùng (Bố) — 0988 112 233",
        learningGoal: "Nắm chắc nền tảng đạt 8.0+ cuối kỳ",
        currentLevel: "Khá",
        needsAttention: false,
        attentionTag: "",
        attentionNote: "",
        notes: "Tiếp thu nhanh phần Cấp số cộng và Cấp số nhân.",
      },
    });
    const s3 = await prisma.student.create({
      data: {
        fullName: "Lê Khánh Linh",
        className: "11A2",
        contactInfo: "0903 445 566",
        parentContact: "Chị Hương (Mẹ) — 0903 778 899",
        learningGoal: "Luyện đề Đúng/Sai và Trả lời ngắn chuẩn cấu trúc mới",
        currentLevel: "Giỏi",
        needsAttention: true,
        attentionTag: "Lượng giác",
        attentionNote: "Chuẩn bị phiếu kiểm tra 15 phút Phương trình lượng giác",
        notes: "Chăm chỉ, làm bài tập về nhà đầy đủ.",
      },
    });
    const s4 = await prisma.student.create({
      data: {
        fullName: "Phạm Quang Đức",
        className: "11A4",
        contactInfo: "0934 556 778",
        parentContact: "Anh Minh (Bố) — 0934 111 222",
        learningGoal: "Nắm chắc công thức cơ bản, tránh mất điểm câu nhận biết",
        currentLevel: "Trung bình",
        needsAttention: true,
        attentionTag: "Giới hạn",
        attentionNote: "Hay quên dấu trừ khi tính lim chứa căn lúc x → -∞",
        notes: "Cần nhắc kiểm tra lại bảng công thức đầu mỗi buổi học.",
      },
    });

    // 6. Lịch dạy hôm nay (Toán 11)
    const today = new Date();
    today.setHours(12, 0, 0, 0);

    await prisma.studySchedule.createMany({
      data: [
        {
          studentId: s1.id,
          lessonId: b04,
          title: "Bài 4: Phương trình lượng giác cơ bản",
          scheduledDate: today,
          startTime: "16:00",
          durationMinutes: 60,
          status: "UPCOMING",
          accentColor: "sky",
          notes: "Ôn tìm số nghiệm trên đoạn [0; 2π] và kiểm tra điều kiện xác định.",
        },
        {
          studentId: s2.id,
          lessonId: b06,
          title: "Ôn tập: Cấp số cộng & Cấp số nhân",
          scheduledDate: today,
          startTime: "18:00",
          durationMinutes: 90,
          status: "UPCOMING",
          accentColor: "purple",
          notes: "Luyện hệ phương trình tìm u₁, d, q và bài toán lãi kép.",
        },
        {
          studentId: s3.id,
          lessonId: b16,
          title: "Kiểm tra nhanh: Giới hạn của hàm số",
          scheduledDate: today,
          startTime: "20:00",
          durationMinutes: 45,
          status: "UPCOMING",
          accentColor: "sky",
          notes: "Khử dạng vô định 0/0 và ∞/∞ khi x → -∞.",
        },
      ],
    });

    // 7. Đánh giá theo chương Toán 11
    const ch1 = chapterMap.get("T11-HK1-C1")!;
    const ch2 = chapterMap.get("T11-HK1-C2")!;
    const ch4 = chapterMap.get("T11-HK1-C4")!;
    const ch5 = chapterMap.get("T11-HK1-C5")!;

    await prisma.studentAssessment.createMany({
      data: [
        { studentId: s1.id, chapterId: ch1, title: "KT 15 phút Lượng giác", score: 8.5, maxScore: 10, correctCount: 17, totalCount: 20, rating: "Tốt" },
        { studentId: s1.id, chapterId: ch2, title: "KT Cấp số cộng & nhân", score: 9.0, maxScore: 10, correctCount: 18, totalCount: 20, rating: "Tốt" },
        { studentId: s1.id, chapterId: ch4, title: "KT Quan hệ song song", score: 6.5, maxScore: 10, correctCount: 13, totalCount: 20, rating: "Cần cải thiện" },
        { studentId: s1.id, chapterId: ch5, title: "KT Giới hạn hàm số", score: 8.0, maxScore: 10, correctCount: 16, totalCount: 20, rating: "Khá" },
        { studentId: s2.id, chapterId: ch1, title: "KT 15 phút Lượng giác", score: 7.5, maxScore: 10, correctCount: 15, totalCount: 20, rating: "Khá" },
        { studentId: s2.id, chapterId: ch2, title: "KT Cấp số cộng & nhân", score: 8.5, maxScore: 10, correctCount: 17, totalCount: 20, rating: "Tốt" },
        { studentId: s3.id, chapterId: ch1, title: "KT 15 phút Lượng giác", score: 9.5, maxScore: 10, correctCount: 19, totalCount: 20, rating: "Tốt" },
        { studentId: s4.id, chapterId: ch5, title: "KT Giới hạn hàm số", score: 6.0, maxScore: 10, correctCount: 12, totalCount: 20, rating: "Cần ôn tập" },
      ],
    });

    // 8. Bộ luyện tập & Đề kiểm tra Toán 11 mẫu
    const exSet = await prisma.exerciseSet.upsert({
      where: { code: "BLT-T11-001" },
      update: {},
      create: {
        code: "BLT-T11-001",
        title: "Bộ luyện tập Lượng giác, Cấp số & Giới hạn cơ bản",
        mode: "MIXED",
        description: "Tổng hợp câu hỏi nhận biết và thông hiểu Toán 11 HK1.",
        estimatedMinutes: 45,
        totalPoints: 10,
        status: "DRAFT",
        studentId: s1.id,
      },
    });

    for (let i = 0; i < Math.min(4, questionIds.length); i++) {
      await prisma.exerciseSetQuestion.upsert({
        where: {
          exerciseSetId_questionId: {
            exerciseSetId: exSet.id,
            questionId: questionIds[i],
          },
        },
        update: {},
        create: {
          exerciseSetId: exSet.id,
          questionId: questionIds[i],
          orderIndex: i + 1,
          points: 2.5,
        },
      });
    }

    const sem1 = await prisma.semester.findUnique({ where: { code: "T11-HK1" } });
    const exam = await prisma.exam.upsert({
      where: { code: "DE-T11-GK1-101" },
      update: {},
      create: {
        code: "DE-T11-GK1-101",
        title: "Đề kiểm tra Giữa Học kỳ I — Toán 11 KNTT (Mã 101)",
        examType: "GIUA_HK1",
        schoolYear: "2025–2026",
        semesterId: sem1?.id,
        variantCode: "101",
        durationMinutes: 90,
        totalPoints: 10,
        status: "READY",
      },
    });

    for (let i = 0; i < Math.min(4, questionIds.length); i++) {
      await prisma.examQuestion.upsert({
        where: {
          examId_questionId: {
            examId: exam.id,
            questionId: questionIds[i],
          },
        },
        update: {},
        create: {
          examId: exam.id,
          questionId: questionIds[i],
          orderIndex: i + 1,
          points: 2.5,
        },
      });
    }
  }

  console.log("Đã khởi tạo dữ liệu Toán 11 KNTT thành công!");
}

main()
  .catch((e) => {
    console.error("Lỗi khi seed dữ liệu Toán 11:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
