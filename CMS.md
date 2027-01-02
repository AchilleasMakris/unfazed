# Adding projects without code

Projects, questions, availability and the "websites launched" number live in Sanity. You edit them at
`/cms` on the website. Everything else (page texts, services, legal text) stays in the code.

## Connect it, once

**The Sanity project of Unfazed exists already.** Its ID is in `.env`. This part is for a new computer,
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
4. **What the site does:** three to five sentences, each with the piece of the website that it is about.
5. **Pictures:** only the cover is needed. The others make the project look like the first five. Write
   one sentence for each picture about what it shows. How to make them is in the table below.
6. **The brand** (optional): the logo, five colours, one or two typefaces, and three or six icons. Take them from the files
   of the website, not from a screenshot. See "The brand" below.
7. Press **Publish**.

A few minutes later, after a new build, the website has it everywhere: first on the homepage and the Work page, on a page
of its own, and in the list that Google reads. What you leave out is not shown.

| Picture | What it does | How to make it |
|---|---|---|
| Cover | The project on the homepage, on the Work page, at the top of its own page and in shared links | The website on a laptop in a dark grey room, without a colour of its own, 2400 wide or more. Keep the laptop in the middle: the cards cut the sides |
| The website on a computer | Stands in the place of the film until that plays | From the top of the page, in a window of 1280 by 800, double size: 2560 by 1600 |
| The website on a phone | Stands beside the phone pictures of the parts, when there are only one or two of those | 1080 by 2337 |
| A film of the website | Plays on the project page | 6 to 10 seconds, mp4, under 3 MB. Recorded in a window of 1280 by 800 from the top of the page, so it begins exactly where the picture stands |
| A longer film | Takes the place of the first one on the project page | 10 to 15 seconds that visit other pages of the website, same size |
| Details and photos | Small places of the website, enlarged, or photos of the client | See "How they stand" |
| How they stand | **A wide one above two others** | The first 2400 by 1170, the others 1600 by 1033. Two alone stand side by side |
| | **Upright, side by side**, best for photos | Three or four, 1080 by 1440 |
| | **The first one across the page** | The first 2400 by 1350, the two below it 1600 by 1033 |

The pictures of "What the site does" are 2400 by 1550. Show one piece of the website, like the form or the prices, large
enough to read, on the colour of that website. Keep it in the middle 1550: a phone shows only that square. The ones for
phones are 1080 by 2337. Hide cookie banners and private phone numbers before you take them.

### The brand

The board on the project page. The logo also stands in the menu. Without a logo and the colour under it there is no
board, and what you leave out is not shown. The first five projects have a board in the code (`src/content/brands.ts`),
which is used as long as the CMS has none for them.

| What | How to make it |
|---|---|
| Logo | The original SVG, without air around it. A PNG is never shown larger than it is |
| Symbol | The sign alone, if the brand has one, and the colour under it |
| Colours | Five, the most important one first: it gets the double width |
| Typefaces | A few words of the website in that typeface, 1440 by 960, as SVG with outlines. The letters begin 90 from the left. Leave the lowest fifth empty for the name |
| Icons or drawings | Three or six. Icons without air around them. Photos and drawings fill their tiles: switch on "They fill their tiles", 1200 by 800 for three, square for six |

| To do this | Do this |
|---|---|
| Change the order | **Site settings**, then **Order of the projects**, and drag. The homepage shows the first five |
| Change a project | Edit it and publish again |
| Hide a project | Open it, then **Unpublish** in the menu next to Publish |
| Change availability, questions or "websites launched" | **Site settings** |

Do not change the page address of a project that is online, or old links to it stop working.

## When the website goes online

Without a project ID the address `/cms` does not exist on the public website.

1. Build with the values from `.env`, on your computer or as build variables in Cloudflare (README, "Put it online").
2. Allow the editor there too:
   ```bash
   npx sanity cors add https://www.unfazed.studio --credentials
   ```
3. Let a published change start a build. In Cloudflare, open the Worker, then Settings, Builds, and create a Deploy
   Hook for the main branch. Whoever has its address can start a build, so keep it out of the code. Then create a
   webhook at [sanity.io/manage](https://www.sanity.io/manage) under API, for create, update and delete, without drafts,
   that posts to that address.
