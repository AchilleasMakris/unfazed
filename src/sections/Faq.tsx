import { Button } from '@/components/Button';
import { getSettings } from '@/content/load';
import { Questions } from './Questions';

export async function Faq({ className = '' }: { className?: string }) {
  const { questions } = await getSettings();
  return (
    <section className={`faq ${className}`} aria-labelledby="faq-title">
      <div className="faq__side">
        <p className="t-label c-muted">[ Common questions ]</p>
        <h2 id="faq-title" className="t-h2" data-text="rise" data-y="48" data-each="0.06">Need answers<span className="c-deep">?</span></h2>
        <p className="t-caption">Everything you need to know about working with Unfazed. Still curious? A real human replies within one working day.</p>
        <Button href="/contact" tone="dark">Ask a question</Button>
      </div>
      <Questions items={questions} />
    </section>
  );
}
