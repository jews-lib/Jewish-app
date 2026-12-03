export interface LibraryBook {
  type: "book";
  title: string;
  heTitle: string;
  description: string;
  heDescription: string;
  categories: string[];
  categoryPath: string[];
  topCategory: string;
  corpus: string;
  order: number;
}

export interface LibraryCategory {
  type: "category";
  title: string;
  heTitle: string;
  slug: string;
  path: string[];
  description: string;
  heDescription: string;
  children: LibraryCategory[];
  books: LibraryBook[];
  order: number;
  count: number;
}

export type Library = LibraryCategory[];

export interface TextSegment {
  he: string;
  en: string;
  label: string;
}

export interface TextData {
  ref: string;
  heRef: string;
  title: string;
  heTitle: string;
  book: string;
  categories: string[];
  category: string;
  topCategory: string;
  sectionNames: string[];
  segments: TextSegment[];
  next: string | null;
  prev: string | null;
  sectionRef: string;
  isChapter: boolean;
  textDepth: number;
  versionTitle: string;
  heVersionTitle: string;
}

export interface CommentaryGroup {
  title: string;
  heTitle: string;
  count: number;
  ref: string;
}

export interface ConnectionGroup {
  category: string;
  count: number;
}

export interface CommentaryData {
  groups: CommentaryGroup[];
  connections: ConnectionGroup[];
}

export interface CalendarItem {
  title: string;
  heTitle: string;
  displayValue: string;
  heDisplayValue: string;
  ref: string;
  heRef: string;
  url: string;
  category: string;
  description: string;
  heDescription: string;
  order: number;
  aliyot: string[];
}

export interface CalendarData {
  date: string;
  timezone: string;
  items: CalendarItem[];
}

export interface SearchHit {
  ref: string;
  heRef: string;
  title: string;
  categories: string[];
  snippet: string;
  lang: string;
  path: string;
}

export interface SearchResponse {
  total: number;
  hits: SearchHit[];
  took?: number;
}

export interface HebcalEvent {
  date: string;
  title: string;
  hebrew: string;
  category: string;
  subcat?: string;
  memo?: string;
}

export interface Bookmark {
  id: string;
  ref: string;
  title: string;
  heRef: string;
  category: string;
  createdAt: number;
}

export interface Note {
  id: string;
  ref: string;
  title: string;
  body: string;
  category: string;
  segment?: number;
  createdAt: number;
  updatedAt: number;
}

export interface Highlight {
  id: string;
  ref: string;
  segment: number;
  text: string;
  color: "gold" | "olive" | "wine" | "blue";
  createdAt: number;
}

export interface HistoryEntry {
  id: string;
  ref: string;
  title: string;
  heRef: string;
  category: string;
  viewedAt: number;
}

export type ThemeMode = "light" | "dark" | "system";
export type LanguageMode = "both" | "he" | "en";

export interface Settings {
  theme: ThemeMode;
  fontSize: number;
  language: LanguageMode;
  showNikkud: boolean;
  showTeamim: boolean;
}

export interface TikkunVerse {
  book: number;
  chapter: number;
  verse: number;
}

export interface TikkunAliyah {
  standard: number;
  double?: number;
}

export interface TikkunLine {
  text: string[][];
  verses: TikkunVerse[];
  aliyot: TikkunAliyah[];
  isPetucha: boolean;
}

export interface TikkunParsha {
  slug: string;
  name: string;
  he: string;
  ref: string;
  book: string;
  bookHe: string;
  bookNumber: number;
  tikkun: {
    startPage: number | null;
    startLine: number | null;
    endPage: number | null;
    endLine: number | null;
  };
}

export interface RecommendationSeed {
  ref: string;
  title: string;
  heTitle: string;
  category: string;
  description: string;
  reason: string;
}

export interface Recommendation extends RecommendationSeed {
  href: string;
}
