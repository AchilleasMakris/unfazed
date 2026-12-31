import localFont from 'next/font/local';

// Geist for everything that is read, Geist Mono for small labels, and a handwriting for the note on the back of the photo.
// Geist has no Greek, so Greek letters come from Inter Tight, and letters such as Š and ł have a file of their own. A browser only
// fetches those two when such a letter is on the page. Their order, and the stand-in while Geist loads, are in styles/type.css.
// All are under the SIL Open Font License 1.1, and each file carries its copyright. geist.woff2 and geist-ext.woff2
// are version 1.401, as it comes with Next.js.
const sans = localFont({ src: './files/geist.woff2', weight: '400 700', variable: '--font-geist', display: 'swap', adjustFontFallback: false });
const ext = localFont({ src: './files/geist-ext.woff2', weight: '400 700', variable: '--font-geist-ext', display: 'swap', adjustFontFallback: false, preload: false, declarations: [{ prop: 'unicode-range', value: 'U+0100-0130, U+0132-0151, U+0154-02BA, U+1E00-1E9F, U+1EF2-1EFF, U+2C60-2C7F, U+A720-A7FF' }] });
const greek = localFont({ src: './files/inter-tight.woff2', weight: '400 700', variable: '--font-greek', display: 'swap', adjustFontFallback: false, preload: false, declarations: [{ prop: 'unicode-range', value: 'U+0370-03FF, U+1F00-1FFF' }] });
const mono = localFont({ src: './files/geist-mono.woff2', weight: '400', variable: '--font-mono', display: 'swap', adjustFontFallback: false });
const hand = localFont({ src: './files/kalam.woff2', weight: '400', variable: '--font-hand', display: 'swap', adjustFontFallback: false, preload: false });

export const fonts = [sans, ext, greek, mono, hand].map((f) => f.variable).join(' ');
