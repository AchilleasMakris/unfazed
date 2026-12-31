import { OnMount } from '@/components/OnMount';
import { Form } from '@/contact/Form';
import { site } from '@/content';
import { Standing } from '@/components/Standing';
import stork from '@/drawings/stork.svg';
import { getSettings } from '@/content/load';
import { pageMetadata } from '../../RootShell';

export const metadata = pageMetadata('/contact', { title: 'Contact us in Larissa, Greece', description: 'Tell us about your project. We reply within one working day with next steps, timing and a first estimate.' });

export default async function Contact() {
  const { slots } = await getSettings();
  const sends = Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_FROM); // see README, "The contact form"
  const email = <a className="text-link" href={`mailto:${site.email}`}>{site.email}</a>;
  return (
    <section className="g contact">
      <div className="contact__side">
        <div className="tile tile--free">
        <OnMount className="x-xl" text="Let’s talk" dot />
        <p className="x-s mount-block">Tell us what you need. Within one working day you get a straight answer: what to do next, how long it takes and a first estimate.{!sends && ' The form opens in your own email app, filled in and ready to send.'}</p>
        </div>
        <dl className="contact__facts mount-block">
          {([['Email', email], ['Studio', site.place], ['Languages', <><span lang="el">Ελληνικά</span>, English</>], ['Availability', slots]] as const).map(([name, value]) => (
            <div key={name}><dt className="t-label c-muted">{name}</dt><dd className="x-xs">{value}</dd></div>
          ))}
        </dl>
      </div>
      <div className="contact__card mount-block"><Form sends={sends} /></div>
      <Standing src={stork} alt="A stork with a letter in its beak" name="stork" />
    </section>
  );
}
