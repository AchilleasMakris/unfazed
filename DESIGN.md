# Unfazed: concept and design system

## Brief

- **Subject:** Unfazed, a small web design and development studio in Larissa, Greece. Started in 2026.
- **Audience:** owners of small and mid-size businesses who need a site that looks like them, and brand teams comparing studios.
- **Job of the site:** show five live projects, make the studio easy to trust, and get a message sent.
- **Languages:** English at `/`, Greek at `/el`.

## Concept card

```
Idea:        Everything on the site takes the corner and stays level.
Metaphor:    The symbol itself. Two lanes bend through a quarter turn, nested in a solid corner.
             The lanes never change. The corner takes the colour of whoever we are working for.
Signature:   In the work section the five client sites ride the bend: in from the left, round the
             turn, out of the top, always upright. The corner repaints for each one.
Emotion:     Calm at speed. Confident, quiet, exact.
Motion verb: Take the bend, stay level.
Screenshot:  The first screen. The whole window is the symbol, with the headline inside the curve
             and the message resting on the corner.
```

Line that carries it: **"In this corner:"** followed by a client's name.

## One geometry

The lanes are bands of equal distance from a rounded corner: `R = length(max(p, 0))`.
That one function draws all of these, so they always agree:

| Where | What it does |
|---|---|
| Hero | A lit relief of the symbol the size of the window (WebGL, with the flat CSS version under it) |
| Work section | The path the client sites travel along |
| `CornerFrame` | Every image: square on three corners, one bend, nested in a solid corner of colour |
| Reveals | Media opens from the top left through a bend |
| Page transition | The symbol sweeps across the window |

Proportions come from the logo file: inner radius 15.08, lane 18.56, gap 8.12 (in units of `--u`).

## Colour

| Role | Night | Light |
|---|---|---|
| Ground | `#111318` | `#F1F2F5` |
| Surface, lanes | `#1E222B` | `#FFFFFF` |
| Text | `#F1F2F5` | `#111318` |
| Second text | `#A3A7B3` | `#5A5F6C` |
| Lines | `#2C313C` | `#DADCE1` |
| Links | `#8AA4FF` | `#3452C7` |

The corner is Unfazed blue `#8AA4FF` unless a client is in it. Night covers about 60% of the site.
Blue is used for the corner and for actions, never for decoration. Text on blue is always night.

## Type

- **TikTok Sans**, wide (150) and extra heavy (800): headlines, names, the wordmark. Tracking -0.035em.
- **Inter Tight**: everything you read. 16 to 18 px, leading 1.5.
- Both have Greek. No all-caps labels and no label above every heading.

## Grid and shape

- 12 columns, fluid margin 16 to 40 px.
- One shape rule: corners are square, except the bottom right, which takes the bend.
- Section layouts never repeat: window-size symbol, statement, travelling stage, type index, week
  chart, portrait and text, questions, closing corner.

## Motion

- One clock: GSAP's ticker drives Lenis, ScrollTrigger and the shader.
- Big moves use the `bend` ease (0.7, 0, 0.15, 1). Small ones use `power3.out`.
- Idle: a light runs through the channels, and the corner repaints behind it.
- Reduced motion: flat symbol, no smooth scroll, no travel. The work section becomes a plain list.
- The first screen needs no loader. Its headline is real text that appears with CSS alone.
