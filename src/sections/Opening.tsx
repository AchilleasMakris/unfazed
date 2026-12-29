'use client';
// The homepage opens with one long movement. The window moves into the blue corner of the symbol,
// the corner opens, and behind it is a client's website. The next websites come up over it one by
// one, behind the same curve as every section, and at the end a blue sheet with what the studio
// stands for. A website whose first view moves by itself does so while it stands alone.
//
// Everything stands in one stage that holds the page. Without motion these are four plain sections.
import { useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Button, ButtonFace } from '@/components/Button';
import { FilmButton } from '@/components/FilmButton';
import { OnMount } from '@/components/OnMount';
import { Screen, screenSources } from '@/components/Screen';
import type { Project } from '@/content';
import { site } from '@/content/site';
import { isCalm, prefersReducedMotion, scrollToY } from '@/engine';
import { sheet, TRAVEL } from '@/engine/curve';
import { usePage } from '@/engine/next';
import { between, CLOSED, EDGE, insideCorner, symbolSheet, viewOf, type View } from './camera';
import { Lanes } from './Lanes';

const CHANGE = 80; // how long the next website takes to come up, in hundredths of the window. The rest of its step it stands alone and scrolls
const PACE = 0.9; // how far a website scrolls while the page scrolls one window

const clamp = (v: number, most = 1) => Math.max(0, Math.min(most, v));
const both = gsap.parseEase('power1.inOut'), out = gsap.parseEase('power1.out');

export function Opening({ projects }: { projects: readonly Project[] }) {
  const root = useRef<HTMLElement>(null);
  const count = projects.length;
  const [still, setStill] = useState(false); // someone has stopped the films
  const stopped = useRef(false);

  usePage(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const find = <T extends Element = HTMLElement>(selector: string) => el.querySelector<T & (HTMLElement | SVGElement)>(selector)!;
    const all = (selector: string) => [...el.querySelectorAll<HTMLElement>(selector)];
    const stage = find('.opening__stage') as HTMLElement, canvas = find<HTMLCanvasElement>('canvas'), lanes = find('.hero .lanes'), svg = find<SVGSVGElement>('.lanes svg');
    const title = find('.hero__title'), sign = find('.hero__sign'), showcase = find('.showcase'), promise = find('.promise'), text = find('.promise__in');
    const windows = all('.window').map((item) => ({ item, view: item.querySelector<HTMLElement>('.window__view')!, image: item.querySelector('img')!, film: item.querySelector('video') }));
    const links = all('.window__link');
    const symbol = symbolSheet(canvas, '#f1f2f5');
    let w = 0, h = 0, wide = innerWidth, dive = 80, step = 110, total = 0, kept = -1, front = -1;
    let from: View | undefined, to: View, rooms: number[] = [], arrived = false;

    // A film starts on the same frame as the picture below it, once its website stands alone and the page rests.
    // It waits while the next one comes up. A tall window shows the website of a phone, and has no film.
    const upright = matchMedia('(max-aspect-ratio: 4/5)'), moves = () => !upright.matches && !isCalm();
    let alone = -1, wait = 0;
    const play = async () => {
      const i = alone, { item, film } = windows[i] ?? {};
      if (!film || stopped.current || !moves()) return;
      await film.play().catch(() => {}); // a browser that saves power may refuse
      if (alone !== i) film.pause();
      else if (!film.paused) item.classList.add('is-alive');
    };
    const attend = (i: number) => {
      if (i !== alone) windows[alone]?.film?.pause();
      alone = i;
      clearTimeout(wait);
      if (windows[i]?.film?.paused) wait = window.setTimeout(play, 350);
    };
    const change = () => { if (stopped.current) windows[alone]?.film?.pause(); else play(); };
    el.addEventListener('films', change);

    // Only the pictures next to the one on show are fetched, so the page itself is not slowed down by them.
    const near = new Set<number>();
    const bring = (i: number) => {
      const image = windows[i]?.image;
      if (!image || near.has(i)) return;
      near.add(i);
      const { item, film } = windows[i];
      item.classList.add('is-near');
      image.loading = 'eager';
      if (film && moves()) film.preload = 'auto';
      return image.decode().catch(() => {});
    };
    // The corner stays blue until there is something behind it.
    const first = { open: count && !windows[0].image.complete ? 0 : 1 };
    bring(0)?.then(() => { if (el.isConnected) gsap.to(first, { open: 1, duration: scroll.progress > 0 ? 0.5 : 0, onUpdate: () => place() }); });

    const show = (part: HTMLElement | SVGElement, on: boolean) => { part.style.visibility = on ? 'visible' : 'hidden'; };
    let progress = 0, p = 0, raw = 0;
    const read = (now: number) => {
      progress = now;
      p = clamp((progress * total) / dive);
      raw = clamp((progress * total - dive) / step, count);
    };

    const place = () => {
      if (!from) return;
      const way = both(clamp((p - 0.04) / 0.88)), stand = 1 - CHANGE / step;
      const turnOf = (i: number) => (i ? clamp((raw - (i - 1) - stand) / (1 - stand)) : 1); // how far a sheet has come up

      // 1. Into the corner.
      const covered = p > 0 && (p < 0.93 || (count > 0 && raw < 1 && first.open < 1));
      const cover = clamp(p / 0.03); // the living symbol gives way to a flat one in the same place
      const last = count ? turnOf(count) : p >= 0.93 ? 1 : 0;
      show(canvas, covered);
      canvas.style.opacity = cover < 1 ? cover.toFixed(3) : '';
      show(lanes, cover < 1);
      show(showcase, cover === 1 && count > 0 && last < 1);
      if (covered) symbol.paintWindow(between(from, to, way), count ? CLOSED - (CLOSED - EDGE) * both(clamp((p - 0.04) / 0.48)) * first.open : CLOSED);
      const a = clamp(p / 0.3) ** 2, b = clamp(p / 0.2) ** 2;
      title.style.transform = a ? `translate3d(0, ${(-16 * a).toFixed(2)}vh, 0)` : '';
      sign.style.transform = b ? `translate3d(0, ${(-9 * b).toFixed(2)}vh, 0)` : '';
      title.style.opacity = a ? (1 - a).toFixed(3) : '';
      sign.style.opacity = b ? (1 - b).toFixed(3) : '';
      sign.style.pointerEvents = b > 0.5 ? 'none' : '';

      // 2. One website after another.
      let stands = -1;
      windows.forEach(({ item, view, image, film }, i) => {
        const turn = turnOf(i), next = turnOf(i + 1), on = cover === 1 && turn > 0 && next < 1;
        show(view, on);
        if (!on) {
          if (film && item.classList.contains('is-alive')) { item.classList.remove('is-alive'); film.currentTime = 0; }
          return;
        }
        if (p === 1 && turn === 1 && next === 0) stands = i;
        view.style.clipPath = i ? sheet(turn, w, h) : '';
        view.style.setProperty('--shade', next.toFixed(3));
        // While it stands there, it scrolls with the page, as far as its picture goes.
        const y = Math.min(rooms[i], (clamp((raw - i) / stand) * stand * step * h * PACE) / 100) - (1 - turn) * TRAVEL * h;
        const scale = i || isCalm() ? 1 : 1 + 0.15 * (1 - way);
        image.style.transform = `translate3d(0, ${(-y).toFixed(1)}px, 0)${scale > 1 ? ` scale(${scale.toFixed(4)})` : ''}`;
        if (film) film.style.transform = image.style.transform;
      });
      attend(stands);

      // 3. What the studio stands for.
      promise.style.opacity = last > 0 ? '1' : '';
      promise.style.pointerEvents = last === 1 ? 'auto' : '';
      promise.style.clipPath = last > 0 ? sheet(last, w, h) : '';
      text.style.transform = last > 0 && last < 1 ? `translate3d(0, ${((1 - last) * TRAVEL * h).toFixed(1)}px, 0)` : '';

      // The plate stands still. Only its words change, when the next website covers half of the window.
      const up = out(clamp((p - 0.8) / 0.15)), gone = both(clamp(last / 0.35));
      showcase.style.setProperty('--plate', `${(100 * (1 - up * (1 - gone))).toFixed(1)}%`);
      showcase.style.setProperty('--way', count ? (raw / count).toFixed(4) : '0');
      showcase.toggleAttribute('data-follow', last < 0.5); // the tile at the pointer, see motion/pointer.ts
      const now = p < 0.8 || !count ? -1 : windows.reduce((shown, _, i) => (turnOf(i) >= 0.5 ? i : shown), 0);
      windows.forEach(({ item, film }, i) => { if (film) item.classList.toggle('has-button', i === now && moves() && up === 1 && gone === 0); });
      if (now === front) return;
      showcase.classList.toggle('is-still', now >= 0 && !arrived); // someone who comes back finds the words there
      links.forEach((link, i) => {
        link.classList.toggle('is-off', i === front && now >= 0); // its words leave on top of the new ones
        link.classList.toggle('is-on', i === now);
      });
      front = now;
      arrived = true;
      [now, now + 1, now - 1].forEach(bring); // the page may also start or jump into the middle
    };
    // GSAP tells where the page is only after it measured, so the place before that is kept here.
    let was = { progress, p, raw, total };
    const remember = () => { was = { progress, p, raw, total }; };
    const measure = () => {
      const box = stage.getBoundingClientRect(), style = getComputedStyle(el), turned = w > 0 && Math.abs(box.width - w) + Math.abs(box.height - h) > 1;
      wide = innerWidth;
      w = box.width; h = box.height;
      [dive, step, total] = ['--dive', '--step', '--end'].map((name) => parseFloat(style.getPropertyValue(name)));
      total += dive + step * count;
      // Someone who turns the phone stays with the same website.
      if (turned && was.progress > 0 && was.progress < 1) kept = clamp((was.p < 1 ? was.p * dive : was.raw < count ? dive + was.raw * step : total - (1 - was.progress) * was.total) / total);
      from = viewOf(svg, box);
      to = insideCorner(w, h);
      symbol.size(w, h);
      rooms = windows.map(({ image }) => { // how much of the website lies below the window, from the same numbers as in the styles
        const styles = getComputedStyle(image), [shape, view, lift] = ['--shape', '--view', '--lift'].map((name) => parseFloat(styles.getPropertyValue(name)));
        const height = Math.max(w, h * shape) / shape;
        return Math.max(0, height + Math.min(0, (h - (height * view) / 100) * lift) - h) || 0;
      });
    };

    const scroll = ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom',
      onUpdate: (self) => {
        if (innerWidth !== wide) return; // the phone was turned, and nothing is measured yet
        read(self.progress);
        place();
      },
      onRefresh: (self) => {
        measure();
        read(kept < 0 ? self.progress : kept);
        const pixels = (self.end - self.start) / total;
        links.forEach((link, i) => { // here its website stands alone, and one that fits the window stays the same for a while, see engine/turn.ts
          link.dataset.stand = String(self.start + (dive + step * i) * pixels);
          link.dataset.alone = String(rooms[i] < 1 ? (step - CHANGE) * pixels : 0);
        });
        place();
      },
    });
    const stay = () => {
      if (kept < 0) return;
      scrollToY(scroll.start + (scroll.end - scroll.start) * kept, true);
      kept = -1;
    };
    ScrollTrigger.addEventListener('refreshInit', remember);
    ScrollTrigger.addEventListener('refresh', stay);

    // With the keyboard, the part that has the focus comes to the front.
    const focus = (e: FocusEvent) => {
      const target = e.target as HTMLElement, i = links.indexOf(target);
      if (!target.matches(':focus-visible') || target.matches('.film__button')) return;
      const share = i >= 0 ? (dive + step * (i + 0.05)) / total : promise.contains(target) ? 1 : 0;
      scrollToY(scroll.start + (scroll.end - scroll.start) * share, true);
    };
    el.addEventListener('focusin', focus);
    return () => {
      clearTimeout(wait);
      el.removeEventListener('films', change);
      windows.forEach(({ item, film }) => { film?.pause(); item.classList.remove('is-alive', 'has-button'); });
      ScrollTrigger.removeEventListener('refreshInit', remember);
      ScrollTrigger.removeEventListener('refresh', stay);
      el.removeEventListener('focusin', focus);
      [stage, canvas, lanes, title, sign, showcase, promise, text, ...windows.map(({ view }) => view)].forEach((x) => x.removeAttribute('style'));
      links.forEach((link) => { delete link.dataset.stand; delete link.dataset.alone; });
      windows.forEach(({ image, film }) => { image.style.transform = ''; if (film) film.style.transform = ''; }); // its size comes from the page itself
    };
  });

  const toggle = () => {
    stopped.current = !still;
    setStill(!still);
    root.current?.dispatchEvent(new Event('films'));
  };

  return (
    <section ref={root} className="opening" style={{ '--count': count } as CSSProperties}>
      <div className="opening__stage">
        <div className="hero">
          <Lanes />
          <div className="hero__title">
            <p className="t-body-l c-accent">Web design &amp; development</p>
            <OnMount className="t-hero" text="Κάθε brand θέλει το δικό του site" lang="el" dot="word" y={48} each={0.04} duration={0.75} />
          </div>
          <div className="hero__sign">
            <p className="t-body-l" lang="el">Είμαστε μικρό στούντιο. Σχεδιάζουμε και χτίζουμε κάθε site από την αρχή.</p>
            <Button href="/work">Explore work</Button>
            <div className="hero__bar t-label c-muted"><p>{site.place}</p><p>Scroll to explore</p></div>
          </div>
        </div>
        <canvas aria-hidden="true" />

        <div className="showcase">
          <h2 className="showcase__title t-h1">Featured work<span className="c-accent">.</span></h2>
          <ul>
            {projects.map((project, i) => (
              <li key={project.slug} className="window">
                <div className="window__view">
                  <Screen project={project} />
                  {project.opening && project.screen && <video className="site window__film" style={screenSources(project).style} src={project.opening} preload="none" muted loop playsInline tabIndex={-1} aria-hidden="true" />}
                </div>
                <Link className="window__link" href={`/work/${project.slug}`} data-site={project.screen && JSON.stringify(screenSources(project))}>
                  <div className="window__plate">
                    <p className="window__top t-label c-muted" aria-hidden="true">
                      <span>Featured work</span><span>{i + 1} / {count}</span>
                    </p>
                    <div className="window__words">
                      <p className="t-label c-muted"><span>{project.client}</span></p>
                      <h3 className="t-h4"><span>{project.title}</span></h3>
                    </div>
                    <p className="btn btn--blue"><ButtonFace>View project</ButtonFace></p>
                    <i className="window__way" />
                  </div>
                </Link>
                {project.opening && project.screen && <FilmButton playing={!still} onClick={toggle} label="the films" className="window__button" />}
              </li>
            ))}
          </ul>
        </div>

        <div className="promise on-blue">
          <div className="promise__in">
            <h2 className="sr-only">The studio</h2>
            <p className="promise__text t-h1">An independent studio building brands that move. We turn sharp strategy into identities, websites and motion that people remember.</p>
            <div className="promise__end"><Button href="/contact" tone="dark">Get in touch</Button><Button href="/work" tone="light">All work</Button></div>
          </div>
        </div>
      </div>
    </section>
  );
}
