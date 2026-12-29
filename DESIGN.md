# Unfazed: the design

**The idea.** One movement for the whole site. Every part of a page is a sheet. The next one comes up over
it from below, and its top left corner is round until it has arrived. That corner is the bend of the symbol.
A change from one page to another is the same movement, once.

The content comes from the Framer site. The look follows the Night brand board.

## Three rules

1. **The logo stands in three places:** in the menu, as the opening of the homepage, and once in the footer.
   It is never decoration.
2. **One curve.** Same shape, same rule for its size, same speed, everywhere. It is described once, in
   `src/engine/curve.ts`. Nothing on the site draws a curve of its own.
3. **Our colours only.** A client's colours live inside the pictures of their website. Every page, panel and
   change around them is ours, and so are the rooms the laptops stand in: all of them are the same blue night.

## Colours (`src/styles/tokens.css`)

| Name | Value | Used for |
|---|---|---|
| Ink | `#111318` | The ground of the site |
| Surface | `#1e222b` | A second dark ground, panels, the menu, the footer |
| Cream | `#f1f2f5` | Text, and a light sheet now and then |
| Blue | `#8aa4ff` | Main buttons, full stops, whole sheets |
| Deep blue | `#3452c7` | The accent on a light sheet |

A sheet gets its ground from `on-surface`, `on-blue` or `on-light`, or none for ink. The class also changes
the colours of the text, lines and buttons on it. **Two sheets after each other never have the same ground**,
or the curve between them could not be seen.

## Type (`src/styles/type.css`)

- **TikTok Sans**, in its widest and heaviest cut, for titles.
- **Inter Tight** for everything else.

Large section titles end in a coloured full stop or question mark.

## Sizes

Everything is in rem. Up to a window of 1440 the content is 1440 wide with 40, 24 or 16 pixels at the
sides, and on larger windows the whole layout grows with it. Layouts change at 1200 and 810 pixels, on
windows that stand up, and on phones that lie on their side.

## How the sheets work

Every child of `<main>` is a sheet, and so is the footer. A sheet is `position: sticky` and stops when its
lower end is reached, so the browser does the moving. `src/engine/sheets.ts` measures the heights, draws the
corner and washes the sheet below in deep blue. Without that blue the curve would be lost between two dark
sheets. A new section on a page needs no work: put it in `<main>` with a ground of its own. Nothing else may
be a direct child of `<main>`.

A change of page takes a picture of the old page, washes it blue and brings the next page up over it
(`src/engine/turn.ts`). Browsers without view transitions get a dark sheet in the same shape, and the next
page comes out of it.

Two cases go without the curve, because the same picture would otherwise come up over itself.

- When a client's website already fills the window, it stays where it is and only the plate with the title
  changes. The plate is the same one in all three places: homepage, project and next project.
- On the Work page the card grows until its website fills the window.

After the first one the picture is the same as before. So that the click leads somewhere, the camera then pulls back to the laptop by itself (`moveOn()` in
`src/engine/index.ts`). Any wheel, touch, key or click takes over at once.

Safari on an iPhone shows a scroll at once, even while it holds the picture of the old page. So in `enter()`
nothing may wait between the jump to the top and the moment the next page is shown. Firefox takes the picture
as if nothing was held by `position: sticky`, see `pin()` in `turn.ts`.

## Scenes

| Scene | What happens | File |
|---|---|---|
| The opening | The window moves into the corner of the symbol, and behind it is a client's website. Four more follow as sheets. One whose first view moves by itself has a film, which starts when the page rests there and has a button to stop it. The last sheet is blue and says what the studio stands for | `src/sections/Opening.tsx` |
| The services, on the homepage | Four names. The picture next to them changes with the name, behind the curve | `src/sections/ServicesPanel.tsx`, `stack.ts` |
| The method | One real website in five stages, from notes to the finished page. The stage follows the scroll | `src/sections/Method.tsx` |
| The work | One website after the other. The one in the middle of the window plays its film, on phones its page scrolls | `src/sections/Projects.tsx` |
| The services | A sheet for each, with a drawing of what it does: screens, many lines that come to one point, a letter with its handles, dots that follow an ease | `src/sections/ServiceArt.tsx` |
| The pace | Three ways to work with us as bars on one time line. The blue one has no end | `src/sections/Pace.tsx` |
| The founder, on the studio page | The photo comes in our blue, and behind the curve it turns into black and white | `src/sections/Portrait.tsx` |
| The rules | Three rules. The line above each one is drawn as it comes in | `src/sections/Rules.tsx` |
| A project | The website fills the window, then the camera pulls back until it stands on the laptop of the photo | `src/sections/Arrival.tsx` |
| What a website does | With each sentence the next part of the website comes up in the window, and the camera moves to the place the sentence is about | `src/sections/Tour.tsx` |
| How a website looks | Its typefaces, large, next to a film. On a wide window three phones travel at different speeds and stand in line in the middle. Below stand details or photos, in one of three arrangements | `src/sections/Look.tsx` |
| The next project | The name of its client, then its website over the whole window | `src/sections/NextProject.tsx` |
| The end | "Let's work together" on blue, after a project "Your brand is next", then the footer as the last sheet | `src/sections/Finale.tsx` |

## Motion

- On arrival: the letters of the title rise.
- While scrolling: titles rise word by word, pictures open behind the curve. Set with data attributes, listed
  in `src/engine/reveal.ts`.
- At rest: light runs through the lanes of the opening, the drawings of the services keep moving.
- Under the pointer: arrows turn, one pace stands out from the others, the founder's photo loses its blue, the letters
  of the name in the footer jump. Over a website that fills the window a tile like the one in our buttons follows
  the pointer (`src/motion/pointer.ts`).
- The menu moves away on the way down and comes back on the way up.

With "reduce motion" switched on nothing moves, a change of page is a short fade, and everything is readable
at once. Going back shows a page as it was, without replaying.

## Browsers

Chrome and Edge 109, Firefox 115 and Safari 15.4, which covers Windows 7 and iPhones from 2015. Browsers
older than that get the plain version of every page, as with "reduce motion". A computer that cannot keep up
gets a lighter version while it runs (`src/engine/calm.ts`). Newer CSS has a plain line before it. A line that
contains `var()` is never skipped by an old browser, so those need `@supports`.
