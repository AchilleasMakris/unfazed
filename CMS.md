# Adding projects without code

Projects, questions, availability and the "brands launched" number live in Sanity. You edit them at
`/cms` on the website. Everything else (page texts, services, legal text) stays in the code.

## Connect it, once

**The Sanity project of Unfazed exists already**, and Vercel knows its ID. This part is for a new computer,
or if you ever start again with an empty one. Then skip step 2. Run these in the project folder.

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
5. Copy the five projects, questions and settings of the code into Sanity. This never overwrites anything.
   Do it before you add your first project: as soon as Sanity holds one, the website shows only what is there.
   ```bash
   npm run cms:seed
   ```
6. Start the website and open <http://localhost:3000/cms>.
   ```bash
   npm run dev
   ```

## Add a project

1. Open `/cms`, then **Projects**, and press the plus.
2. **Basics:** client, title, page address (press Generate) and tags.
3. **Text:** a summary of two sentences, then "The business" in one short paragraph.
4. **What the site does:** three to five sentences, each with a screenshot of the part it is about.
5. **Pictures:** only the cover is needed. The others make the project look like the first five. Write
   one sentence for each picture about what it shows.
6. Press **Publish**.

About a minute later the website has it everywhere: first on the homepage and the Work page, on a page
of its own, and in the list that Google reads. What you leave out is not shown.

| Picture | What it does | How to make it |
|---|---|---|
| Cover | The picture of shared links. It also stands in for a missing screenshot | A photo or mockup, 2400 wide or more |
| The website on a computer | On the homepage, the Work page and at the top of the project | From the top of the page, in a window of 1280 by 800, double size: 2560 by 1600 |
| The website on a phone | The same, for visitors on a phone | 1080 wide and at least 1440 high |
| A film of the website | Plays when someone points at the project with a mouse, and on the project page | 6 to 10 seconds, mp4, under 3 MB. Recorded in a window of 1280 by 800 from the top of the page, so it begins exactly where the picture stands |
| A longer film | Takes the place of the first one on the project page | 10 to 15 seconds that visit other pages of the website, same size |
| Details and photos | Small places of the website, enlarged, or photos of the client | See "How they stand" |
| How they stand | **A wide one above two others** | The first 2400 by 1170, the others 1600 by 1033. Two alone stand side by side |
| | **Upright, side by side**, best for photos | Three or four, 1080 by 1440 |
| | **The first one across the page** | The first 2400 by 1350, the two below it 1600 by 1033 |
| Colours, typefaces | Small samples of the colours, and the names of the typefaces | Three colour codes, the ground first |

The first five projects also show two large letters of each typeface. Those are drawings in the code
(`src/content/letters.ts`). A new project shows the names of its typefaces and is complete without them.

The screenshots of "What the site does" are 2400 by 1550, and 1080 by 2337 for phones. Hide cookie
banners and private phone numbers before you take them.

| To do this | Do this |
|---|---|
| Change the order | **Site settings**, then **Order of the projects**, and drag. The homepage shows the first five |
| Change a project | Edit it and publish again |
| Hide a project | Open it, then **Unpublish** in the menu next to Publish |
| Change availability, questions or "brands launched" | **Site settings** |

Do not change the page address of a project that is online, or old links to it stop working.

## When the website goes online

Without a project ID the address `/cms` does not exist on the public website.

1. Add the values from `.env` at your host as environment variables. On Vercel the project ID is there already.
2. Allow the editor there too:
   ```bash
   npx sanity cors add https://www.unfazed.studio --credentials
   ```
3. Optional, to show changes within seconds instead of a minute: make up a long random text and add it
   at the host as `SANITY_REVALIDATE_SECRET`. Then create a webhook at
   [sanity.io/manage](https://www.sanity.io/manage) under API, for create, update and delete, that posts
   to `https://www.unfazed.studio/api/revalidate` with the same text as its secret.
