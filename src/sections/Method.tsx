import type { CSSProperties } from 'react';
import { Title } from '@/components/Title';
import { steps } from '@/content/services';

/** How the studio works: five steps, side by side. */
export function Method() {
  return (
    <section className="section on-light" aria-labelledby="method-title">
      <div className="section__head">
        <Title id="method-title" className="t-h2">Studio method</Title>
        <p className="t-body-l c-muted">Five clear stages, one small team. You always know what happens next and why.</p>
      </div>
      <ol className="steps" style={{ '--count': steps.length } as CSSProperties}>
        {steps.map(({ name, text, time }) => (
          <li key={name} className="step">
            <p className="step__time t-label">{time}</p>
            <h3 className="step__name t-h5">{name}</h3>
            <p className="step__text t-body c-muted">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
