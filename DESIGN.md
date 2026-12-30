# Unfazed: the design

**The idea.** The design of our Framer site, in the colours of our Night brand board: dark, calm and exact.
The symbol opens the homepage, the work follows, and everything else is large plain type with a lot of room.

## Rules

1. **One typeface for words, one for small facts.** Inter Tight says everything. Geist Mono, in capitals, is for
   labels, facts and buttons. The handwriting stands on the back of the founder's photo and nowhere else.
2. **A section starts the same way:** a label in brackets, a large title that ends in a blue mark, and sometimes a
   note on the right.
3. **Two buttons.** Blue is the one step we want a visitor to take. Cream is every other one. On a blue card the
   button is ink. All of them are `Button` in `src/components/Button.tsx`.
4. **Three grounds.** The page is ink, a part that belongs together is a panel, and a card on a panel is raised.
   The step from one to the next is small, and there are no lines around them.
5. **Blue is light.** It falls on the ground (the opening, the steps, the footer) or marks one word. A whole area
   is blue only once on a page.
6. **Our colours only.** A client's colours live inside the pictures of their website, and every cover stands in
   the same blue night.
7. **The symbol stands in two places:** in the menu and, large, in the opening. The footer ends on the name.
8. **Pages glide, and nothing holds them.** With a mouse or trackpad Lenis softens the scroll (`src/engine/scroll.ts`),
   quicker than most studio sites. Phones, slow computers and "reduce motion" keep the scroll of the browser.
   No section sticks, slides over another one, zooms or changes colour.
9. **One page change, one reveal.** A new effect has to replace one.

## Colours (`src/styles/tokens.css`)

| Name | Value | Used for |
|---|---|---|
| Ink | `#111318` | The ground of the site |
| Panel | `#1a1e27` | The opening, the services, the studio, the footer, the form |
| Raised | `#252a35` | A card on a panel |
| Cream | `#f1f2f5` | Text and the second button |
| Blue | `#8aa4ff` | The first button, the mark of a title, the page we are on |
| Deep blue | `#3452c7` | The light that falls on a ground, and the old page during a page change |

## Type (`src/styles/type.css`)

| Class | Used for |
|---|---|
| `t-hero` | The headline of the homepage |
| `t-display` | The title of a page |
| `t-h1` to `t-h6` | Titles, from a section down to a row |
| `t-lead`, `t-body-l`, `t-body`, `t-caption` | Text, from large to small |
| `t-label` | Geist Mono in capitals |

## Layout (`src/styles/base.css`)

- `section` gives a part of a page its space and its sides (`--space`, `--gutter`). `wrap` holds a panel, close to
  the edge of the window (`--edge`). `stack` puts a label and a title above each other.
- The project cards share twelve columns, 7 and 5, then 5 and 7. A last one alone takes the whole row.
- Panels, cards and pictures have round corners from one family (`--radius`).

Everything is in rem. The layout is 1440 wide, and on larger windows it grows with them, half as fast. Layouts
change at 1200 and at 810 pixels.

## Sections

| Section | File |
|---|---|
| The symbol in the opening, with light running through it | `src/sections/Lanes.tsx` |
| The names of the clients | `Ticker.tsx` |
| The services on the homepage, one at a time | `ServicesPanel.tsx` |
| The number, the founder and the place | `About.tsx`, `Polaroid.tsx` |
| The five steps of the method | `Process.tsx`, `Steps.tsx` |
| Questions | `Faq.tsx`, `Questions.tsx` |
| The two lines that end a page | `CallToAction.tsx` |
| What a client's website does | `Parts.tsx` |
| That website on phones | `Phones.tsx` |
| Its details and photos | `Gallery.tsx` |

A project looks the same wherever it is linked: `src/components/ProjectCard.tsx`. Other pages open with
`src/components/PageHero.tsx`.

## Motion

- **A page change** (`src/engine/turn.ts`): the old page stands still and turns blue, and the next one comes up
  over it behind one round corner, in 0.6 seconds. It is complete when it comes, so nothing on it plays afterwards.
  Browsers without view transitions get a dark sheet of the same shape, and the page comes out of it. It waits
  until the next page has arrived: the title of every page (`OnMount.tsx`) holds the gate, so a new kind of page
  starts with that title.
- **The reveal** (`src/engine/reveal.ts`): `data-rise` lets something fade in and rise a little when it enters
  the window, once. What someone scrolls past quickly is simply there.
- **The first page of a visit** opens once: the symbol draws itself, and the title rises.
- **Under the pointer** the arrow of a button turns, a cover comes a little closer, and the founder's photo leans.
  Springs (`src/engine/follow.ts`) are for that photo and for the light in the symbol.
- **The menu** moves away on the way down and comes back on the way up. Only a visitor who scrolls moves it, not an
  answer that opens or a page that is measured again. On a phone the open menu stays while the next page loads,
  and the page comes up over it.

With "reduce motion" switched on nothing moves, a change of page is a short fade, and everything is readable at
once. Going back shows a page as it was, without replaying.

GSAP jumps to the top and back while it measures a page, and that stops a glide of the browser. So a glide
starts after the measuring, see `onClick` in `src/engine/next.tsx`.

Safari on an iPhone shows a scroll at once, even while it holds the picture of the old page. So in `enter()`
nothing may wait between the jump to the top and the moment the next page is shown. Firefox takes the picture
as if nothing was held by `position: sticky`, see `pin()` in `turn.ts`.

## Browsers

The list is under `browserslist` in `package.json`. Older ones get the plain version of every page, as with
"reduce motion". A computer that cannot keep up gets a lighter version while it runs (`src/engine/calm.ts`).
Newer CSS has a plain line before it. A line that contains `var()` is never skipped by an old browser, so those
need `@supports`.
