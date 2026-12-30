// The laptops in the covers can be switched on: public/laptops/<slug>.mp4 is the website in the window that its photo was made with,
// in the light of that photo, with the notch and the round corners of the screen. The corners were measured in the photo, so they are
// right for that one alone: a cover of another size, from the CMS, stays a photo.
import type { Picture } from './types';

export type Laptop = { film: string; photo: readonly [number, number]; page: readonly [number, number]; corners: readonly (readonly [number, number])[] };

/** `corners`: of the screen from its top left on, clockwise, as parts of the width of the photo. */
const LAPTOPS: Record<string, Omit<Laptop, 'film'>> = {
  'marios-chadoulos': { photo: [2600, 1950], page: [1440, 930], corners: [[0.28261, 0.2047], [0.71289, 0.20462], [0.70868, 0.4752], [0.28701, 0.47516]] },
  'swish': { photo: [2600, 1733], page: [1440, 1040], corners: [[0.19283, 0.17273], [0.57666, 0.17599], [0.59912, 0.43346], [0.21367, 0.4756]] },
  'allie-wine-office': { photo: [2600, 2000], page: [1440, 930], corners: [[0.29486, 0.17941], [0.71436, 0.17957], [0.71655, 0.45619], [0.29236, 0.45623]] },
  'nonna-rossa': { photo: [2600, 1950], page: [1440, 930], corners: [[0.34344, 0.10846], [0.82614, 0.1426], [0.80125, 0.49906], [0.31534, 0.44827]] },
  'study-saga': { photo: [2600, 1736], page: [1440, 930], corners: [[0.21938, 0.19028], [0.61225, 0.17671], [0.68141, 0.43225], [0.28312, 0.45795]] },
};

export function laptopOf(slug: string, { width, height }: Picture): Laptop | undefined {
  const laptop = Object.hasOwnProperty.call(LAPTOPS, slug) ? LAPTOPS[slug] : undefined;
  return laptop && laptop.photo[0] === width && laptop.photo[1] === height ? { ...laptop, film: `/laptops/${slug}.mp4` } : undefined;
}
