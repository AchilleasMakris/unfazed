import { Steps } from './Steps';

export function Process({ autoPlay }: { autoPlay?: boolean }) {
  return (
    <section className={`process${autoPlay ? '' : ' process--tall'}`} aria-labelledby="process-title">
      <div className="process__head">
        <p className="t-label c-muted">[ Our process ]</p>
        <div className="process__title">
          <h2 id="process-title" className="t-h1" data-text="rise" data-y="48" data-each="0.06">Studio Method<span className="c-deep">.</span></h2>
          <p className="t-body c-muted">Five clear stages, one small team. You always know what happens next and why.</p>
        </div>
      </div>
      <div className="process__row">
        <Steps autoPlay={autoPlay} />
        <div className="process__hint" aria-hidden="true"><p className="t-label c-muted">← Drag or scroll →</p><span /></div>
      </div>
    </section>
  );
}
