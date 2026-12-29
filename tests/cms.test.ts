// Runs the real queries against the seed documents, without a Sanity project, and checks that the
// site gets back exactly what it shows today.
import assert from 'node:assert/strict';
import test from 'node:test';
import { evaluate, parse } from 'groq-js';
import { createSchema, validateDocument } from 'sanity';
import { localProjects } from '../src/content/projects';
import { localSettings } from '../src/content/settings';
import { toProject, toSettings, type CmsProject, type CmsSettings } from '../src/sanity/map';
import { projectsQuery, settingsQuery } from '../src/sanity/queries';
import { schemaTypes } from '../src/sanity/schema';
import { seedDocuments, seedFiles } from '../src/sanity/seed';

type Doc = ReturnType<typeof seedDocuments>[number];
type Link = { _key: string; _type: string; href: string };

// Stands in for the id that Sanity gives an uploaded picture.
const assetId = (path: string) => `image-${path.replace(/\W/g, '')}-10x10-jpg`;
const pictures = new Map(localProjects.flatMap((p) => [p.cover, ...p.gallery]).map((g) => [g.src, g]));
const assets = seedFiles.map((path) => {
  const { width, height } = pictures.get(path)!;
  return { _id: assetId(path), _type: 'sanity.imageAsset', url: path, metadata: { dimensions: { width, height } } };
});

const documents = () => structuredClone(seedDocuments(assetId));
const find = (docs: Doc[], id: string) => docs.find((d) => d._id === id)!;
const run = async <T>(query: string, docs: Doc[]) => (await (await evaluate(parse(query), { dataset: [...docs, ...assets] })).get()) as T;
const load = async (docs: Doc[]) => (await run<(CmsProject | null)[]>(projectsQuery, docs)).map(toProject).filter((p) => p !== null);
const slugs = async (docs: Doc[]) => (await load(docs)).map((p) => p.slug);
const plain = (value: unknown) => JSON.parse(JSON.stringify(value)); // leaves out what is undefined

const fieldsOf = (type: 'project' | 'settings') => schemaTypes.find((t) => t.name === type)!.fields.map((f) => f.name).sort();
const schema = createSchema({ name: 'test', types: schemaTypes });
const client = { withConfig: () => client, fetch: async () => true }; // answers "is this slug free?"
const problems = (document: Doc) => {
  const options = { document, workspace: { schema }, getClient: () => client, getDocumentExists: async () => true, validateReferenceTypes: false };
  return validateDocument(options as unknown as Parameters<typeof validateDocument>[0]);
};

const good: CmsProject = { slug: 'x', title: 'X', client: 'X', cover: { src: '/x.jpg' } };

test('projects survive the trip through the CMS', async () => {
  assert.deepEqual(plain(await load(documents())), plain(localProjects));
});

test('availability and questions survive the trip', async () => {
  const fallback = { availability: '', slots: '', questions: [] };
  assert.deepEqual(toSettings(await run<CmsSettings>(settingsQuery, documents()), fallback), localSettings);
});

test('settings that are empty or missing fall back to the ones in the code', () => {
  assert.deepEqual(toSettings(null, localSettings), localSettings);
  assert.deepEqual(toSettings({ availability: ' ', slots: null, questions: [{ question: 'Half a question' }] }, localSettings), localSettings);
  assert.equal(toSettings({ slots: 'Fully booked' }, localSettings).slots, 'Fully booked');
});

test('projects follow the order in the settings, and one that is not listed is not on the site', async () => {
  const docs = documents();
  const settings = find(docs, 'settings');
  settings.projects = (settings.projects as unknown[]).reverse().slice(1);
  assert.deepEqual(await slugs(docs), localProjects.map((p) => p.slug).reverse().slice(1));
});

test('a project without its essentials is left out, and a deleted one does not break the list', async () => {
  const docs = documents().filter((d) => d._id !== 'project-swish');
  delete find(docs, 'project-nonna-rossa').cover;
  assert.deepEqual(await slugs(docs), localProjects.map((p) => p.slug).filter((s) => s !== 'swish' && s !== 'nonna-rossa'));
  for (const field of ['slug', 'title', 'client', 'cover'] as const) assert.equal(toProject({ ...good, [field]: null }), null, field);
});

test('optional fields can be empty', () => {
  assert.deepEqual(plain(toProject(good)), {
    slug: 'x', title: 'X', client: 'X', cover: { src: '/x.jpg', alt: 'X', width: 2400, height: 1550 },
    tags: '', span: 6, summary: '', body: [], gallery: [],
  });
});

test('a colour that is not a colour code is ignored', () => {
  assert.equal(toProject({ ...good, colour: '#23D5E8' })?.colour, '#23D5E8');
  for (const colour of ['red', '#fff', '#23D5E8;', 'url(x)', '', null]) assert.equal(toProject({ ...good, colour })?.colour, undefined, String(colour));
});

test('a card takes between 1 and 12 whole columns', () => {
  for (const [span, columns] of [[-3, 1], [0, 1], [1, 1], [6.6, 7], [12, 12], [40, 12]]) assert.equal(toProject({ ...good, span })?.span, columns);
});

test('only links to web pages and email addresses reach the page', async () => {
  const docs = documents();
  const block = (find(docs, 'project-swish').body as { markDefs: Link[]; children: { text: string; marks: string[] }[] }[]).at(-1)!;
  const through = async (href: string) => {
    block.markDefs[0].href = href;
    const last = (await load(docs))[0].body.at(-1)!;
    assert.equal(last.children[0].text, 'swishwash.gr', 'the text always stays');
    return { links: last.markDefs?.length, marks: last.children[0].marks };
  };
  for (const href of ['https://a.gr', 'http://a.gr', 'mailto:a@b.gr']) assert.deepEqual(await through(href), { links: 1, marks: ['link'] }, href);
  for (const href of ['javascript:alert(1)', ' JavaScript:alert(1)', 'java\nscript:alert(1)', 'data:text/html,x', '//a.gr', '']) {
    assert.deepEqual(await through(href), { links: 0, marks: [] }, href);
  }
});

test('the editor accepts the same links, and no others', async () => {
  const swish = find(documents(), 'project-swish');
  const [link] = (swish.body as { markDefs: Link[] }[]).at(-1)!.markDefs;
  for (const href of ['https://a.gr', 'http://a.gr', 'mailto:a@b.gr']) {
    link.href = href;
    assert.deepEqual(await problems(swish), [], href);
  }
  for (const href of ['javascript:alert(1)', 'data:text/html,x', 'ftp://a.gr', '/work']) {
    link.href = href;
    assert.deepEqual((await problems(swish)).map((p) => p.path.at(-1)), ['href'], href);
  }
});

test('the editor accepts every seed document', async () => {
  for (const doc of documents()) assert.deepEqual(await problems(doc), [], doc._id);
});

test('the editor, the queries and the seed have the same fields', async () => {
  const docs = documents();
  const [row] = await run<CmsProject[]>(projectsQuery, docs);
  assert.deepEqual(Object.keys(row).sort(), fieldsOf('project'));
  // The order of the projects is used by the projects query.
  assert.deepEqual([...Object.keys(await run<CmsSettings>(settingsQuery, docs)), 'projects'].sort(), fieldsOf('settings'));

  const seeded = (type: string) => [...new Set(docs.filter((d) => d._type === type).flatMap(Object.keys))].filter((key) => !key.startsWith('_')).sort();
  const empty = ['duration', 'year']; // no project has these yet
  assert.deepEqual(seeded('project'), fieldsOf('project').filter((name) => !empty.includes(name)));
  assert.deepEqual(seeded('settings'), fieldsOf('settings'));
});
