export type MemoryPackColor = "sky" | "indigo" | "emerald" | "amber" | "rose" | "violet";

export interface FormulaCardItem {
  id: string;
  name: string;
  latex: string;
  tip: string;
  example?: string;
}

export interface FormulaGroup {
  id: string;
  topic: string;
  color: MemoryPackColor;
  tagline: string;
  mnemonic: string;
  items: FormulaCardItem[];
}

export interface ComparisonTable {
  id: string;
  title: string;
  subtitle: string;
  columns: string[];
  rows: Array<{
    criteria: string;
    values: string[];
  }>;
}

export interface DecisionCase {
  id: string;
  pattern: string;
  badge: string;
  method: string;
  steps: string[];
  miniExample: string;
}

export interface DecisionFlow {
  id: string;
  title: string;
  subtitle: string;
  cases: DecisionCase[];
}

export interface MistakeAlert {
  id: string;
  topic: string;
  wrong: string;
  right: string;
  reason: string;
}

export interface MemoryFlashcard {
  id: string;
  topic: string;
  front: string;
  back: string;
  hint?: string;
}

export interface StudyMemoryPack {
  version: number;
  title: string;
  subtitle: string;
  studentName?: string;
  sessionDate: string;
  tutorName: string;
  summaryBullets: string[];
  formulaGroups: FormulaGroup[];
  comparisonTables: ComparisonTable[];
  decisionFlows: DecisionFlow[];
  mistakeAlerts: MistakeAlert[];
  flashcards: MemoryFlashcard[];
  checklist: string[];
  homework: string;
  zaloMessage: string;
  generatedBy?: "gemini" | "smart-engine" | "manual";
}

export interface SessionNoteDTO {
  id: string;
  studentId: string | null;
  student: { id: string; fullName: string; className: string } | null;
  studyRecordId: string | null;
  title: string;
  sessionDate: string;
  selectedLessonIds: string[];
  customTopics: string[];
  rawNotes: string;
  weakPoints: string;
  homeworkNotes: string;
  memoryPack: StudyMemoryPack;
  templateStyle: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}
