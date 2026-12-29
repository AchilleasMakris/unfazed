# Unfazed: the design

**The idea.** Quiet pages on one grid, so that the clients' websites are the loudest thing on them. The
bend of the symbol is the one shape that is ours: it draws itself when the homepage opens, it is the corner
of a light or a blue section, and it is the edge of the next page when the page changes.

The content comes from the Framer site. The look follows the Night brand board.

## Rules

1. **Everything stands on the grid.** Twelve columns, one gap, one side margin. A title or a picture on the
   left, what belongs to it on the right. Nothing floats between columns.
2. **Pages scroll as they are.** No section sticks, slides over another one, zooms or changes colour while
   someone scrolls.
3. **One page change, two reveals.** That is all that moves by itself. A new effect has to replace one.
4. **The logo stands in three places:** in the menu, large at the top of the homepage, and once in the footer.
5. **Our colours only.** A client's colours live inside the pictures of their website.

## Colours (`src/styles/tokens.css`)

| Name | Value | Used for |
|---|---|---|
| Ink | `#111318` | The ground of the site |
| Surface | `#1e222b` | A second dark ground, panels, the menu, the footer |
| Cream | `#f1f2f5` | Text, and one light section on a page at most |
| Blue | `#8aa4ff` | Main buttons, full stops, the invitation at the end of a page |
| Deep blue | `#3452c7` | The accent on a light section |

A section gets its ground from `on-surface`, `on-blue` or `on-light`, or none for ink. The class also changes
the colours of the text, lines and buttons on it. A light or a blue section has the round corner by itself.

## Type (`src/styles/type.css`)

- **TikTok Sans**, in its widest and heaviest cut, for titles and names.
- **Inter Tight** for everything else.

Section titles end in a coloured full stop or question mark.

## Layout (`src/styles/base.css`)

- `section` gives a part of a page its space above, below and at the sides (`--space`, `--side`).
- `grid` puts it on the twelve columns. `side` is the first four of them, `main` the other eight.
- `section__head` is a title with something short at the right end of the same line.
- Pictures and panels have one radius (`--radius`).

Everything is in rem. Up to a window of 1440 the content is 1440 wide with 40, 24 or 16 pixels at the sides,
and on larger windows the whole layout grows with it. Layouts change at 1200 and 810 pixels, and on phones
that lie on their side.

## Sections

| Section | File |
|---|---|
| The opening of the homepage, with the symbol | `src/sections/Hero.tsx`, `Lanes.tsx` |
| The projects on the homepage: one across the page, the others in pairs | `Featured.tsx` |
| What the studio stands for | `Statement.tsx` |
| The services on the homepage, one row each | `ServicesList.tsx` |
| The team | `About.tsx`, on the studio page `Portrait.tsx` |
| The five steps of the method, side by side | `Method.tsx` |
| Questions | `Faq.tsx`, `Questions.tsx` |
| The Work page, one row for each project | `Projects.tsx` |
| Three ways to work with us, on one time line | `Pace.tsx` |
| What a client's website does, sentence by sentence | `Tour.tsx` |
| Its colours, typefaces, phones and details | `Look.tsx` |
| The next project | `NextProject.tsx` |
| The invitation at the end of a page | `Finale.tsx` |

A project looks the same wherever it is linked: `src/components/ProjectCard.tsx`.

## Motion

- **A page change** (`src/engine/turn.ts`): the old page stands still and turns blue, and the next one comes
  up over it behind the round corner. It is complete when it comes, so nothing on it plays afterwards.
  Browsers without view transitions get a dark sheet of the same shape, and the page comes out of it.
- **Reveals** (`src/engine/reveal.ts`): the words of a title rise, a picture fades in and settles. Once each.
- **The first page of a visit** opens once: the words of its title rise, and on the homepage the symbol draws
  itself. Later pages do not, they have the page change.
- **Under the pointer** arrows turn, and a project plays a film of its website.
- The drawings on the services page keep moving slowly while they can be seen.
- The menu moves away on the way down and comes back on the way up.

With "reduce motion" switched on nothing moves, a change of page is a short fade, and everything is readable
at once. Going back shows a page as it was, without replaying.

Safari on an iPhone shows a scroll at once, even while it holds the picture of the old page. So in `enter()`
nothing may wait between the jump to the top and the moment the next page is shown. Firefox takes the picture
as if nothing was held by `position: sticky`, see `pin()` in `turn.ts`.

## Browsers

Chrome and Edge 109, Firefox 115 and Safari 15.4, which covers Windows 7 and iPhones from 2015. Browsers
older than that get the plain version of every page, as with "reduce motion". A computer that cannot keep up
gets a lighter version while it runs (`src/engine/calm.ts`). Newer CSS has a plain line before it. A line that
contains `var()` is never skipped by an old browser, so those need `@supports`.
