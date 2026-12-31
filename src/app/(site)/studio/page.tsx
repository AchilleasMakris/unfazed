import { PageHero } from '@/components/PageHero';
import { Title } from '@/components/Title';
import cat from '@/drawings/cat.svg';
import { About } from '@/sections/About';
import { CallToAction } from '@/sections/CallToAction';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/studio', { title: 'The studio in Larissa, Greece', description: 'Unfazed is a small web design and development studio in Larissa, Greece. The same people design your website, build it and answer you after launch.' });

const RULES = [
  ['Same people, start to finish', 'The people who plan your website with you also design it, build it and answer when you write.'],
  ['The price is agreed first', 'We agree with you on the pages, the features, the date and a fixed price before any work starts.'],
  ['We stay after launch', 'Monthly care has a fixed fee, and single changes are priced one by one. We reply within one working day.'],
] as const;

export default function Studio() {
  return (
    <>
      <PageHero title="Studio" drawing={{ src: cat, alt: 'A cat asleep on a keyboard', name: 'cat' }} text="A small web design and development studio in Larissa, Greece. We work in Greek and English." />
      <section className="g manifesto">
        <div className="tile tile--free"><p className="x-lead" data-lines="">The people who design your website <strong>also write its code.</strong> The spacing, the type and the motion you approve are <strong>the ones your visitors see.</strong></p></div>
      </section>
      <About founder />
      <section className="g rules" aria-labelledby="rules-title">
        <div className="tile tile--fit"><Title id="rules-title" className="x-l">How we run every project</Title></div>
        <ul className="rules__list">{RULES.map(([title, text]) => <li key={title} className="tile" data-rise=""><h3 className="x-s">{title}</h3><p className="x-xs c-muted">{text}</p></li>)}</ul>
      </section>
      <CallToAction first="Work with us." second="Tell us your plans." />
    </>
  );
}
