import { defineQuery } from 'next-sanity';

const picture = '"src": asset->url, alt, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height';

/** Projects follow the hand-made order in the settings. Anything not listed there is not on the site. */
export const projectsQuery = defineQuery(`*[_id == "settings"][0].projects[]->{
  "slug": slug.current, title, client, tags, year, "cover": cover{ ${picture} }, span, summary, services, duration, body,
  "gallery": gallery[]{ ${picture} }, colour
}`);

export const settingsQuery = defineQuery(`*[_id == "settings"][0]{ availability, slots, questions[]{ question, answer } }`);
