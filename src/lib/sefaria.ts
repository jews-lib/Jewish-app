import { cleanSefariaHtml } from "./sanitize";
import { normalizeRef, refToTitle, stripHtml, truncate } from "./text";
import type {
  CalendarData,
  CalendarItem,
  CommentaryData,
  CommentaryGroup,
  ConnectionGroup,
  SearchResponse,
  TextData,
  TextSegment,
} from "./types";

const BASE = process.env.SEFARIA_API_BASE || "https://www.sefaria.org";
const HEADERS = {
  Accept: "application/json",
  "User-Agent": "Otzar/1.0 (a Jewish library for learning)",
};

export class SefariaError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.name = "SefariaError";
    this.status = status;
  }
}

async function fetchJson<T>(
  path: string,
  revalidate = 86_400,
  timeout = 18_000
): Promise<T> {
  const url = path.startsWith("http") ? path : `${BASE}${path}`;
  let response: Response;
  try {
    response = await fetch(url, {
      headers: HEADERS,
      signal: AbortSignal.timeout(timeout),
      next: { revalidate },
    });
  } catch {
    throw new SefariaError(
      "The library could not be reached. Please try again in a moment.",
      504
    );
  }
  if (!response.ok) {
    if (response.status === 404) {
      throw new SefariaError(
        "That reference was not found in the library. Check the spelling or try a broader reference.",
        404
      );
    }
    throw new SefariaError(
      `The library returned an unexpected response (${response.status}).`,
      response.status >= 500 ? 502 : response.status
    );
  }
  try {
    return (await response.json()) as T;
  } catch {
    throw new SefariaError("The library returned an unreadable response.", 502);
  }
}

function flattenText(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(flattenText);
  if (typeof value === "string") return [value];
  if (value == null) return [];
  return [String(value)];
}

function textOf(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return String(record.en ?? record.he ?? "");
  }
  return "";
}

interface RawTextResponse {
  ref?: string;
  heRef?: string;
  book?: string;
  indexTitle?: string;
  heIndexTitle?: string;
  heTitle?: string;
  categories?: string[];
  sectionNames?: string[];
  sections?: number[];
  sectionRef?: string;
  text?: unknown;
  he?: unknown;
  next?: string | null;
  prev?: string | null;
  textDepth?: number;
  versionTitle?: string;
  heVersionTitle?: string;
  isChapter?: boolean;
  error?: string;
}

export async function getText(rawRef: string): Promise<TextData> {
  const ref = normalizeRef(rawRef);
  if (!ref) throw new SefariaError("A text reference is required.", 400);

  const json = await fetchJson<RawTextResponse>(
    `/api/texts/${encodeURIComponent(ref)}?context=0&commentary=0&pad=0`,
    86_400,
    20_000
  );
  if (!json || json.error) {
    throw new SefariaError("That reference could not be opened.", 404);
  }

  const heParts = flattenText(json.he);
  const enParts = flattenText(json.text);
  const count = Math.max(heParts.length, enParts.length, 1);
  const sections = Array.isArray(json.sections) ? json.sections : [];
  const sectionNames = Array.isArray(json.sectionNames) ? json.sectionNames : [];
  const textDepth = Number(json.textDepth) || sections.length || 1;
  const verseStart = Number(sections[1]) || 1;
  const numbered = sectionNames.includes("Verse") || sectionNames.includes("Daf");
  const isComment = sectionNames.includes("Comment");

  const segments: TextSegment[] = Array.from({ length: count }, (_, index) => ({
    he: cleanSefariaHtml(heParts[index] ?? ""),
    en: cleanSefariaHtml(enParts[index] ?? ""),
    label: isComment
      ? String(index + 1)
      : numbered && textDepth >= 2
        ? String(verseStart + index)
        : String(index + 1),
  }));

  if (!segments.some((segment) => segment.he || segment.en)) {
    throw new SefariaError("This text is not available yet.", 404);
  }

  const normalized = json.ref || ref;
  const sectionRef = json.sectionRef || normalized;
  const isChapter =
    typeof json.isChapter === "boolean"
      ? json.isChapter
      : normalized.replace(/\s+/g, " ") === sectionRef.replace(/\s+/g, " ");

  return {
    ref: normalized,
    heRef: json.heRef || normalized,
    title: json.indexTitle || json.book || refToTitle(normalized),
    heTitle: json.heIndexTitle || json.heTitle || "",
    book: json.book || "",
    categories: Array.isArray(json.categories) ? json.categories : [],
    category: json.categories?.[json.categories.length - 1] || "",
    topCategory: json.categories?.[0] || "",
    sectionNames,
    segments,
    next: isChapter ? json.next || null : null,
    prev: isChapter ? json.prev || null : null,
    sectionRef,
    isChapter,
    textDepth,
    versionTitle: json.versionTitle || "Sefaria",
    heVersionTitle: json.heVersionTitle || "Sefaria",
  };
}

const linkCache = new Map<string, { expires: number; data: CommentaryData }>();

const COMMENTARY_RANK = [
  "Rashi",
  "Ramban",
  "Ibn Ezra",
  "Sforno",
  "Rashbam",
  "Or HaChaim",
  "Kli Yakar",
  "Tosafot",
  "Tosafos",
  "Maharsha",
  "Ritva",
  "Ran",
  "Meiri",
  "Rosh",
  "Rif",
  "Bartenura",
  "Mishnah Berurah",
  "Steinsaltz",
  "Malbim",
  "Radak",
  "Metzudat David",
  "Metzudat Zion",
];

function rankCommentary(title: string): number {
  const index = COMMENTARY_RANK.findIndex((name) => title.includes(name));
  return index === -1 ? 99 : index;
}

interface RawLink {
  ref?: string;
  index_title?: string;
  heIndexTitle?: string;
  category?: string;
  type?: string;
  collectiveTitle?: { en?: string; he?: string };
  sourceHasEn?: boolean;
}

export async function getCommentary(rawRef: string): Promise<CommentaryData> {
  const ref = normalizeRef(rawRef);
  if (!ref) return { groups: [], connections: [] };

  const cached = linkCache.get(ref);
  if (cached && cached.expires > Date.now()) return cached.data;

  let links: RawLink[] = [];
  try {
    // Filtering to Commentary keeps this response under Next's 2 MB data-cache
    // limit; the unfiltered chapter link graph can exceed 8 MB on large books.
    const response = await fetchJson<RawLink[] | { error?: string }>(
      `/api/links/${encodeURIComponent(ref)}?with_text=0&category=Commentary`,
      604_800,
      22_000
    );
    if (Array.isArray(response)) links = response;
  } catch {
    return { groups: [], connections: [] };
  }

  const groups = new Map<string, CommentaryGroup>();
  const connections = new Map<string, number>();

  for (const link of links) {
    const category = link.category || "Other";
    if (category !== "Commentary" && link.type !== "commentary") {
      connections.set(category, (connections.get(category) || 0) + 1);
      continue;
    }
    const title = link.index_title || link.collectiveTitle?.en || "";
    if (!title) continue;
    const existing = groups.get(title);
    if (existing) {
      existing.count += 1;
    } else {
      groups.set(title, {
        title,
        heTitle: link.heIndexTitle || link.collectiveTitle?.he || "",
        count: 1,
        ref: link.ref || "",
      });
    }
  }

  const data: CommentaryData = {
    groups: [...groups.values()]
      .sort(
        (a, b) =>
          rankCommentary(a.title) - rankCommentary(b.title) ||
          b.count - a.count ||
          a.title.localeCompare(b.title)
      )
      .slice(0, 30),
    connections: [...connections.entries()]
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8),
  };

  linkCache.set(ref, { expires: Date.now() + 6 * 60 * 60 * 1000, data });
  return data;
}

interface RawCalendarItem {
  title?: string | { en?: string; he?: string };
  displayValue?: string | { en?: string; he?: string };
  ref?: string;
  heRef?: string;
  url?: string;
  category?: string;
  description?: string | { en?: string; he?: string };
  order?: number;
  extraDetails?: { aliyot?: string[] };
}

interface RawCalendarResponse {
  date?: string;
  timezone?: string;
  calendar_items?: RawCalendarItem[];
}

export async function getCalendar(): Promise<CalendarData> {
  const json = await fetchJson<RawCalendarResponse>("/api/calendars", 1_800);
  const items: CalendarItem[] = (json.calendar_items || [])
    .map((item) => ({
      title: textOf(item.title),
      heTitle: typeof item.title === "object" ? item.title?.he || "" : "",
      displayValue: textOf(item.displayValue),
      heDisplayValue:
        typeof item.displayValue === "object" ? item.displayValue?.he || "" : "",
      ref: item.ref || "",
      heRef: item.heRef || "",
      url: item.url || "",
      category: item.category || "",
      description:
        typeof item.description === "string"
          ? item.description
          : item.description?.en || "",
      heDescription:
        typeof item.description === "object" ? item.description?.he || "" : "",
      order: item.order ?? 0,
      aliyot: Array.isArray(item.extraDetails?.aliyot)
        ? item.extraDetails!.aliyot!
        : [],
    }))
    .sort((a, b) => a.order - b.order);

  return {
    date: json.date || new Date().toISOString().slice(0, 10),
    timezone: json.timezone || "UTC",
    items,
  };
}

interface RawSearchResponse {
  took?: number;
  hits?: {
    total?: { value?: number } | number;
    hits?: Array<{
      _source?: {
        ref?: string;
        heRef?: string;
        categories?: string[];
        path?: string;
        lang?: string;
        exact?: string;
        naive_lemmatizer?: string;
        text?: string;
      };
    }>;
  };
}

export async function searchSefaria(
  query: string,
  size = 20,
  from = 0
): Promise<SearchResponse> {
  const q = query.trim();
  if (!q) return { total: 0, hits: [] };

  const json = await fetchJson<RawSearchResponse>(
    `/api/search/text/_search?q=${encodeURIComponent(q)}&size=${size}&from=${from}`,
    300,
    22_000
  );
  const rawHits = json.hits?.hits || [];
  const totalValue = json.hits?.total;
  const total =
    typeof totalValue === "number" ? totalValue : totalValue?.value ?? rawHits.length;

  return {
    total,
    took: json.took,
    hits: rawHits.map((hit) => {
      const source = hit._source || {};
      const ref = source.ref || "";
      const snippetSource =
        source.exact || source.naive_lemmatizer || source.text || "";
      return {
        ref,
        heRef: source.heRef || "",
        title: refToTitle(ref),
        categories: Array.isArray(source.categories) ? source.categories : [],
        snippet: truncate(stripHtml(snippetSource), 260),
        lang: source.lang || "en",
        path: source.path || "",
      };
    }),
  };
}

export interface BookShape {
  title: string;
  heTitle: string;
  section: string;
  book: string;
  /** Number of primary sections: chapters, dapim (sides), simanim, etc. */
  length: number;
  /** A resolvable Sefaria ref for the opening of the work. */
  startRef: string;
  sectionNames: string[];
  addressTypes: string[];
  depth: number;
}

interface RawIndexNode {
  title?: string;
  key?: string;
  nodeType?: string;
  depth?: number;
  lengths?: number[];
  sectionNames?: string[];
  addressTypes?: string[];
  nodes?: RawIndexNode[];
}

interface RawIndexTitle {
  title?: string;
  heTitle?: string;
  categories?: string[];
  sectionNames?: string[];
  schema?: {
    sectionNames?: string[];
    addressTypes?: string[];
    lengths?: number[];
    depth?: number;
    nodes?: RawIndexNode[];
  };
}

/** Walk collection-style schemas to the first addressable section. */
function firstSchemaPath(nodes: RawIndexNode[] | undefined): string[] | null {
  for (const node of nodes || []) {
    const label = (node.title || node.key || "").trim();
    if (!label) continue;
    if (node.nodes?.length) {
      const child = firstSchemaPath(node.nodes);
      if (child) return [label, ...child];
      continue;
    }
    return [label];
  }
  return null;
}

export async function getShape(title: string): Promise<BookShape | null> {
  const clean = title.replace(/_/g, " ").trim();
  try {
    // The index endpoint describes the top-level address structure. The shape
    // endpoint's "chapters" array holds section lengths, not chapter numbers.
    const json = await fetchJson<RawIndexTitle[] | RawIndexTitle>(
      `/api/index/${encodeURIComponent(clean)}`,
      604_800
    );
    const meta = Array.isArray(json) ? json[0] : json;
    if (!meta) return null;
    const schema = meta.schema || {};
    const lengths = (schema.lengths || []).map(Number).filter(Number.isFinite);
    const length = lengths[0] || 0;
    const title = meta.title || clean;
    const sectionNames = schema.sectionNames || meta.sectionNames || [];
    const base = {
      title,
      heTitle: meta.heTitle || "",
      section: meta.categories?.[0] || "",
      book: title,
      sectionNames,
      addressTypes: schema.addressTypes || [],
      depth: schema.depth || 1,
    };

    if (length) {
      // A Daf shape counts sides from 1a, so the first written daf is 2a.
      const firstSection = sectionNames[0] === "Daf" ? "2a" : "1";
      return { ...base, length, startRef: `${title}.${firstSection}` };
    }

    // Siddurim, responsa, and other collections use nested schema nodes rather
    // than a single numbered sequence. The first leaf is still a valid ref.
    const path = firstSchemaPath(schema.nodes);
    if (!path) return null;
    return {
      ...base,
      length: 0,
      startRef: `${title}, ${path.join(", ")} 1`,
      depth: (schema.depth || 1) + path.length,
    };
  } catch {
    return null;
  }
}

export interface NameCompletion {
  title: string;
  key: string;
  type: string;
}

export async function getNameCompletions(query: string): Promise<NameCompletion[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  try {
    const json = await fetchJson<{
      completion_objects?: Array<{ title?: string; key?: string; type?: string }>;
    }>(`/api/name/${encodeURIComponent(q)}`, 86_400);
    return (json.completion_objects || [])
      .filter((item) => item.type === "ref" && item.title)
      .slice(0, 8)
      .map((item) => ({
        title: item.title as string,
        key: item.key || item.title || "",
        type: item.type || "ref",
      }));
  } catch {
    return [];
  }
}
