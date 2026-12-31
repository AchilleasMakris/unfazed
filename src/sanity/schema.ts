import { defineArrayMember, defineField, defineType } from 'sanity';

const alt = defineField({ name: 'alt', title: 'What the picture shows', type: 'string', description: 'One short sentence, for people who cannot see it and for Google.', validation: (r) => r.required() });
const photos = { accept: 'image/jpeg,image/png,image/webp,image/avif' };

const drawings = { accept: 'image/svg+xml,image/png,image/webp' };
const colour = (name: string, title: string, description?: string) => defineField({ name, title, type: 'string', description: description ?? 'Like #081B26.', validation: (r) => r.required().regex(/^#[0-9a-f]{6}$/i, { name: 'a colour like #081B26' }) });

/** The id of an uploaded picture ends in its size, like image-abc-2400x1550-jpg. */
const wide = (value: unknown) => {
  const width = Number(/-(\d+)x\d+-\w+$/.exec((value as { asset?: { _ref?: string } })?.asset?._ref ?? '')?.[1] ?? Infinity);
  return width >= 2000 || `This picture is ${width} pixels wide and can look blurry. Use one of at least 2400.`;
};

const start = (key: string, style: string, text: string) => ({ _type: 'block', _key: key, style, markDefs: [], children: [{ _type: 'span', _key: 'text', text, marks: [] }] });

// Fields of an earlier design. Older projects still have them, so the editor has to know them. Nothing shows them.
const retired = [
  defineField({ name: 'tablet', type: 'image', fields: [alt], hidden: true }),
  defineField({ name: 'centred', type: 'boolean', hidden: true }),
  defineField({ name: 'glass', type: 'string', hidden: true }),
  defineField({ name: 'opening', type: 'file', hidden: true }),
  defineField({ name: 'colours', type: 'array', of: [defineArrayMember({ type: 'string' })], hidden: true }),
  defineField({ name: 'typefaces', type: 'string', hidden: true }),
];

// The same fields as the Projects collection in Framer.
const project = defineType({
  name: 'project', title: 'Project', type: 'document',
  groups: [{ name: 'basics', title: 'Basics', default: true }, { name: 'text', title: 'Text' }, { name: 'media', title: 'Pictures' }],
  fields: [
    defineField({ name: 'client', title: 'Client', type: 'string', group: 'basics', description: 'Shown above the title of the project.', validation: (r) => r.required() }),
    defineField({ name: 'title', title: 'Title', type: 'string', group: 'basics', description: 'One short line, like “A clean car in 3 minutes”.', validation: (r) => r.required() }),
    defineField({
      name: 'slug', title: 'Page address', type: 'slug', group: 'basics', description: 'Press Generate. Do not change it once the project is online, or old links stop working.', options: { source: 'client' },
      validation: (r) => r.required().custom((slug) => !slug?.current || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug.current) || 'Use only small Latin letters, numbers and dashes.'),
    }),
    defineField({ name: 'url', title: 'Website address', type: 'url', group: 'basics', description: 'Optional. The live website, like https://swishwash.gr. It becomes the “Visit site” button.', validation: (r) => r.uri({ scheme: ['http', 'https'] }) }),
    defineField({ name: 'tags', title: 'Tags', type: 'string', group: 'basics', description: 'The kind of project and the trade, like “Website, Car wash”.', validation: (r) => r.required() }),
    defineField({ name: 'services', title: 'Services', type: 'string', group: 'basics', description: 'Optional. What we did, like “Website”.' }),
    defineField({ name: 'year', title: 'Year', type: 'string', group: 'basics', description: 'Optional. Hidden when empty.' }),
    defineField({ name: 'duration', title: 'Duration', type: 'string', group: 'basics', description: 'Optional. Hidden when empty.' }),
    defineField({ name: 'summary', title: 'Summary', type: 'text', rows: 3, group: 'text', description: 'Two sentences: who the client is and what the site does. Google shows it too.', validation: (r) => r.required() }),
    defineField({
      name: 'body', title: 'Text', type: 'array', group: 'text', description: 'Fill in under each heading. A heading with nothing under it is not shown.',
      of: [defineArrayMember({
        type: 'block',
        styles: [{ title: 'Text', value: 'normal' }, { title: 'Heading', value: 'h2' }, { title: 'Small heading', value: 'h3' }],
        lists: [{ title: 'Bullets', value: 'bullet' }],
        marks: { decorators: [{ title: 'Bold', value: 'strong' }], annotations: [{ name: 'link', title: 'Link', type: 'object', fields: [defineField({ name: 'href', title: 'Address', type: 'url', description: 'A web page, or an email address like mailto:hello@example.com.', validation: (r) => r.required().uri({ scheme: ['http', 'https', 'mailto'] }) })] }] },
      })],
      initialValue: [
        start('business', 'h2', 'The business'), start('business-text', 'normal', ''),
      ],
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'parts', title: 'What the site does', type: 'array', group: 'text',
      description: 'The heart of the project page. One sentence for each part of the website, with a picture of that part. Three to five work best.',
      of: [defineArrayMember({
        type: 'object', name: 'part',
        fields: [
          defineField({ name: 'text', title: 'Sentence', type: 'text', rows: 2, description: 'One or two short sentences, up to about 150 letters.', validation: (r) => [r.required(), r.max(190).warning('A shorter text reads better beside its picture.')] }),
          defineField({ name: 'picture', title: 'That part on a computer', type: 'image', options: photos, fields: [alt], description: '2400 by 1550 pixels: that part of the website alone, large enough to read, on the colour of the website. Not a whole page made small.', validation: (r) => [r.required(), r.custom(wide).warning()] }),
          defineField({ name: 'phone', title: 'The website there, on a phone', type: 'image', options: photos, fields: [alt], description: 'Optional. A screenshot of 1080 by 2337 pixels, standing up. Three of them stand beside each other below the parts.' }),
        ],
        preview: { select: { title: 'text', media: 'picture' } },
      })],
    }),
    defineField({ name: 'cover', title: 'Cover', type: 'image', group: 'media', options: photos, fields: [alt], description: 'At least 2400 pixels wide, lying down: the website on a laptop, in a dark grey room without a colour of its own. It is the picture on the homepage, on the Work page, at the top of the project and of links that people share. Keep the laptop in the middle, because the cards cut the sides.', validation: (r) => [r.required(), r.custom(wide).warning()] }),
    defineField({ name: 'screen', title: 'The website on a computer', type: 'image', group: 'media', options: photos, fields: [alt], description: 'Optional. A screenshot from the top of the page, taken in a window of 1280 by 800 at double size, so 2560 by 1600 pixels. It stands in the place of the film until the film plays.', validation: (r) => r.custom(wide).warning() }),
    defineField({ name: 'phone', title: 'The website on a phone', type: 'image', group: 'media', options: photos, fields: [alt], description: 'Optional. The same on a phone, 1080 by 2337 pixels, standing up. It is shown beside the phone pictures of the parts when there are only one or two of those.' }),
    defineField({ name: 'film', title: 'A film of the website', type: 'file', group: 'media', options: { accept: 'video/mp4' }, description: 'Optional. A silent screen recording of 6 to 10 seconds as mp4, under 3 MB. Record it in a window of 1280 by 800, the same as for “The website on a computer”, and start at the top of the page. It plays on the project page, and on the homepage under a mouse. At 1920 by 1200 pixels it stays sharp.' }),
    defineField({ name: 'filmPhone', title: 'The same film on a phone', type: 'file', group: 'media', options: { accept: 'video/mp4' }, description: 'Optional. A silent recording of the website on a phone, standing up, 720 by 1280 pixels, 6 to 10 seconds, under 1.5 MB. Phones play this one, because the film of a computer is too small to read there.' }),
    defineField({ name: 'tour', title: 'A longer film for the project page', type: 'file', group: 'media', options: { accept: 'video/mp4' }, description: 'Optional. 10 to 15 seconds that visit other pages of the website, 1280 by 800, under 3 MB. The project page then shows this one instead of the short film.' }),
    defineField({
      name: 'brand', title: 'The brand', type: 'object', group: 'media', options: { collapsible: true, collapsed: true },
      description: 'Optional. The board of the brand on the project page: logo, colours, typefaces and icons. The logo also stands in the menu of our website.',
      fields: [
        defineField({ name: 'logo', title: 'Logo', type: 'image', options: drawings, fields: [alt], description: 'The original, as SVG if there is one, without air around it.' }),
        defineField({ name: 'pictorial', title: 'The logo has a picture in it', type: 'boolean', initialValue: false, description: 'Switch it on for a logo that cannot be shown in one colour. The menu then shows it in grey.' }),
        defineField({ name: 'ground', title: 'The colour under the logo', type: 'string', description: 'Like #081B26. Usually the ground of the website.', validation: (r) => r.regex(/^#[0-9a-f]{6}$/i, { name: 'a colour like #081B26' }) }),
        defineField({ name: 'mark', title: 'Symbol', type: 'image', options: drawings, fields: [alt, colour('ground', 'The colour under it')], description: 'Optional. The symbol of the logo alone.' }),
        defineField({ name: 'colours', title: 'Colours', type: 'array', validation: (r) => r.max(5), description: 'Five, the most important one first.', of: [defineArrayMember({ type: 'object', name: 'colour', fields: [defineField({ name: 'name', title: 'Name', type: 'string', validation: (r) => r.required() }), colour('hex', 'Colour')], preview: { select: { title: 'name', subtitle: 'hex' } } })] }),
        defineField({ name: 'type', title: 'Typefaces', type: 'array', validation: (r) => r.max(2), description: 'One or two.', of: [defineArrayMember({ type: 'object', name: 'typeface', fields: [
          defineField({ name: 'family', title: 'Name', type: 'string', validation: (r) => r.required() }),
          defineField({ name: 'note', title: 'What it is for', type: 'string', description: 'A few words, like “Headlines and prices”.' }),
          colour('ground', 'The colour under it'),
          defineField({ name: 'picture', title: 'Specimen', type: 'image', options: drawings, fields: [alt], description: 'Words of the website in this typeface, 1440 by 960, as SVG with outlines. Leave the lowest fifth empty: the name stands there.', validation: (r) => r.required() }),
        ], preview: { select: { title: 'family', subtitle: 'note', media: 'picture' } } })] }),
        defineField({ name: 'details', title: 'Icons or drawings', type: 'array', description: 'Three or six things of this brand: icons, drawings, characters.', validation: (r) => r.custom((all) => !all?.length || all.length === 3 || all.length === 6 || 'Use three or six, so that the row is full.'), of: [defineArrayMember({ type: 'image', options: drawings, fields: [alt, colour('ground', 'The colour under it')] })] }),
        defineField({ name: 'full', title: 'They fill their tiles', type: 'boolean', initialValue: false, description: 'For photos and drawings. Icons stand in the middle, with air around them.' }),
      ],
    }),
    defineField({ name: 'gallery', title: 'Details and photos', type: 'array', group: 'media', of: [defineArrayMember({ type: 'image', options: photos, fields: [alt], validation: (r) => r.custom(wide).warning() })], description: 'Optional. Small places of the website, enlarged, or photos of the client. Choose below how they stand.' }),
    defineField({
      name: 'arrange', title: 'How they stand', type: 'string', group: 'media', initialValue: 'wide',
      description: 'Take another one than the projects next to this one, so that no two after each other look the same.',
      options: { layout: 'radio', list: [
        { title: 'A wide one above two others. The first 2400 by 1170, the others 1600 by 1033. Two alone stand side by side', value: 'wide' },
        { title: 'Upright, side by side. Three or four of 1080 by 1440', value: 'row' },
        { title: 'The first one across the page, two others below. The first 2400 by 1350', value: 'full' },
      ] },
    }),
    ...retired,
  ],
  preview: { select: { title: 'client', subtitle: 'title', media: 'cover' } },
});

const settings = defineType({
  name: 'settings', title: 'Site settings', type: 'document',
  fields: [
    defineField({ name: 'projects', title: 'Order of the projects', type: 'array', description: 'Drag to change the order. The homepage shows the first five. A new project comes first until you place it here.', of: [defineArrayMember({ type: 'reference', to: [{ type: 'project' }], weak: true })], validation: (r) => r.unique() }),
    defineField({ name: 'availability', title: 'Availability on the about card', type: 'string' }),
    defineField({ name: 'slots', title: 'Availability on the contact page', type: 'string' }),
    defineField({ name: 'launched', title: 'Websites launched', type: 'string', description: 'The number on the homepage, like 5+.' }),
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
