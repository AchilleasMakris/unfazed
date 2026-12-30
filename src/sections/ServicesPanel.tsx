'use client';
import { useRef, useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/Button';
import { Road } from '@/components/Road';
import { servicesRoad } from '@/content/roads';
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

  const { id, short, chips } = services[active];
  return (
    <section className="g services" aria-labelledby="services-title">
        <Road lays={servicesRoad} />
        <div className="services__head"><Title id="services-title" className="x-l">Services</Title></div>
        <div className="services__body">
          <div className="services__list" role="tablist" aria-label="Services" aria-orientation="vertical" onKeyDown={onKeyDown}>
            {services.map((s, i) => (
              <button
                key={s.id} ref={(el) => { tabs.current[i] = el; }} id={`tab-${s.id}`} type="button" role="tab" className="services__tab x-m"
                aria-selected={i === active} aria-controls="services-details" tabIndex={i === active ? 0 : -1}
                onPointerMove={(e) => { if (e.pointerType === 'mouse' && i !== active) setActive(i); }} onClick={() => setActive(i)}
              >
                <span className="services__name">{s.name}</span>
              </button>
            ))}
          </div>
          <div className="services__image turned">
            {services.map((s, i) => <Image key={s.id} className={i === active ? 'is-on' : undefined} src={s.image.src} alt={i === active ? s.image.alt : ''} fill quality={85} sizes="(max-width: 809px) 92vw, (max-width: 1199px) 60vw, 40vw" />)}
          </div>
          <div id="services-details" className="services__details" role="tabpanel" aria-labelledby={`tab-${id}`}>
            <div key={id} className="services__swap">
              <p className="t-body">{short}</p>
              <ul className="services__chips t-label">{chips.map((c) => <li key={c}>{c}</li>)}</ul>
            </div>
            <div className="services__more"><Button href={`/services#${id}`}>Explore</Button></div>
          </div>
        </div>
    </section>
  );
}
