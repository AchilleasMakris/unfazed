import { OnMount } from '@/components/OnMount';
import { Form } from '@/contact/Form';
import { site } from '@/content';
import { getSettings } from '@/content/load';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/contact', { title: 'Contact us in Larissa, Greece', description: 'Tell us about your project. We reply within one working day with next steps, timing and a first estimate.' });

export default async function Contact() {
  const { slots } = await getSettings();
  const sends = Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_FROM); // see README, "The contact form"
  const email = <a className="ink-link" href={`mailto:${site.email}`}>{site.email}</a>;
  return (
    <div>
    <section className="contact">
      <OnMount className="t-display" text="Let’s talk" by="char" dot="pop" y={160} each={0.04} duration={1.1} delay={0.2} />
      <div className="contact__side mount-block">
        <p className="t-h5">Tell us about your project. We’ll reply within one working day with next steps, timing and a first estimate.</p>
        <dl className="contact__facts t-body-l">
          {([['Email', email], ['Studio', site.place], ['Languages', <><span lang="el">Ελληνικά</span>, English</>], ['Availability', slots]] as const).map(([name, value]) => (
            <div key={name}><dt className="c-muted">{name}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      </div>
      <div className="contact__card mount-block"><Form sends={sends} /></div>
    </section>
    </div>
  );
}
