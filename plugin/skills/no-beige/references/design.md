# The look

How to make a page look designed. Numbers are starting points: the brand and the content win.

- [Find the weak point](#find-the-weak-point)
- [Importance and layout](#importance-and-layout)
- [Space](#space)
- [Type](#type)
- [Colour](#colour)
- [Pictures](#pictures)
- [Parts and states](#parts-and-states)
- [Tools and dashboards](#tools-and-dashboards)
- [Words](#words)
- [What makes a page look generated](#what-makes-a-page-look-generated)
- [A worked example](#a-worked-example)

## Find the weak point

Shrink the page in your mind, or take a screenshot at a quarter of its size. What do you see first, second, third? If the answer is "everything" or "nothing", importance is the problem, and new colours won't fix it.

Name the two or three worst problems, biggest first. Fix those well. A page with one strong idea and clean basics beats a page with twenty small touches.

## Importance and layout

- One first thing per screen. Make it about twice as strong as the second, by size, weight, contrast or empty space around it. Pick one or two of these, not all.
- The first screen says what this is, who it is for and what to do next. Heading in two lines or less on desktop, one short paragraph, one main button.
- Choose each section's layout from its content:

| Content | Layout |
|---|---|
| One claim with proof | Large text beside or over one big picture |
| Steps in a fixed order | Numbered list with a line, or one screen per step |
| Things to compare | Table |
| 3 to 7 features of unequal weight | One large, the rest as a plain list. Not equal cards |
| Many equal items | Dense grid or rows with a clear first column |
| A quote | Full width, large, with a real name |
| Facts and details | Two columns: label, value |

- Don't use the same layout for two sections in a row. Vary width, density and alignment: a wide section, then a narrow one.
- Left-align by default. Centre only short, single messages.
- Let something break the grid once: a picture that runs to the edge, a heading that overlaps a photo.

```css
.page { display: grid; grid-template-columns: minmax(1.25rem, 1fr) minmax(0, 72rem) minmax(1.25rem, 1fr); }
.page > * { grid-column: 2; }
.page > .edge { grid-column: 1 / -1; }
.split { display: grid; gap: clamp(1.5rem, 5vw, 5rem); align-items: end; }
@media (min-width: 52rem) { .split { grid-template-columns: 7fr 5fr; } }
```

**Phone:** reorder for the thumb and the small screen. Picture crops change, side-by-side becomes stacked in order of importance, long menus close into one button, tables become label and value rows. The main button is reachable without scrolling past a full-height picture. Use `svh` instead of `vh`.

## Space

- A small scale, such as 4, 8, 12, 16, 24, 40, 64, 104. Jumps between steps must be visible.
- Space inside a group is at most half of the space around it. A heading sits closer to its text than to the section above.
- Sections need not be equal. Give the most important one the most room.
- Line up edges. Most "something looks off" comes from starts that differ by a few pixels.

## Type

- Keep the brand's fonts. Without any, choose by subject: what would this trade print on its signs, labels or manuals? One family with a wide range of weights or widths is often enough.
- Sizes must be clearly different. Body 16 to 19 px, a big jump to headings, three or four sizes on a marketing page.

```css
:root {
  --text: clamp(1rem, 0.96rem + 0.2vw, 1.125rem);
  --lead: clamp(1.2rem, 1.1rem + 0.6vw, 1.6rem);
  --h2: clamp(1.9rem, 1.3rem + 2.6vw, 3.4rem);
  --h1: clamp(2.6rem, 1.4rem + 5.4vw, 6rem);
}
h1, h2 { line-height: 1.02; letter-spacing: -0.025em; text-wrap: balance; }
p { max-width: 62ch; line-height: 1.55; text-wrap: pretty; }
```

- The bigger the text, the tighter the lines and letters. Scripts such as Hindi and Chinese need more line height and no negative letter spacing.
- Numbers in columns: `font-variant-numeric: tabular-nums`.
- Load two font files at most on the first screen, with `font-display: swap` and a fallback of similar width.

## Colour

- Start with the brand. Then take the rest from the subject: its material, place, light or packaging.
- One family of neutrals, tinted slightly towards the brand. Three text strengths at most.
- One accent, for actions and the one thing that matters. If it is everywhere, it marks nothing.
- Large areas of colour are allowed. A whole section in a strong colour with plain text is often better than white with decoration.
- Contrast: 4.5:1 for text, 3:1 for large text, icons and field borders. Check text over pictures at its worst spot.
- Name colours by job, so dark mode only swaps values:

```css
:root { --page: #dfe9ee; --ink: #10262e; --quiet: #48606a; --line: #b4c6ce; --act: #b8401a; --on-act: #fff; }
```

- Depth: choose one way, such as a slightly lighter surface, a line, or a shadow tinted with the page colour. Not all three on one box.

## Pictures

- Real pictures of the real thing come first: the product, the place, the people, the screen of the app. Crop closer than feels safe.
- No real picture? Use type, colour, a diagram that explains something, or a drawing made of the subject's own shapes. Never a fake screenshot built from boxes, or stock people.
- Keep one treatment across the page: same light, crop and corner shape.
- Give `width` and `height`, a fitting `srcset`, and `loading="lazy"` below the first screen. Never lazy-load the first picture.

## Parts and states

- **Buttons:** one main style, one quiet style. Say what happens: "Order one", not "Submit" or "Learn more". At least 44 px high on touch. One line of text.
- **Every control** needs hover, `:focus-visible`, pressed and disabled. Hover must not be the only way to find something.
- **Forms:** label above the field, always visible. Help below it. The error sits beside the field, says how to fix it, and keeps what was typed. Right `type` and `autocomplete`. Check on leaving the field, not at the first letter.
- **Loaded data** has five states: loading in the shape of the result, empty with the next step, error with a way to retry, normal, and extreme: one item, a thousand items, a very long name, no picture.
- **Corners:** one or two radii. Inner radius = outer radius minus the padding.
- **Cards** only for things that can be picked up as a unit, such as a product or a file. Otherwise group with space or a line.
- **Icons:** one set, one stroke width. Remove an icon that only repeats its label.

```css
.button {
  display: inline-flex; align-items: center; min-height: 2.75rem; padding-inline: 1.25rem;
  border-radius: 8px; background: var(--act); color: var(--on-act); font-weight: 600; white-space: nowrap;
  transition: background-color 0.15s, transform 0.1s;
}
.button:hover { background: color-mix(in oklch, var(--act), black 12%); }
.button:active { transform: translateY(1px); }
:focus-visible { outline: 3px solid var(--act); outline-offset: 3px; }
```

## Tools and dashboards

A page people use every day has other rules than a page that sells.

- Start inside the task. No hero, no welcome text, no oversized titles.
- Dense but calm: 13 to 15 px text, rows of 36 to 44 px, lines instead of boxes. Numbers right-aligned, in tabular figures, with units.
- Put the number that leads to a decision first, and say what it is compared with.
- Keep filters next to what they change, and keep them in the URL.
- Colour means status only, and never alone: add a word or a shape.
- Motion only shows cause and effect, under 200 ms.

## Words

Keep the user's text unless they ask for copy. When you write some:

- Say the concrete thing. "Made to order in eight weeks" only if that is true and given. Never invent it.
- Short headings that carry information. "How a kayak is made" beats "Our process".
- No hype words, no exclamation marks, no emojis as icons.
- One name for one action on the whole page.

## What makes a page look generated

Each of these is fine when the brand or the content asks for it. Together, or by default, they say nobody decided:

- Purple or blue gradients, glowing blobs, glass panels everywhere.
- Cream page, serif headings and a rust accent for anything "crafted". Near-black page and one neon accent for anything technical.
- A centred hero, a pill badge above it, two buttons, then three equal cards with icons.
- A small capital label above every heading, and 01 / 02 / 03 on things that have no order.
- Every box with the same radius, border and shadow. A coloured bar on the left edge of a card.
- Gradient text, a floating pill menu, a marquee of words, a fake terminal or browser window.
- Everything fading up on scroll.
- Round numbers nobody can check, and quotes from people who don't exist.

Replace one of these with a decision, not with another default from this list.

## A worked example

**Request:** "this kayak site is boring". Dark teal page, all text in one 68rem column, small heading, three plain steps, one picture at the bottom.

**Sentence:** weekend paddlers, who should email to order, and remember that each boat is made from visible strips of cedar.

**Weak points:** the boat is the last thing you see; every section has the same width and gap; the button is the only accent and looks like any other.

**Changes:**

1. The boat picture moves to the first screen, runs to the right edge, and the heading overlaps it slightly.
2. Heading from 64 to 104 px on desktop, 44 px on a phone. Body stays at 18 px.
3. The three steps become one wide section in cedar orange, taken from the existing button, with a line that runs through them. They really are in order, so the numbers stay.
4. Model details become a two-column list of label and value, with the facts already on the page.
5. The order section is short and alone: one sentence and the address in large type.

**Motion:** the strips form the hull as the steps scroll by. Nothing else moves except the button.

**Kept:** every word, the teal, the orange, the font, all links.
