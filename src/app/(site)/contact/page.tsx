import { OnMount } from '@/components/OnMount';
import { Form } from '@/contact/Form';
import { site } from '@/content';
import { getSettings } from '@/content/load';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/contact', { title: 'Contact us in Larissa, Greece', description: 'Tell us about your project. We reply within one working day with next steps, timing and a first estimate.' });

export default async function Contact() {
  const { slots } = await getSettings();
  const sends = Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_FROM); // see README, "The contact form"
  const email = <a className="text-link" href={`mailto:${site.email}`}>{site.email}</a>;
  return (
    <section className="section contact">
      <div className="contact__side">
        <div className="stack"><p className="t-label c-blue mount-block">[ Start a project ]</p><OnMount className="t-display" text="Let’s talk" dot /></div>
        <p className="t-body-l mount-block">Tell us about your project. We’ll reply within one working day with next steps, timing and a first estimate.</p>
        <dl className="contact__facts mount-block">
          {([['Email', email], ['Studio', site.place], ['Languages', <><span lang="el">Ελληνικά</span>, English</>], ['Availability', slots]] as const).map(([name, value]) => (
            <div key={name}><dt className="t-label c-muted">{name}</dt><dd className="t-body">{value}</dd></div>
          ))}
        </dl>
      </div>
      <div className="contact__card panel mount-block"><Form sends={sends} /></div>
    </section>
  );
}
