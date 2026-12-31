import { Title } from '@/components/Title';
import { steps } from '@/content/services';

/** The five stages, one after the other. */
export function Process() {
  return (
    <section className="g process" aria-labelledby="process-title">
      <div className="pair">
        <div className="tile tile--fit"><Title id="process-title" className="x-l">Five stages, one fixed price</Title></div>
        <div className="tile tile--free"><p className="x-xs c-muted">Most websites take four to eight weeks. We agree on the date with you before work starts.</p></div>
      </div>
      <ol className="process__list">
        {steps.map(({ name, text, time }) => <li key={name} className="tile stage"><h3 className="x-s">{name}</h3><p className="x-xs c-muted">{text}</p><p className="t-label c-blue">{time}</p></li>)}
      </ol>
    </section>
  );
}
