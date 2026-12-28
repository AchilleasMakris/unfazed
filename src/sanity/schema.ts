import { defineArrayMember, defineField, defineType } from 'sanity';
import { inkContrast } from '@/content/ink';

const both = (type: 'string' | 'text', name: string, title: string) => defineType({
  name, title, type: 'object',
  options: { columns: type === 'string' ? 2 : 1 },
  fields: [
    defineField({ name: 'en', title: 'English', type, ...(type === 'text' ? { rows: 3 } : {}), validation: (r) => r.required() }),
    defineField({ name: 'el', title: 'Ελληνικά', type, ...(type === 'text' ? { rows: 3 } : {}), description: 'If you leave this empty, the Greek site shows the English text.', validation: (r) => r.required().warning('Greek is missing') }),
  ],
});

const project = defineType({
  name: 'project', title: 'Project', type: 'document',
  groups: [{ name: 'basics', title: 'Basics', default: true }, { name: 'media', title: 'Pictures' }, { name: 'text', title: 'Text' }],
  fields: [
    defineField({ name: 'client', title: 'Client', type: 'string', group: 'basics', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'Page address', type: 'slug', group: 'basics', options: { source: 'client' }, validation: (r) => r.required() }),
    defineField({ name: 'url', title: 'Live site', type: 'url', group: 'basics', validation: (r) => r.required().uri({ scheme: ['https'] }) }),
    defineField({
      name: 'corner', title: 'Corner colour', type: 'string', group: 'basics',
      description: 'The client’s main colour as a code, like #23D5E8. Text on it turns dark or light by itself.',
      validation: (r) => r.required().custom((v?: string) => {
        if (!v || !/^#[0-9a-f]{6}$/i.test(v)) return 'Use a # and six characters, like #23D5E8.';
        return inkContrast(v) >= 4.5 || 'Text would be hard to read on this colour. Try a little lighter or darker.';
      }),
    }),
    defineField({ name: 'cover', title: 'First screen of the site', type: 'image', group: 'media', description: 'A desktop screenshot, 16 by 10, at least 2400 pixels wide.', validation: (r) => r.required() }),
    defineField({ name: 'focus', title: 'Part that must stay visible', type: 'string', group: 'media', description: 'Optional. Left to right, then top to bottom, like 30% 50%.', validation: (r) => r.regex(/^\d{1,3}% \d{1,3}%$/, { name: 'position' }) }),
    defineField({ name: 'video', title: 'Recording', type: 'file', group: 'media', options: { accept: 'video/mp4' }, description: 'Optional. A silent MP4 of someone scrolling the site, 8 to 12 seconds, under 3 MB.' }),
    defineField({
      name: 'gallery', title: 'More screens', type: 'array', group: 'media',
      of: [defineArrayMember({ type: 'image', fields: [defineField({ name: 'alt', title: 'What the picture shows', type: 'bothString', validation: (r) => r.required() })] })],
      validation: (r) => r.min(3).warning('The page is designed for three pictures or more.'),
    }),
    defineField({ name: 'sector', title: 'Kind of business', type: 'bothString', group: 'text', validation: (r) => r.required() }),
    defineField({ name: 'title', title: 'Headline', type: 'bothString', group: 'text', validation: (r) => r.required() }),
    defineField({ name: 'summary', title: 'Summary', type: 'bothText', group: 'text', validation: (r) => r.required() }),
    defineField({ name: 'scope', title: 'What we made', type: 'bothString', group: 'text', validation: (r) => r.required() }),
    defineField({ name: 'business', title: 'The business', type: 'bothText', group: 'text', validation: (r) => r.required() }),
    defineField({ name: 'does', title: 'What the site does', type: 'array', group: 'text', of: [defineArrayMember({ type: 'bothText' })], validation: (r) => r.min(3) }),
  ],
  preview: { select: { title: 'client', subtitle: 'sector.en', media: 'cover' } },
});

const settings = defineType({
  name: 'settings', title: 'Site settings', type: 'document',
  fields: [
    defineField({ name: 'projects', title: 'Projects on the site', type: 'array', description: 'Drag to change the order. A project that is not in this list is not on the site.', of: [defineArrayMember({ type: 'reference', to: [{ type: 'project' }] })], validation: (r) => r.min(1).unique() }),
    defineField({ name: 'availability', title: 'Availability, long', type: 'bothString', description: 'Under the founder’s name.' }),
    defineField({ name: 'slots', title: 'Availability, short', type: 'bothString', description: 'In the last corner and on the contact page.' }),
    defineField({
      name: 'questions', title: 'Questions and answers', type: 'array',
      of: [defineArrayMember({
        type: 'object', name: 'question',
        fields: [
          defineField({ name: 'question', title: 'Question', type: 'bothString', validation: (r) => r.required() }),
          defineField({ name: 'answer', title: 'Answer', type: 'bothText', validation: (r) => r.required() }),
        ],
        preview: { select: { title: 'question.en', subtitle: 'answer.en' } },
      })],
    }),
  ],
  preview: { prepare: () => ({ title: 'Site settings' }) },
});

export const schemaTypes = [both('string', 'bothString', 'Text'), both('text', 'bothText', 'Longer text'), project, settings];
