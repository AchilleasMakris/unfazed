// The rules for a message, shared by the server action, the form and the tests.
export type Field = 'name' | 'email' | 'message';
export type Values = Record<Field | 'company', string> & { needs: string[] };
export type FormState = { status: 'idle' | 'invalid' | 'sent' | 'failed'; invalid: Field[]; values: Values };

export const empty: FormState = { status: 'idle', invalid: [], values: { name: '', email: '', company: '', message: '', needs: [] } };

const LIMITS = { name: 120, email: 254, company: 160, message: 5000 } as const;
const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();

export function readValues(data: FormData): Values {
  const get = (key: keyof typeof LIMITS) => String(data.get(key) ?? '').slice(0, LIMITS[key]);
  return {
    name: oneLine(get('name')),
    email: oneLine(get('email')),
    company: oneLine(get('company')),
    message: get('message').trim(),
    needs: data.getAll('need').slice(0, 10).map((n) => oneLine(String(n).slice(0, 60))).filter(Boolean),
  };
}

export function findInvalid({ name, email, message }: Pick<Values, Field>): Field[] {
  const wrong: Field[] = [];
  if (!name) wrong.push('name');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(email)) wrong.push('email');
  if (message.length < 3) wrong.push('message');
  return wrong;
}

export const toText = (v: Values) => [
  `${v.name} <${v.email}>`,
  v.company && `Company: ${v.company}`,
  v.needs.length > 0 && `Needs: ${v.needs.join(', ')}`,
  '',
  v.message,
].filter((l) => typeof l === 'string').join('\n');

/** The way out when sending fails: the same message, ready in the visitor's own email app. */
export const toMailto = (to: string, subject: string, v: Values) =>
  `mailto:${to}?subject=${encodeURIComponent(v.company ? `${subject}: ${v.company}` : subject)}&body=${encodeURIComponent([v.needs.join(', '), v.message, [v.name, v.company].filter(Boolean).join(', ')].filter(Boolean).join('\n\n').slice(0, 1800))}`;
