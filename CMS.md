# Adding projects without code

Projects, questions, availability and the "brands launched" number live in Sanity. You edit them at
`/cms` on the website. Everything else (page texts, services, legal text) stays in the code.

## Connect it, once

Run these in the project folder.

1. Sign in. A browser window opens.
   ```bash
   npx sanity login
   ```
2. Create the project. It prints a project ID.
   ```bash
   npx sanity projects create "Unfazed" --dataset=production --dataset-visibility=public
   ```
3. Put the ID in the `.env` file, after `NEXT_PUBLIC_SANITY_PROJECT_ID=`. The ID is not a secret.
4. Allow the editor to run on your computer.
   ```bash
   npx sanity cors add http://localhost:3000 --credentials
   ```
5. Copy today's five projects, questions and settings into Sanity. This never overwrites anything.
   ```bash
   npm run cms:seed
   ```
6. Start the website and open <http://localhost:3000/cms>.
   ```bash
   npm run dev
   ```

## Add a project

1. Open `/cms`, then **Projects**, and press the plus.
2. **Basics:** client, title, page address (press Generate), tags and card width.
3. **Text:** a summary of two sentences, then the text. The headings are already there. A heading with
   nothing under it is not shown.
4. **Pictures:** a cover and, if you like, more pictures. Use pictures at least 2400 pixels wide, and
   write one sentence for each about what it shows.
5. Press **Publish**.

About a minute later the website has it everywhere: first on the homepage and the Work page, on a page
of its own, in the row of client names, and in the list that Google reads.

| To do this | Do this |
|---|---|
| Change the order | **Site settings**, then **Order of the projects**, and drag. The homepage shows the first five |
| Change a project | Edit it and publish again |
| Hide a project | Open it, then **Unpublish** in the menu next to Publish |
| Change availability, questions or "brands launched" | **Site settings** |

Do not change the page address of a project that is online, or old links to it stop working.

## When the website goes online

1. Add the values from `.env` at your host as environment variables.
2. Allow the editor there too:
   ```bash
   npx sanity cors add https://unfazed.studio --credentials
   ```
3. Optional, to show changes within seconds instead of a minute: make up a long random text and add it
   at the host as `SANITY_REVALIDATE_SECRET`. Then create a webhook at
   [sanity.io/manage](https://www.sanity.io/manage) under API, for create, update and delete, that posts
   to `https://unfazed.studio/api/revalidate` with the same text as its secret.
