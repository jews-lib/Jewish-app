import fs from 'node:fs';
import path from 'node:path';

const dir = path.join(process.env.TEMP, 'tikkun-src', 'tikkun.io-develop', 'src', 'data', 'pages', 'torah');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
const maxPage = Math.max(...files.map((f) => parseInt(f, 10)));
console.log('pages', files.length, 'max', maxPage);

const aliyot = new Set();
const markers = new Set();
let exampleKetiv = null;
for (const file of files) {
  const page = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  for (const line of page) {
    for (const a of line.aliyot || []) aliyot.add(JSON.stringify(a));
    const text = JSON.stringify(line.text);
    for (const m of text.match(/#[^"\\\s]{0,12}/g) || []) markers.add(m);
    if (!exampleKetiv && /#\[/.test(text)) exampleKetiv = { file, line };
  }
}
console.log('aliyot samples', [...aliyot].slice(0, 30));
console.log('markers', [...markers].slice(0, 40));
console.log('ketiv example', JSON.stringify(exampleKetiv)?.slice(0, 1500));

const p50 = JSON.parse(fs.readFileSync(path.join(dir, '50.json'), 'utf8'));
console.log('page50 lines', p50.length);
console.log(JSON.stringify(p50.slice(0, 3), null, 1).slice(0, 1600));
