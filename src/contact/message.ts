// The rules for a message, shared by the server action, the form and the tests.
export type Field = 'name' | 'email' | 'message';
export type Values = Record<Field | 'company' | 'pace', string> & { needs: string[] };
/** `handed` means the visitor's own email app has the message. Whether they send it there, nobody can tell. */
export type FormState = { status: 'idle' | 'invalid' | 'sent' | 'handed' | 'failed'; invalid: Field[]; values: Values };

export const empty: FormState = { status: 'idle', invalid: [], values: { name: '', email: '', company: '', message: '', pace: '', needs: [] } };

const LIMITS = { name: 120, email: 254, company: 160, pace: 60, message: 5000 } as const;
const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();
/** Cuts long text, but never through the middle of an emoji: half of one cannot go in a link. */
const cut = (s: string, max: number) => s.slice(0, max).replace(/[\uD800-\uDBFF]$/, '');

export function readValues(data: FormData): Values {
  const get = (key: keyof typeof LIMITS) => cut(String(data.get(key) ?? ''), LIMITS[key]);
  return {
    name: oneLine(get('name')),
    email: oneLine(get('email')),
    company: oneLine(get('company')),
    pace: oneLine(get('pace')),
    message: get('message').trim(),
    needs: data.getAll('need').slice(0, 10).map((n) => oneLine(cut(String(n), 60))).filter(Boolean),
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
  v.company ? `Company: ${v.company}` : null,
  v.needs.length ? `Needs: ${v.needs.join(', ')}` : null,
  v.pace ? `Choice: ${v.pace}` : null,
  '',
  v.message,
].filter((l) => l !== null).join('\n');

/** The way out when sending fails: the same message, ready in the visitor's own email app. */
export const toMailto = (to: string, subject: string, v: Values) =>
  `mailto:${to}?subject=${encodeURIComponent(v.company ? `${subject}: ${v.company}` : subject)}&body=${encodeURIComponent(cut([v.needs.join(', '), v.pace, v.message, [v.name, v.company].filter(Boolean).join(', ')].filter(Boolean).join('\n\n'), 1800))}`;
