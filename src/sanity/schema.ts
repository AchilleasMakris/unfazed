import { defineArrayMember, defineField, defineType } from 'sanity';

const alt = defineField({ name: 'alt', title: 'What the picture shows', type: 'string', validation: (r) => r.required() });

// The same fields as the Projects collection in Framer.
const project = defineType({
  name: 'project', title: 'Project', type: 'document',
  groups: [{ name: 'basics', title: 'Basics', default: true }, { name: 'text', title: 'Text' }, { name: 'media', title: 'Pictures' }],
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', group: 'basics', validation: (r) => r.required() }),
    defineField({ name: 'client', title: 'Client', type: 'string', group: 'basics', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'Slug', type: 'slug', group: 'basics', description: 'The end of the page address.', options: { source: 'client' }, validation: (r) => r.required() }),
    defineField({ name: 'tags', title: 'Tags', type: 'string', group: 'basics', description: 'Like “Website, Car wash”.', validation: (r) => r.required() }),
    defineField({ name: 'span', title: 'Column span', type: 'number', group: 'basics', description: 'How wide the card is, out of 12. Cards in one row should add up to 12, like 7 and 5.', options: { list: [4, 5, 6, 7, 8, 12] }, initialValue: 6, validation: (r) => r.required().integer().min(4).max(12) }),
    defineField({ name: 'services', title: 'Services', type: 'string', group: 'basics' }),
    defineField({ name: 'year', title: 'Year', type: 'string', group: 'basics', description: 'Optional. Hidden when empty.' }),
    defineField({ name: 'duration', title: 'Duration', type: 'string', group: 'basics', description: 'Optional. Hidden when empty.' }),
    defineField({ name: 'colour', title: 'Transition colour', type: 'string', group: 'basics', description: 'Optional. The colour that sweeps in when someone opens the project, like #23D5E8.', validation: (r) => r.regex(/^#[0-9a-f]{6}$/i, { name: 'colour code' }) }),
    defineField({ name: 'summary', title: 'Summary', type: 'text', rows: 3, group: 'text', validation: (r) => r.required() }),
    defineField({
      name: 'body', title: 'Body', type: 'array', group: 'text',
      of: [defineArrayMember({
        type: 'block',
        styles: [{ title: 'Text', value: 'normal' }, { title: 'Heading', value: 'h2' }, { title: 'Small heading', value: 'h3' }],
        lists: [{ title: 'Bullets', value: 'bullet' }],
        marks: { decorators: [{ title: 'Bold', value: 'strong' }], annotations: [{ name: 'link', title: 'Link', type: 'object', fields: [defineField({ name: 'href', title: 'Address', type: 'url', description: 'A web page, or an email address like mailto:hello@example.com.', validation: (r) => r.required().uri({ scheme: ['http', 'https', 'mailto'] }) })] }] },
      })],
      validation: (r) => r.required(),
    }),
    defineField({ name: 'cover', title: 'Cover', type: 'image', group: 'media', fields: [alt], description: 'At least 2400 pixels wide.', validation: (r) => r.required() }),
    defineField({ name: 'gallery', title: 'Gallery', type: 'array', group: 'media', of: [defineArrayMember({ type: 'image', fields: [alt] })], description: 'Three pictures: one large, then two side by side.', validation: (r) => r.max(3) }),
  ],
  preview: { select: { title: 'client', subtitle: 'title', media: 'cover' } },
});

const settings = defineType({
  name: 'settings', title: 'Site settings', type: 'document',
  fields: [
    defineField({ name: 'projects', title: 'Projects on the site', type: 'array', description: 'Drag to change the order. A project that is not in this list is not on the site.', of: [defineArrayMember({ type: 'reference', to: [{ type: 'project' }] })], validation: (r) => r.required().min(1).unique() }),
    defineField({ name: 'availability', title: 'Availability on the about card', type: 'string' }),
    defineField({ name: 'slots', title: 'Availability on the contact page', type: 'string' }),
    defineField({
      name: 'questions', title: 'Questions and answers', type: 'array',
      of: [defineArrayMember({
        type: 'object', name: 'question',
        fields: [
          defineField({ name: 'question', title: 'Question', type: 'string', validation: (r) => r.required() }),
          defineField({ name: 'answer', title: 'Answer', type: 'text', rows: 3, validation: (r) => r.required() }),
        ],
        preview: { select: { title: 'question', subtitle: 'answer' } },
      })],
    }),
  ],
  preview: { prepare: () => ({ title: 'Site settings' }) },
});

export const schemaTypes = [project, settings];
