---
name: no-beige
description: >
  Makes websites and web apps look designed instead of generic, and gives them motion that fits.
  Covers layout, type, colour, spacing, buttons, forms, states and phone layout, plus ready code for
  scroll 3D, fluid cursor, ripple, halftone, text scramble, mask reveal, 3D carousel, hover preview
  and page transitions in CSS, WebGL, Motion (Framer Motion), GSAP and Lenis. Use when the user says
  a page looks bland, boring, plain, basic, ugly, cheap or AI-made, asks to improve, polish, redesign
  or modernise UI or UX, wants a new landing page, portfolio or dashboard to look good, or asks for
  animations, scroll effects, 3D or WebGL. Also use to fix slow or janky page motion. Do not use for
  logic bugs, charts, video files, games or native apps.
---

# No Beige

Make the page look like it belongs to its subject, then move only what deserves it.

## 1. Read the request

| They say | Do |
|---|---|
| "looks boring / bland / cheap", "improve UI", "redesign" | Look first (section 3), then motion if it helps |
| "animate it", "make it alive", names an effect | Motion only (section 4). Keep the design |
| "build a landing page / portfolio / dashboard" | Direction, look, motion, in that order |
| "only X" | X |

If they gave a link, picture or site they like, open it and match what makes it work: proportions, density, contrast, rhythm. Never copy its text, logo or pictures.

## 2. Look first

- Read the page, its styles, its framework and the libraries it already has. Open it in a browser if a tool is ready.
- Run the code block from [effects/measure.md](effects/measure.md) in the page through the browser tool, at 375 px and at desktop width. It returns sideways scroll, low contrast, tiny text, long lines, small targets and hidden text. Keep the result for the end.
- Keep what works: the words, links, routes, form fields, the logo and the brand colours. Changing a brand colour or a claim needs the user's yes.
- Write one sentence before you start, and hold to it: **who it is for, what they must do, and the one thing they should remember.** Example: "Weekend paddlers, who should email to order, and remember that each boat is made from visible strips of cedar."

The thing to remember becomes the one bold choice on the page: a picture, a type size, a colour field, a layout or a moving scene. Everything else stays calm.

## 3. The look

Read [references/design.md](references/design.md) before you change the design or build a page. In short, in this order:

1. **Order of importance.** One clear first thing per screen. Fix size, weight and position before colour.
2. **Space.** Close together means related. Uneven on purpose, never the same gap everywhere.
3. **Type.** Two or three sizes that are clearly different, and a line length people can read.
4. **Colour.** One family of neutrals, one accent, used only for what can be clicked or what matters most.
5. **Parts and states.** Hover, focus, pressed, loading, empty, error, long text.
6. **Phone layout.** Designed on its own, not squeezed.

## 4. Motion

One signature effect at most, and up to three quiet ones. None is fine, and usual for a form, a dashboard or a page of reading. The signature must show something about the subject. A blob that fits any site is the wrong choice.

| Effect | Good for | Files | Needs a mouse |
|---|---|---|---|
| Scroll 3D | Explaining steps: points form a new shape for each one | `gl.js` `particles.js` + `.fx-stage` | no |
| Fluid | A hero picture, video or plain background that reacts | `gl.js` `fluid.js` | yes |
| Ripple | One important picture | `gl.js` `ripple.js` | yes |
| Halftone | A logo, letter or object in 3D | `gl.js` `halftone.js` | no |
| Scramble | Short headings, technical brands | `scramble.js` + `.fx-scramble` | no |
| Image trail | A big, empty closing section, with real pictures | `trail.js` + `.fx-trail` | yes |
| 3D carousel | 4 to 6 equal cards | `carousel.js` + `.fx-ring` | no |
| Mask reveal | Large pictures | `.fx-mask` | no |
| Hover preview | A list of services or projects | `.fx-row` | yes |
| Line draw | A process or timeline | `.fx-draw` | no |
| Cover lift | A wall of logos or tiles | `.fx-cover` | no |
| Sliding menu key | Desktop menu | `.fx-menu` | no |
| Rise, reveal, press, progress, page cross-fade | Quiet support | `.fx-rise` `.fx-reveal` `.fx-press` `.fx-progress` `@view-transition` | no |

Each file is a code block in the page with the same name: `particles.js` is in [effects/particles.md](effects/particles.md), and the `.fx-*` classes are in [effects/fx.md](effects/fx.md). Use them instead of writing a shader or scroll effect from memory.

1. Save the code blocks you need in the project under their own file names, without changing them. From `fx.css`, take the blocks you use, with their keyframes and the variables at the top.
2. Read the comment at the top of each copied file. It shows the markup and the options.
3. Set the brand colours through the options and `--fx-accent`. For scroll 3D and halftone, write your own shapes for this subject. The examples only show how.
4. Connect it:

```js
import { scene } from "./gl.js";
const stop = scene(document.querySelector("#hero-scene"), () =>
  import("./particles.js").then((m) => m.default({ accent: "#e4572e", background: "#14110f", side: 1.6 })),
);
```

```html
<section data-fx-area>                      <!-- receives pointer and scroll -->
  <div id="hero-scene" class="fx-scene"><!-- the still picture goes here --></div>
  <h1>Real text, above the canvas</h1>
</section>
```

For React, Next.js, Motion, GSAP or Lenis, read [references/libraries.md](references/libraries.md). Choose the lightest tool that does the job: CSS, then these files, then a library the project has or the user asked for.

## 5. Rules

- Text, links and buttons are real HTML, readable without JavaScript. Never hide content until a script or a scroll shows it: move it, don't fade it from 0.
- Under `prefers-reduced-motion: reduce`: no parallax, pinning, smooth scroll or WebGL. Short fades and colour changes stay. The supplied files do this; code you add must too.
- Every scene has a still version in its host: a picture, a drawing or at least the background colour.
- Animate `transform`, `opacity` and `clip-path`. Never `width`, `height`, `top` or `margin` in a loop or on scroll.
- One library per element, one scroll driver per page. Never block the wheel, hide the cursor, or add a loading screen for an effect.
- Motion that runs by itself for over five seconds beside text needs a pause button, unless it is faint background.
- `position: sticky` breaks inside `overflow: hidden`. Use `overflow: clip`.
- Modules and WebGL pictures need http and the same origin. They fail when the page is opened as a file.
- No invented numbers, customers, quotes, awards or prices. No placeholder pictures from a random image site. Missing picture: design without it and say which one would help.
- Fonts and pictures must be licensed for the site. Name where new ones came from.

## 6. Check

1. Open it at 375 px and at desktop width. Look at the top, the middle and the end. Move the pointer, scroll, press Tab through it.
2. Turn on reduced motion and look again.
3. Measure again and compare. Nothing it lists may be worse than before.
4. Ask: with the logo covered, could this be any other company's page? If yes, the bold choice is missing or too weak. Fix that one thing.

If you see the still version of a scene, find out why before changing code. Headless browsers often have no graphics chip, and then the scene stays off on purpose.

Report what changed and why in a few lines, what you measured, and what you could not see running.
