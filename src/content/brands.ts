// What the brands of our clients are made of, taken from the code of their websites: the logos, colours and typefaces are the ones that are
// live there. The specimens are outlines of the real fonts, so our website loads none of them. A project in the CMS can bring its own.
import type { Brand } from './types';

const BRANDS: Record<string, Brand> = {
  'marios-chadoulos': {
    ground: '#0c0c0b',
    logo: { src: '/work/marios-chadoulos/brand/logo.svg', alt: 'Marios Chadoulos logo: a CM monogram and the name in capitals, in bone on near-black', width: 177.14, height: 34 },
    mark: { ground: '#ece8e0', picture: { src: '/work/marios-chadoulos/brand/mark.svg', alt: 'CM monogram: an M standing inside an open C, in near-black on bone', width: 5568.93, height: 6795 } },
    colours: [{ name: 'Brass', hex: '#c9a77c' }, { name: 'Bone', hex: '#ece8e0' }, { name: 'Muted', hex: '#98948b' }, { name: 'Black', hex: '#0c0c0b' }, { name: 'Surface', hex: '#151513' }],
    type: [
      { family: 'EB Garamond', note: 'Titles, in widely spaced capitals', ground: '#0c0c0b', picture: { src: '/work/marios-chadoulos/brand/type-1.svg', alt: 'The word CONTACT in EB Garamond capitals, above the Greek capitals, the Latin small letters and the figures', width: 1440, height: 960 } },
      { family: 'Commissioner', note: 'Text, labels and form fields', ground: '#ece8e0', picture: { src: '/work/marios-chadoulos/brand/type-2.svg', alt: 'The Greek words Νέο έργο (new project) in Commissioner, above the Greek capitals, the Latin small letters and the figures', width: 1440, height: 960 } },
    ],
    full: true,
    details: [
      { ground: '#151513', picture: { src: '/work/marios-chadoulos/brand/detail-1.webp', alt: 'Dark map of central Larisa with a bone-coloured pin that carries the CM monogram', width: 1200, height: 800 } },
      { ground: '#c9a77c', picture: { src: '/work/marios-chadoulos/brand/detail-2.webp', alt: 'The map pin of Marios Chadoulos: the CM monogram on a bone-coloured square, on brass', width: 1200, height: 800 } },
      { ground: '#0c0c0b', picture: { src: '/work/marios-chadoulos/brand/detail-3.webp', alt: 'The Send message button twice: filled with bone at rest, and only an outline under the pointer', width: 1200, height: 800 } },
    ],
  },
  'swish': {
    ground: '#081b26',
    logo: { src: '/work/swish/brand/logo.svg', alt: 'Swish logo in cyan: three stacked slanted bars, then the word SWISH in wide letters', width: 5069.63, height: 610.8 },
    mark: { ground: '#00edff', picture: { src: '/work/swish/brand/mark.svg', alt: 'Swish symbol in dark ink: three stacked slanted bars, the middle one folding down to the right', width: 1887.12, height: 610.8 } },
    colours: [{ name: 'Cyan', hex: '#00edff' }, { name: 'White', hex: '#ffffff' }, { name: 'Foam', hex: '#9fb4bc' }, { name: 'Deep ink', hex: '#0e2734' }, { name: 'Ink', hex: '#081b26' }],
    type: [
      { family: 'Commissioner', note: 'Headlines, in extra bold', ground: '#0e2734', picture: { src: '/work/swish/brand/type-1.svg', alt: 'The Greek word Καθαρό very large in white extra bold letters, above the Greek alphabet in capitals and small letters', width: 1440, height: 960 } },
      { family: 'Commissioner', note: 'Prices and figures with captions', ground: '#ffffff', picture: { src: '/work/swish/brand/type-2.svg', alt: 'The price 3,50€ very large in dark extra bold figures, above 3 ΛΕΠΤΑ, 0 ΒΟΥΡΤΣΕΣ and 24/7', width: 1440, height: 960 } },
    ],
    details: [
      { ground: '#163544', picture: { src: '/work/swish/brand/detail-1.svg', alt: 'Round cyan marker with a black plus: this wash phase is included', width: 28.57, height: 28.57 } },
      { ground: '#ffffff', picture: { src: '/work/swish/brand/detail-2.svg', alt: 'Dark outlined navigation arrow from the directions button', width: 31.82, height: 31.82 } },
      { ground: '#081b26', picture: { src: '/work/swish/brand/detail-3.svg', alt: 'Round grey-blue marker with a minus: this wash phase is not included', width: 28.57, height: 28.57 } },
      { ground: '#0e2734', picture: { src: '/work/swish/brand/detail-4.svg', alt: 'Outlined clock that stands beside the wash time', width: 31.43, height: 31.43 } },
      { ground: '#081b26', picture: { src: '/work/swish/brand/detail-5.svg', alt: 'Filled cyan star from the rating', width: 29.73, height: 29.73 } },
      { ground: '#163544', picture: { src: '/work/swish/brand/detail-6.svg', alt: 'Small cyan badge that says x2, for a wash phase done twice', width: 35.44, height: 35.44 } },
    ],
  },
  'allie-wine-office': {
    ground: '#f2ead9',
    logo: { src: '/work/allie-wine-office/brand/logo.svg', alt: 'The ALLIÉ logo in charcoal capitals with a brass accent on the É and the words Wine Office below', width: 3159, height: 1259.6 },
    mark: { ground: '#6d1526', picture: { src: '/work/allie-wine-office/brand/mark.svg', alt: 'The letter É of the logo in cream with its brass accent', width: 502.6, height: 927.6 } },
    colours: [{ name: 'Claret', hex: '#6d1526' }, { name: 'Charcoal', hex: '#2b2723' }, { name: 'Plate paper', hex: '#f8f4ea' }, { name: 'Ochre line', hex: '#b08850' }, { name: 'Estate paper', hex: '#f2ead9' }],
    type: [
      { family: 'Noto Serif Display', note: 'Headlines, card titles and numbers', ground: '#f8f4ea', picture: { src: '/work/allie-wine-office/brand/type-1.svg', alt: 'The Greek headline of the site in Noto Serif Display, its second line in claret italic, above the Greek alphabet and the figures', width: 1440, height: 960 } },
      { family: 'Commissioner', note: 'Text, buttons, labels and form', ground: '#2b2723', picture: { src: '/work/allie-wine-office/brand/type-2.svg', alt: 'The Greek words of the contact button in Commissioner, cream on charcoal, above the Greek alphabet and the figures', width: 1440, height: 960 } },
    ],
    full: true,
    details: [
      { ground: '#f2ead9', picture: { src: '/work/allie-wine-office/brand/detail-1.webp', alt: 'Pen drawing of a steel wine tank with a ladder and a small press, with vines and hills behind', width: 1200, height: 800 } },
      { ground: '#f2ead9', picture: { src: '/work/allie-wine-office/brand/detail-2.webp', alt: 'Pen drawing of a wooden basket press in front of rows of vines', width: 1200, height: 800 } },
      { ground: '#f2ead9', picture: { src: '/work/allie-wine-office/brand/detail-3.webp', alt: 'Pen drawing of wine barrels lying in a row beside a vineyard', width: 1200, height: 800 } },
    ],
  },
  'nonna-rossa': {
    ground: '#0a0b0a',
    logo: { src: '/work/nonna-rossa/brand/logo.png', alt: 'Nonna Rossa wordmark in red stencil capitals, the double S drawn as one tall ornament', width: 484, height: 83 },
    colours: [{ name: 'Cream', hex: '#efe7d2' }, { name: 'Logo red', hex: '#e12422' }, { name: 'Night', hex: '#0a0b0a' }, { name: 'Gold', hex: '#cfbe91' }, { name: 'Outline', hex: '#706d64' }],
    type: [
      { family: 'GFS Didot', note: 'Titles, dish names and prices', ground: '#0a0b0a', picture: { src: '/work/nonna-rossa/brand/type-1.svg', alt: 'The headline ΤΟ ΙΤΑΛΙΚΟ ΤΗΣ ΠΟΛΗΣ in GFS Didot capitals, above the Greek alphabet and figures', width: 1440, height: 960 } },
      { family: 'Manrope', note: 'Text, buttons and forms', ground: '#efe7d2', picture: { src: '/work/nonna-rossa/brand/type-2.svg', alt: 'The word Ορεκτικά (starters) in Manrope, above the small Greek letters and figures', width: 1440, height: 960 } },
    ],
    full: true,
    details: [
      { ground: '#0a0b0a', picture: { src: '/work/nonna-rossa/brand/detail-1.webp', alt: 'Burrata with cherry tomatoes, rocket, pine nuts and basil pesto', width: 440, height: 440 } },
      { ground: '#0a0b0a', picture: { src: '/work/nonna-rossa/brand/detail-2.webp', alt: 'Beef carpaccio with rocket, capers, raisins and dots of cream', width: 440, height: 440 } },
      { ground: '#0a0b0a', picture: { src: '/work/nonna-rossa/brand/detail-3.webp', alt: 'Tagliatelle with prawns and cherry tomatoes', width: 440, height: 440 } },
      { ground: '#0a0b0a', picture: { src: '/work/nonna-rossa/brand/detail-4.webp', alt: 'Pizza with tomato sauce, buffalo mozzarella and basil', width: 440, height: 440 } },
      { ground: '#0a0b0a', picture: { src: '/work/nonna-rossa/brand/detail-5.webp', alt: 'Beef fillet on grilled vegetables', width: 440, height: 440 } },
      { ground: '#0a0b0a', picture: { src: '/work/nonna-rossa/brand/detail-6.webp', alt: 'Cheesecake with cherries and mint on a brown plate', width: 440, height: 440 } },
    ],
  },
  'study-saga': {
    ground: '#07070c',
    logo: { src: '/work/study-saga/brand/logo.webp', alt: 'Study Saga logo: a red pixel-art tomato with green leaves beside the name Study Saga in white', width: 1811, height: 378 },
    pictorial: true,
    mark: { ground: '#a78bfa', picture: { src: '/work/study-saga/brand/mark.webp', alt: 'The Study Saga symbol: a red pixel-art tomato with green leaves and a dark outline', width: 1080, height: 1134 } },
    colours: [{ name: 'Violet', hex: '#a78bfa' }, { name: 'Tomato', hex: '#ff6347' }, { name: 'Indigo', hex: '#4f46e5' }, { name: 'White', hex: '#ffffff' }, { name: 'Near black', hex: '#07070c' }],
    type: [
      { family: 'Inter', note: 'Headlines, text, buttons and timer', ground: '#4f46e5', picture: { src: '/work/study-saga/brand/type-1.svg', alt: 'The word Study set very large in Inter, with the alphabet and figures below in white', width: 1440, height: 960 } },
      { family: 'Instrument Serif', note: 'Accent words, in italics', ground: '#0e0e18', picture: { src: '/work/study-saga/brand/type-2.svg', alt: 'The word quest. set very large in Instrument Serif italic with a violet to rose gradient, with the alphabet and figures below', width: 1440, height: 960 } },
    ],
    details: [
      { ground: '#07070c', picture: { src: '/work/study-saga/brand/detail-1.webp', alt: 'Painted icon of a golden pocket watch', width: 171, height: 203 } },
      { ground: '#a78bfa', picture: { src: '/work/study-saga/brand/detail-2.webp', alt: 'Painted icon of a rolled quest scroll with a red cord and wax seal', width: 195, height: 194 } },
      { ground: '#07070c', picture: { src: '/work/study-saga/brand/detail-3.webp', alt: 'Painted icon of a golden treasure chest', width: 201, height: 162 } },
      { ground: '#4f46e5', picture: { src: '/work/study-saga/brand/detail-4.webp', alt: 'Painted icon of a trophy cup with a star', width: 187, height: 199 } },
      { ground: '#07070c', picture: { src: '/work/study-saga/brand/detail-5.webp', alt: 'Painted icon of a bow with an arrow, the badge of the Elf', width: 157, height: 193 } },
      { ground: '#a78bfa', picture: { src: '/work/study-saga/brand/detail-6.webp', alt: 'Painted icon of a short sword, the badge of the Human', width: 165, height: 180 } },
    ],
  },
};

export const brandOf = (slug: string): Brand | undefined => (Object.hasOwnProperty.call(BRANDS, slug) ? BRANDS[slug] : undefined);
