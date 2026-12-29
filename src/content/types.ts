import type { PortableTextBlock } from 'next-sanity';

export type Picture = { src: string; alt: string; width: number; height: number };

/** The same fields as the Projects collection in Framer. */
export type Project = {
  slug: string;
  title: string;
  client: string;
  /** Kind of project and trade, like "Website, Car wash". */
  tags: string;
  year?: string;
  cover: Picture;
  /** How many of the 12 columns the card takes. */
  span: number;
  summary: string;
  services?: string;
  duration?: string;
  body: PortableTextBlock[];
  gallery: readonly Picture[];
  /** The colour that leads the page transition into this project. */
  colour?: string;
};

export type Meta = { title: string; description: string };
export type Question = { q: string; a: string };
export type Settings = { availability: string; slots: string; launched: string; questions: readonly Question[] };
