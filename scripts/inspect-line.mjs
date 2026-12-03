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
let found = 0;
for (const file of fs.readdirSync(dir)) {
  if (!file.endsWith(".json")) continue;
  const page = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
  for (const line of page) {
    const text = JSON.stringify(line.text);
    if (text.includes("#וַיְהִ֛י") || text.includes("#[")) {
      console.log("FILE", file);
      console.log(JSON.stringify(line, null, 1).slice(0, 2600));
      found++;
      if (found >= 2) process.exit(0);
    }
  }
}
