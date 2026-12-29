'use client';
import { useRef, useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/Button';
import { coverSizes } from '@/components/sizes';
import { services } from '@/content/services';
import { canHover } from '@/engine';
import { usePage } from '@/engine/next';

/** The dark services panel on the homepage. Point at a name, tap it or use the arrow keys to switch. */
export function ServicesPanel() {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // Inside the panel the pointer is a dot that grows over the names.
  usePage(() => {
    const el = root.current, d = dot.current;
    if (!el || !d || !canHover()) return;
    const move = (e: PointerEvent) => {
      const { left, top } = el.getBoundingClientRect();
      const over = e.target as Element;
      d.style.translate = `${e.clientX - left}px ${e.clientY - top}px`;
      d.classList.toggle('is-on', !over.closest('a'));
      d.classList.toggle('is-large', !!over.closest('.services__tab'));
    };
    const leave = () => d.classList.remove('is-on');
    el.classList.add('has-dot');
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => { el.classList.remove('has-dot'); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  });

  const onKeyDown = (e: React.KeyboardEvent) => {
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const next = (active + by + services.length) % services.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  const { name, short, chips } = services[active];
  return (
    <section ref={root} className="services on-dark" aria-labelledby="services-title">
      <div className="services__head">
        <p className="t-label c-blue">[ What we do ]</p>
        <h2 id="services-title" className="services__title c-cream" data-text="chars" data-y="60" data-each="0.03">Services<span className="c-blue">.</span></h2>
      </div>
      <div className="services__body">
        <div className="services__list" role="tablist" aria-label="Services" aria-orientation="vertical" onKeyDown={onKeyDown}>
          {services.map((s, i) => (
            <button
              key={s.id} ref={(el) => { tabs.current[i] = el; }} id={`tab-${s.id}`} type="button" role="tab" className="services__tab"
              aria-selected={i === active} aria-controls="services-details" tabIndex={i === active ? 0 : -1}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') setActive(i); }} onClick={() => setActive(i)}
            >
              <span className="services__dash" aria-hidden="true" /><span>{s.name}</span>
            </button>
          ))}
        </div>
        <div className="services__image">
          {services.map((s, i) => <Image key={s.id} className={i === active ? 'is-on' : ''} src={s.image.src} alt={i === active ? s.image.alt : ''} fill quality={85} sizes={coverSizes(s.image, [440, 300, 240], 'min(92vw, 560px)')} />)}
          <p className="services__caption t-label c-cream">0{active + 1} — {name}</p>
        </div>
        <div id="services-details" className="services__details" role="tabpanel" aria-labelledby={`tab-${services[active].id}`}>
          <div key={active} className="services__swap">
            <p className="t-body c-cream">{short}</p>
            <ul className="services__chips t-label c-cream">{chips.map((c) => <li key={c}>{c}</li>)}</ul>
          </div>
          <div className="services__more"><Button href="/services" tone="dark">Explore</Button></div>
        </div>
      </div>
      <span ref={dot} className="services__dot" aria-hidden="true" />
    </section>
  );
}
