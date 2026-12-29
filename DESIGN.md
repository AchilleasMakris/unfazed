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

Large section titles end in a coloured full stop or question mark.

## Sizes

Everything is in rem. Up to a window of 1440 the content is 1440 wide with 40, 24 or 16 pixels at the
sides, and on larger windows the whole layout grows with it. Layouts change at 1200 and 810 pixels, on
windows that stand up, and on phones that lie on their side.

## Scenes

The scenes follow the scroll. Where one holds the page it is `position: sticky`, so the browser does the
holding, and each has a plain version for "reduce motion" and for no JavaScript.

| Scene | What happens | File |
|---|---|---|
| The opening | The window moves into the blue corner of the symbol. The corner opens, and behind it is a client's website. More websites follow, each behind the bend. At the end the symbol itself comes in and its blue stays, with what the studio stands for | `src/sections/Opening.tsx` |
| The founder, on the homepage | The two lanes of the symbol run around the photo as the page scrolls | `src/sections/Founder.tsx` |
| The founder, on the studio page | The lanes come in from the right, turn around the photo, lead past the facts and flow into the first two rules. The photo comes in our colours, and its own open behind the bend | `src/sections/Portrait.tsx`, `stream.ts` |
| The work | A road of two lanes leads from the title to the first website and from each website to the next, in the client's colour. On phones it turns twice below the words. The website in the middle of the window plays its film, on phones its page scrolls down and back | `src/sections/Road.tsx` |
| The services | Four large sheets, each in its own colour. Each one stays when its end is reached, and the next comes in over it behind the bend | `src/sections/Sheets.tsx` |
| The rules | The symbol has three parts and the studio has three rules. Each rule draws its part while it is read | `src/sections/Rules.tsx` |
| The pace | Three ways to work with us as three lanes on one time line. The blue one turns the corner and has no end. On smaller windows they run down beside the words | `src/sections/Pace.tsx` |
| The method | All five stages on one sheet of paper, while the symbol is drawn. Then a light runs through it once | `src/sections/Method.tsx` |
| A project | The website fills the window, then the camera pulls back until it stands on the laptop of the photo | `src/sections/Arrival.tsx` |
| What a website does | A window stands on the client's colour. With each sentence the next part of the website comes up in it, and the camera moves to the place the sentence is about | `src/sections/Tour.tsx` |
| How a website looks | The symbol is drawn in the client's colours, next to the typefaces and the film. Below stand details or the client's photos, in one of three arrangements, so that no two projects look the same | `src/sections/Look.tsx` |
| The next project | Its website grows until it fills the window, then the page lifts off the footer. The blue corner there says "Your brand is next" | `src/sections/NextProject.tsx` |
| The end | The blue panel moves back and turns out to be the corner of the symbol, with the footer behind it. The work and studio pages have a short version, projects end with the next project instead | `src/sections/Finale.tsx` |
| The contact form | It draws the symbol while it is filled in: who you are, what you need, the message. When it is sent, a light runs through it | `src/contact/Form.tsx` |

A website starts below its own menu, so its headline is clear of ours, see `.site` in `components.css`. A
change that stops halfway finishes by itself. A page holds still for two scenes at most, and a new
colour always arrives behind a round top left corner.

## Motion

- On arrival: the words of the title rise and the symbol draws itself.
- While scrolling: titles rise word by word, pictures open from behind the bend, panels come in with a
  wide round corner that straightens. Set with data attributes, listed in `src/engine/reveal.ts`.
- At rest: light runs through the lanes, the service pictures keep moving.
- Under the pointer: the lanes light up, one pace stands out from the others (only when someone
  points at it, not when it passes under the pointer), the letters of the
  name in the footer jump, the founder's photo gets its colours.
- The menu moves away on the way down and comes back on the way up.
- Between pages: the bend sweeps over the window. On the way to a project it takes the client's colour,
  and the client's website comes in behind it and stays on the screen.
- The legal and contact pages lift off the footer at the end.

Large things move with a soft curve, some small parts bounce lightly. With "reduce motion" switched on,
nothing moves and everything is readable at once. Going back shows a page as it was, without replaying.

## Browsers

Chrome and Edge 109, Firefox 115 and Safari 15.4, which covers Windows 7 and iPhones from 2015. Browsers
older than that get the plain version of every page, as with "reduce motion". Newer CSS
has a plain line before it. A line that contains `var()` is never skipped by an old browser, so those
need `@supports`.
