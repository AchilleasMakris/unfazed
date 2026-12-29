import type { PortableTextBlock } from 'next-sanity';

export type Picture = { src: string; alt: string; width: number; height: number };

/** What the camera moves to in a picture: a point in percent from the left and the top, and how much closer it comes. No word may be cut where it stops. */
export type Look = readonly [x: number, y: number, zoom: number];

/** One sentence about a website, and the part of the website that it is about. */
export type Part = { text: string; picture: Picture; phone?: Picture; look?: Look };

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
  /**
   * The website itself from the top, without its menu, on a computer and on a phone. The homepage fills
   * the window with it, and a picture that goes on below the first view scrolls there.
   */
  screen?: Picture;
  phone?: Picture;
  /** The same on a tablet that stands up. Without it a tablet shows the phone. */
  tablet?: Picture;
  /** The first view is built around its middle, so a narrow window cuts it on both sides. */
  centred?: boolean;
  /** Where the screen of the laptop is in the cover: its four corners from the top left, clockwise, as x and y in percent of the photo. */
  glass?: Glass;
  /** A silent recording of its first view without the menu (mp4), for the homepage. */
  opening?: string;
  /** A short silent recording of the website (mp4), for the list of projects. */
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
  /** How they stand: upright side by side, or the first one across the whole window. Otherwise a wide one above two others. */
  arrange?: 'row' | 'full';
};

export type Meta = { title: string; description: string };
export type Question = { q: string; a: string };
export type Settings = { availability: string; slots: string; launched: string; questions: readonly Question[] };
