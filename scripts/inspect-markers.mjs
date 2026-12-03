import fs from "node:fs";
import path from "node:path";

const dir = path.join(
  process.env.TEMP,
  "tikkun-src",
  "tikkun.io-develop",
  "src",
  "data",
  "pages",
  "torah"
);
const counts = new Map();
const examples = new Map();
for (const file of fs.readdirSync(dir)) {
  if (!file.endsWith(".json")) continue;
  const page = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
  for (const line of page) {
    const walk = (value) => {
      if (typeof value === "string") {
        for (const match of value.matchAll(/#(?!\[|\()(.{0,12})/g)) {
          const key = match[0].slice(0, 4);
          counts.set(key, (counts.get(key) || 0) + 1);
          if (!examples.has(key)) examples.set(key, { file, context: value.slice(Math.max(0, match.index - 40), match.index + 50) });
        }
      } else if (Array.isArray(value)) value.forEach(walk);
    };
    walk(line.text);
  }
}
console.log([...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30));
console.log([...examples.entries()].slice(0, 10));
