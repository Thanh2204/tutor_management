export interface ExamplePair {
  problem: string;
  solution: string;
}

export interface RichMathTypeSeed {
  lessonCode: string;
  code: string;
  name: string;
  recognitionSigns: string;
  method: string;
  formulas: string[];
  solvingSteps: string[];
  basicExample: ExamplePair;
  appliedExample?: ExamplePair;
  advancedExample?: ExamplePair;
  tips: string;
  commonMistakes: string;
  difficultyScope: string;
}

export interface RichQuestionSeed {
  code: string;
  lessonCode: string;
  mathTypeCode?: string;
  content: string;
  difficulty: "NHAN_BIET" | "THONG_HIEU" | "VAN_DUNG" | "VAN_DUNG_CAO";
  questionType:
    | "TRAC_NGHIEM"
    | "DUNG_SAI"
    | "TRA_LOI_NGAN"
    | "DIEN_KET_QUA"
    | "TU_LUAN"
    | "THUC_TE"
    | "CHUNG_MINH"
    | "TIM_LOI_SAI";
  correctAnswer: string;
  stepByStepSolution: string;
  appliedFormulas: string[];
  solvingMethod: string;
  distractorAnalysis?: string;
  errorNote?: string;
  estimatedMinutes: number;
  source: string;
  sourceUrl?: string;
  isSystemAuthored: boolean;
  isImportant?: boolean;
  answers?: Array<{ label: string; content: string; isCorrect: boolean }>;
}

export interface ReferenceSeed {
  chapterCode?: string;
  lessonCode?: string;
  title: string;
  sourceName: string;
  url: string;
  materialType: "THEORY" | "WORKSHEET" | "EXAM" | "SPECIAL_TOPIC";
  description: string;
}

export interface RichKnowledgeSeed {
  lessonCode: string;
  sectionType: "THEORY" | "FORMULA_TABLE" | "TIPS" | "DISTINCTION" | "EXAMPLE";
  title: string;
  content: string;
  tutorNote?: string;
  orderIndex: number;
}

export const CHAPTER_DOMAINS: Record<string, string> = {
  "T11-HK1-C1": "Đại số & Giải tích",
  "T11-HK1-C2": "Đại số & Giải tích",
  "T11-HK1-C3": "Thống kê & Xác suất",
  "T11-HK1-C4": "Hình học",
  "T11-HK1-C5": "Đại số & Giải tích",
  "T11-HK1-TN": "Hoạt động trải nghiệm",
  "T11-HK2-C6": "Đại số & Giải tích",
  "T11-HK2-C7": "Hình học",
  "T11-HK2-C8": "Thống kê & Xác suất",
  "T11-HK2-C9": "Đại số & Giải tích",
  "T11-HK2-TN": "Hoạt động trải nghiệm",
  "T11-HK2-OTCN": "Tổng hợp cả năm",
  "T11-HK2-CD": "Chuyên đề học tập",
};
