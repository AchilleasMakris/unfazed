import { More } from '@/components/Button';
import { Title } from '@/components/Title';
import { getSettings } from '@/content/load';
import { Questions } from './Questions';

export async function Faq() {
  const { questions } = await getSettings();
  return (
    <section className="section grid" aria-labelledby="faq-title">
      <Title id="faq-title" className="side t-h2" mark="?">Need answers</Title>
      <div className="main">
        <Questions items={questions} />
        <div className="section__end faq__more">
          <p className="t-body-l c-muted">Still curious? A real human replies within one working day.</p>
          <More href="/contact">Ask a question</More>
        </div>
      </div>
    </section>
  );
}
