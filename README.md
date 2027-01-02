# unfazed

The website of Unfazed, a small web design and development studio in Larissa, Greece.

Next.js (App Router, TypeScript), Sanity, GSAP and Lenis. Plain CSS with design tokens.

## Run it

```bash
npm install
npm run dev
```

## Content

The site runs on the content in `src/content` until a Sanity project is connected. Then projects,
questions and availability come from Sanity, and the editor is at `/cms`. [CMS.md](CMS.md) explains how
to connect it and how to add a project.

Copy `.env.example` to `.env` for the settings. The site runs without any of them.

The pages are plain files, made when the site is built, and so is the content from Sanity in them. A published
change shows after the next build. The webhook in CMS.md starts one by itself. Everything else, such as page
copy and legal text, stays in the code. If Sanity does not answer, the build stops and the site keeps its last version.

Always build with `npm run build`, not `next build`: it also clears the content of the last build, and makes the
sizes of the pictures (`scripts/images.mjs`).

## Put it online

Cloudflare serves the files in `out/`, and a small Worker (`worker/index.ts`) sends the contact form and the films.

The first time, from a computer with the values in `.env`:

```bash
npx wrangler login
grep -E '^(RESEND_API_KEY|CONTACT_FROM)=' .env > .dev.vars
npm run build
npx wrangler deploy --secrets-file .dev.vars
```

After that `npm run deploy` is enough. Every push to `main` is also built and published by Cloudflare: the Worker,
then Settings, Builds. Build command: `npm run build`. Deploy command: `npx wrangler deploy`. The public
values are in `.env.production`.

`public/_headers` and `public/_redirects` hold the headers and the addresses of the editor.

## Contact form

Messages go out through [Resend](https://resend.com). The Worker needs `RESEND_API_KEY` and `CONTACT_FROM` as secrets.
It takes 5 messages a minute from one visitor (`ratelimits` in `wrangler.jsonc`). Build with
`NEXT_PUBLIC_CONTACT=email-app` to let the button open the visitor's own email app instead, with the whole brief
written in it. `npm run dev` has no Worker, so there the form cannot send. `npm run build` and `npm start` has.

## Visits

Cloudflare Web Analytics counts them, without cookies. Cloudflare adds its script to the pages by itself, so there is
nothing in the code. The numbers are under Web Analytics in the dashboard.

## Check it

```bash
npm test
npm run lint
npm run typecheck
npm run build
npm start
```

## Where things are

| Path | What it holds |
|---|---|
| `src/content` | All copy that is not on a page itself, and the project data |
| `src/sanity`, `sanity.config.ts` | The CMS: schema, queries and the seed |
| `src/app/(site)` | The pages |
| `src/sections` | The sections of the pages. DESIGN.md says which file is which |
| `src/components` | Menu, footer, buttons, page openings, project cards |
| `src/contact`, `worker` | The contact form and how it is sent |
| `src/engine`, `src/motion` | Smooth scroll, reveals and page changes |
| `src/styles` | Colours, type and layout |
| `DESIGN.md` | The design in short |
