# Unfazed: the design

The design was made in Framer. This code follows it one to one, so when the two differ, Framer is right.

## Sizes

Three layouts: desktop from 1200 pixels, tablet from 810, phone below. Content is at most 1440 wide,
the homepage hero 1600. Side space is 40, 24 and 16 pixels.

## Colours (`src/styles/tokens.css`)

| Name | Value | Used for |
|---|---|---|
| Cream | `#f1f2f5` | Page background, text on dark |
| Ink | `#111318` | Text, darkest panels |
| Surface | `#1e222b` | Dark panels, menu |
| Blue | `#8aa4ff` | Accent on dark, main button |
| Deep blue | `#3452c7` | Accent on light: full stops, links |

## Type (`src/styles/type.css`)

- **Inter Tight** for almost everything, set tight.
- **TikTok Sans**, extra wide, for the headline on the homepage.
- **Geist Mono** in capitals for labels and buttons.
- **Inter** in form fields, **Kalam** for the note behind the founder's photo.

Every heading ends in a coloured full stop.

## Motion

Everything uses two curves: a soft one (`cubic-bezier(0.22, 1, 0.36, 1)`) and springs without overshoot.

- On arrival: words or letters of the title rise, the hero symbol draws itself.
- While scrolling: headings rise word by word, leads go from faint to full, cards come up.
  Set with data attributes, listed in `src/engine/reveal.ts`.
- All the time: light runs through the hero symbol and follows the pointer, client names move by, the
  five stage cards have a moving background.
- Between pages: a bend sweeps over the window. It takes the client's colour on the way to a project.

With "reduce motion" switched on, nothing moves and everything is readable at once.

## Where this differs from Framer on purpose

- The pointer dot in the services panel is light. In Framer it is dark on a dark panel.
- On screens wider than 1440 the questions and the service index stay in line with the other sections,
  and the closing panel runs over the full width.
- The legal text describes this website instead of Framer's hosting and analytics.
- The founder's photo, the questions, the services and the stages also work with a keyboard.
