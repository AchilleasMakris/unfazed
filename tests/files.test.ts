import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { laptopOf } from '../src/content/laptops';
import { localProjects } from '../src/content/projects';

const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : join(dir, f.name)));
const there = (path: string) => assert.ok(existsSync(join('public', path)), `${path} is missing`);

test('every picture and film that the code names is there', () => {
  const code = files('src').filter((f) => /\.(tsx?|css)$/.test(f)).map((f) => readFileSync(f, 'utf8')).join('\n');
  const named = new Set(code.match(/(?<=['"(])\/[\w/-]+\.(?:jpg|png|webp|svg|mp4)(?=['")])/g));
  assert.ok(named.size > 3, 'the search finds them');
  named.forEach(there);
});

test('every picture and film of the projects is there, and every file belongs to one', () => {
  const used = new Set(JSON.stringify(localProjects).match(/\/work\/[\w/-]+\.\w+/g));
  assert.ok(used.size > 50, 'the search finds them');
  localProjects.forEach(({ slug }) => used.add(`/work/${slug}/share.jpg`)); // for shared links
  used.forEach(there);
  assert.deepEqual(files('public/work').map((f) => f.replace(/^public/, '')).filter((f) => !f.includes('/.') && !used.has(f)), []);
});

test('every laptop of a cover has its film, and another cover has none', () => {
  localProjects.forEach(({ slug, cover }) => there(laptopOf(slug, cover)!.film));
  assert.equal(laptopOf('swish', { ...localProjects[1].cover, height: 1 }), undefined);
  assert.equal(laptopOf('constructor', localProjects[0].cover), undefined);
});
