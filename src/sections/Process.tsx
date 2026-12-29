import { Title } from '@/components/Title';
import { Steps } from './Steps';

export function Process({ autoPlay }: { autoPlay?: boolean }) {
  return (
    <section className="process" aria-labelledby="process-title">
      <div className="process__head">
        <Title id="process-title" className="t-h1">Studio method</Title>
        <p className="t-body-l c-muted">Five clear stages, one small team. You always know what happens next and why.</p>
      </div>
      <Steps autoPlay={autoPlay} />
    </section>
  );
}
