'use client';
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { dataset, projectId } from './src/sanity/env';
import { schemaTypes } from './src/sanity/schema';

export default defineConfig({
  name: 'unfazed',
  title: 'Unfazed',
  basePath: '/cms',
  projectId: projectId || 'not-connected',
  dataset,
  schema: { types: schemaTypes },
  document: { singletons: ['settings'] },
  plugins: [
    structureTool({
      structure: (S) => S.list().id('content').title('Content').items([
        S.listItem().singleton('settings'),
        S.divider(),
        S.documentTypeListItem('project').title('Projects'),
      ]),
    }),
  ],
});
