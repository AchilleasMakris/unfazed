// Page transition: the symbol sweeps across the window. Leaving, it closes from the top left with
// the corner in front. Arriving, the same bend opens a hole and the lanes trail behind it.
// On the way to a project the client's website comes in behind the bend. The project opens with the
// same picture in the same place, so the website never leaves the screen.
import { gsap } from 'gsap';
import { setTransition } from '@/engine';

/** Rounded top-left box: everything closer to the origin than a bend whose far corner is (x, y). */
function bendPath(x: number, y: number, radius: number) {
  if (x <= 0 || y <= 0) return '';
  const r = Math.max(0, Math.min(radius, x, y));
  return `M0 0H${x}V${y - r}A${r} ${r} 0 0 1 ${x - r} ${y}H0Z`;
}

type Attributes = Record<string, string | undefined>;
type Sources = { image: Attributes; tall?: Attributes; className: string; style: Record<string, string | number> };
const ready = new WeakMap<HTMLElement, HTMLPictureElement>();

/** The website behind a link to a project: made from `data-site`, or a copy of the picture inside the link. */
function siteOf(link: HTMLElement) {
  const known = ready.get(link);
  if (known) return known;
  let picture = link.dataset.site ? undefined : (link.querySelector('picture')?.cloneNode(true) as HTMLPictureElement | undefined);
  if (link.dataset.site) {
    const { image, tall, className, style } = JSON.parse(link.dataset.site) as Sources;
    picture = document.createElement('picture');
    const fill = (el: HTMLElement, { srcSet, sizes, media, src }: Attributes) => Object.entries({ sizes, media, srcset: srcSet, src }).forEach(([k, v]) => v && el.setAttribute(k, v));
    if (tall) fill(picture.appendChild(document.createElement('source')), tall);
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
  const root = document.getElementById('curtain');
  if (!root) return;
  const [corner, lane, night] = [...root.querySelectorAll('path')];

  const size = () => ({ w: innerWidth, h: innerHeight, r: Math.min(innerWidth, innerHeight) * 0.62 });
  const region = (k: number) => { const { w, h, r } = size(); return bendPath(w * k, h * k, r); };
  // Past this point the round corner has cleared the window.
  const END = 1.7;

  const close = (k: number) => {
    corner.setAttribute('d', region(k));
    lane.setAttribute('d', region(k - 0.16));
    night.setAttribute('d', region(k - 0.3));
    if (site) cover(k - 0.3);
  };
  const open = (k: number) => {
    const { w, h } = size();
    const full = `M0 0H${w}V${h}H0Z`;
    corner.setAttribute('d', full + region(k - 0.3));
    lane.setAttribute('d', full + region(k - 0.14));
    night.setAttribute('d', full + region(k));
  };

  // The picture loads as soon as someone points at a project.
  const prepare = (e: Event) => { const link = (e.target as Element).closest?.<HTMLElement>('a[data-site]'); if (link) siteOf(link); };
  for (const type of ['pointerover', 'focusin', 'touchstart']) document.addEventListener(type, prepare, { passive: true });

  let site: HTMLPictureElement | undefined;
  const cover = (k: number) => {
    const { w, h, r } = size();
    const x = w * k, y = h * k;
    site!.style.clipPath = x > 0 ? `inset(0px ${(w - x).toFixed(1)}px calc(100% - ${y.toFixed(1)}px) 0px round 0px 0px ${Math.max(0, Math.min(r, x, y)).toFixed(1)}px 0px)` : 'inset(0px 100% 100% 0px)';
  };
  const drop = () => { site?.remove(); site = undefined; };

  setTransition({
    leave: (_, link) => {
      const s = { k: 0 };
      drop();
      const picture = link && siteOf(link), image = picture?.querySelector('img');
      if (picture && image?.complete && image.naturalWidth) { site = picture; root.append(picture); } // never waits for it
      close(0);
      return gsap.timeline().set(root, { autoAlpha: 1 })
        .to(s, { k: END + 0.3, duration: 0.95, ease: 'bend', onUpdate: () => close(s.k) })
        .tweenTo(0.5); // the window is covered here, the rest would only be waiting
    },
    enter: () => {
      const s = { k: 0 };
      const same = site && document.querySelector<HTMLImageElement>('.arrive__site img');
      if (same) {
        const swap = gsap.timeline({ paused: true }).set(root, { autoAlpha: 0 }).call(drop);
        Promise.race([same.decode().catch(() => {}), new Promise((r) => setTimeout(r, 400))]).then(() => swap.play());
        return swap;
      }
      drop();
      open(0);
      return gsap.timeline()
        .to(s, { k: END + 0.3, duration: 1.1, ease: 'bend', onUpdate: () => open(s.k) })
        .set(root, { autoAlpha: 0 })
        .time(0.2); // the hole is still tiny until here
    },
  });
}
