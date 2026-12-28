# unfazed

The website of Unfazed, a small web design and development studio in Larissa, Greece.

Next.js (App Router, TypeScript), Sanity, GSAP, Lenis and OGL. Plain CSS with design tokens.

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
   npx sanity cors add http://localhost:3000 --credentials
   ```
4. Copy today's content into it. This never changes a document that is already there.
   ```bash
   npm run cms:seed
   ```

A published change shows within a minute. To make it faster, add a webhook in Sanity that posts to
`/api/revalidate`, with the same secret as `SANITY_REVALIDATE_SECRET`.

Everything else, such as page copy and legal text, stays in `src/content`.

## Check it

```bash
npm test
npm run lint
npm run build
```

## Where things are

| Path | What it holds |
|---|---|
| `src/content` | All copy, in English and Greek, and the project data |
| `src/sanity`, `sanity.config.ts` | The CMS: schema, queries and the seed |
| `src/app/(en)`, `src/app/el` | The routes for each language |
| `src/views` | One component per page, shared by both languages |
| `src/bend` | The bend: the geometry, shader and motion that carry the idea |
| `src/engine` | Smooth scroll, reveals and page transitions |
| `DESIGN.md` | The concept and the design system |
