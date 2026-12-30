import { Road } from '@/components/Road';
import { Title } from '@/components/Title';
import { processRoad } from '@/content/roads';
import { steps } from '@/content/services';

/** The five stages stand along the path. */
export function Process() {
  return (
    <section className="g process" aria-labelledby="process-title">
      <div className="process__head">
        <Title id="process-title" className="x-l">Studio Method</Title>
        <p className="x-xs c-muted">Five clear stages, one small team. You always know what happens next and why.</p>
      </div>
      <div className="process__line"><Road lays={processRoad} /></div>
      <ol className="process__list">
        {steps.map(({ name, text, time }) => <li key={name} className="stage" data-rise=""><h3 className="x-s">{name}</h3><p className="x-xs c-muted">{text}</p><p className="t-label c-blue">{time}</p></li>)}
      </ol>
    </section>
  );
}
