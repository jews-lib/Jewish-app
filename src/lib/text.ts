/**
 * Shared Hebrew-text helpers. These run on both the server and the client,
 * so they deliberately avoid any Node-only APIs.
 */

const TEAMIM = /[\u0591-\u05AF]/g;
const NIKKUD = /[\u05B0-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]/g;
const ALL_MARKS = /[\u0591-\u05AF\u05B0-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]/g;

export const stripTeamim = (value: string) => value.replace(TEAMIM, "");
export const stripNikkud = (value: string) => value.replace(NIKKUD, "");
export const stripMarks = (value: string) => value.replace(ALL_MARKS, "");

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
};

export function decodeEntities(value: string): string {
  return value.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, entity: string) => {
    if (entity.startsWith("#x") || entity.startsWith("#X")) {
      const code = Number.parseInt(entity.slice(2), 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    if (entity.startsWith("#")) {
      const code = Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return ENTITIES[entity.toLowerCase()] ?? match;
  });
}

export function stripHtml(value: string): string {
  if (!value) return "";
  return decodeEntities(
    value
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<\/(p|div|li|h[1-6])>/gi, " ")
      .replace(/<[^>]*>/g, "")
  )
    .replace(/\s+/g, " ")
    .trim();
}

export function truncate(value: string, max = 180): string {
  const clean = stripHtml(value);
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max).replace(/\s+\S*$/, "")}…`;
}

/** Hebrew numerals 1–999, with geresh / gershayim. */
export function toHebrewNumeral(input: number, punctuate = true): string {
  const n = Math.max(0, Math.floor(input));
  if (n === 0) return "אפס";
  const ones = ["", "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט"];
  const tens = ["", "י", "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ"];
  const hundreds = ["", "ק", "ר", "ש", "ת"];

  let remainder = n % 1000;
  let out = "";
  while (remainder >= 400) {
    out += "ת";
    remainder -= 400;
  }
  if (remainder >= 100) {
    out += hundreds[Math.floor(remainder / 100)];
    remainder %= 100;
  }
  if (remainder === 15) {
    out += "טו";
    remainder = 0;
  } else if (remainder === 16) {
    out += "טז";
    remainder = 0;
  }
  if (remainder >= 10) {
    out += tens[Math.floor(remainder / 10)];
    remainder %= 10;
  }
  if (remainder > 0) out += ones[remainder];
  if (!out) out = "א";
  if (!punctuate) return out;
  if (out.length === 1) return `${out}׳`;
  return `${out.slice(0, -1)}״${out.slice(-1)}`;
}

export function hebrewYearLetters(year: number): string {
  return toHebrewNumeral(year % 1000);
}

const HEBREW_MONTHS: Record<string, string> = {
  Tishri: "תשרי",
  Tishrei: "תשרי",
  Heshvan: "חשוון",
  Cheshvan: "חשוון",
  Kislev: "כסלו",
  Tevet: "טבת",
  Teveth: "טבת",
  Shevat: "שבט",
  "Adar I": "אדר א׳",
  "Adar II": "אדר ב׳",
  Adar: "אדר",
  Nisan: "ניסן",
  Nissan: "ניסן",
  Iyar: "אייר",
  Iyyar: "אייר",
  Sivan: "סיון",
  Tamuz: "תמוז",
  Tammuz: "תמוז",
  Av: "אב",
  Elul: "אלול",
};

export interface HebrewDateParts {
  day: number;
  month: string;
  monthHe: string;
  year: number;
}

export function getHebrewDateParts(date: Date): HebrewDateParts {
  const parts = new Intl.DateTimeFormat("en-US-u-ca-hebrew", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).formatToParts(date);
  const day = Number(parts.find((p) => p.type === "day")?.value ?? "1");
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const year = Number(parts.find((p) => p.type === "year")?.value ?? "0");
  return {
    day,
    month,
    monthHe: HEBREW_MONTHS[month] ?? month,
    year,
  };
}

export function formatHebrewDate(date: Date, includeYear = true): string {
  const { day, monthHe, year } = getHebrewDateParts(date);
  return [toHebrewNumeral(day), monthHe, includeYear ? hebrewYearLetters(year) : ""]
    .filter(Boolean)
    .join(" ");
}

export function formatEnglishHebrewDate(date: Date): string {
  const { day, month, year } = getHebrewDateParts(date);
  return `${day} ${month} ${year}`;
}

export function formatGregorianDate(date: Date, withYear = true): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    ...(withYear ? { year: "numeric" } : {}),
  }).format(date);
}

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseISODate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, (month || 1) - 1, day || 1, 12);
}

export function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function getMonthMatrix(year: number, month: number): (Date | null)[][] {
  const first = new Date(year, month, 1, 12);
  const start = first.getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: start }, () => null),
    ...Array.from({ length: days }, (_, i) => new Date(year, month, i + 1, 12)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export interface TikkunOptions {
  mode: "kri" | "ketiv";
  showNikkud: boolean;
  showTeamim: boolean;
}

export interface ResolvedTikkunLine {
  text: string;
  petucha: boolean;
  nunHafucha: boolean;
}

/**
 * Resolve the special tikkun.io line markup:
 *   #(פ)      petucha (open paragraph)
 *   #(׆)      nun hafucha
 *   #[...]    ketiv / kri variant (the unmarked word is the ketiv,
 *             the bracketed word is the kri reading)
 *   #word     a word-boundary marker used by the source data
 */
export function resolveTikkunLine(
  input: string,
  { mode, showNikkud, showTeamim }: TikkunOptions
): ResolvedTikkunLine {
  let petucha = false;
  let nunHafucha = false;
  let text = input;

  if (text.includes("#(פ)")) petucha = true;
  if (text.includes("#(׆)")) nunHafucha = true;

  text = text.replace(/#\(פ\)/g, " ").replace(/#\(׆\)/g, " ׆ ");

  text = text.replace(/([^\s#]*)#\[([^\]]*)\]/g, (_match, base: string, variant: string) => {
    if (mode === "kri") return variant || base;
    return base || "";
  });
  text = text.replace(/#\[([^\]]*)\]/g, (_match, variant: string) =>
    mode === "kri" ? variant : ""
  );
  text = text.replace(/#(?=[\u0590-\u05FF])/g, "");

  if (!showNikkud) text = stripNikkud(text);
  if (!showTeamim) text = stripTeamim(text);
  if (mode === "ketiv") text = stripMarks(text);

  text = text.replace(/\s{2,}/g, " ").trim();
  return { text, petucha, nunHafucha };
}

export function aliyahLabel(aliyah: { standard?: number; double?: number }): string {
  if (!aliyah?.standard) return "";
  return toHebrewNumeral(aliyah.standard);
}

export function aliyahTitle(aliyah: { standard?: number; double?: number }): string {
  if (!aliyah?.standard) return "";
  const base = `Aliyah ${aliyah.standard}`;
  return aliyah.double ? `${base} · double reading ${aliyah.double}` : base;
}

/** Sefaria refs are dot-separated; the last segment is often the address. */
export function refToTitle(ref: string): string {
  const cleaned = ref.replace(/[._]/g, " ").trim();
  const match = cleaned.match(/^(.*?)\s+[\d:]+[a-z]?(?:[.:]\d+)*(?:-[\d:.a-z]+)?$/i);
  return (match?.[1] || cleaned).trim();
}

export function normalizeRef(ref: string): string {
  let decoded = ref;
  try {
    decoded = decodeURIComponent(ref);
  } catch {
    decoded = ref;
  }
  return decoded
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^\/+|\/+$/g, "")
    .trim();
}

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/['’"]/g, "")
    .replace(/&/g, "and")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}

export const HIGHLIGHT_COLORS = {
  gold: {
    label: "Gold",
    dot: "bg-gold",
    wash: "bg-gold/20",
    border: "border-gold/40",
  },
  olive: {
    label: "Olive",
    dot: "bg-olive",
    wash: "bg-olive/20",
    border: "border-olive/40",
  },
  wine: {
    label: "Wine",
    dot: "bg-wine",
    wash: "bg-wine/20",
    border: "border-wine/40",
  },
  blue: {
    label: "Blue",
    dot: "bg-blue",
    wash: "bg-blue/20",
    border: "border-blue/40",
  },
} as const;
