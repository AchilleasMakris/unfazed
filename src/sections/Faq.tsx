import { Button } from '@/components/Button';
import { Title } from '@/components/Title';
import { getSettings } from '@/content/load';
import { Questions } from './Questions';

export async function Faq() {
  const { questions } = await getSettings();
  return (
    <section className="g faq" aria-labelledby="faq-title">
      <div className="faq__side">
        <div className="tile tile--free">
        <Title id="faq-title" className="x-l">Questions and answers</Title>
        <p className="x-xs c-muted">Price, timing and what happens after launch. Send us any other question and we reply within one working day.</p>
        </div>
        <Button href="/contact">Ask a question</Button>
      </div>
      <Questions items={questions} />
    </section>
  );
}
