import type {
  Bookmark,
  HistoryEntry,
  Note,
  Recommendation,
  RecommendationSeed,
} from "./types";

export const SEEDS: RecommendationSeed[] = [
  {
    ref: "Genesis 1:1",
    title: "Genesis 1",
    heTitle: "בראשית א׳",
    category: "Tanakh",
    description: "The creation of the world, in seven days, and the first Shabbat.",
    reason: "The natural first page of the library.",
  },
  {
    ref: "Exodus 14:15",
    title: "The Sea of Reeds",
    heTitle: "ים סוף",
    category: "Tanakh",
    description: "Israel stands at the water's edge — and the sea opens.",
    reason: "One of the Torah's most cinematic moments.",
  },
  {
    ref: "Deuteronomy 6:4",
    title: "Shema Yisrael",
    heTitle: "שמע ישראל",
    category: "Tanakh",
    description: "The declaration of God's oneness that opens the daily prayers.",
    reason: "A verse every Jewish learner returns to.",
  },
  {
    ref: "Psalms 23",
    title: "The Lord is My Shepherd",
    heTitle: "מזמור כ״ג",
    category: "Tanakh",
    description: "A psalm of trust for the valley of the shadow of death.",
    reason: "The most beloved psalm in the Psalter.",
  },
  {
    ref: "Psalms 121",
    title: "I Lift My Eyes",
    heTitle: "שיר למעלות",
    category: "Tanakh",
    description: "A song for travellers and for anyone looking upward.",
    reason: "A short psalm with a long reach.",
  },
  {
    ref: "Proverbs 3:13",
    title: "Happy Is the One Who Finds Wisdom",
    heTitle: "אשרי אדם מצא חכמה",
    category: "Tanakh",
    description: "Wisdom as a tree of life, more precious than pearls.",
    reason: "A proverb to carry into the day.",
  },
  {
    ref: "Isaiah 1:1",
    title: "The Vision of Isaiah",
    heTitle: "חזון ישעיהו",
    category: "Tanakh",
    description: "The prophet opens with a courtroom, a call, and a promise.",
    reason: "Enter the prophetic books at full volume.",
  },
  {
    ref: "Micah 6:8",
    title: "What the Lord Requires",
    heTitle: "מה ה׳ דורש ממך",
    category: "Tanakh",
    description: "Do justice, love kindness, walk humbly with your God.",
    reason: "Three lines that summarize a life.",
  },
  {
    ref: "Mishnah Avot 1:1",
    title: "The Chain of Tradition",
    heTitle: "מסכת אבות",
    category: "Mishnah",
    description: "From Moses at Sinai to the Men of the Great Assembly.",
    reason: "The best doorway into Mishnah.",
  },
  {
    ref: "Mishnah Berakhot 1:1",
    title: "The Shema at Night",
    heTitle: "משנה ברכות",
    category: "Mishnah",
    description: "When do we read the Shema in the evening? The first mishnah of the Talmud.",
    reason: "See where the Talmud begins.",
  },
  {
    ref: "Berakhot 2a",
    title: "The First Daf",
    heTitle: "ברכות ב׳",
    category: "Talmud",
    description: "The opening page of the Babylonian Talmud — questions upon questions.",
    reason: "The classic first page of daf yomi.",
  },
  {
    ref: "Shabbat 31a",
    title: "The Golden Rule",
    heTitle: "שבת ל״א",
    category: "Talmud",
    description: "Hillel's famous summary of the Torah while standing on one foot.",
    reason: "A page everyone should know.",
  },
  {
    ref: "Bava Metzia 59b",
    title: "The Oven of Akhnai",
    heTitle: "בבא מציעא נ״ט",
    category: "Talmud",
    description: "A heavenly voice, a majority vote, and the limits of proof.",
    reason: "The Talmud's most debated story about debate.",
  },
  {
    ref: "Rashi on Genesis 1:1:1",
    title: "Rashi on the First Verse",
    heTitle: "רש״י על בראשית",
    category: "Commentary",
    description: "Why does the Torah begin with creation rather than the first commandment?",
    reason: "Meet the commentator every learner meets first.",
  },
  {
    ref: "Ramban on Genesis 1:1:1",
    title: "Ramban on the First Verse",
    heTitle: "רמב״ן על בראשית",
    category: "Commentary",
    description: "A mystical reading of the opening word, from Nachmanides.",
    reason: "A deeper, stranger reading of the beginning.",
  },
  {
    ref: "Mishneh Torah, Foundations of the Torah 1",
    title: "Maimonides on the Foundations",
    heTitle: "משנה תורה, יסודי התורה",
    category: "Halakhah",
    description: "The first chapter of Maimonides' code: knowledge of God.",
    reason: "A clear, systematic entry into halakhah.",
  },
  {
    ref: "Shulchan Arukh, Orach Chayim 1",
    title: "The Daily Order",
    heTitle: "שולחן ערוך, אורח חיים",
    category: "Halakhah",
    description: "How a Jewish day begins: rising, gratitude, and holy intention.",
    reason: "A practical page for everyday life.",
  },
  {
    ref: "Zohar 1:1",
    title: "The Opening of the Zohar",
    heTitle: "זוהר",
    category: "Kabbalah",
    description: "A mystical commentary on the first words of Torah.",
    reason: "A first taste of the Kabbalah.",
  },
  {
    ref: "Mesillat Yesharim 1",
    title: "The Path of the Just",
    heTitle: "מסילת ישרים",
    category: "Musar",
    description: "Luzzatto's map of the soul's ascent, chapter by chapter.",
    reason: "A gentle, demanding classic of character.",
  },
  {
    ref: "Mishnah Avot 4:1",
    title: "Who Is Wise?",
    heTitle: "מסכת אבות ד׳",
    category: "Mishnah",
    description: "Ben Zoma on wisdom, strength, wealth, and honor.",
    reason: "Four questions that stay with you.",
  },
];

export const COLLECTIONS = [
  {
    slug: "joseph",
    title: "The Joseph Story",
    he: "יוסף",
    description:
      "A coat, a pit, a dream, and a long road to forgiveness. Read the novella at the heart of Genesis.",
    accent: "gold" as const,
    refs: [
      "Genesis 37",
      "Genesis 39",
      "Genesis 40",
      "Genesis 41",
      "Genesis 42",
      "Genesis 43",
      "Genesis 44",
      "Genesis 45",
    ],
  },
  {
    slug: "psalms",
    title: "Psalms for the Soul",
    he: "תהילים",
    description:
      "Eight psalms for morning, fear, longing, rest, and praise — the prayer book of the Jewish heart.",
    accent: "blue" as const,
    refs: [
      "Psalms 1",
      "Psalms 23",
      "Psalms 27",
      "Psalms 42",
      "Psalms 90",
      "Psalms 121",
      "Psalms 130",
      "Psalms 150",
    ],
  },
  {
    slug: "avot",
    title: "The Ethics of the Fathers",
    he: "פרקי אבות",
    description:
      "The sayings of the sages, arranged for study between Passover and Rosh Hashanah — and every day.",
    accent: "olive" as const,
    refs: [
      "Mishnah Avot 1:1",
      "Mishnah Avot 1:2",
      "Mishnah Avot 1:14",
      "Mishnah Avot 2:1",
      "Mishnah Avot 2:15",
      "Mishnah Avot 3:1",
      "Mishnah Avot 4:1",
      "Mishnah Avot 5:1",
    ],
  },
  {
    slug: "talmud",
    title: "A First Daf",
    he: "דף ראשון",
    description:
      "Five pages that open the sea of Talmud: the Shema, the golden rule, and the oven of Akhnai.",
    accent: "wine" as const,
    refs: [
      "Berakhot 2a",
      "Berakhot 2b",
      "Berakhot 3a",
      "Shabbat 31a",
      "Bava Metzia 59b",
    ],
  },
  {
    slug: "rambam",
    title: "Maimonides: Foundations",
    he: "יסודי התורה",
    description:
      "The opening chapters of the Mishneh Torah — the great medieval attempt to make all of Jewish law clear.",
    accent: "gold" as const,
    refs: [
      "Mishneh Torah, Foundations of the Torah 1",
      "Mishneh Torah, Foundations of the Torah 2",
      "Mishneh Torah, Foundations of the Torah 3",
      "Mishneh Torah, Foundations of the Torah 4",
      "Mishneh Torah, Foundations of the Torah 5",
    ],
  },
  {
    slug: "shabbat",
    title: "Shabbat: A Day of Rest",
    he: "שבת",
    description:
      "From the first Shabbat at creation to the laws and songs of a day out of time.",
    accent: "olive" as const,
    refs: [
      "Genesis 2:1",
      "Exodus 20:8",
      "Shabbat 2a",
      "Shulchan Arukh, Orach Chayim 1",
      "Psalms 92",
    ],
  },
];

export const LEARNING_PATHS = [
  {
    id: "bereshit",
    title: "Seven Days with Bereshit",
    he: "שבעה ימים בבראשית",
    description: "A week through the beginning: creation, garden, flood, and the call of Abraham.",
    days: [
      { label: "Day 1", ref: "Genesis 1" },
      { label: "Day 2", ref: "Genesis 2" },
      { label: "Day 3", ref: "Genesis 3" },
      { label: "Day 4", ref: "Genesis 6" },
      { label: "Day 5", ref: "Genesis 9" },
      { label: "Day 6", ref: "Genesis 12" },
      { label: "Day 7", ref: "Genesis 15" },
    ],
  },
  {
    id: "psalms",
    title: "A Week of Psalms",
    he: "שבוע של תהילים",
    description: "Seven psalms for the seven days — a portable prayer practice.",
    days: [
      { label: "Day 1", ref: "Psalms 1" },
      { label: "Day 2", ref: "Psalms 23" },
      { label: "Day 3", ref: "Psalms 27" },
      { label: "Day 4", ref: "Psalms 42" },
      { label: "Day 5", ref: "Psalms 90" },
      { label: "Day 6", ref: "Psalms 121" },
      { label: "Day 7", ref: "Psalms 150" },
    ],
  },
  {
    id: "talmud",
    title: "Talmud Starter",
    he: "פתיחת התלמוד",
    description: "Seven pages of Berakhot, one page at a time. No prior experience needed.",
    days: [
      { label: "Day 1", ref: "Berakhot 2a" },
      { label: "Day 2", ref: "Berakhot 2b" },
      { label: "Day 3", ref: "Berakhot 3a" },
      { label: "Day 4", ref: "Berakhot 3b" },
      { label: "Day 5", ref: "Berakhot 4a" },
      { label: "Day 6", ref: "Berakhot 4b" },
      { label: "Day 7", ref: "Berakhot 5a" },
    ],
  },
  {
    id: "joseph",
    title: "The Joseph Arc",
    he: "סיפור יוסף",
    description: "Follow the longest narrative in Genesis from the pit to the palace.",
    days: [
      { label: "Day 1", ref: "Genesis 37" },
      { label: "Day 2", ref: "Genesis 39" },
      { label: "Day 3", ref: "Genesis 40" },
      { label: "Day 4", ref: "Genesis 41" },
      { label: "Day 5", ref: "Genesis 42" },
      { label: "Day 6", ref: "Genesis 44" },
      { label: "Day 7", ref: "Genesis 50" },
    ],
  },
];

export const QUOTES = [
  {
    he: "עַל־שְׁלֹשָׁה דְבָרִים הָעוֹלָם עוֹמֵד: עַל־הַתּוֹרָה, וְעַל־הָעֲבוֹדָה, וְעַל־גְּמִילוּת חֲסָדִים.",
    en: "The world stands on three things: on Torah, on worship, and on acts of loving-kindness.",
    source: "Mishnah Avot 1:2",
    ref: "Mishnah Avot 1:2",
  },
  {
    he: "צֶדֶק צֶדֶק תִּרְדֹּף.",
    en: "Justice, justice shall you pursue.",
    source: "Deuteronomy 16:20",
    ref: "Deuteronomy 16:20",
  },
  {
    he: "אֵיזֶהוּ חָכָם? הַלּוֹמֵד מִכָּל־אָדָם.",
    en: "Who is wise? The one who learns from every person.",
    source: "Mishnah Avot 4:1",
    ref: "Mishnah Avot 4:1",
  },
  {
    he: "לֹא עַל־הַלֶּחֶם לְבַדּוֹ יִחְיֶה הָאָדָם.",
    en: "A person does not live on bread alone.",
    source: "Deuteronomy 8:3",
    ref: "Deuteronomy 8:3",
  },
  {
    he: "יְהִי־אוֹר.",
    en: "Let there be light.",
    source: "Genesis 1:3",
    ref: "Genesis 1:3",
  },
  {
    he: "ה׳ רֹעִי לֹא אֶחְסָר.",
    en: "The Lord is my shepherd; I shall not want.",
    source: "Psalms 23:1",
    ref: "Psalms 23:1",
  },
  {
    he: "הַיּוֹם קָצָר וְהַמְּלָאכָה מְרֻבָּה.",
    en: "The day is short and the work is great.",
    source: "Mishnah Avot 2:15",
    ref: "Mishnah Avot 2:15",
  },
];

export function quoteForDate(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  const day = Math.floor((date.getTime() - start.getTime()) / 86_400_000);
  return QUOTES[day % QUOTES.length];
}

export interface RecommendationInput {
  history: HistoryEntry[];
  bookmarks: Bookmark[];
  notes: Note[];
}

export function buildRecommendations(
  { history, bookmarks, notes }: RecommendationInput,
  limit = 6
): Recommendation[] {
  const scores = new Map<string, number>();
  const add = (category?: string, amount = 1) => {
    if (!category) return;
    scores.set(category, (scores.get(category) || 0) + amount);
  };

  history.slice(0, 12).forEach((entry) => add(entry.category, 3));
  bookmarks.slice(0, 8).forEach((entry) => add(entry.category, 2));
  notes.slice(0, 8).forEach((entry) => add(entry.category, 1));

  const topCategory = [...scores.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const recentRefs = new Set([
    ...history.slice(0, 4).map((entry) => entry.ref),
    ...bookmarks.slice(0, 4).map((entry) => entry.ref),
  ]);

  const ranked = SEEDS.map((seed, index) => {
    let score = 100 - index;
    if (seed.category === topCategory) score += 60;
    if (recentRefs.has(seed.ref)) score -= 500;
    if (!history.length && !bookmarks.length) score += index < 6 ? 20 : 0;
    return { seed, score };
  }).sort((a, b) => b.score - a.score);

  return ranked.slice(0, limit).map(({ seed }) => ({
    ...seed,
    href: `/read/${encodeURIComponent(seed.ref)}`,
    reason:
      seed.category === topCategory
        ? `Because you've been exploring ${topCategory}`
        : seed.reason,
  }));
}
