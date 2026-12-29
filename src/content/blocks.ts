import type { PortableTextBlock } from 'next-sanity';

// Short ways to write the text of a project in code, in the format Sanity uses.
const block = (text: string, style = 'normal') => ({ _type: 'block', style, markDefs: [], children: [{ _type: 'span', _key: 'text', text, marks: [] }] });

export const h2 = (text: string) => block(text, 'h2');
export const p = (text: string) => block(text);

export const body = (...blocks: ReturnType<typeof block>[]) => blocks.map((b, i) => ({ ...b, _key: `b${i + 1}` })) as PortableTextBlock[];
