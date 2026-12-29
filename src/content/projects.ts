// The projects from Framer. They are used until a Sanity project is connected, and `npm run cms:seed`
// copies them into it.
import { body, h2, p } from './blocks';
import type { Part, Project } from './types';

const picture = (slug: string, file: string, alt: string, width = 2400, height = 1550) => ({ src: `/work/${slug}/${file}.jpg`, alt, width, height });
const screens = (slug: string, client: string, height = 3600, phoneHeight = 3738) => ({
  screen: picture(slug, 'page', `${client} website on a computer`, 2560, height),
  phone: picture(slug, 'page-phone', `${client} website on a phone`, 1080, phoneHeight),
  film: `/work/${slug}/film.mp4`,
});

type Line = [text: string, alt: string, phoneAlt: string];
/** `null` is a number whose picture is no longer used. */
const parts = (slug: string, ...lines: (Line | null)[]): Part[] => lines.flatMap((line, i) => {
  if (!line) return [];
  const [text, alt, phoneAlt] = line;
  return [{ text, picture: picture(slug, `part-${i + 1}`, alt), phone: picture(slug, `part-${i + 1}-phone`, phoneAlt, 1080, 2337) }];
});
const detail = (slug: string, file: string, alt: string) => picture(slug, file, alt, 1600, 1033);

export const localProjects: readonly Project[] = [
  {
    slug: 'marios-chadoulos',
    title: 'The rooms speak first',
    client: 'Marios Chadoulos',
    url: 'https://marioschadoulos.gr',
    tags: 'Website, Architecture',
    cover: picture('marios-chadoulos', 'laptop', 'Marios Chadoulos website on a laptop in front of a wall in moonlight', 2600, 1950),
    ...screens('marios-chadoulos', 'Marios Chadoulos', 1600, 2337),
    summary: 'Marios Chadoulos runs an architecture and design studio in Larissa. The site opens on the interiors themselves and keeps everything else out of the way.',
    services: 'Website',
    body: body(
      h2('The business'),
      p('The studio works on architecture, interior design and 3D visualisation. For a studio like this the work is the pitch, so the photography fills the screen before a word of copy appears.'),
    ),
    parts: parts('marios-chadoulos',
      ['Tall panels show the interiors edge to edge, and the one under the pointer lights up. On a phone they become a two-by-two grid.', 'A closer look at the Marios Chadoulos home page: the photo of the waiting room is lit up, the ones beside it are dimmed', 'Marios Chadoulos home page on a phone, with four photos in a grid'],
      ['The contact form asks for the subject first, and sits next to a map and the studio’s details.', 'Marios Chadoulos contact page in Greek, with a form and a map', 'Marios Chadoulos contact form in Greek, on a phone'],
      ['The site is available in Greek and English.', 'The same contact page in English', 'Marios Chadoulos contact form in English, on a phone'],
    ),
    colours: ['#0c0c0b', '#ece8e0', '#98948b'],
    typefaces: 'EB Garamond, Commissioner',
    arrange: 'row',
    gallery: ['A hallway with lines of light in the floor and two slim figures at its end', 'An office with wooden walls, a dark desk and a tall plant', 'A waiting room with a white sofa, two mirrors and a brass table', 'An office with two wooden chairs on a herringbone floor']
      .map((alt, i) => picture('marios-chadoulos', `room-${i + 1}`, alt, 1080, 1839)),
  },
  {
    slug: 'swish',
    title: 'A clean car in 3 minutes',
    client: 'Swish',
    url: 'https://www.swishwash.gr',
    tags: 'Website, Car wash',
    cover: picture('swish', 'laptop', 'Swish website on a laptop in a concrete room at night', 2600, 1733),
    ...screens('swish', 'Swish'),
    summary: 'Swish is a robotic, brushless car wash in Larissa that never closes. The site tells drivers how it works, what each wash costs and how to get there.',
    services: 'Website',
    body: body(
      h2('The business'),
      p('Swish washes cars automatically, without brushes, 24 hours a day. Most people looking it up want three answers: how long it takes, what it costs and where it is.'),
    ),
    parts: parts('swish',
      ['The promise comes in plain Greek and in numbers: 3 minutes, no brushes, open day and night.', 'Swish home page with four numbers: 3 minutes, 0 brushes, 24/7 and from 3,50 euros', 'The numbers of Swish on a phone'],
      ['Four wash programmes, each with its time, its price and what it includes.', 'Swish wash programmes compared side by side', 'Swish wash programme with its steps and its price, on a phone'],
      ['A photo tour shows drivers the space before they arrive.', 'Swish photo tour showing the car wash from above at night', 'Swish photo tour on a phone'],
      ['Directions, reviews and common questions are all on the home page.', 'The common questions of Swish in a list', 'The common questions of Swish on a phone'],
      ['A separate franchise page collects enquiries from investors.', 'Swish franchise page with an enquiry form', 'Swish franchise page on a phone'],
    ),
    colours: ['#081b26', '#00edff', '#ffffff'],
    typefaces: 'Commissioner',
    arrange: 'full',
    gallery: [
      picture('swish', 'night', 'The car wash from above at dusk, with blue light around its four bays', 1920, 1080),
    ],
  },
  {
    slug: 'allie-wine-office',
    title: 'An ally for every decision',
    client: 'ALLIÉ Wine Office',
    url: 'https://alliewine.com',
    tags: 'Website, Wine',
    cover: picture('allie-wine-office', 'laptop', 'ALLIÉ Wine Office website on a laptop resting on a chair at night', 2600, 2000),
    ...screens('allie-wine-office', 'ALLIÉ Wine Office', 3200, 2337),
    summary: 'ALLIÉ is an independent purchasing and oenology office for wineries. The site explains a specialist service step by step, from the vine to the bottle.',
    services: 'Website',
    body: body(
      h2('The business'),
      p('ALLIÉ finds suppliers, compares offers and negotiates on behalf of wineries. It also advises on winemaking, from harvest to bottling. It is run by oenologist Alexios Gkekas and is independent of every supplier.'),
    ),
    parts: parts('allie-wine-office',
      ['One long page moves through the winery as you scroll, from the vine to the tank to the barrel.', 'ALLIÉ chapter on checking an offer, beside drawings of a tank and a press', 'ALLIÉ drawing of a tank and a press on a phone'],
      ['Each service gets its own short chapter: checking an offer, equipment and new projects, yearly planning, a second opinion and oenology follow-up.', 'ALLIÉ list of services beside a drawing of a vineyard', 'ALLIÉ list of services on a phone'],
      ['Pencil-style drawings, cream paper and burgundy replace the usual stock photos of wine.', 'ALLIÉ equipment and new projects chapter beside drawings of barrels', 'ALLIÉ drawing of barrels on a phone'],
      ['Service chapters end with a way to get in touch about that exact service.', 'ALLIÉ yearly planning chapter with a link to talk about it, beside drawings of wine bottles', 'ALLIÉ chapter on yearly planning, on a phone'],
    ),
    colours: ['#f2ead9', '#6d1526', '#74592d'],
    typefaces: 'Noto Serif Display, Commissioner',
    gallery: [
      picture('allie-wine-office', 'bottles', 'A pencil drawing of wine bottles on a round table, in front of a vineyard', 2400, 1170),
      detail('allie-wine-office', 'detail-2', 'A pencil drawing of a wine tank with its ladder'),
      detail('allie-wine-office', 'detail-3', 'A pencil drawing of a wine barrel, with a row of others behind it'),
    ],
  },
  {
    slug: 'nonna-rossa',
    title: 'The city’s Italian',
    client: 'Nonna Rossa',
    url: 'https://nona.organizationzed.com',
    tags: 'Website, Restaurant',
    cover: picture('nonna-rossa', 'laptop', 'Nonna Rossa website on a laptop resting on an armchair at night', 2600, 1950),
    ...screens('nonna-rossa', 'Nonna Rossa', 1600, 2337),
    tour: '/work/nonna-rossa/film-tour.mp4',
    summary: 'Nonna Rossa is an Italian restaurant in Larissa, known for wood-fired pizza and meat cooked over charcoal. The site gets people from the kitchen to the menu to a table.',
    services: 'Website',
    body: body(
      h2('The business'),
      p('The restaurant has been in Larissa for 14 years and calls itself the city’s Italian. The website uses that line as its headline and lets the kitchen, the fire and the room do the rest. The home page fits on one screen: the kitchen, today’s opening hours, the phone number and the three places people go next.'),
    ),
    parts: parts('nonna-rossa', null,
      ['The full menu is split into courses, from antipasti to dolci, with a description and price for each dish.', 'Nonna Rossa menu page with pizzas, descriptions and prices', 'Nonna Rossa pizza menu on a phone'],
      ['The booking form asks for party size, date and time, and the restaurant calls back to confirm. On a phone, its button stays within reach at the top.', 'Nonna Rossa booking page with party size, date and time', 'Nonna Rossa booking form on a phone'],
    ),
    colours: ['#0a0b0a', '#efe7d2'],
    typefaces: 'GFS Didot, Manrope',
    arrange: 'row',
    gallery: ['A hand slides a pizza into the oven', 'A table lamp and a menu bound like a book, in the dining room at night', 'The red charcoal oven of the kitchen']
      .map((alt, i) => picture('nonna-rossa', `photo-${i + 1}`, alt, 1080, 1440)),
  },
  {
    slug: 'study-saga',
    title: 'Study like it’s a quest',
    client: 'Study Saga',
    url: 'https://www.study-saga.com',
    tags: 'Web app, Education',
    cover: picture('study-saga', 'laptop', 'Study Saga website on a laptop in a dark concrete room', 2600, 1736),
    ...screens('study-saga', 'Study Saga', 3600, 3659),
    summary: 'Study Saga is a free study app with lofi music, a Pomodoro timer and shared study rooms. It turns the hours people put in into levels they can see.',
    services: 'Website, Web app',
    body: body(
      h2('The app'),
      p('Studying alone is easy to put off. Study Saga gives people a place to sit, a timer to share and a reason to come back tomorrow. It runs in the browser or inside Discord.'),
    ),
    parts: parts('study-saga',
      ['The timer, the music and the background scene all live in one tab.', 'Study Saga timer running beside a group chat and a study room', 'Study Saga on a phone, with the timer below the headline'],
      ['Study rooms let friends join with a code and share a single timer, with a global chat alongside. It also runs inside a Discord voice channel.', 'Study Saga cards on study rooms, the global chat and Discord', 'Study Saga study rooms and chat on a phone'],
      ['Each finished session earns experience towards 100 levels, with daily and weekly quests and streaks.', 'Study Saga section on levels, quests and statistics', 'The six stages of Study Saga on a phone, from level 1 to level 100'],
      ['People pick a character, and each one earns in its own way.', 'Study Saga section where people pick a character', 'Study Saga characters on a phone'],
    ),
    colours: ['#0a0a0f', '#ffffff', '#c7d2fe'],
    typefaces: 'Inter, Instrument Serif',
    gallery: [
      detail('study-saga', 'detail-2', 'The global chat of Study Saga'),
      detail('study-saga', 'levels', 'Two of the levels of Study Saga, each with its own sign'),
    ],
  },
];
