import { defineQuery } from 'next-sanity';

const picture = '"src": asset->url, alt, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height';

/** Every published project. New ones come first, then the hand-made order from the settings. */
export const projectsQuery = defineQuery(`[
  ...*[_type == "project" && !(_id in coalesce(*[_id == "settings"][0].projects[]._ref, []))] | order(_createdAt desc),
  ...coalesce(*[_id == "settings"][0].projects[]->, [])
]{
  "slug": slug.current, title, client, url, tags, year, "cover": cover{ ${picture} }, "screen": screen{ ${picture} }, "phone": phone{ ${picture} }, "tablet": tablet{ ${picture} }, centred, glass, "opening": opening.asset->url, "film": film.asset->url, "tour": tour.asset->url, summary, services, duration, body,
  "parts": parts[]{ text, "picture": picture{ ${picture}, hotspot }, "phone": phone{ ${picture} } }, colours, typefaces,
  "gallery": gallery[]{ ${picture} }, arrange
}`);

export const settingsQuery = defineQuery(`*[_id == "settings"][0]{ availability, slots, launched, questions[]{ question, answer } }`);
