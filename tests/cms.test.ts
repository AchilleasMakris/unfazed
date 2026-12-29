// Runs the real queries against the seed documents, without a Sanity project, and checks that the
// site gets back exactly what it shows today.
import assert from 'node:assert/strict';
import test from 'node:test';
import { evaluate, parse } from 'groq-js';
import { createSchema, validateDocument } from 'sanity';
import { localProjects } from '../src/content/projects';
import { localSettings } from '../src/content/settings';
import { toGlass, toLook, toProject, toProjects, toSettings, type CmsProject, type CmsSettings } from '../src/sanity/map';
import { fillRows } from '../src/content/rows';
import { projectsQuery, settingsQuery } from '../src/sanity/queries';
import { schemaTypes } from '../src/sanity/schema';
import { picturesOf, seedDocuments, seedFilms, seedPictures } from '../src/sanity/seed';

type Doc = ReturnType<typeof seedDocuments>[number];
type Link = { _key: string; _type: string; href: string };

/** Adds a line with a link to the text of a project, and gives back the link. */
const withLink = (doc: Doc) => {
  const link: Link = { _type: 'link', _key: 'link', href: 'https://a.gr' };
  (doc.body as object[]).push({ _type: 'block', _key: 'last', style: 'normal', markDefs: [link], children: [{ _type: 'span', _key: 'text', text: 'a.gr', marks: ['link'] }] });
  return link;
};

// Stands in for the id that Sanity gives an uploaded picture.
const assetId = (path: string) => `image-${path.replace(/\W/g, '')}-2400x1550-jpg`;
const pictures = new Map(localProjects.flatMap(picturesOf).map((g) => [g.src, g]));
const assets = [
  ...seedPictures.map((path) => {
    const { width, height } = pictures.get(path)!;
    return { _id: assetId(path), _type: 'sanity.imageAsset', url: path, metadata: { dimensions: { width, height } } };
  }),
  ...seedFilms.map((path) => ({ _id: assetId(path), _type: 'sanity.fileAsset', url: path })),
];

const documents = () => structuredClone(seedDocuments(assetId));
const find = (docs: Doc[], id: string) => docs.find((d) => d._id === id)!;
const run = async <T>(query: string, docs: Doc[]) => (await (await evaluate(parse(query), { dataset: [...docs, ...assets] })).get()) as T;
const load = async (docs: Doc[]) => toProjects(await run<(CmsProject | null)[]>(projectsQuery, docs));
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
  const fallback = { availability: '', slots: '', launched: '', questions: [] };
  assert.deepEqual(toSettings(await run<CmsSettings>(settingsQuery, documents()), fallback), localSettings);
});

test('settings that are empty or missing fall back to the ones in the code', () => {
  assert.deepEqual(toSettings(null, localSettings), localSettings);
  assert.deepEqual(toSettings({ availability: ' ', slots: null, questions: [{ question: 'Half a question' }] }, localSettings), localSettings);
  assert.equal(toSettings({ slots: 'Fully booked' }, localSettings).slots, 'Fully booked');
});

/** What someone adds in the editor and publishes, without touching anything else. */
const added = (slug: string, _createdAt: string): Doc => ({
  ...find(documents(), 'project-swish'), _id: `new-${slug}`, _createdAt, slug: { _type: 'slug', current: slug }, client: slug,
});

test('projects follow the order in the settings', async () => {
  const docs = documents();
  (find(docs, 'settings').projects as unknown[]).reverse();
  assert.deepEqual(await slugs(docs), localProjects.map((p) => p.slug).reverse());
});

test('a new project is on the site as soon as it is published, newest first', async () => {
  const before = localProjects.map((p) => p.slug);
  const docs = [...documents(), added('older', '2027-01-01T00:00:00Z'), added('newer', '2027-02-01T00:00:00Z')];
  assert.deepEqual(await problems(docs.at(-1)!), []);
  assert.deepEqual(await slugs(docs), ['newer', 'older', ...before]);

  // Placed in the order, it moves there and is not shown twice.
  const settings = find(docs, 'settings');
  settings.projects = [...(settings.projects as object[]), { _key: 'n', _type: 'reference', _ref: 'new-newer', _weak: true }];
  assert.deepEqual(await slugs(docs), ['older', ...before, 'newer']);
});

test('projects show without any settings', async () => {
  const docs = documents().filter((d) => d._id !== 'settings');
  assert.deepEqual((await slugs(docs)).sort(), localProjects.map((p) => p.slug).sort());
});

test('two projects with the same address do not clash', async () => {
  assert.deepEqual(await slugs([...documents(), added('swish', '2027-01-01T00:00:00Z')]), localProjects.map((p) => p.slug));
});

test('any mix of card widths fills every row', () => {
  assert.deepEqual(fillRows(localProjects.map((p) => p.span)), localProjects.map((p) => p.span), 'the rows from Framer stay as they are');
  assert.deepEqual(fillRows([6, 7, 5, 5, 7]), [12, 7, 5, 5, 7]);
  for (const spans of [[], [5], [5, 5], [7, 7, 7], [6, 6, 6], [12, 5, 12], [5, 6, 7, 5, 6, 7, 12, 5]]) {
    let used = 0;
    for (const span of fillRows(spans)) { used += span; assert.ok(used <= 12, String(spans)); if (used === 12) used = 0; }
    assert.equal(used, 0, String(spans));
  }
});

test('headings with nothing under them and empty lines are not shown', () => {
  const block = (style: string, text: string) => ({ _type: 'block', _key: text || style, style, markDefs: [], children: [{ _type: 'span', _key: 'a', text }] });
  const body = [block('h2', 'Kept'), block('normal', 'Text'), block('normal', ' '), block('h2', 'Empty'), block('h2', 'Last'), block('normal', '')];
  assert.deepEqual(toProject({ ...good, body })?.body.map((b) => b.children[0].text), ['Kept', 'Text']);
});

test('data of the wrong kind never breaks the site', () => {
  const wrong = [null, 5, 'text', ['x'], { a: 1 }, [null], [{ _type: 'block', markDefs: [{ _type: 'link', _key: 'l', href: 'x:' }] }]];
  for (const field of Object.keys(plain(toProject(good)))) {
    for (const value of wrong) assert.doesNotThrow(() => toProjects([{ ...good, [field]: value } as unknown as CmsProject]), `${field}: ${JSON.stringify(value)}`);
  }
  for (const field of ['availability', 'slots', 'launched', 'questions']) for (const value of wrong) assert.doesNotThrow(() => toSettings({ [field]: value } as CmsSettings, localSettings));
});

test('an address the site cannot open is refused by the editor and left out', async () => {
  const doc = find(documents(), 'project-swish');
  for (const current of ['καφές', 'a/b', 'two words', 'Big', '-a']) {
    doc.slug = { _type: 'slug', current };
    assert.deepEqual((await problems(doc)).map((p) => p.path[0]), ['slug'], current);
    assert.equal(toProject({ ...good, slug: current }), null, current);
  }
});

test('the editor warns about a picture that is too small, and still lets it through', async () => {
  const doc = find(documents(), 'project-swish');
  (doc.cover as { asset: { _ref: string } }).asset._ref = 'image-abc-1200x800-jpg';
  assert.deepEqual((await problems(doc)).map((p) => [p.level, p.path[0]]), [['warning', 'cover']]);
});

test('large uploads are asked for in a sensible size', () => {
  assert.equal(toProject({ ...good, cover: { src: 'https://cdn.sanity.io/images/a/b/c-6000x4000.jpg' } })?.cover.src, 'https://cdn.sanity.io/images/a/b/c-6000x4000.jpg?w=2600&fit=max&q=90');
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
    tags: '', span: 6, summary: '', body: [], parts: [], colours: [], gallery: [],
  });
});

test('a colour that is not a colour code is ignored', () => {
  assert.equal(toProject({ ...good, colour: '#23D5E8' })?.colour, '#23D5E8');
  for (const colour of ['red', '#fff', '#23D5E8;', 'url(x)', '', null]) assert.equal(toProject({ ...good, colour })?.colour, undefined, String(colour));
});

test('the circle on a picture becomes the place the camera moves to', () => {
  assert.deepEqual(toLook({ x: 0.22, y: 0.455, width: 0.625, height: 0.4 }), [22, 45.5, 1.6]);
  assert.deepEqual(toLook({ x: 0.5, y: 0.5, width: 0.01, height: 0.01 }), [50, 50, 1.6], 'never closer than that');
  for (const still of [null, undefined, {}, { x: 0.5, y: 0.5, width: 1, height: 1 }, { x: 2, y: 0, width: 0.5, height: 0.5 }]) assert.equal(toLook(still), undefined);
});

test('a sentence needs its picture and a picture its sentence', () => {
  const picture = { src: '/a.jpg' };
  assert.deepEqual(toProject({ ...good, parts: [{ text: 'Both', picture }, { text: 'No picture' }, { picture }, null] })?.parts.map((p) => p.text), ['Both']);
});

test('the corners of a laptop screen are read from eight numbers, and anything else is ignored', () => {
  assert.deepEqual(toGlass('28.3, 27.4 71;27.4,71, 63.5, 28.6, 63.3'), [28.3, 27.4, 71, 27.4, 71, 63.5, 28.6, 63.3]);
  for (const bad of [null, undefined, '', '1, 2, 3', '0,0,0,0,0,0,0,0', '28.3,27.4,28.6,63.3,71,63.5,71,27.4', '1,2,3,4,5,6,7,x', '1,2,3,4,5,6,7,101', '1,2,3,4,5,6,7,8,9']) assert.equal(toGlass(bad), undefined);
});

test('a card takes between 1 and 12 whole columns', () => {
  for (const [span, columns] of [[-3, 1], [0, 1], [1, 1], [6.6, 7], [12, 12], [40, 12]]) assert.equal(toProject({ ...good, span })?.span, columns);
});

test('only links to web pages and email addresses reach the page', async () => {
  const docs = documents();
  const link = withLink(find(docs, 'project-swish'));
  const through = async (href: string) => {
    link.href = href;
    const last = (await load(docs))[0].body.at(-1)!;
    assert.equal(last.children[0].text, 'a.gr', 'the text always stays');
    return { links: last.markDefs?.length, marks: last.children[0].marks };
  };
  for (const href of ['https://a.gr', 'http://a.gr', 'mailto:a@b.gr']) assert.deepEqual(await through(href), { links: 1, marks: ['link'] }, href);
  for (const href of ['javascript:alert(1)', ' JavaScript:alert(1)', 'java\nscript:alert(1)', 'data:text/html,x', '//a.gr', '']) {
    assert.deepEqual(await through(href), { links: 0, marks: [] }, href);
  }
});

test('the editor accepts the same links, and no others', async () => {
  const swish = find(documents(), 'project-swish');
  const link = withLink(swish);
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
