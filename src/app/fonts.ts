import { Inter_Tight, TikTok_Sans } from 'next/font/google';

export const display = TikTok_Sans({
  subsets: ['latin', 'greek'],
  axes: ['wdth'],
  variable: '--font-display',
  display: 'swap',
});

export const text = Inter_Tight({
  subsets: ['latin', 'greek'],
  variable: '--font-text',
  display: 'swap',
});
