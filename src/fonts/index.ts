import localFont from 'next/font/local';

// The two brand fonts, cut down to Latin and Greek: TikTok Sans in its widest, heaviest cut for titles
// and Inter Tight for text. next/font/google leaves out the letter shapes (cv03, cv04, cv09, cv11)
// that the design switches on, so the files live here. Kalam is the note behind the founder's photo.
const sans = localFont({ src: './files/inter-tight.woff2', weight: '400 700', variable: '--font-sans', display: 'swap', adjustFontFallback: 'Arial' });
const wide = localFont({ src: './files/tiktok-sans-wide.woff2', weight: '900', variable: '--font-wide', display: 'swap', adjustFontFallback: false });
const hand = localFont({ src: './files/kalam.woff2', weight: '400', variable: '--font-hand', display: 'swap', adjustFontFallback: false, preload: false });

export const fonts = [sans, wide, hand].map((f) => f.variable).join(' ');
