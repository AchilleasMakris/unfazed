import { defineQuery } from 'next-sanity';

const picture = '"src": asset->url, alt, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height';

/** Every published project. New ones come first, then the hand-made order from the settings. */
export const projectsQuery = defineQuery(`[
  ...*[_type == "project" && !(_id in coalesce(*[_id == "settings"][0].projects[]._ref, []))] | order(_createdAt desc),
  ...coalesce(*[_id == "settings"][0].projects[]->, [])
]{
  "slug": slug.current, title, client, url, tags, year, "cover": cover{ ${picture} }, "screen": screen{ ${picture} }, "phone": phone{ ${picture} }, "film": film.asset->url, "filmPhone": filmPhone.asset->url, "tour": tour.asset->url, summary, services, duration, body,
  "parts": parts[]{ text, "picture": picture{ ${picture} }, "phone": phone{ ${picture} } },
  "gallery": gallery[]{ ${picture} }, arrange,
  "brand": brand{ ground, pictorial, full, "logo": logo{ ${picture} }, "mark": mark{ ground, ${picture} }, colours[]{ name, hex }, "type": type[]{ family, note, ground, "picture": picture{ ${picture} } }, "details": details[]{ ground, ${picture} } }
}`);

export const settingsQuery = defineQuery(`*[_id == "settings"][0]{ availability, slots, launched, questions[]{ question, answer } }`);
