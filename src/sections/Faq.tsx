import { Button } from '@/components/Button';
import { Title } from '@/components/Title';
import { getSettings } from '@/content/load';
import { Questions } from './Questions';

export async function Faq() {
  const { questions } = await getSettings();
  return (
    <section className="section faq" aria-labelledby="faq-title">
      <div className="faq__side">
        <p className="t-label c-muted">[ Common questions ]</p>
        <Title id="faq-title" className="t-h2" mark="?">Need answers</Title>
        <p className="t-body c-muted">Everything you need to know about working with Unfazed. Still curious? A real human replies within one working day.</p>
        <Button href="/contact" tone="cream">Ask a question</Button>
      </div>
      <Questions items={questions} />
    </section>
  );
}
