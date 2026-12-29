import type { PortableTextBlock } from 'next-sanity';

export type Picture = { src: string; alt: string; width: number; height: number };

export type Glass = readonly [number, number, number, number, number, number, number, number];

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
  /** The first view of the website itself, on a computer and on a phone. The homepage fills the window with it. */
  screen?: Picture;
  phone?: Picture;
  /** Where the screen of the laptop is in the cover: its four corners from the top left, clockwise, as x and y in percent of the photo. */
  glass?: Glass;
  /** A short silent recording of the website (mp4). */
  film?: string;
  /** How many of the 12 columns the card takes. */
  span: number;
  summary: string;
  services?: string;
  duration?: string;
  body: PortableTextBlock[];
  gallery: readonly Picture[];
  /** More pictures, taken on a phone. Visitors on a phone see these in place of the gallery. */
  phones?: readonly Picture[];
  /** The colour that leads the page transition into this project. */
  colour?: string;
};

export type Meta = { title: string; description: string };
export type Question = { q: string; a: string };
export type Settings = { availability: string; slots: string; launched: string; questions: readonly Question[] };
