# Unfazed: the design

**The idea.** The symbol is two lanes that turn a corner. Everything on the site is made from that bend:
the page openings, the change between pages, the pictures of the services and the closing panel.

It started as a copy of the Framer site. The content and the page changes come from there. The look
follows the Night brand board.

## Colours (`src/styles/tokens.css`)

| Name | Value | Used for |
|---|---|---|
| Ink | `#111318` | The ground of every page |
| Surface | `#1e222b` | Panels, the menu, the lanes behind a page opening |
| Cream | `#f1f2f5` | Text, a light panel now and then |
| Blue | `#8aa4ff` | The corner of the symbol, main buttons, full stops, whole panels |

A blue or light panel gets the class `on-blue` or `on-light`. That changes the colours of the text,
lines and marks inside it.

## Type (`src/styles/type.css`)

- **TikTok Sans**, in its widest and heaviest cut, for titles.
- **Inter Tight** for everything else.
- **Kalam** only for the note behind the founder's photo.

Large section titles end in a coloured full stop or question mark.

## Sizes

Content is at most 1440 wide with 40, 24 or 16 pixels at the sides. Panels run up to 12 pixels from the
edge and have corners of 24. Layouts change at 1200 and 810 pixels. Titles grow with the window.

## Motion

- On arrival: the letters of the title rise and the symbol draws itself.
- While scrolling: titles rise word by word, panels come up, the corner of the blue closing panel
  straightens from a wide bend. Set with data attributes, listed in `src/engine/reveal.ts`.
- At rest: light runs through the lanes, client names move by, the service pictures and the stage cards
  keep moving, the clock shows the time in Larissa.
- Under the pointer: the lanes light up, the letters of the name in the footer jump, the founder's photo
  leans and flips.
- The menu moves away on the way down and comes back on the way up.
- Between pages: the bend sweeps over the window. It takes the client's colour on the way to a project.

Large things move with a soft curve or a spring without bounce, some small parts bounce lightly. With
"reduce motion" switched on, nothing moves and everything is readable at once.
