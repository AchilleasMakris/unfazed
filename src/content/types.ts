import type { PortableTextBlock } from 'next-sanity';

export type Picture = { src: string; alt: string; width: number; height: number };

/** One sentence about a website, and the part of the website that it is about. */
export type Part = { text: string; picture: Picture; phone?: Picture };

/** The same fields as the Projects collection in Framer. */
export type Project = {
  slug: string;
  title: string;
  client: string;
  /** The address of the live website. */
  url?: string;
  /** Kind of project and trade, like "Website, Car wash". */
  tags: string;
  year?: string;
  cover: Picture;
  /** The website itself from the top, without its menu, on a computer and on a phone. */
  screen?: Picture;
  phone?: Picture;
  /** A short silent recording of the website (mp4). Its card plays it under a mouse. */
  film?: string;
  /** A longer one that visits other pages of it, for the project itself. */
  tour?: string;
  summary: string;
  services?: string;
  duration?: string;
  body: PortableTextBlock[];
  /** What the website does, sentence by sentence. */
  parts: readonly Part[];
  /** The colours of the website: its ground first, then two others. */
  colours: readonly string[];
  /** The names of its typefaces, like "Commissioner". */
  typefaces?: string;
  /** Details of the design, enlarged, or photos of the client. */
  gallery: readonly Picture[];
  /** How they stand: upright side by side, or the first one across the page. Otherwise a wide one above two others. */
  arrange?: 'row' | 'full';
};

export type Meta = { title: string; description: string };
export type Question = { q: string; a: string };
export type Settings = { availability: string; slots: string; launched: string; questions: readonly Question[] };
