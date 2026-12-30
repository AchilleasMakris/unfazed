# Unfazed: the design

**The idea.** One grid, and a path that runs through it. The path is laid with one tile, our symbol in a square: two
lanes that make a quarter turn. It starts at "Start a project" in the menu, leads past the work and the studio, and
ends at the last button. Touch it and its cells turn away, then calmly find their way back. That is what the name means.

## Rules

1. **One unit.** The page is 18 cells wide (24 on very wide windows, 12 on a tablet, 6 on a phone) and nothing is left
   over: the cell (`--u`) changes its size, never the count.
2. **Every box is whole cells**, its place and its size. Text decides some heights, so `src/engine/cells.ts` gives a
   text the rest of its last cell and moves what has an edge down to the next line.
3. **One left edge.** Titles and texts start one cell in. In a box, text stands one small inset (`--pad`) from its edge.
4. **The grid is felt, not read.** Its lines are faint and lie behind everything. Strong lines belong to real things.
5. **One round corner: the quarter turn.** Large pictures have it at the lower right, on blue. Everything else is square.
6. **One typeface for words, one for small facts.** Inter Tight, and Geist Mono in capitals for labels. The
   handwriting stands on the back of the founder's photo and nowhere else.
7. **Blue means: go.** The button that matters, the page we are on, the corner of a turn. A whole part of a page is
   blue only once, at the end.
8. **Our colours only.** A client's colours live inside the pictures of their website, and every cover stands in the
   same blue night.
9. **Under the pointer something is added, nothing jumps.** A button fills from its corner with a quarter circle, a
   picture opens its corner, the arrow turns. The box itself stays where it is.
10. **Pages glide, and nothing holds them.** With a mouse or trackpad Lenis softens the scroll, and after a mouse wheel
    the page comes to rest on a whole cell (`src/engine/scroll.ts`). Phones, slow computers and "reduce motion" keep the scroll of the
    browser. No section sticks, zooms or slides over another.
11. **One page change, one path.** A new effect has to replace one.

## Colours (`src/styles/tokens.css`)

| Name | Value | Used for |
|---|---|---|
| Ink | `#111318` | The ground of the site |
| Panel | `#1a1e27` | The menu, the footer, the form, quiet cells beside the path |
| Raised | `#252a35` | A card beside a panel |
| Cream | `#f1f2f5` | Text, the lanes of the path, the second button |
| Blue | `#8aa4ff` | The first button, the corners of the path, the last part of a page |
| Deep blue | `#3452c7` | Single cells, the ground under phones, the old page during a page change |

## Type (`src/styles/grid.css`, `type.css`)

`x-xxl` (the title of a page), `x-xl`, `x-l`, `x-m` grow with the cell. `x-s` and `x-xs` never get smaller than a
comfortable text. `t-label` is Geist Mono in capitals.

## Where things are

| Part | File |
|---|---|
| The tile, and how a path is walked | `src/components/tiles.ts` |
| The path with its entrance and its answer to a touch | `src/components/Road.tsx` |
| Where it runs, for each part of a page and each size | `src/content/roads.ts` |
| The grid, the menu, the buttons and the homepage | `src/styles/grid.css` |
| The five websites beside each other | `src/sections/Sites.tsx` |
| The sentence at the end that a visitor completes | `src/sections/Yours.tsx` |
| The other parts of the homepage | `ServicesPanel.tsx`, `About.tsx`, `Polaroid.tsx`, `Process.tsx`, `Faq.tsx` |
| The parts of a project | `Parts.tsx`, `Phones.tsx`, `Gallery.tsx` |
| The opening and the end of the other pages | `PageHero.tsx`, `CallToAction.tsx` |

A new part of a page is a `<section className="g">`. It brings the lines and the space, and ends on a whole cell.
Widths and heights in it are written as `calc(var(--u) * 3)`.

## Motion

- **A page change** (`src/engine/turn.ts`): the old page stands still and turns blue, and the next one comes up
  over it behind one round corner, in 0.6 seconds. It is complete when it comes, so nothing on it plays afterwards.
  Browsers without view transitions get a dark sheet of the same shape, and the page comes out of it. It waits
  until the next page has arrived: the title of every page (`OnMount.tsx`) holds the gate, so a new kind of page
  starts with that title.
- **The reveal** (`src/engine/reveal.ts`), once, when something enters the window: the lines of a title rise
  (`data-lines`), a picture settles (`data-settle`), a card opens along a quarter circle (`data-rise`). What someone
  scrolls past quickly is simply there.
- **The path** lays itself cell by cell when its part of the page comes into view.
- **The founder's photo** leans after the pointer, with a spring (`src/engine/follow.ts`).
- **The menu** moves away on the way down and comes back on the way up. Only a visitor who scrolls moves it, not an
  answer that opens or a page that is measured again. On a phone the open menu stays while the next page loads,
  and the page comes up over it.

With "reduce motion" switched on nothing moves, a change of page is a short fade, and everything is readable at
once. Going back shows a page as it was, without replaying.

GSAP jumps to the top and back while it measures a page, and that stops a glide of the browser. So a glide
starts after the measuring, see `onClick` in `src/engine/next.tsx`.

Safari on an iPhone shows a scroll at once, even while it holds the picture of the old page. So in `enter()`
nothing may wait between the jump to the top and the moment the next page is shown. Firefox takes the picture
as if nothing was held by `position: sticky`.

## Browsers

The list is under `browserslist` in `package.json`. Older ones get the plain version of every page, as with
"reduce motion". A computer that cannot keep up gets a lighter version while it runs (`src/engine/calm.ts`).
Newer CSS has a plain line before it. A line that contains `var()` is never skipped by an old browser, so those
need `@supports`.
