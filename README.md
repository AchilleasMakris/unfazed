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
questions and availability come from Sanity, and the editor is at `/cms`.

1. Create a project with a public dataset called `production`, at [sanity.io/manage](https://www.sanity.io/manage).
2. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SANITY_PROJECT_ID`.
3. Let the editor sign in from this address. Do the same later for the live address.
   ```bash
   npx sanity login
   npx sanity cors add http://localhost:3000 --credentials
   ```
4. Copy today's content into it. This never changes a document that is already there.
   ```bash
   npm run cms:seed
   ```

A published change is picked up by the first visit after a minute and shows from the next one. To make
it immediate, add a webhook in Sanity that posts to `/api/revalidate`, with the same secret as
`SANITY_REVALIDATE_SECRET`.

Everything else, such as page copy and legal text, stays in `src/content`.

## Contact form

Messages go out through [Resend](https://resend.com). Set `RESEND_API_KEY` and `CONTACT_FROM` (see
`.env.example`). Without them the form says that the message was not sent and offers an email instead.
At the host, limit `POST /contact` to about 5 requests per 10 minutes for each visitor.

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
| `src/sections` | Larger blocks: hero symbol, services panel, about, stages, questions |
| `src/components` | Menu, footer, buttons, cards, page openings |
| `src/contact` | The contact form and how it is sent |
| `src/engine`, `src/motion` | Smooth scroll, reveals and page transitions |
| `src/styles` | Colours, type and layout |
| `DESIGN.md` | The design in short |
