// What someone writes in the sentence at the end of the homepage goes along to the contact form.
// It stays in this tab and never becomes part of an address, where it would end up in logs.
const KEY = 'hello';
export type Hello = { name: string; company: string };

export function keepHello(hello: Hello) {
  try { sessionStorage.setItem(KEY, JSON.stringify(hello)); } catch { /* a private window may refuse: then the form is simply empty */ }
}

export function takeHello(): Hello | undefined {
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Partial<Hello> | null;
    sessionStorage.removeItem(KEY);
    if (kept) return { name: String(kept.name ?? ''), company: String(kept.company ?? '') };
  } catch { /* as above */ }
}
