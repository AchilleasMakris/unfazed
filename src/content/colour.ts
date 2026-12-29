const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
};
const INK = light('#111318'), CREAM = light('#f1f2f5');

/** The class for text on a panel in a client's colour: dark text where it reads better than light text. */
export const toneOn = (colour = '#8aa4ff') => (light(colour) / INK > CREAM / light(colour) ? 'on-blue' : 'on-dark');
