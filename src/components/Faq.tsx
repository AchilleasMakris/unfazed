import { href, type Dict } from '@/content';
import { TextLink } from './Button';
import { Lines } from './Lines';

export function Faq({ dict }: { dict: Dict }) {
  const { faq, lang } = dict;
  return (
    <section className="faq section" data-theme="night">
      <div className="wrap grid">
        <div className="faq__head">
          <h2 className="display t-l" data-split><Lines lines={faq.title} /></h2>
          <p className="muted" data-reveal>{faq.intro}</p>
          <div data-reveal><TextLink href={href(lang, '/contact')}>{faq.ask}</TextLink></div>
        </div>
        <div className="faq__list">
          {faq.items.map((item, i) => (
            <details key={item.q} name="faq" open={i === 0}>
              <summary><span className="lead">{item.q}</span><span className="faq__sign" aria-hidden="true" /></summary>
              <p className="muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
