import { Drawing } from '@/components/Drawing';
import { OnMount } from '@/components/OnMount';
import { Form } from '@/contact/Form';
import { site } from '@/content';
import { getSettings } from '@/content/load';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/contact', { title: 'Contact us in Larissa, Greece', description: 'Tell us about your project. We reply within one working day with next steps, timing and a first estimate.' });

export default async function Contact() {
  const { slots } = await getSettings();
  const email = <a className="ink-link" href={`mailto:${site.email}`}>{site.email}</a>;
  return (
    <section className="contact">
      <OnMount className="t-display" text="Let’s talk" by="char" dot="pop" y={160} each={0.04} duration={1.1} delay={0.2} />
      <div className="contact__side mount-block">
        <p className="t-h5">Tell us about your project. We’ll reply within one working day with next steps, timing and a first estimate.</p>
        <Drawing />
      </div>
      <dl className="contact__facts t-body-l mount-block">
        {([['Email', email], ['Studio', site.place], ['Languages', <><span lang="el">Ελληνικά</span>, English</>], ['Availability', slots]] as const).map(([name, value]) => (
          <div key={name}><dt className="c-muted">{name}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <div className="contact__card mount-block"><Form /></div>
    </section>
  );
}
