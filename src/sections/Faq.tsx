import { Button } from '@/components/Button';
import { Title } from '@/components/Title';
import { getSettings } from '@/content/load';
import { Questions } from './Questions';

/** `arrives`: it comes in behind the bend. After the method it lies on the same paper. */
export async function Faq({ arrives = false }: { arrives?: boolean }) {
  const { questions } = await getSettings();
  return (
    <section className="faq on-light" data-bend={arrives ? '' : undefined} aria-labelledby="faq-title">
      <div className="faq__side">
        <Title id="faq-title" className="t-h2" mark="?">Need answers</Title>
        <p className="t-body-l c-muted">Still curious? A real human replies within one working day.</p>
        <Button href="/contact" tone="dark">Ask a question</Button>
      </div>
      <Questions items={questions} />
    </section>
  );
}
