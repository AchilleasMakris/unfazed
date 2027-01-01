# Unfazed: the design

**The idea.** One visible grid, and calm. The first thing you see is a horse that stands in the wind and is not bothered. It is awake: its eye follows the pointer, or a finger, and its head comes a little after it.
That is what the name means. Every page has one drawing of that kind: they are alive, in small movements, the wind
always blows to the right, and most pages end at Mount Olympus, which you can see from Larissa.

## Rules

1. **One unit.** The page is 18 cells wide (24 on very wide windows, 12 on a tablet, 6 on a phone) and nothing is left
   over: the cell (`--u`) changes its size, never the count.
2. **Every text stands on whole cells** (`.tile`), which become one: no line of the grid runs through a word. There are two kinds.
   A **free text** (`.tile--fit` for titles, `.tile--free`) has no edge and begins right on a line, where the pictures and boxes under
   it begin. A frame around one text says nothing. A **box** has an edge, and exists only in a set: the questions, the stages, the
   facts, the form, the services, the footer. Never put a tile in a tile.
3. **Every box is whole cells**, its place and its size. Text decides some sizes, so `src/engine/cells.ts` gives a tile
   the rest of its last cell in height (and in width: `.tile--fit`) and moves what has an edge down to the next line.
4. **The distances.** In a box a text starts `--pad` from the edge, the same at the top as at the left, measured from the capitals.
   One line in a box stands in its middle. What is said under a title or a picture begins half a cell below it. A title stands one
   cell over what it names, two parts of a page three cells apart. **The margin** is one cell (`--in`). On a phone a
   whole cell is too much: there the six cells stand between two gutters of 16px (`--gutter`), and the lines of the grid begin at the
   first. Titles, boxes and pictures all begin there. Nothing with an edge touches the edge of a phone, only a ground does: the menu,
   a blue base, the mountain, the footer.
5. **The grid is felt, not read.** Its lines are faint and lie behind everything. Strong lines belong to real things.
6. **One round corner: the quarter turn.** Large pictures have it at the lower right, on blue. Everything else is square.
7. **One typeface for words, one for small facts.** Geist, and Geist Mono in capitals for labels. Geist has no Greek: Greek
   letters come from Inter Tight, which a browser only fetches on a page with Greek on it (`src/fonts/index.ts`). The
   handwriting stands on the back of the founder's photo and nowhere else.
8. **Blue means: go.** The button that matters, the page we are on. The deep blue is the ground a drawing stands on.
9. **Our colours only.** A client's colours live in three places: the pictures of their website, the board of their brand on
   its own project page, and the logo in the menu while the pointer is on it. Never on the page itself. Every cover stands in the
   same dark, neutral room: graphite, never tinted blue. The website is the only colour in it.
10. **Under the pointer something is added, nothing jumps.** A button fills from its corner with a quarter circle, a
   picture opens its corner, the arrow turns. The box itself stays where it is. A press takes the ground one step, darker on a colour and lighter on ink, and nothing shrinks.
   On a phone the press also opens the quarter circle: there it is the only hover. A question shows the first quarter of what a click completes.
11. **Pages glide, and nothing holds them.** With a mouse or trackpad Lenis softens the scroll, and after a mouse wheel
    the page comes to rest on a whole cell (`src/engine/scroll.ts`). Phones, slow computers and "reduce motion" keep the scroll of the
    browser. No section sticks, zooms or slides over another.
12. **One page change.** A new effect has to replace one.

13. **One drawing at a time.** Two large moving drawings never share a window. A drawing stands on the blue base, on a
    line. There is no pattern and nothing that is only there to fill cells.

## Colours (`src/styles/tokens.css`)

| Name | Value | Used for |
|---|---|---|
| Ink | `#111318` | The ground of the site |
| Panel | `#1a1e27` | The menu, the footer, the form, the services |
| Raised | `#252a35` | A card beside a panel |
| Cream | `#f1f2f5` | Text, light in the drawings, the second button |
| Blue | `#8aa4ff` | The first button, the drawings |
| Deep blue | `#3452c7` | The base under a drawing, its shadows, the button that closes the menu |

## Type (`src/styles/grid.css`, `type.css`)

A size is two numbers, `--fs` and `--lh`. A browser puts air above and below a line. `--trim` takes it away, so a text
begins at the top of its capitals and ends on its last baseline: only then is the inset of a tile really the same on
every side. The numbers in it come from the measures of Geist: a capital is 0.71 of the size,
half of it above the middle of the line and half below. Another typeface needs new numbers in `--trim`, `--line-top`, `--hang`,
`hang.ts`, `.about__big`, the hero title, `.footer__name` and the stand-in in `type.css`. A new size only needs `--fs` and `--lh`.

| Size | On a computer |
|---|---|
| `x-xxl` | Title of a page, in a tile of three cells |
| `x-xl` | The largest title in a page. Every line is one cell high |
| `x-l` | Titles of parts. Every line is one cell high, and stands on the same height in its cell as `x-xl` |
| `x-lead` | The one text that is read first: three lines in two cells |
| `x-m` | Two lines in one cell |
| `x-s`, `x-xs` | Everything else, five lines in two cells and three in one, never smaller than a comfortable text |

Every letter has its own air on the
left: `src/components/hang.ts` takes it away, so the ink of a title starts at the inset and not its box.

The larger a text, the closer its letters: from -0.015em for reading to -0.03em for titles. Closer than that, an r and a v touch.

The website is in English. The Greek texts of the homepage are kept in `src/content/home.el.ts` for a Greek version.

`t-label` is Geist Mono in capitals. Phones and tablets have their own numbers for the same names.

## Where things are

| Part | File |
|---|---|
| The drawings. A file shows the first moment of its movement, so nobody sees the change | `src/drawings/*.svg` |
| A drawing on a page: first the picture, then the living one in its place | `src/components/Living.tsx` |
| What we build: our drawings as plans (`*-plan.svg`: lines, frame, guides) that become the drawing (`*-built.svg`) under the pointer. Both have the same frame, so they lie on each other. The plan stands still, the drawing moves while it is looked at | `src/sections/Plan.tsx`, `src/sections/Built.tsx`, `src/sections/Builds.tsx`, `src/drawings/plans/` |
| A drawing on its base | `src/components/Standing.tsx` |
| How each one moves | `src/sections/horse-life.ts` (the horse), `sky-life.ts` (Olympus), `scene-life.ts` (the two hands, the candle, the stork), `plan-life.ts` (the services), `still-life.ts` (the others) |
| How a shape bends without coming apart | `src/sections/bend.ts` |
| The wind, and when a drawing may move | `src/sections/wind.ts` |
| The first moment of a visit | `src/engine/opening.ts`, `src/components/Opening.tsx` |
| The bar and the menu | `src/components/Nav.tsx`, `src/styles/menu.css` |
| The grid, the buttons and the homepage | `src/styles/grid.css` |
| The projects, the same on the homepage and on the Work page | `src/components/ProjectCard.tsx` |
| The frame around a word, the cross, the size of a title | `src/engine/measure.ts`, `src/styles/measure.css` |
| The sentence at the end that a visitor completes | `src/sections/Yours.tsx` |
| Screens from 2304 px, where the grid has 24 columns | `src/styles/wide.css` |
| The other parts of the homepage | `Builds.tsx` (also on the services page), `About.tsx`, `Polaroid.tsx`, `Process.tsx`, `Faq.tsx` |
| The parts of a project | `Board.tsx`, `Parts.tsx`, `Phones.tsx`, `Gallery.tsx` |
| The brands of the clients: logo, colours, typefaces, icons | `src/content/brands.ts` |
| The opening and the end of the other pages | `PageHero.tsx`, `CallToAction.tsx` |

A new part of a page is a `<section className="g">`. It brings the lines and the space, and ends on a whole cell.
Widths and heights in it are written as `calc(var(--u) * 3)`.

## Motion

- **The opening** (`src/engine/opening.ts`, `src/components/Opening.tsx`, `src/styles/opening.css`), once in a tab: the grid is drawn, the three
  lanes of the symbol turn their corner, and a row of cells fills up with the loading. Then the symbol goes to its place in the menu,
  and the cells open from where it stood: the page change, not a second effect. The page can be seen after 1.6 seconds. A key, a tap or the
  wheel goes on at once. The first part is CSS and a few lines in the head, because the scripts are not there yet, and if they never come it
  leaves by itself after 7 seconds. It waits for the fonts and for the pictures of the first window, 1.5 seconds at most.
  To see it again, put `?opening` behind an address.
- **A page change** (`src/engine/turn.ts`): the cells of the grid close over the old page, one after the other in a wave that
  starts where the visitor clicked, and open over the next one in the same order. The order comes from the distance, never from
  chance. The cells are ink with a thin blue edge, drawn on one canvas (`#curtain`). The screen stays closed until the next page has
  arrived: the title of every page (`OnMount.tsx`) says so, so a new kind of page starts with that title. The page is complete
  when it comes, and nothing on it plays afterwards.
- **The reveal** (`src/engine/reveal.ts`), once, when something enters the window: the lines of a title rise
  (`data-lines`), a picture settles (`data-settle`), a card opens along a quarter circle (`data-rise`). What someone
  scrolls past quickly is simply there.
- **The drawings** bend point by point, they are not pieces that slide. They move only while they are on the screen,
  the pointer and a click make a little more wind, and a slow computer gets half the frames, then a still picture.
- **The plans of the services** are built under the pointer. On a phone each one is built as it comes to the middle, and stays built. One of them moves, the others stand still as they are.
- **The rooms** (`src/components/Room.tsx`): the photos of the laptops on the cards, the cover and the next project move 4% of their height behind their frame as the page
  goes by. CSS alone does it, and only these photos have it. What is read, or stands in a set, stays still. A browser that cannot do it shows a still photo.
- **The ruler of eight weeks** under each of the five stages is drawn once. It says when a stage is, and that they overlap. A tablet has no room for it.
- **The laptops** (`src/components/HoverFilm.tsx`): a mouse that rests on a project wakes its laptop up, and the film of the website plays once on its screen, also on the next project at the end of a case, whose name is measured meanwhile. Phones load none. A film begins to move at once: no still second at its start.
- **The measuring** (`src/engine/measure.ts`), for a mouse only: a word of a title gets a frame with its real width, the pointer
  is a cross that says where it is, a button gets its corners and its size, and a title is measured once as it scrolls in.
- **The founder's photo** leans after the pointer, with a spring (`src/engine/follow.ts`), and has the one shadow of this site, because it is the one thing that lies on something.
- **A new window width** keeps the place of a reader (`src/engine/place.ts`).
- **The menu** moves away on the way down and comes back on the way up. Only a visitor who scrolls moves it, not an
  answer that opens or a page that is measured again. Open, it is the whole window: the pages in large words on the lines of the
  grid, and the clients by their own logos, in one colour until the pointer is on one. The page behind it stands still. Escape
  closes it and gives the focus back to its button. A page chosen in it comes with the same page change as everywhere.

With "reduce motion" switched on nothing moves, a change of page is a short fade, and everything is readable at
once. Going back shows a page as it was, without replaying.

GSAP jumps to the top and back while it measures a page, and that stops a glide of the browser. So a glide
starts after the measuring, see `onClick` in `src/engine/next.tsx`.

## Browsers

The list is under `browserslist` in `package.json`. Older ones get the plain version of every page, as with
"reduce motion". A computer that cannot keep up gets a lighter version while it runs (`src/engine/calm.ts`).
Newer CSS has a plain line before it. A line that contains `var()` is never skipped by an old browser, so those
need `@supports`. `overflow-anchor` is off in `#main`: Chrome keeps the anchor of a page it leaves, and someone who comes back
from a client's website would stand somewhere else.

## Small windows and links out

- On a phone the contact form comes right after its introduction, and the facts of the studio after the form.
- An arrow that points up and to the right leaves this website. Every other one points down and to the right, and turns to the right under the pointer.
- A text that rises line by line breaks where the browser breaks it, after a hyphen too. `keepHyphens` keeps a word like "wood-fired" whole.
- The film on a laptop lies on its screen, in the light of the photo. The corners of the screens are in `src/content/laptops.ts`, and they are right for the five photos of today alone. A cover of another size stays a photo.
- What is said about a picture begins where the picture begins. Only where that is the edge of the window, it begins one cell further, under the titles.
- On a phone the film of a website stands on a grey sheet, like the other phones. From edge to edge it looks like a page one can use.

## A project page

The page shows the brand itself: its files, not photos of a screen. In this order: the cover, what the business is, the film of the
website, **the brand**, what the site does, the phones, photos or drawings.

- **The board** is one sheet of whole cells from edge to edge: the logo and its symbol, five colours with their values, one or two
  typefaces, three or six icons, drawings or photos. Everything on it comes from the code of the live website. The typefaces are
  outlines of the real fonts, so our page loads none of them. What a brand does not have is left out, never invented.
- **What the site does** shows pieces of the interface, large enough to read, on the ground of that website: 2400 by 1550, with the
  piece in the middle 1550, because a phone shows that square. The first stands alone and large, the others in pairs.
- A logo belongs to the client. The page does not say that we drew it, unless we did.

## Voice

Plain and exact. A heading says what the section holds or what we do, in words a client would use. Every claim is one we can show or keep: prices, dates and who does the work. No slogans, no digs at other studios, no "not this but that", no em dashes.
