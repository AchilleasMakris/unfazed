'use client';
import { useRef, useState } from 'react';
import { Button } from '@/components/Button';
import { services } from '@/content/services';
import { ServiceArt } from './ServiceArt';

/** The services on the homepage. Point at a name, tap it or use the arrow keys to switch. */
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

  const { short, chips } = services[active];
  return (
    <section className="services" aria-labelledby="services-title">
      <div className="services__text">
        <h2 id="services-title" className="t-h5">What we do</h2>
        <div className="services__list" role="tablist" aria-label="Services" aria-orientation="vertical" onKeyDown={onKeyDown}>
          {services.map((s, i) => (
            <button
              key={s.id} ref={(el) => { tabs.current[i] = el; }} id={`tab-${s.id}`} type="button" role="tab" className="services__tab t-h2"
              aria-selected={i === active} aria-controls="services-details" tabIndex={i === active ? 0 : -1}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') setActive(i); }} onClick={() => setActive(i)}
            >
              {s.name}
            </button>
          ))}
        </div>
        <div id="services-details" className="services__details" role="tabpanel" aria-labelledby={`tab-${services[active].id}`}>
          <div key={active} className="services__swap">
            <p className="t-body-l">{short}</p>
            <p className="t-label c-muted">{chips.join(', ')}</p>
          </div>
          <Button href="/services">See all services</Button>
        </div>
      </div>
      <div className="services__pictures">
        {services.map((s, i) => <ServiceArt key={s.id} id={s.id} className={i === active ? 'is-on' : ''} />)}
      </div>
    </section>
  );
}
