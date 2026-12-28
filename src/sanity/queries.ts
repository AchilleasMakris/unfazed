import { defineQuery } from 'next-sanity';

const project = `{
  "slug": slug.current, client, url, corner, focus,
  "cover": cover.asset->url,
  "video": video.asset->url,
  "gallery": gallery[]{ "src": asset->url, alt, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height },
  sector, title, summary, scope, business, does
}`;

/** Projects follow the hand-made order in the settings. Anything not listed there is not on the site. */
export const projectsQuery = defineQuery(`*[_id == "settings"][0].projects[]->${project}`);

export const settingsQuery = defineQuery(`*[_id == "settings"][0]{ availability, slots, questions[]{ question, answer } }`);
