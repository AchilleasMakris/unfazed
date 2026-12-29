import { defineArrayMember, defineField, defineType } from 'sanity';
import { toGlass } from './map';

const alt = defineField({ name: 'alt', title: 'What the picture shows', type: 'string', description: 'One short sentence, for people who cannot see it and for Google.', validation: (r) => r.required() });
const photos = { accept: 'image/jpeg,image/png,image/webp,image/avif' };

/** The id of an uploaded picture ends in its size, like image-abc-2400x1550-jpg. */
const wide = (value: unknown) => {
  const width = Number(/-(\d+)x\d+-\w+$/.exec((value as { asset?: { _ref?: string } })?.asset?._ref ?? '')?.[1] ?? Infinity);
  return width >= 2000 || `This picture is ${width} pixels wide and can look blurry. Use one of at least 2400.`;
};

const colourCode = { name: 'colour code' };

const start = (key: string, style: string, text: string) => ({ _type: 'block', _key: key, style, markDefs: [], children: [{ _type: 'span', _key: 'text', text, marks: [] }] });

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
      description: 'The heart of the project page. One sentence for each part of the website, with a picture of that part. While a visitor scrolls, the picture follows the sentence. Three to five work best.',
      of: [defineArrayMember({
        type: 'object', name: 'part',
        fields: [
          defineField({ name: 'text', title: 'Sentence', type: 'text', rows: 2, description: 'One or two short sentences, up to about 150 letters.', validation: (r) => [r.required(), r.max(190).warning('A long text may not fit on small phones.')] }),
          defineField({ name: 'picture', title: 'That part on a computer', type: 'image', options: { ...photos, hotspot: true }, fields: [alt], description: 'A screenshot of 2400 by 1550 pixels. Press the crop button and put the circle on the place the sentence is about: the camera moves there. The smaller the circle, the closer it gets. Make sure the circle cuts no words. Only the circle counts, the crop frame is not used.', validation: (r) => [r.required(), r.custom(wide).warning()] }),
          defineField({ name: 'phone', title: 'The same part on a phone', type: 'image', options: photos, fields: [alt], description: 'Optional. A screenshot of 1080 by 2337 pixels, standing up. Visitors on a phone see this one.' }),
        ],
        preview: { select: { title: 'text', media: 'picture' } },
      })],
    }),
    defineField({ name: 'cover', title: 'Cover', type: 'image', group: 'media', options: photos, fields: [alt], description: 'At least 2400 pixels wide, lying down, with the subject in the middle: the sides are cut off on phones. The room around it should be dark and blue like the other covers, so that every project looks like ours. Only the website in it keeps its own colours.', validation: (r) => [r.required(), r.custom(wide).warning()] }),
    defineField({ name: 'screen', title: 'The website on a computer', type: 'image', group: 'media', options: photos, fields: [alt], description: 'Optional, but the homepage lives from it: a screenshot from the top of the page, taken in a window of 1280 by 800 at double size, so 2560 pixels wide and at least 1600 high. Make it higher, up to 3600, and the website scrolls on the homepage. Hide the menu of the website first, because our menu lies over it. Without this picture the cover is used.', validation: (r) => r.custom(wide).warning() }),
    defineField({ name: 'phone', title: 'The website on a phone', type: 'image', group: 'media', options: photos, fields: [alt], description: 'Optional. The same on a phone, 1080 pixels wide and at least 2337 high, up to 3738. Visitors on a phone see this one.' }),
    defineField({ name: 'tablet', title: 'The website on a tablet', type: 'image', group: 'media', options: photos, fields: [alt], description: 'Optional. The same on a tablet that stands up, taken in a window of 820 by 1180 at double size: 1640 pixels wide and at least 2360 high, up to 4120. Without it a tablet shows the picture of the phone.' }),
    defineField({ name: 'centred', title: 'The first view is built around its middle', type: 'boolean', group: 'media', description: 'Switch it on when the headline of the website stands in the middle. A narrow window then cuts both sides, otherwise mostly the right one.', initialValue: false }),
    defineField({ name: 'glass', title: 'The laptop screen in the cover', type: 'string', group: 'media', description: 'Optional, for a cover that shows this website on a laptop. The project page then opens with the website and pulls back until it stands on that laptop. Eight numbers: the corners of the laptop screen from the top left, clockwise, each as left and top in percent of the photo. Example: 28.3, 27.4, 71.2, 27.4, 71, 63.5, 28.6, 63.3. Leave it empty and the website stands on our blue.', validation: (r) => r.custom((value) => !value || !!toGlass(value) || 'Eight numbers from 0 to 100 with commas between them. Start at the top left corner and go clockwise.') }),
    defineField({ name: 'opening', title: 'A film for the homepage', type: 'file', group: 'media', options: { accept: 'video/mp4' }, description: 'Optional, for a website whose first view moves by itself. A silent recording of only that view, 5 to 8 seconds as mp4, under 3 MB, 1920 by 1200, without the menu. It lies exactly on “The website on a computer”, so its first and its last moment look like that picture. Leave it empty and the homepage shows the picture.' }),
    defineField({ name: 'film', title: 'A film of the website', type: 'file', group: 'media', options: { accept: 'video/mp4' }, description: 'Optional. A silent screen recording of 6 to 10 seconds as mp4, under 3 MB. Record it in a window of 1280 by 800, the same as for “The website on a computer”, and start at the top of the page: in the list of projects the film begins exactly where that picture stands. It also plays on the project page.' }),
    defineField({ name: 'tour', title: 'A longer film for the project page', type: 'file', group: 'media', options: { accept: 'video/mp4' }, description: 'Optional. 10 to 15 seconds that visit other pages of the website, 1280 by 800, under 3 MB. Without it the project page shows the film above.' }),
    defineField({ name: 'gallery', title: 'Details and photos', type: 'array', group: 'media', of: [defineArrayMember({ type: 'image', options: photos, fields: [alt], validation: (r) => r.custom(wide).warning() })], description: 'Optional. Small places of the website, enlarged, or photos of the client. Choose below how they stand.' }),
    defineField({
      name: 'arrange', title: 'How they stand', type: 'string', group: 'media', initialValue: 'wide',
      description: 'Take another one than the projects next to this one, so that no two after each other look the same.',
      options: { layout: 'radio', list: [
        { title: 'A wide one above two others. The first 2400 by 1170, the others 1600 by 1033. Two alone stand side by side', value: 'wide' },
        { title: 'Upright, side by side. Three or four of 1080 by 1440', value: 'row' },
        { title: 'The first one across the whole window, two others below. The first 2400 by 1350', value: 'full' },
      ] },
    }),
    defineField({ name: 'colours', title: 'Colours of the website', type: 'array', group: 'media', of: [defineArrayMember({ type: 'string', validation: (r) => r.regex(/^#[0-9a-f]{6}$/i, colourCode) })], description: 'Optional. Three colour codes like #081B26: the ground first, then two others. They are shown as small samples.', validation: (r) => r.max(3) }),
    defineField({ name: 'typefaces', title: 'Typefaces of the website', type: 'string', group: 'media', description: 'Optional. Their names, like “Noto Serif Display, Commissioner”.' }),
  ],
  preview: { select: { title: 'client', subtitle: 'title', media: 'cover' } },
});

const settings = defineType({
  name: 'settings', title: 'Site settings', type: 'document',
  fields: [
    defineField({ name: 'projects', title: 'Order of the projects', type: 'array', description: 'Drag to change the order. The homepage shows the first five. A new project comes first until you place it here.', of: [defineArrayMember({ type: 'reference', to: [{ type: 'project' }], weak: true })], validation: (r) => r.unique() }),
    defineField({ name: 'availability', title: 'Availability on the about card', type: 'string' }),
    defineField({ name: 'slots', title: 'Availability on the contact page', type: 'string' }),
    defineField({ name: 'launched', title: 'Brands launched', type: 'string', description: 'The number on the homepage, like 5+.' }),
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
