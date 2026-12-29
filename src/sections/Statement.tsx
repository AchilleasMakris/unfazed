import { Button } from '@/components/Button';

/** What the studio stands for, in three sentences. */
export function Statement() {
  return (
    <section className="section grid" aria-labelledby="statement-title">
      <h2 id="statement-title" className="side t-h5 c-accent">The studio</h2>
      <div className="main statement">
        <p className="t-lead">An independent studio building brands that move. We turn sharp strategy into identities, websites and motion that people remember.</p>
        <Button href="/contact">Get in touch</Button>
      </div>
    </section>
  );
}
