/** Reads the file of a drawing again, as an element that can move. The picture that is there already has the words. */
export async function readDrawing(src: string) {
  const file = await fetch(src);
  if (!file.ok) throw new Error(`${src}: ${file.status}`);
  const svg = document.importNode(new DOMParser().parseFromString(await file.text(), 'image/svg+xml').documentElement, true) as unknown as SVGSVGElement;
  if (svg.nodeName !== 'svg') throw new Error(`${src} is not a drawing`);
  svg.setAttribute('aria-hidden', 'true');
  return svg;
}
