'use client';
import { useRef, useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/Button';
import { MotionStudy } from '@/components/MotionStudy';
import { Title } from '@/components/Title';
import { services } from '@/content/services';

/** The services panel on the homepage. Move to a name (a page that scrolls under a still mouse changes nothing), tap it or use the arrow keys to switch. */
export function ServicesPanel() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const next = (active + by + services.length) % services.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  const { id, name, short, chips } = services[active];
  return (
    <section className="g services" aria-labelledby="services-title">
        <div className="services__head"><div className="tile tile--fit"><Title id="services-title" className="x-l">Services</Title></div></div>
        <div className="services__body">
          <div className="services__list" role="tablist" aria-label="Services" aria-orientation="vertical" onKeyDown={onKeyDown}>
            {services.map((s, i) => (
              <button
                key={s.id} ref={(el) => { tabs.current[i] = el; }} id={`tab-${s.id}`} type="button" role="tab" className="services__tab"
                aria-selected={i === active} aria-controls="services-details" tabIndex={i === active ? 0 : -1}
                onPointerMove={(e) => { if (e.pointerType === 'mouse' && i !== active) setActive(i); }} onClick={() => setActive(i)}
              >
                <span className="services__name x-m">{s.name}</span>
                <svg className="services__mark" viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M7 1.5v11M2.5 8L7 12.5 11.5 8" /></svg>
              </button>
            ))}
          </div>
          <div className="services__image turned">
            {services.map((s, i) => !s.image ? <MotionStudy key={s.id} className={i === active ? 'is-on' : ''} label="A shape on a quarter turn, with every moment of its way" /> : <Image key={s.id} className={i === active ? 'is-on' : undefined} src={s.image.src} alt={i === active ? s.image.alt : ''} fill quality={85} sizes="(max-width: 809px) 92vw, (max-width: 1199px) 60vw, 40vw" />)}
          </div>
          <div id="services-details" className="services__details" role="tabpanel" aria-labelledby={`tab-${id}`}>
            <div key={id} className="services__swap">
              <div className="services__say"><p className="services__which x-m" aria-hidden="true">{name}</p><p className="x-xs">{short}</p></div>
              <ul className="services__chips t-label">{chips.map((c) => <li key={c}>{c}</li>)}</ul>
            </div>
            <div className="services__more"><Button href={`/services#${id}`}>Explore</Button></div>
          </div>
        </div>
    </section>
  );
}
