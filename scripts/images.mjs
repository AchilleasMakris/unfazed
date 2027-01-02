// Runs after `next build`. Finds every picture size that the finished pages ask for (src/images/loader.ts)
// and makes it. A picture is never made larger than it is.
import { mkdir, readdir, readFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { dirname, join } from 'node:path';
import sharp from 'sharp';

const OUT = 'out';
const pages = (await readdir(OUT, { recursive: true })).filter((file) => file.endsWith('.html'));
const wanted = new Map();
for (const page of pages) {
  const html = await readFile(join(OUT, page), 'utf8');
  for (const [path, src, width, quality] of html.matchAll(/\/_img(\/[^\s"'\\,&?]+?)-(\d+)-(\d+)\.webp/g)) wanted.set(path, { src, width: Number(width), quality: Number(quality) });
}
if (!wanted.size) throw new Error('No pictures were found in the pages. Has the loader changed?');

const queue = [...wanted];
async function work() {
  for (let next = queue.pop(); next; next = queue.pop()) {
    const [path, { src, width, quality }] = next;
    const file = join(OUT, decodeURI(path));
    await mkdir(dirname(file), { recursive: true });
    await sharp(join(OUT, decodeURI(src))).rotate().resize({ width, withoutEnlargement: true }).webp({ quality }).toFile(file);
  }
}
await Promise.all(Array.from({ length: availableParallelism() }, work));
console.log(`${wanted.size} picture sizes made`);
