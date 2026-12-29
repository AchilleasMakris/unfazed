import { Form } from '@/contact/Form';
import { site } from '@/content';
import { getSettings } from '@/content/load';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/contact', { title: 'Contact', description: 'Tell us about your project. We reply within one working day with next steps, timing and a first estimate.' });

export default async function Contact() {
  const { slots } = await getSettings();
  const email = <a className="ink-link" href={`mailto:${site.email}`}>{site.email}</a>;
  return (
    <section className="contact">
      <div className="contact__side">
        <div className="contact__title">
          <p className="t-label c-muted">[ Start a project ]</p>
          <h1 className="t-display-l">Let’s talk<span className="c-deep">.</span></h1>
        </div>
        <p className="t-body-l">Tell us about your project. We’ll reply within one working day with next steps, timing and a first estimate.</p>
        <dl className="contact__facts">
          {([['New business', email], ['Careers', email], ['Studio', site.place], ['Availability', slots]] as const).map(([name, value]) => (
            <div key={name}><dt className="t-label c-muted">{name}</dt><dd className="t-label-strong">{value}</dd></div>
          ))}
        </dl>
      </div>
      <div className="contact__card"><Form /></div>
    </section>
  );
}
