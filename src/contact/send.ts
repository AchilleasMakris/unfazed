'use server';
import { createHash } from 'node:crypto';
import { site } from '@/content/site';
import { findInvalid, readValues, toText, type FormState } from './message';

const MIN_SECONDS = 2; // nobody fills this in faster than that

/** Sends the message through Resend. Anything that goes wrong is reported as not sent. */
export async function sendMessage(_: FormState, data: FormData): Promise<FormState> {
  const values = readValues(data);
  const invalid = findInvalid(values);
  if (invalid.length) return { status: 'invalid', invalid, values };
  const failed: FormState = { status: 'failed', invalid: [], values };

  // A field people cannot see, and the time since the page opened.
  const seconds = Number(data.get('seconds') || MIN_SECONDS);
  if (data.get('website') || seconds < MIN_SECONDS) return failed;

  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM;
  if (!key || !from) {
    console.error('The contact form is not set up: add RESEND_API_KEY and CONTACT_FROM.');
    return failed;
  }
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        'User-Agent': 'website-contact-form',
        // Trying again after a slow answer must not deliver the same message twice.
        'Idempotency-Key': createHash('sha256').update(JSON.stringify(values)).digest('hex'),
      },
      body: JSON.stringify({ from, to: [site.email], reply_to: [values.email], subject: `New project: ${values.company || values.name}`, text: toText(values) }),
      signal: AbortSignal.timeout(9000),
    });
    if (response.ok) return { status: 'sent', invalid: [], values };
    console.error('Resend did not accept the message:', response.status);
  } catch (error) {
    console.error('Resend could not be reached:', error instanceof Error ? error.name : 'unknown');
  }
  return failed;
}
