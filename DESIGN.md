# Unfazed: the design

**The idea.** One visible grid, and calm. The first thing you see is a horse that stands in the wind and is not bothered.
That is what the name means. Every page has one drawing of that kind: they are alive, in small movements, the wind
always blows to the right, and most pages end at Mount Olympus, which you can see from Larissa.

## Rules

1. **One unit.** The page is 18 cells wide (24 on very wide windows, 12 on a tablet, 6 on a phone) and nothing is left
   over: the cell (`--u`) changes its size, never the count.
2. **Every text sits on a tile.** A tile (`.tile`) is a rectangle of whole cells that become one, as cells of a table do.
   Its ground covers the lines inside, so none runs through a word, and a thin line marks its edge. Never put a text
   straight on the grid, never put a tile in a tile.
3. **Every box is whole cells**, its place and its size. Text decides some sizes, so `src/engine/cells.ts` gives a tile
   the rest of its last cell in height (and in width: `.tile--fit`, for titles) and moves what has an edge down to the
   next line.
4. **One inset.** Tiles start one cell in, on a phone at the edge of the screen. What is written starts `--pad` from the
   edges of its tile, the same at the top as at the left, measured from the capitals. A button is a tile of its own.
5. **The grid is felt, not read.** Its lines are faint and lie behind everything. Strong lines belong to real things.
6. **One round corner: the quarter turn.** Large pictures have it at the lower right, on blue. Everything else is square.
7. **One typeface for words, one for small facts.** Inter Tight, and Geist Mono in capitals for labels. The
   handwriting stands on the back of the founder's photo and nowhere else.
8. **Blue means: go.** The button that matters, the page we are on. The deep blue is the ground a drawing stands on.
9. **Our colours only.** A client's colours live inside the pictures of their website, and every cover stands in the
   same dark, neutral room: graphite, never tinted blue. The website is the only colour in it.
10. **Under the pointer something is added, nothing jumps.** A button fills from its corner with a quarter circle, a
   picture opens its corner, the arrow turns. The box itself stays where it is.
11. **Pages glide, and nothing holds them.** With a mouse or trackpad Lenis softens the scroll, and after a mouse wheel
    the page comes to rest on a whole cell (`src/engine/scroll.ts`). Phones, slow computers and "reduce motion" keep the scroll of the
    browser. One section slides: the five websites come up one over the other, by `position: sticky`, in the scroll of the
    browser and behind the corner of a page change. No other section sticks, zooms or slides over another.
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
| Deep blue | `#3452c7` | The base under a drawing, its shadows, the old page during a page change |

## Type (`src/styles/grid.css`, `type.css`)

A size is two numbers, `--fs` and `--lh`. A browser puts air above and below a line. `--trim` takes it away, so a text
begins at the top of its capitals and ends on its last baseline: only then is the inset of a tile really the same on
every side. The numbers in it come from the measures of Inter Tight. A new size only needs `--fs` and `--lh`.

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

`t-label` is Geist Mono in capitals. Phones and tablets have their own numbers for the same names.

## Where things are

| Part | File |
|---|---|
| The drawings. A file shows the first moment of its movement, so nobody sees the change | `src/drawings/*.svg` |
| A drawing on a page: first the picture, then the living one in its place | `src/components/Living.tsx` |
| A drawing on its base | `src/components/Standing.tsx` |
| How each one moves | `src/sections/horse-life.ts` (the horse), `sky-life.ts` (Olympus), `scene-life.ts` (the two hands, the candle, the stork), `still-life.ts` (the others) |
| How a shape bends without coming apart | `src/sections/bend.ts` |
| The wind, and when a drawing may move | `src/sections/wind.ts` |
| The grid, the menu, the buttons and the homepage | `src/styles/grid.css` |
| The five websites, one sheet over the other | `src/sections/Sites.tsx`, `src/styles/sites.css` |
| The frame around a word, the cross, the size of a title | `src/engine/measure.ts`, `src/styles/measure.css` |
| The sentence at the end that a visitor completes | `src/sections/Yours.tsx` |
| Screens from 2304 px, where the grid has 24 columns | `src/styles/wide.css` |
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
- **The drawings** bend point by point, they are not pieces that slide. They move only while they are on the screen,
  the pointer and a click make a little more wind, and a slow computer gets half the frames, then a still picture.
- **The five websites** (`src/sections/Sites.tsx`): each is a picture of 16 by 10 cells and a row with its name. The browser moves
  them, a script draws only the corner, which flattens with the way that is left, a light shade on the one below, and its name, which goes before it is covered. Under a
  mouse the website that stands still plays its film once. The film begins with the picture that is there already, and phones load none.
- **The movement study** (`src/components/MotionStudy.tsx`) stands for the service Motion Systems: one shape on a quarter turn.
- **The measuring** (`src/engine/measure.ts`), for a mouse only: a word of a title gets a frame with its real width, the pointer
  is a cross that says where it is, a button gets its corners and its size, and a title is measured once as it scrolls in.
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
need `@supports`. `overflow-anchor` is off in `#main`: Chrome keeps the anchor of a page it leaves, and someone who comes back
from a client's website would stand somewhere else.

## Small windows and links out

- In a window under 75em the services open under their own row, like the questions, and only by a tap or a click: the rows move, so a pointer that passes over them changes nothing.
- On a phone the contact form comes right after its introduction, and the facts of the studio after the form.
- An arrow that points up and to the right leaves this website. Every other one points down and to the right, and turns to the right under the pointer.
- A text that rises line by line breaks where the browser breaks it, after a hyphen too. `keepHyphens` keeps a word like "wood-fired" whole.
- On the Work page a laptop wakes up under a mouse that rests on it: the film lies on its screen, in the light of the photo. The corners of the screens are in `src/content/laptops.ts`, and they are right for the five photos of today alone. A cover of another size stays a photo.
- What is said about a picture of a project begins one cell into that picture, so at the left it stands under the titles.
- On a phone the film of a website stands on a grey sheet, like the other phones. From edge to edge it looks like a page one can use.
