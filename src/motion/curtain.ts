// The website behind a link to a project. It loads as soon as someone points at the link, so it is
// there when the project opens. Browsers without view transitions also show it on the sheet that
// comes up, and the project opens with the same picture in the same place.
import { setStandIn } from '@/engine';

type Attributes = Record<string, string | undefined>;
type Sources = { image: Attributes; sources: Attributes[]; className: string; style: Record<string, string | number> };
const ready = new WeakMap<HTMLElement, HTMLPictureElement>();

/** Made from `data-site`, or a copy of the picture inside the link. */
function siteOf(link: HTMLElement) {
  const known = ready.get(link);
  if (known) return known;
  let picture = link.dataset.site ? undefined : (link.querySelector('picture')?.cloneNode(true) as HTMLPictureElement | undefined);
  if (link.dataset.site) {
    const { image, sources, className, style } = JSON.parse(link.dataset.site) as Sources;
    picture = document.createElement('picture');
    const fill = (el: HTMLElement, { srcSet, sizes, media, src }: Attributes) => Object.entries({ sizes, media, srcset: srcSet, src }).forEach(([k, v]) => v && el.setAttribute(k, v));
    for (const source of sources) fill(picture.appendChild(document.createElement('source')), source);
    const img = picture.appendChild(document.createElement('img'));
    img.className = className;
    Object.entries(style).forEach(([k, v]) => img.style.setProperty(k, String(v)));
    fill(img, image);
  }
  const image = picture?.querySelector('img');
  if (!picture || !image || image.classList.contains('is-cover')) return;
  image.style.transform = '';
  image.loading = 'eager';
  image.alt = '';
  ready.set(link, picture);
  return picture;
}

export function setupCurtain() {
  const prepare = (e: Event) => { const link = (e.target as Element).closest?.<HTMLElement>('a[data-site]'); if (link) siteOf(link); };
  for (const type of ['pointerover', 'focusin', 'touchstart']) document.addEventListener(type, prepare, { passive: true });
  setStandIn((link, empty) => {
    const picture = siteOf(link), image = picture?.querySelector('img');
    return empty || (image?.complete && image.naturalWidth) ? picture : undefined; // never waits for it
  });
}
