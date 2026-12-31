'use client';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Button } from '@/components/Button';
import { Title } from '@/components/Title';
import { services } from '@/content/services';
import { scrollToY } from '@/engine';
import { Plan } from './Plan';

const WIDE = '(min-width: 75em)'; // the names stay where they are. In a smaller window they move when one opens, so there it takes a click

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

  // A tapped row on a phone or a tablet: it stays under the finger while the one above it closes, and then what it opened comes into the window.
  const tapped = useRef<{ row: HTMLElement; top: number } | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const tap = (i: number, row: HTMLElement) => {
    if (i !== active && !matchMedia(WIDE).matches) tapped.current = { row, top: row.getBoundingClientRect().top };
    setActive(i);
  };
  useLayoutEffect(() => {
    const { row, top } = tapped.current ?? {};
    tapped.current = null;
    if (!row || top === undefined) return;
    const moved = row.getBoundingClientRect().top - top;
    if (Math.abs(moved) > 1) scrollToY(scrollY + moved, true);
    const name = row.getBoundingClientRect(), picture = panel.current!.getBoundingClientRect();
    const first = Math.abs(picture.top - name.bottom) < 2 ? name.top : picture.top; // on a phone the picture is right under its row
    const over = panel.current!.nextElementSibling!.getBoundingClientRect().bottom - innerHeight; // how much of the text is under the window
    if (over > 0 || first < 0) scrollToY(scrollY + Math.min(first, Math.max(over, 0)));
  }, [active]);

  const { id, text, chips, drawing } = services[active];
  return (
    <section className="g services" aria-labelledby="services-title">
        <div className="services__head"><div className="tile tile--fit"><Title id="services-title" className="x-l">{'One team. The\u00a0whole\u00a0site'}</Title></div></div>
        <div className="services__body" style={{ '--active': active } as CSSProperties}>
          <div className="services__list" role="tablist" aria-label="Services" aria-orientation="vertical" onKeyDown={onKeyDown}>
            {services.map((s, i) => (
              <button
                key={s.id} ref={(el) => { tabs.current[i] = el; }} id={`tab-${s.id}`} type="button" role="tab" className="services__tab"
                style={{ '--i': i } as CSSProperties} aria-selected={i === active} aria-controls="services-details" tabIndex={i === active ? 0 : -1}
                onPointerMove={(e) => { if (e.pointerType === 'mouse' && i !== active && matchMedia(WIDE).matches) setActive(i); }} onClick={(e) => tap(i, e.currentTarget)}
              >
                <span className="services__name x-m">{s.name}</span>
                <svg className="services__mark" viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M1 7h12" /><path d="M7 1v12" /></svg>
              </button>
            ))}
          </div>
          <div ref={panel} className="services__image"><Plan key={id} of={drawing} /></div>
          <div id="services-details" className="services__details" role="tabpanel" aria-labelledby={`tab-${id}`}>
            <div key={id} className="services__swap">
              <div className="services__say"><p className="x-xs">{text}</p></div>
              <ul className="services__chips t-label">{chips.map((c) => <li key={c}>{c}</li>)}</ul>
            </div>
            <div className="services__more"><Button href={`/services#${id}`}>Explore</Button></div>
          </div>
        </div>
    </section>
  );
}
