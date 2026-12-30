import { Title } from '@/components/Title';
import { Steps } from './Steps';

export function Process() {
  return (
    <section className="section process" aria-labelledby="process-title">
      <div className="process__head">
        <div className="stack"><p className="t-label c-muted">[ Our process ]</p><Title id="process-title" className="t-h1">Studio Method</Title></div>
        <p className="process__note t-body c-muted">Five clear stages, one small team. You always know what happens next and why.</p>
      </div>
      <Steps />
    </section>
  );
}
