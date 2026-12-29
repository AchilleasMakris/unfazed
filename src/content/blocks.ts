import type { PortableTextBlock } from 'next-sanity';

// Short ways to write the text of a project in code, in the format Sanity uses.
type Extra = { style?: string; listItem?: string; level?: number; href?: string };

const block = (text: string, { style = 'normal', href, ...list }: Extra = {}) => ({
  _type: 'block', style, ...list,
  markDefs: href ? [{ _type: 'link', _key: 'link', href }] : [],
  children: [{ _type: 'span', _key: 'text', text, marks: href ? ['link'] : [] }],
});

export const h2 = (text: string) => block(text, { style: 'h2' });
export const p = (text: string) => block(text);
export const li = (text: string) => block(text, { listItem: 'bullet', level: 1 });
export const link = (text: string, href: string) => block(text, { href });

export const body = (...blocks: ReturnType<typeof block>[]) => blocks.map((b, i) => ({ ...b, _key: `b${i + 1}` })) as PortableTextBlock[];
