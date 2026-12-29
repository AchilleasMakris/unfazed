# Unfazed: the design

**The idea.** The work opens the page, and everything around it is quiet and exact. The bend of the symbol is
the one shape that is ours: it is the corner of the first picture on a page, of a light or a blue section, and
of the next page when the page changes.

The content comes from the Framer site. The look follows the Night brand board.

## Rules

1. **One loud voice.** The wide heavy letters are for the title of a page, the title of a section and the name
   in the footer. Names, rows, prices and questions are Inter Tight.
2. **One action.** A filled button means "start a project" (and sending the form). Every other step is a quiet
   link with a thin line and an arrow (`More` in `src/components/Button.tsx`). A link inside a text has the same
   line (`text-link`). Blue text is only for the page we are on, and under the pointer.
3. **Four lines.** Everything starts on the first, the fifth, the seventh or the ninth of twelve columns, the
   menu and the footer too. Only the five steps of the method have columns of their own, and their note
   starts on one of those.
4. **A section starts with its title and ends with its link.** A note stands on the ninth column, on the
   baseline of the title.
5. **Pages scroll as they are.** No section sticks, slides over another one, zooms or changes colour.
6. **One page change, two reveals.** A new effect has to replace one.
7. **The logo stands in two places:** in the menu and once in the footer.
8. **Our colours only.** A client's colours live inside the pictures of their website.
9. **A picture ends in a gap of the website it shows,** never through a line of text, a face or a button.
10. **The first picture is large, the others stand in pairs,** on the homepage and on a project.

## Colours (`src/styles/tokens.css`)

| Name | Value | Used for |
|---|---|---|
| Ink | `#111318` | The ground of the site |
| Surface | `#1e222b` | A second dark ground, panels, the footer |
| Cream | `#f1f2f5` | Text, and one light section on a page at most |
| Blue | `#8aa4ff` | The button, full stops, the page we are on, the invitation at the end |
| Deep blue | `#3452c7` | The accent on a light section |

A section gets its ground from `on-surface`, `on-blue` or `on-light`, or none for ink. The class also changes
the colours of the text and lines on it. A light or a blue section has the round corner by itself.

## Type (`src/styles/type.css`)

| Class | Used for |
|---|---|
| `t-hero`, `t-display` | The title of a page. The longest line of the headline fills the page, in two lines or on a phone in four (`--display`), and other titles have the same size |
| `t-h1` | The title of a project |
| `t-h2` | The title of every section, ending in a coloured full stop or question mark |
| `t-lead` | One large sentence in a section |
| `t-h3`, `t-h4` | Names and rows, large and small |
| `t-body-l`, `t-body`, `t-label` | Text, longer text, small facts |

The line that ends a page fills its width too (`long` in `Finale.tsx`: how wide it is in em). On a phone it is
two lines, as large as the title.

## Layout (`src/styles/base.css`)

- `section` gives a part of a page its space and its sides (`--space`, `--side`). Two sections on the same
  ground have that space once between them.
- `head` holds the title of a section, and `head__note` beside it. `section__end` holds its link.
- `grid` puts a section on the twelve columns. `side` is the first four of them, `main` the other eight.
- Pictures and panels have one radius (`--radius`), and the round corner is `--curve`.

Everything is in rem. Up to a window of 1440 the content is 1440 wide with 40, 24 or 16 pixels at the sides,
and on larger windows the whole layout grows with it. Layouts change at 1200 and 810 pixels, and on phones
that lie on their side.

## Sections

| Section | File |
|---|---|
| The opening of the homepage: the headline and the first project | `src/sections/Hero.tsx` |
| The other projects on the homepage, in pairs. A phone shows two of them, or it would be the whole Work page | `Featured.tsx` |
| The studio and its founder | `About.tsx`, on the studio page `Portrait.tsx` with the facts |
| The services on the homepage, one row each | `ServicesList.tsx` |
| The five steps of the method, side by side | `Method.tsx` |
| Questions | `Faq.tsx`, `Questions.tsx` |
| The Work page, one row for each project | `Projects.tsx` |
| Three ways to work with us, on one time line | `Pace.tsx` |
| What a client's website does, a sentence under each picture | `Tour.tsx` |
| Its colours, typefaces, phones and details | `Look.tsx` |
| The next project | `NextProject.tsx` |
| The invitation at the end of a page | `Finale.tsx` |

A project looks the same wherever it is linked: `src/components/ProjectCard.tsx`.

## Motion

- **A page change** (`src/engine/turn.ts`): the old page stands still and turns blue, and the next one comes
  up over it behind the round corner. It is complete when it comes, so nothing on it plays afterwards.
  Browsers without view transitions get a dark sheet of the same shape, and the page comes out of it.
  It waits until the next page has arrived: the title of every page (`OnMount.tsx`) holds the gate, so a new
  kind of page starts with that title.
- **Reveals** (`src/engine/reveal.ts`): a title fades in and rises a little, as one piece, the moment it enters the
  window, and a picture settles into its frame. Once each. A picture is never hidden, so a fast scroll meets no empty places.
- **The first page of a visit** opens once: the words of its title rise, and what belongs to it follows.
  Later pages do not, they have the page change.
- **Under the pointer** arrows turn, and a project plays a film of its website.
- **A project page** opens on the picture of the website, and its film takes over from it after a moment
  (`src/components/Film.tsx`). Every film begins on that picture. A phone shows the film further down.
- The drawings on the services page keep moving slowly while they can be seen.
- **The menu** has no ground at the top of a page. It moves away on the way down, and comes back with a ground
  on the way up. Only a visitor who scrolls moves it, not an answer that opens or a page that is measured again.
  On a phone the open menu fills the window, stays there
  while the next page loads, and the page comes up over it.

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
