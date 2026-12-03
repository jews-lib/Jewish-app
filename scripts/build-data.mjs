import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = process.cwd();
const dataDir = path.join(root, "src", "data");
fs.mkdirSync(dataDir, { recursive: true });

const cacheFile = path.join(os.tmpdir(), "sefaria-index.json");

async function getIndex() {
  if (fs.existsSync(cacheFile)) {
    return JSON.parse(fs.readFileSync(cacheFile, "utf8"));
  }
  console.log("Fetching Sefaria library index...");
  const res = await fetch("https://www.sefaria.org/api/index", {
    headers: { Accept: "application/json", "User-Agent": "Otzar/1.0" },
  });
  if (!res.ok) throw new Error(`Sefaria index failed: ${res.status}`);
  const json = await res.json();
  fs.writeFileSync(cacheFile, JSON.stringify(json));
  return json;
}

function slugify(value) {
  return value
    .normalize("NFKD")
    .replace(/['’"]/g, "")
    .replace(/&/g, "and")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}

function clean(value) {
  if (!value) return "";
  return String(value)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function bookFromNode(node, categoryPath) {
  return {
    type: "book",
    title: node.title,
    heTitle: node.heTitle || "",
    description: clean(node.enShortDesc),
    heDescription: clean(node.heShortDesc),
    categories: node.categories || categoryPath,
    categoryPath,
    topCategory: categoryPath[0] || "",
    corpus: node.corpus || "",
    order: node.order ?? 0,
  };
}

function countBooks(node) {
  if (node.type === "book") return 1;
  return (
    (node.books?.length || 0) +
    node.children.reduce((total, child) => total + countBooks(child), 0)
  );
}

function categoryFromNode(node, parentPath, parentSlug) {
  const title = node.category || node.title;
  if (!title) return null;
  const pathTitles = [...parentPath, title];
  const slug = parentSlug ? `${parentSlug}/${slugify(title)}` : slugify(title);
  const contents = Array.isArray(node.contents) ? node.contents : [];
  const children = [];
  const books = [];

  for (const item of contents) {
    if (!item || typeof item !== "object") continue;
    if (item.category) {
      const child = categoryFromNode(item, pathTitles, slug);
      if (child) children.push(child);
    } else if (item.title) {
      books.push(bookFromNode(item, pathTitles));
    }
  }

  const result = {
    type: "category",
    title,
    heTitle: node.heCategory || node.heTitle || "",
    slug,
    path: pathTitles,
    description: clean(node.enShortDesc),
    heDescription: clean(node.heShortDesc),
    children,
    books,
    order: node.order ?? 0,
  };
  result.count = countBooks(result);
  return result;
}

const rawIndex = await getIndex();
const library = rawIndex
  .map((node) => categoryFromNode(node, [], ""))
  .filter(Boolean)
  .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));

fs.writeFileSync(path.join(dataDir, "library.json"), JSON.stringify(library));
console.log(
  `Library: ${library.length} top-level categories, ${library.reduce((n, c) => n + c.count, 0)} books`
);

const parshiyot = [
  ["bereshit", "Bereshit", "בראשית", "Genesis 1:1-6:8", "Genesis", "בראשית", 1],
  ["noach", "Noach", "נח", "Genesis 6:9-11:32", "Genesis", "בראשית", 1],
  ["lech-lecha", "Lech-Lecha", "לך־לך", "Genesis 12:1-17:27", "Genesis", "בראשית", 1],
  ["vayera", "Vayera", "וירא", "Genesis 18:1-22:24", "Genesis", "בראשית", 1],
  ["chayei-sara", "Chayei Sara", "חיי שרה", "Genesis 23:1-25:18", "Genesis", "בראשית", 1],
  ["toldot", "Toldot", "תולדות", "Genesis 25:19-28:9", "Genesis", "בראשית", 1],
  ["vayetzei", "Vayetzei", "ויצא", "Genesis 28:10-32:3", "Genesis", "בראשית", 1],
  ["vayishlach", "Vayishlach", "וישלח", "Genesis 32:4-36:43", "Genesis", "בראשית", 1],
  ["vayeshev", "Vayeshev", "וישב", "Genesis 37:1-40:23", "Genesis", "בראשית", 1],
  ["miketz", "Miketz", "מקץ", "Genesis 41:1-44:17", "Genesis", "בראשית", 1],
  ["vayigash", "Vayigash", "ויגש", "Genesis 44:18-47:27", "Genesis", "בראשית", 1],
  ["vayechi", "Vayechi", "ויחי", "Genesis 47:28-50:26", "Genesis", "בראשית", 1],
  ["shemot", "Shemot", "שמות", "Exodus 1:1-6:1", "Exodus", "שמות", 2],
  ["vaera", "Vaera", "וארא", "Exodus 6:2-9:35", "Exodus", "שמות", 2],
  ["bo", "Bo", "בא", "Exodus 10:1-13:16", "Exodus", "שמות", 2],
  ["beshalach", "Beshalach", "בשלח", "Exodus 13:17-17:16", "Exodus", "שמות", 2],
  ["yitro", "Yitro", "יתרו", "Exodus 18:1-20:23", "Exodus", "שמות", 2],
  ["mishpatim", "Mishpatim", "משפטים", "Exodus 21:1-24:18", "Exodus", "שמות", 2],
  ["terumah", "Terumah", "תרומה", "Exodus 25:1-27:19", "Exodus", "שמות", 2],
  ["tetzaveh", "Tetzaveh", "תצוה", "Exodus 27:20-30:10", "Exodus", "שמות", 2],
  ["ki-tisa", "Ki Tisa", "כי תשא", "Exodus 30:11-34:35", "Exodus", "שמות", 2],
  ["vayakhel", "Vayakhel", "ויקהל", "Exodus 35:1-38:20", "Exodus", "שמות", 2],
  ["pekudei", "Pekudei", "פקודי", "Exodus 38:21-40:38", "Exodus", "שמות", 2],
  ["vayikra", "Vayikra", "ויקרא", "Leviticus 1:1-5:26", "Leviticus", "ויקרא", 3],
  ["tzav", "Tzav", "צו", "Leviticus 6:1-8:36", "Leviticus", "ויקרא", 3],
  ["shmini", "Shmini", "שמיני", "Leviticus 9:1-11:47", "Leviticus", "ויקרא", 3],
  ["tazria", "Tazria", "תזריע", "Leviticus 12:1-13:59", "Leviticus", "ויקרא", 3],
  ["metzora", "Metzora", "מצרע", "Leviticus 14:1-15:33", "Leviticus", "ויקרא", 3],
  ["achrei-mot", "Achrei Mot", "אחרי מות", "Leviticus 16:1-18:30", "Leviticus", "ויקרא", 3],
  ["kedoshim", "Kedoshim", "קדושים", "Leviticus 19:1-20:27", "Leviticus", "ויקרא", 3],
  ["emor", "Emor", "אמור", "Leviticus 21:1-24:23", "Leviticus", "ויקרא", 3],
  ["behar", "Behar", "בהר", "Leviticus 25:1-26:2", "Leviticus", "ויקרא", 3],
  ["bechukotai", "Bechukotai", "בחוקתי", "Leviticus 26:3-27:34", "Leviticus", "ויקרא", 3],
  ["bamidbar", "Bamidbar", "במדבר", "Numbers 1:1-4:20", "Numbers", "במדבר", 4],
  ["nasso", "Nasso", "נשא", "Numbers 4:21-7:89", "Numbers", "במדבר", 4],
  ["behaalotcha", "Beha'alotcha", "בהעלותך", "Numbers 8:1-12:16", "Numbers", "במדבר", 4],
  ["shlach", "Sh'lach", "שלח", "Numbers 13:1-15:41", "Numbers", "במדבר", 4],
  ["korach", "Korach", "קרח", "Numbers 16:1-18:32", "Numbers", "במדבר", 4],
  ["chukat", "Chukat", "חקת", "Numbers 19:1-22:1", "Numbers", "במדבר", 4],
  ["balak", "Balak", "בלק", "Numbers 22:2-25:9", "Numbers", "במדבר", 4],
  ["pinchas", "Pinchas", "פינחס", "Numbers 25:10-30:1", "Numbers", "במדבר", 4],
  ["matot", "Matot", "מטות", "Numbers 30:2-32:42", "Numbers", "במדבר", 4],
  ["masei", "Masei", "מסעי", "Numbers 33:1-36:13", "Numbers", "במדבר", 4],
  ["devarim", "Devarim", "דברים", "Deuteronomy 1:1-3:22", "Deuteronomy", "דברים", 5],
  ["vaetchanan", "Va'etchanan", "ואתחנן", "Deuteronomy 3:23-7:11", "Deuteronomy", "דברים", 5],
  ["eikev", "Eikev", "עקב", "Deuteronomy 7:12-11:25", "Deuteronomy", "דברים", 5],
  ["reeh", "Re'eh", "ראה", "Deuteronomy 11:26-16:17", "Deuteronomy", "דברים", 5],
  ["shoftim", "Shoftim", "שופטים", "Deuteronomy 16:18-21:9", "Deuteronomy", "דברים", 5],
  ["ki-teitzei", "Ki Teitzei", "כי תצא", "Deuteronomy 21:10-25:19", "Deuteronomy", "דברים", 5],
  ["ki-tavo", "Ki Tavo", "כי תבוא", "Deuteronomy 26:1-29:8", "Deuteronomy", "דברים", 5],
  ["nitzavim", "Nitzavim", "נצבים", "Deuteronomy 29:9-30:20", "Deuteronomy", "דברים", 5],
  ["vayelech", "Vayelech", "וילך", "Deuteronomy 31:1-31:30", "Deuteronomy", "דברים", 5],
  ["haazinu", "Ha'azinu", "האזינו", "Deuteronomy 32:1-32:52", "Deuteronomy", "דברים", 5],
  ["vezot-haberakhah", "Vezot Haberakhah", "וזאת הברכה", "Deuteronomy 33:1-34:12", "Deuteronomy", "דברים", 5],
].map(([slug, name, he, ref, book, bookHe, bookNumber]) => ({
  slug,
  name,
  he,
  ref,
  book,
  bookHe,
  bookNumber,
}));

const tikkunSource = path.join(
  os.tmpdir(),
  "tikkun-src",
  "tikkun.io-develop",
  "src",
  "data"
);
const tocSource = path.join(tikkunSource, "tables-of-contents", "torah.json");
const toc = fs.existsSync(tocSource)
  ? JSON.parse(fs.readFileSync(tocSource, "utf8"))
  : null;

function pageForRef(ref) {
  if (!toc) return null;
  const match = ref.match(/^([A-Za-z]+) (\d+):(\d+)$/);
  if (!match) return null;
  const [, bookName, chapter, verse] = match;
  const bookNumber = {
    Genesis: "1",
    Exodus: "2",
    Leviticus: "3",
    Numbers: "4",
    Deuteronomy: "5",
  }[bookName];
  if (!bookNumber) return null;
  return toc[bookNumber]?.[chapter]?.[verse] || null;
}

for (const parsha of parshiyot) {
  const [start, end] = parsha.ref.split("-");
  const startBook = start.split(" ")[0];
  const endRef = end.includes(":") && !end.includes(" ")
    ? `${startBook} ${end}`
    : end;
  const startPos = pageForRef(start);
  const endPos = pageForRef(endRef);
  parsha.tikkun = {
    startPage: startPos?.p ?? null,
    startLine: startPos?.l ?? null,
    endPage: endPos?.p ?? null,
    endLine: endPos?.l ?? null,
  };
}

fs.writeFileSync(path.join(dataDir, "parshiyot.json"), JSON.stringify(parshiyot, null, 2));
console.log(`Parshiyot: ${parshiyot.length}`);

const pagesSource = path.join(tikkunSource, "pages", "torah");
const pagesDest = path.join(root, "public", "tikkun", "pages");

if (fs.existsSync(pagesSource)) {
  fs.mkdirSync(pagesDest, { recursive: true });
  let copied = 0;
  for (const file of fs.readdirSync(pagesSource)) {
    if (!file.endsWith(".json")) continue;
    fs.copyFileSync(path.join(pagesSource, file), path.join(pagesDest, file));
    copied++;
  }
  fs.copyFileSync(tocSource, path.join(dataDir, "tikkun-toc.json"));
  fs.mkdirSync(path.join(root, "public", "tikkun"), { recursive: true });
  fs.copyFileSync(tocSource, path.join(root, "public", "tikkun", "toc.json"));
  console.log(`Tikkun pages copied: ${copied}`);
} else {
  console.warn("Tikkun source not found — skipping page copy.");
}
