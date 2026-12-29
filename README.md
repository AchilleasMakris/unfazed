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

A published change shows within about a minute: the first visit after that minute fetches it, the next
one sees it. With the webhook in CMS.md the first visit already sees it. Everything else, such as page
copy and legal text, stays in the code.

## Contact form

Messages go out through [Resend](https://resend.com). Set `RESEND_API_KEY` and `CONTACT_FROM` (see
`.env.example`). Without them the button opens the visitor's own email app with the whole brief written in it.
After adding them, publish again: the page looks for them when it is built.
At the host, limit how often one visitor can send it, to about 5 times in 10 minutes. Next.js accepts the
form on every address, so the rule has to cover each `POST` with a `Next-Action` header as well as
`POST /contact`.

## Check it

```bash
npm test
npm run lint
npm run build
```

## Where things are

| Path | What it holds |
|---|---|
| `src/content` | All copy that is not on a page itself, and the project data |
| `src/sanity`, `sanity.config.ts` | The CMS: schema, queries and the seed |
| `src/app/(site)` | The pages |
| `src/sections` | Larger blocks and the scroll scenes. DESIGN.md says which file is which |
| `src/components` | Menu, footer, buttons, page openings, pictures of websites |
| `src/contact` | The contact form and how it is sent |
| `src/engine`, `src/motion` | Smooth scroll, the sheets and their curve, reveals and page changes |
| `src/styles` | Colours, type and layout |
| `DESIGN.md` | The design in short |
