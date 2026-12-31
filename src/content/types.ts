import type { PortableTextBlock } from 'next-sanity';

export type Picture = { src: string; alt: string; width: number; height: number };

/** One sentence about a website, and the part of the website that it is about. */
export type Part = { text: string; picture: Picture; phone?: Picture };

/** What a client's brand is made of, for the board on the page of the project. Its colours stay on that board. */
export type Brand = {
  /** The colour that the logo stands on. */
  ground: string;
  logo: Picture;
  /** A logo with a picture in it. Elsewhere a logo is shown in one colour, and this one in grey. */
  pictorial?: boolean;
  /** The symbol alone, on a colour of its own. */
  mark?: { picture: Picture; ground: string };
  /** The first one is the ground of the website. Five fill the row. */
  colours: readonly { name: string; hex: string }[];
  /** One or two typefaces, each with a specimen that is a picture. */
  type: readonly { family: string; note: string; ground: string; picture: Picture }[];
  /** Icons, drawings, characters: three or six. */
  details: readonly { picture: Picture; ground: string }[];
  /** The details are pictures that fill their tile. Otherwise they stand in it with air around them. */
  full?: boolean;
};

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
  /** The website itself from the top, on a computer and on a phone. */
  screen?: Picture;
  phone?: Picture;
  /** A short silent recording of the website (mp4). */
  film?: string;
  /** The same as a phone shows it. Without it a phone plays the other one. */
  filmPhone?: string;
  /** A longer one that visits other pages of it. It takes the place of the short one. */
  tour?: string;
  summary: string;
  services?: string;
  duration?: string;
  body: PortableTextBlock[];
  brand?: Brand;
  /** What the website does, sentence by sentence. */
  parts: readonly Part[];
  /** Details of the design, enlarged, or photos of the client. */
  gallery: readonly Picture[];
  /** How they stand: upright side by side, or the first one across the page. Otherwise a wide one above two others. */
  arrange?: 'row' | 'full';
};

export type Meta = { title: string; description: string };
export type Question = { q: string; a: string };
export type Settings = { availability: string; slots: string; launched: string; questions: readonly Question[] };
