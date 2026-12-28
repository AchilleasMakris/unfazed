// Runs the real queries against the seed documents, without a Sanity project, and checks that the
// site gets back exactly what it shows today.
import assert from 'node:assert/strict';
import test from 'node:test';
import { evaluate, parse } from 'groq-js';
import { el } from '../src/content/el';
import { en } from '../src/content/en';
import { inkContrast, inkOn } from '../src/content/ink';
import { localProjects } from '../src/content/projects';
import { toFaq, toProject, type CmsProject, type CmsSettings } from '../src/sanity/map';
import { projectsQuery, settingsQuery } from '../src/sanity/queries';
import { seedDocuments, seedFiles } from '../src/sanity/seed';

const sizes = new Map(localProjects.flatMap((p) => p.gallery.map((g) => [g.src, { width: g.width, height: g.height }] as const)));
const assets = seedFiles.map((f) => ({ _id: f.path, _type: f.kind === 'image' ? 'sanity.imageAsset' : 'sanity.fileAsset', url: f.path, metadata: { dimensions: sizes.get(f.path) ?? null } }));
const dataset = () => [...structuredClone(seedDocuments((path) => path)), ...assets];
const run = async <T>(query: string, docs: unknown[]) => (await (await evaluate(parse(query), { dataset: docs })).get()) as T;

test('projects survive the trip through the CMS', async () => {
  const rows = await run<CmsProject[]>(projectsQuery, dataset());
  assert.deepEqual(JSON.parse(JSON.stringify(rows.map(toProject))), JSON.parse(JSON.stringify(localProjects)));
});

test('availability and questions survive the trip', async () => {
  const s = await run<CmsSettings>(settingsQuery, dataset());
  assert.equal(s.availability?.en, en.founder.availability);
  assert.equal(s.slots?.el, el.cta.availability);
  assert.deepEqual(toFaq(s.questions, 'en'), [...en.faq.items]);
  assert.deepEqual(toFaq(s.questions, 'el'), [...el.faq.items]);
});

test('a missing translation falls back to English', async () => {
  const docs = dataset();
  const swish = docs.find((d) => d._id === 'project-swish') as unknown as { title: { en: string; el?: string } };
  delete swish.title.el;
  const [first] = await run<CmsProject[]>(projectsQuery, docs);
  assert.equal(toProject(first)?.copy.el.title, swish.title.en);
});

test('a project without its essentials is left out, and a deleted one does not break the list', async () => {
  const docs = dataset().filter((d) => d._id !== 'project-swish');
  const nonna = docs.find((d) => d._id === 'project-nonna-rossa') as unknown as { cover?: unknown };
  delete nonna.cover;
  const rows = await run<(CmsProject | null)[]>(projectsQuery, docs);
  const slugs = rows.map(toProject).filter((p) => p !== null).map((p) => p.slug);
  assert.deepEqual(slugs, localProjects.map((p) => p.slug).filter((s) => s !== 'swish' && s !== 'nonna-rossa'));
});

test('an address that is not a web address is left out instead of crashing', () => {
  assert.equal(toProject({ slug: 'x', client: 'X', url: 'not a site', cover: '/x.jpg' }), null);
});

test('text on every corner can be read', () => {
  for (const p of localProjects) assert.ok(inkContrast(p.corner) >= 4.5, `${p.client}: ${inkContrast(p.corner).toFixed(2)}`);
  assert.equal(inkOn('#8C1C3A'), '#f1f2f5');
  assert.equal(inkOn('#23D5E8'), '#111318');
});
