export type Category = 'TWK' | 'TIU' | 'TKP' | 'SKB';
export type ExamMode = 'SKD' | Category;
export type QuestionOrder = 'cat' | 'random' | 'bank';
export type ValidationMode = 'live' | 'end';
export type AppView = 'home' | 'exam' | 'res';
export type ReviewFilter = 'all' | 'wrong' | 'empty';
export type ThemePreference = 'light' | 'dark';

export interface Question {
  cat: Category;
  soal: string;
  opt: Record<string, string>;
  note: Record<string, string>;
  jawab?: string;
  skor?: Record<string, number>;
  pembahasan?: string;
  hitungan?: string;
  detail?: string;
  instansi?: string;
  src: string;
}

export interface DocLink {
  label: string;
  url: string;
}

export interface CatConfig {
  mode: ExamMode;
  order: QuestionOrder;
  validate: ValidationMode;
  durs: Record<ExamMode, number>;
  n: Record<Category, number>;
  pg: Record<Category, number>;
  target: number;
  targets?: Record<ExamMode, number>;
  skbInstansi: string;
  api: string;
  key: string;
  docs: DocLink[];
  paste: string;
}

export interface HistoryRecord {
  tgl: string;
  mode: ExamMode;
  skor: number;
  maks: number;
  lulus: boolean;
  detail: Record<string, number>;
}

export interface CategoryScoreSummary {
  s: number; // score achieved
  m: number; // max possible score
  n: number; // total questions
  b: number; // full-score count
}

export interface ExamState {
  qs: Question[];
  ans: Record<number, string>;
  ragu: Record<number, boolean>;
  i: number;
  t: number; // seconds remaining
  done: boolean;
  R?: Record<string, CategoryScoreSummary>;
  skor?: number;
  maks?: number;
  lulus?: boolean;
}

export interface PromptSettings {
  k: ExamMode;
  n: number;
  topik: string;
  lvl: string;
  len: 'artikel' | 'ringkas';
  bid: string;
}
