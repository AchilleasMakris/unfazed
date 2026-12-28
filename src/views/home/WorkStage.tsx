'use client';
import Link from 'next/link';
import { useRef, useState, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Bend } from '@/bend/Bend';
import { pointOnBend, RADII } from '@/bend/geometry';
import { TextLink } from '@/components/Button';
import { CornerFrame } from '@/components/CornerFrame';
import { SiteVideo } from '@/components/SiteVideo';
import { href, inkOn, type Dict, type Project } from '@/content';
import { ease, prefersReducedMotion, scrollToTarget } from '@/engine';
import { usePage } from '@/engine/next';

const SMALL = 0.56; // size of a site that is not at the turn

type Site = Pick<Project, 'slug' | 'client' | 'corner' | 'focus' | 'cover' | 'video'> & { sector: string; summary: string };

/** Each site rests at the turn for a while, then moves on. `x` runs from 0 to the last one. */
const rest = (x: number, last: number) => {
  const i = Math.min(Math.floor(x), last);
  const f = gsap.utils.clamp(0, 1, (x - i - 0.24) / 0.52);
  return Math.min(last, i + f * f * (3 - 2 * f));
};

/**
 * The signature. The live sites ride the bend: in from the left, round the turn, out of the top,
 * always upright, while the corner repaints for each client. Without motion it is a plain list.
 */
export function WorkStage({ dict, projects }: { dict: Pick<Dict, 'lang' | 'stage'>; projects: Site[] }) {
  const { lang, stage } = dict;
  const LAST = projects.length - 1;
  const root = useRef<HTMLElement>(null);
  const api = useRef<{ go: (i: number) => void; setPlaying: (on: boolean) => void } | null>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);

  usePage(() => {
    const el = root.current!;
    if (prefersReducedMotion()) return;
    const sticky = el.querySelector<HTMLElement>('.stage__sticky')!;
    const screens = [...el.querySelectorAll<HTMLElement>('.stage__screen')];
    const texts = [...el.querySelectorAll<HTMLElement>('.stage__text')];
    const videos = screens.map((s) => s.querySelector('video'));
    const paint = el.querySelector<HTMLElement>('[data-bend-paint]')!;
    const outer = el.querySelector<HTMLElement>('.bend i:nth-of-type(1)')!;
    const inner = el.querySelector<HTMLElement>('.bend i:nth-of-type(5)')!;
    const path = { cx: 0, cy: 0, r: 1, come: 1, leave: 1, w: 1, h: 1, phone: false };
    const state = { x: 0 };
    let current = -1;
    let shown = -2;
    let inView = false;
    let wantsVideo = true;

    const measure = () => {
      const unit = (outer.offsetWidth - inner.offsetWidth) / (RADII.corner - RADII.r1);
      path.cx = outer.offsetWidth - RADII.corner * unit;
      path.cy = outer.offsetHeight - RADII.corner * unit;
      path.r = 37.7 * unit;
      path.w = screens[0].offsetWidth;
      path.h = screens[0].offsetHeight;
      path.phone = innerWidth < 900;
      // The next site waits out of sight on the left. The last one stays in view at the top edge.
      const half = (path.r * Math.PI) / 4;
      path.come = half + path.cx + path.w * SMALL * 0.55;
      path.leave = half + path.cy + path.h * SMALL * (path.phone ? 0.6 : 0.5) - (path.phone ? 0 : innerHeight * 0.085);
    };

    const place = () => {
      const x = rest(state.x, LAST);
      screens.forEach((s, i) => {
        const t = x - i; // below 0 it is still coming, above 0 it is leaving
        const p = pointOnBend(t * (t > 0 ? path.leave : path.come), path.cx, path.cy, path.r);
        const far = Math.min(1, Math.abs(t));
        gsap.set(s, {
          x: p.x - path.w / 2, y: p.y - path.h / 2, scale: 1 - far * (1 - SMALL),
          // On a phone the text sits above the turn, so a leaving site fades before it gets there.
          opacity: path.phone && t > 0 ? Math.max(0, 1 - t * 2.4) : 1,
          visibility: Math.abs(t) > 1.6 ? 'hidden' : 'visible',
          zIndex: 10 - Math.round(far * 5),
        });
      });
      const next = gsap.utils.clamp(0, LAST, Math.round(x));
      if (next !== current) turn(next);
      // The words wait until the arriving site has passed them.
      const said = Math.abs(x - next) < 0.27 ? next : -1;
      if (said !== shown) speak(said);
    };

    let sweep: gsap.core.Tween | null = null;
    const turn = (i: number) => {
      const p = projects[i];
      const first = current === -1;
      current = i;
      setActive(i);
      sweep?.progress(1).kill();
      if (first) sticky.style.setProperty('--corner', p.corner);
      else {
        paint.style.background = p.corner;
        sweep = gsap.fromTo(paint, { clipPath: 'inset(0% 100% 0% 0%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: ease.bend,
          onComplete: () => { sticky.style.setProperty('--corner', p.corner); gsap.set(paint, { clipPath: 'inset(0% 100% 0% 0%)' }); },
        });
      }
      sticky.style.setProperty('--corner-ink', inkOn(p.corner));
      film();
    };

    const speak = (i: number) => {
      const first = shown === -2;
      const before = shown;
      shown = i;
      texts.forEach((t, j) => {
        const on = j === i;
        const parts = t.querySelectorAll('[data-part]');
        t.classList.toggle('is-on', on);
        if (first) gsap.set(parts, { autoAlpha: on ? 1 : 0 });
        else if (on) gsap.fromTo(parts, { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.8, stagger: 0.05, ease: ease.out, overwrite: true });
        else if (j === before) gsap.to(parts, { yPercent: -40, autoAlpha: 0, duration: 0.3, ease: ease.soft, overwrite: true });
      });
    };

    const film = () => videos.forEach((v, j) => { if (j === current && inView && wantsVideo) v?.play().catch(() => {}); else v?.pause(); });

    measure();
    place();
    const tween = gsap.to(state, {
      x: LAST + 0.24, ease: 'none', onUpdate: place,
      scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.5 },
    });
    const view = ScrollTrigger.create({ trigger: el, start: 'top 70%', end: 'bottom 30%', onToggle: (s) => { inView = s.isActive; film(); } });
    const ro = new ResizeObserver(() => { measure(); place(); });
    ro.observe(sticky);

    const go = (i: number) => {
      const st = tween.scrollTrigger!;
      scrollToTarget(st.start + ((st.end - st.start) * (i + 0.1)) / (LAST + 0.24));
    };
    // Tabbing to a project that is not at the turn brings it there.
    const onFocus = (e: FocusEvent) => {
      const i = texts.findIndex((t) => t.contains(e.target as Node));
      if (i > -1 && i !== current) go(i);
    };
    el.addEventListener('focusin', onFocus);
    api.current = { go, setPlaying: (on) => { wantsVideo = on; film(); } };
    return () => {
      ro.disconnect(); view.kill(); sweep?.kill();
      el.removeEventListener('focusin', onFocus);
      videos.forEach((v) => v?.pause());
      api.current = null;
    };
  });

  return (
    <section ref={root} className="stage" data-theme="night" style={{ '--n': projects.length } as CSSProperties}>
      <div className="stage__sticky">
        <Bend />
        <h2 className="stage__title display t-m">{stage.title}</h2>
        <ul className="stage__list">
          {projects.map((p) => {
            const url = href(lang, `/work/${p.slug}`);
            return (
              <li key={p.slug} className="stage__item">
                <div className="stage__text">
                  <h3 className="display t-xl stage__name" data-part>{p.client}</h3>
                  <p className="stage__sector" data-part>{p.sector}</p>
                  <p className="stage__summary muted" data-part>{p.summary}</p>
                  <div data-part><TextLink href={url} corner={p.corner}>{stage.view}<span className="sr-only">: {p.client}</span></TextLink></div>
                </div>
                <Link className="stage__screen" href={url} data-corner={p.corner} tabIndex={-1} aria-hidden="true">
                  <CornerFrame corner={p.corner} reveal={false} className="stage__frame">
                    <SiteVideo cover={p.cover} video={p.video} focus={p.focus} alt="" sizes="(max-width: 767px) 88vw, 54vw" play="manual" />
                  </CornerFrame>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="stage__bar wrap">
          <div className="stage__nav" role="group" aria-label={stage.list}>
            {projects.map((p, i) => (
              <button key={p.slug} type="button" aria-current={i === active ? 'true' : undefined} onClick={() => api.current?.go(i)}>{p.client}</button>
            ))}
          </div>
          <button type="button" className="stage__pause" onClick={() => { api.current?.setPlaying(!playing); setPlaying(!playing); }}>
            {playing ? stage.pause : stage.play}
          </button>
          <Link className="stage__all" href={href(lang, '/work')}>{stage.all}</Link>
        </div>
      </div>
    </section>
  );
}
