import localFont from 'next/font/local';

// Inter Tight for everything that is read, Geist Mono for small labels, and a handwriting for the note on
// the back of the photo. Cut down to Latin and Greek. next/font/google leaves out the letter shapes
// (cv03, cv04, cv09, cv11) that the design switches on, so the files live here.
const sans = localFont({ src: './files/inter-tight.woff2', weight: '400 700', variable: '--font-sans', display: 'swap', adjustFontFallback: 'Arial' });
const mono = localFont({ src: './files/geist-mono.woff2', weight: '400', variable: '--font-mono', display: 'swap', adjustFontFallback: false });
const hand = localFont({ src: './files/kalam.woff2', weight: '400', variable: '--font-hand', display: 'swap', adjustFontFallback: false, preload: false });

export const fonts = [sans, mono, hand].map((f) => f.variable).join(' ');
