import { Button } from '@/components/Button';
import { Title } from '@/components/Title';
import { getSettings } from '@/content/load';
import { Questions } from './Questions';

export async function Faq() {
  const { questions } = await getSettings();
  return (
    <section className="section grid" aria-labelledby="faq-title">
      <div className="side side--title">
        <Title id="faq-title" className="t-h3" mark="?">Need answers</Title>
        <p className="t-body-l c-muted">Still curious? A real human replies within one working day.</p>
        <Button href="/contact">Ask a question</Button>
      </div>
      <Questions items={questions} />
    </section>
  );
}
