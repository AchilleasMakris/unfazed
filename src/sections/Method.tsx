import type { CSSProperties } from 'react';
import { Title } from '@/components/Title';
import { steps } from '@/content/services';

/** How the studio works: five steps, side by side. */
export function Method() {
  return (
    <section className="section on-light" aria-labelledby="method-title" style={{ '--count': steps.length } as CSSProperties}>
      <div className="head head--steps">
        <Title id="method-title" className="t-h2">Studio method</Title>
        <p className="head__note t-body-l c-muted">Five clear stages, one small team. You always know what happens next and why.</p>
      </div>
      <ol className="steps">
        {steps.map(({ name, text, time }) => (
          <li key={name} className="step">
            <p className="step__time t-label c-muted">{time}</p>
            <h3 className="step__name t-h4">{name}</h3>
            <p className="step__text t-body c-muted">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
