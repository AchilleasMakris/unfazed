const NIGHT = '#111318';
const LIGHT = '#f1f2f5';

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** The brand text colour that reads best on a corner. */
export const inkOn = (corner: string) => (contrast(corner, NIGHT) >= contrast(corner, LIGHT) ? NIGHT : LIGHT);

/** How readable that text is. Below 4.5 the CMS refuses the colour. */
export const inkContrast = (corner: string) => contrast(corner, inkOn(corner));
