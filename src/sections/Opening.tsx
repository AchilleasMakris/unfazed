'use client';
// The homepage opens with one long movement. The window moves into the blue corner of the symbol,
// the corner opens, and behind it is a client's website. More websites follow, each behind the bend
// of the symbol with the client's colour in front. At the end the symbol itself comes in, and its
// blue corner stays, with what the studio stands for.
//
// Everything stands in one stage that holds the page. Without motion these are four plain sections.
import { useRef, type CSSProperties } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Button, ButtonFace } from '@/components/Button';
import { OnMount } from '@/components/OnMount';
import { Screen, screenSources } from '@/components/Screen';
import { CORNER, INNER, OUTER } from '@/components/symbol';
import type { Project } from '@/content';
import { site } from '@/content/site';
import { isCalm, prefersReducedMotion, scrollToY } from '@/engine';
import { usePage } from '@/engine/next';
import { between, CLOSED, EDGE, insideCorner, symbolSheet, viewOf, type View } from './camera';
import { curlAway } from './curl';
import { Lanes } from './Lanes';

const LEAD = 0.14; // how far the colour runs ahead of the website
const HOLD = 0.6; // the part of each turn in which one website stands alone, and scrolls
const PACE = 0.8; // how far a website scrolls while the page scrolls one window
const GLIDE = 40; // pixels the page may still glide while a change finishes by itself

const clamp = (v: number, most = 1) => Math.max(0, Math.min(most, v));
const both = gsap.parseEase('power1.inOut'), out = gsap.parseEase('power1.out');

export function Opening({ projects }: { projects: readonly Project[] }) {
  const root = useRef<HTMLElement>(null);
  const count = projects.length;

  usePage(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const find = <T extends Element = HTMLElement>(selector: string) => el.querySelector<T & (HTMLElement | SVGElement)>(selector)!;
    const all = (selector: string) => [...el.querySelectorAll<HTMLElement>(selector)];
    const stage = find('.opening__stage') as HTMLElement, canvas = find<HTMLCanvasElement>('canvas'), lanes = find('.hero .lanes'), svg = find<SVGSVGElement>('.lanes svg');
    const title = find('.hero__title'), sign = find('.hero__sign'), showcase = find('.showcase'), ours = find('.ours');
    const bands = [...ours.children] as HTMLElement[]; // cream, ink, and the blue with the text
    const windows = all('.window').map((item) => ({ colour: item.children[0] as HTMLElement, view: item.children[1] as HTMLElement, image: item.querySelector('img')! }));
    const links = all('.window__link');
    const sheet = symbolSheet(canvas, '#f1f2f5');
    let w = 0, h = 0, r = 0, wide = innerWidth, dive = 80, step = 66, total = 0, kept = -1;
    let from: View | undefined, to: View, rooms: number[] = [];

    // Only the pictures next to the one on show are fetched, so the page itself is not slowed down by them.
    const near = new Set<number>();
    const bring = (i: number) => {
      const image = windows[i]?.image;
      if (!image || near.has(i)) return;
      near.add(i);
      image.closest('.window')!.classList.add('is-near');
      image.loading = 'eager';
      return image.decode().catch(() => {});
    };
    // The corner stays blue until there is something behind it.
    const first = { open: count && !windows[0].image.complete ? 0 : 1 };
    bring(0)?.then(() => { if (el.isConnected) gsap.to(first, { open: 1, duration: scroll.progress > 0 ? 0.5 : 0, onUpdate: () => place() }); });

    // Everything below and to the right of a bend that travels from the bottom right to the top left.
    const bend = (k: number) => {
      const past = 1 - clamp(k, 1.3); // goes on until the round corner has left the window
      return `inset(${(past * h).toFixed(1)}px 0px 0px ${(past * w).toFixed(1)}px round ${r}px 0px 0px 0px)`;
    };
    const show = (part: HTMLElement | SVGElement, on: boolean) => { part.style.visibility = on ? 'visible' : 'hidden'; };

    // A change always finishes. It follows the scroll, and when the page slows down to a stop halfway,
    // it plays the rest by itself. From then on the scroll carries on from there: `scrolled` is the
    // place at which the page rested, `shown` how far the change is there.
    const rest = { scrolled: 0.5, shown: 0.5 };
    let progress = 0, p = 0, raw = 0, before = 0, down = true, front = -1, finishing: gsap.core.Tween | undefined;
    let speed = 0, touched = 0, rested = 0;
    const born = performance.now();
    const part = (x: number) => (x <= rest.scrolled ? (x / rest.scrolled) * rest.shown : rest.shown + ((x - rest.scrolled) / (1 - rest.scrolled)) * (1 - rest.shown));
    const within = (x: number) => clamp((x - HOLD / 2) / (1 - HOLD));
    const read = (now: number) => {
      progress = now;
      p = clamp((progress * total) / dive);
      raw = clamp((progress * total - dive) / step, count);
    };
    /** The page opens in the middle, after a reload or "back": what was changing is simply there. */
    const settle = () => {
      const turn = within(raw % 1);
      if (turn > 0 && turn < 1) Object.assign(rest, { scrolled: turn, shown: turn > 0.25 ? 1 : 0 });
    };
    const follow = (self: ScrollTrigger) => {
      if (innerWidth !== wide) return; // the phone was turned, and nothing is measured yet
      const faster = speed, y = self.scroll();
      speed = Math.abs(self.getVelocity());
      read(self.progress);
      if (performance.now() - born < 400) { before = raw; settle(); place(); return; }
      const turn = within(raw % 1), halfway = turn > 0 && turn < 1 && Math.floor(raw) === Math.floor(before), onwards = raw >= before;
      before = raw;
      if (finishing && halfway && onwards === down && Math.abs(y - rested) < GLIDE) {
        rest.scrolled = turn;
        place();
        return;
      }
      finishing?.kill();
      finishing = undefined;
      down = onwards;
      if (!halfway) rest.scrolled = rest.shown = 0.5;
      place();
      if (halfway && speed < 250 && speed < faster && performance.now() - touched > 110) finish(); // no need to wait for the full stop
    };
    const finish = () => {
      const turn = within(raw % 1);
      if (turn < 0.01 || turn > 0.99 || finishing?.isActive()) return;
      const shown = part(turn);
      Object.assign(rest, { scrolled: turn, shown });
      rested = scroll.scroll();
      const goal = down ? (shown > 0.25 ? 1 : 0) : (shown < 0.75 ? 0 : 1);
      if (goal !== shown) finishing = gsap.to(rest, { shown: goal, duration: 0.5 + 0.5 * Math.abs(goal - shown), ease: 'sine.out', onUpdate: place });
    };
    const touch = () => { touched = performance.now(); };

    const place = () => {
      if (!from) return;
      const way = both(clamp((p - 0.04) / 0.88));
      const at = Math.floor(raw) + part(within(raw % 1));

      // 1. Into the corner.
      const covered = p > 0 && (p < 0.93 || (count > 0 && at < 1 && first.open < 1));
      const cover = clamp(p / 0.03); // the living symbol gives way to a flat one in the same place
      show(canvas, covered);
      canvas.style.opacity = cover < 1 ? cover.toFixed(3) : '';
      show(lanes, cover < 1);
      show(showcase, cover === 1 && count > 0 && at < count);
      if (covered) sheet.paintWindow(between(from, to, way), count ? CLOSED - (CLOSED - EDGE) * both(clamp((p - 0.04) / 0.48)) * first.open : CLOSED);
      const a = clamp(p / 0.3) ** 2, b = clamp(p / 0.2) ** 2;
      title.style.transform = a ? `translate3d(0, ${(-16 * a).toFixed(2)}vh, 0)` : '';
      sign.style.transform = b ? `translate3d(0, ${(-9 * b).toFixed(2)}vh, 0)` : '';
      title.style.opacity = a ? (1 - a).toFixed(3) : '';
      sign.style.opacity = b ? (1 - b).toFixed(3) : '';
      sign.style.pointerEvents = b > 0.5 ? 'none' : '';

      // 2. One website after another.
      windows.forEach(({ colour, view, image }, i) => {
        const turn = i ? clamp(at - (i - 1)) : 1; // how far this one has come in
        const next = clamp(at - i); // how far the next one covers it
        const on = cover === 1 && turn > 0 && next < 1;
        show(view, on);
        show(colour, on && i > 0);
        if (!on) return;
        if (i) {
          colour.style.clipPath = bend(turn * (1.3 + LEAD));
          view.style.clipPath = bend(turn * (1.3 + LEAD) - LEAD);
        }
        // The website scrolls with the page, as far as its picture goes.
        const y = Math.min(rooms[i], (clamp(raw - i + (i ? HOLD / 2 : 0), 1.2) * step * h * PACE) / 100);
        const push = rooms[i] ? 0 : 0.05 * clamp((raw - i + HOLD / 2) / 1.3); // one that ends there comes slowly closer
        if (isCalm()) { image.style.transform = y ? `translate3d(0, ${-y.toFixed(1)}px, 0)` : ''; return; }
        // It settles as it comes in. As it leaves, it grows a little more than it moves, so no edge shows.
        const drift = 0.05 * next;
        image.style.transform = `translate3d(${(-(drift + push / 2) * w).toFixed(1)}px, ${(-y - (drift + push / 2) * h).toFixed(1)}px, 0) scale(${(1 + push + 0.07 * next + (i ? 0.12 * (1 - turn) : 0.15 * (1 - way))).toFixed(4)})`;
      });

      // 3. The symbol comes in: a cream band, a dark one, and the blue that stays.
      const last = count ? clamp(at - (count - 1)) : p >= 0.93 ? 1 : 0;
      ours.style.opacity = last > 0 ? '1' : '';
      ours.style.pointerEvents = last === 1 ? 'auto' : '';
      if (last > 0) bands.forEach((band, i) => { band.style.clipPath = last < 1 ? bend(last * (1.3 + LEAD) - [0, 0.09, LEAD][i]) : ''; });

      // The plate stands still. Only its words change, in the middle of a turn.
      const up = out(clamp((p - 0.8) / 0.15)), gone = both(clamp(last / 0.35));
      showcase.style.setProperty('--plate', `${(100 * (1 - up * (1 - gone))).toFixed(1)}%`);
      showcase.style.setProperty('--way', count ? (raw / count).toFixed(4) : '0');
      const now = p < 0.8 || !count ? -1 : Math.min(count - 1, Math.round(at));
      if (now === front) return;
      links.forEach((link, i) => {
        link.classList.toggle('is-off', i === front && now >= 0); // its words leave on top of the new ones
        link.classList.toggle('is-on', i === now);
      });
      front = now;
      [now, now + 1, now - 1].forEach(bring); // the page may also start or jump into the middle
    };
    // GSAP tells where the page is only after it measured, so the place before that is kept here.
    let was = { progress, p, raw, total };
    const remember = () => { was = { progress, p, raw, total }; };
    const measure = () => {
      const box = stage.getBoundingClientRect(), style = getComputedStyle(el), turned = w > 0 && Math.abs(box.width - w) + Math.abs(box.height - h) > 1;
      wide = innerWidth;
      w = box.width; h = box.height; r = Math.round(Math.min(w, h) * 0.62);
      [dive, step, total] = ['--dive', '--step', '--end'].map((name) => parseFloat(style.getPropertyValue(name)));
      total += dive + step * count;
      // Someone who turns the phone stays with the same website.
      if (turned && was.progress > 0 && was.progress < 1) kept = clamp((was.p < 1 ? was.p * dive : was.raw < count ? dive + was.raw * step : total - (1 - was.progress) * was.total) / total);
      from = viewOf(svg, box);
      to = insideCorner(w, h);
      sheet.size(w, h);
      rooms = windows.map(({ image }) => { // how much of the website lies below the window, from the same numbers as in the styles
        const styles = getComputedStyle(image), [shape, view, lift] = ['--shape', '--view', '--lift'].map((name) => parseFloat(styles.getPropertyValue(name)));
        const height = Math.max(w, h * shape) / shape;
        return Math.max(0, height + Math.min(0, (h - (height * view) / 100) * lift) - h) || 0;
      });
    };

    const scroll = ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom',
      onUpdate: follow,
      onRefresh: (self) => {
        measure();
        read(kept < 0 ? self.progress : kept);
        before = raw;
        if (performance.now() - born < 400) settle();
        place();
      },
    });
    const stay = () => {
      if (kept < 0) return;
      scrollToY(scroll.start + (scroll.end - scroll.start) * kept, true);
      kept = -1;
    };
    ScrollTrigger.addEventListener('scrollEnd', finish);
    ScrollTrigger.addEventListener('refreshInit', remember);
    ScrollTrigger.addEventListener('refresh', stay);
    addEventListener('wheel', touch, { passive: true });
    addEventListener('touchmove', touch, { passive: true });
    curlAway(stage, el);

    // With the keyboard, the part that has the focus comes to the front.
    const focus = (e: FocusEvent) => {
      const target = e.target as HTMLElement, i = links.indexOf(target);
      if (!target.matches(':focus-visible')) return;
      const share = i >= 0 ? (dive + step * (i + 0.1)) / total : ours.contains(target) ? 1 : 0;
      scrollToY(scroll.start + (scroll.end - scroll.start) * share, true);
    };
    el.addEventListener('focusin', focus);
    return () => {
      finishing?.kill();
      ScrollTrigger.removeEventListener('scrollEnd', finish);
      ScrollTrigger.removeEventListener('refreshInit', remember);
      ScrollTrigger.removeEventListener('refresh', stay);
      removeEventListener('wheel', touch);
      removeEventListener('touchmove', touch);
      el.removeEventListener('focusin', focus);
      [stage, canvas, lanes, title, sign, showcase, ours, ...bands, ...windows.flatMap(({ colour, view }) => [colour, view])].forEach((x) => x.removeAttribute('style'));
      windows.forEach(({ image }) => { image.style.transform = ''; }); // its size comes from the page itself
    };
  });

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
              <li key={project.slug} className="window" style={{ '--colour': project.colour } as CSSProperties}>
                <div className="window__colour" />
                <div className="window__view"><Screen project={project} /></div>
                <Link className="window__link" href={`/work/${project.slug}`} data-corner={project.colour} data-site={project.screen && JSON.stringify(screenSources(project))}>
                  <div className="window__plate">
                    <p className="window__top t-label c-muted" aria-hidden="true">
                      <svg viewBox="-96 -100 117 100" focusable="false"><path d={INNER} /><path d={OUTER} /><path d={CORNER} /></svg>
                      <span>Featured work&ensp;{i + 1} / {count}</span>
                    </p>
                    <div className="window__words">
                      <p className="t-label c-muted"><span>{project.client}</span></p>
                      <h3 className="t-h4"><span>{project.title}</span></h3>
                    </div>
                    <p className="btn btn--blue"><ButtonFace>View project</ButtonFace></p>
                    <i className="window__way" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="ours">
          <div className="ours__cream" />
          <div className="ours__ink" />
          <div className="promise on-blue">
            <h2 className="sr-only">The studio</h2>
            <p className="promise__text t-h1">An independent studio building brands that move. We turn sharp strategy into identities, websites and motion that people remember.</p>
            <div className="promise__end"><Button href="/contact" tone="dark">Get in touch</Button><Button href="/work" tone="light">All work</Button></div>
          </div>
        </div>
      </div>
    </section>
  );
}
