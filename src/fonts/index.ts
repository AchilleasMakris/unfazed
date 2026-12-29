import localFont from 'next/font/local';

// The Framer fonts, cut down to Latin and Greek. next/font/google leaves out the letter shapes
// (cv03, cv04, cv09, cv11) that the design switches on, so the files live here.
const sans = localFont({ src: './files/inter-tight.woff2', weight: '400 700', variable: '--font-sans', display: 'swap', adjustFontFallback: 'Arial' });
const wide = localFont({ src: './files/tiktok-sans-wide.woff2', weight: '700', variable: '--font-wide', display: 'swap', adjustFontFallback: false });
const mono = localFont({ src: './files/geist-mono.woff2', weight: '400', variable: '--font-mono', display: 'swap', adjustFontFallback: false });
const field = localFont({ src: './files/inter.woff2', weight: '400', variable: '--font-field', display: 'swap', preload: false });
const hand = localFont({ src: './files/kalam.woff2', weight: '400', variable: '--font-hand', display: 'swap', adjustFontFallback: false, preload: false });

export const fonts = [sans, wide, mono, field, hand].map((f) => f.variable).join(' ');
