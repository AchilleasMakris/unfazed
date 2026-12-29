// Copies the projects, questions and availability from the code into Sanity, once.
// It never changes a document that is already there. Run it with `npm run cms:seed`.
import { createReadStream } from 'node:fs';
import { basename, join } from 'node:path';
import { getCliClient } from 'sanity/cli';
import { apiVersion } from '../src/sanity/env';
import { seedDocuments, seedFilms, seedPictures } from '../src/sanity/seed';

async function seed() {
  const client = getCliClient({ apiVersion });
  const { projectId, dataset } = client.config();
  console.log(`Filling ${projectId}/${dataset}`);

  const wanted = seedDocuments((path) => path);
  const there = new Set(await client.fetch<string[]>('*[_id in $ids]._id', { ids: wanted.map((d) => d._id) }));
  const missing = wanted.filter((d) => !there.has(d._id));
  there.forEach((id) => console.log(`  kept     ${id}`));
  if (!missing.length) return console.log('Everything is already there.');

  // Only upload what the missing documents use. Uploading the same file twice gives the same id.
  const used = JSON.stringify(missing);
  const ids = new Map<string, string>();
  for (const path of [...seedPictures, ...seedFilms].filter((f) => used.includes(`"${f}"`))) {
    const asset = await client.assets.upload(seedFilms.includes(path) ? 'file' : 'image', createReadStream(join(process.cwd(), 'public', path)), { filename: `${path.split('/').at(-2)}-${basename(path)}` });
    ids.set(path, asset._id);
    console.log(`  uploaded ${path}`);
  }

  const transaction = client.transaction();
  const ready = seedDocuments((path) => ids.get(path) ?? '');
  missing.forEach(({ _id }) => transaction.createIfNotExists(ready.find((d) => d._id === _id)!));
  await transaction.commit();
  missing.forEach((d) => console.log(`  created  ${d._id}`));
}

seed().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
