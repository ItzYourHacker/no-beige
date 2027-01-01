# CSS effects

Save this block as `fx.css`, unchanged.

```css
/* Effects that need no WebGL. Each block works alone: copy only the ones you use.
   Every effect is a plain, readable layout first. Motion is added only where the browser supports
   it and the visitor has not asked for less. Set --fx-accent and --fx-on-accent to the brand. */
:root {
  --fx-accent: #ffd23f;
  --fx-on-accent: #101010;
  --fx-ease: cubic-bezier(0.32, 0.72, 0, 1);
}

/* WebGL host. The canvas covers it, and its content is the still version. */
.fx-scene {
  position: relative;
  overflow: hidden;
}

/* Scroll 3D stage: the scene stays put while the steps scroll over it.
   <section data-fx-area class="fx-stage"><div class="fx-scene fx-stage-scene">…</div>steps</section> */
.fx-stage {
  position: relative;
  overflow: clip; /* the scene would slide on over the next section */
}
.fx-stage-scene {
  position: sticky;
  top: 0;
  height: 100svh;
  margin-bottom: -100svh;
}
.fx-stage > :not(.fx-stage-scene) {
  position: relative;
}

/* Scramble. Needs scramble.js. */
.fx-scramble {
  position: relative;
  white-space: nowrap;
}
.fx-scramble::after {
  color: var(--fx-scramble-color, CanvasText);
}
.fx-scramble[data-scramble] {
  color: transparent;
}
.fx-scramble[data-scramble]::after {
  content: attr(data-scramble);
  content: attr(data-scramble) / "";
  position: absolute;
  inset: 0;
  overflow: hidden;
}

/* Image trail. Needs trail.js. */
.fx-trail {
  position: relative;
  overflow: hidden;
}
.fx-trail-pool {
  position: absolute;
  inset: 0;
  isolation: isolate;
  pointer-events: none;
}
.fx-trail-pool > * {
  position: absolute;
  top: 0;
  left: 0;
  width: 260px;
  height: auto;
  opacity: 0;
}
.fx-trail-content {
  position: relative;
}

/* Hover preview: a band opens behind the row and a card slides in. The row's link keeps working on
   touch. <li class="fx-row"><a>Name</a><div class="fx-row-card" aria-hidden="true">…</div></li> */
.fx-row {
  position: relative;
  isolation: isolate;
}
.fx-row::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: var(--fx-accent);
  transform: scaleY(0);
  transition: transform 0.45s var(--fx-ease);
}
.fx-row-card {
  position: absolute;
  top: 50%;
  left: 55%;
  opacity: 0;
  pointer-events: none;
  transform: translate(var(--from, -9rem), -50%) rotate(0deg);
  transition:
    transform 0.55s var(--fx-ease),
    opacity 0.25s;
}
.fx-row:focus-within::before {
  transform: none;
}
.fx-row:focus-within {
  color: var(--fx-on-accent);
}
@media (hover: hover) and (pointer: fine) {
  .fx-row:hover {
    z-index: 1;
    color: var(--fx-on-accent);
  }
  .fx-row:hover::before {
    transform: none;
  }
  .fx-row:hover .fx-row-card {
    opacity: 1;
    transform: translate(0, -50%) rotate(var(--tilt, -4deg));
  }
}

/* Sliding menu key: one highlight moves to the link you point at, then back to the current page.
   <nav class="fx-menu"><a aria-current="page">…</a><a>…</a></nav> */
.fx-menu {
  position: relative;
  isolation: isolate;
}
.fx-menu a:is(:hover, :focus-visible, [aria-current="page"]) {
  background: color-mix(in srgb, currentColor 14%, transparent);
}
@supports (anchor-name: --a) {
  .fx-menu {
    anchor-scope: --fx-live;
  }
  .fx-menu a:is(:hover, :focus-visible, [aria-current="page"]) {
    background: none;
  }
  .fx-menu:not(:has(a:is(:hover, :focus-visible))) a[aria-current="page"],
  .fx-menu a:is(:hover, :focus-visible) {
    anchor-name: --fx-live;
    color: var(--fx-on-accent);
  }
  .fx-menu:has(a:is(:hover, :focus-visible, [aria-current="page"]))::before {
    content: "";
    position: absolute;
    z-index: -1;
    position-anchor: --fx-live;
    inset: anchor(top) anchor(right) anchor(bottom) anchor(left);
    background: var(--fx-accent);
    border-radius: 6px;
  }
}

/* Press: a button that goes down. */
.fx-press {
  box-shadow: 0 3px 0 color-mix(in srgb, var(--fx-accent) 55%, black);
  transition:
    transform 0.12s var(--fx-ease),
    box-shadow 0.12s var(--fx-ease);
}
.fx-press:active {
  transform: translateY(3px);
  box-shadow: 0 0 0 transparent;
}

/* 3D carousel. Needs carousel.js. A plain grid until everything it needs is there. */
.fx-ring-pin,
.fx-ring-list {
  display: grid;
  gap: 1.25rem;
}
.fx-ring-list {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
  margin: 0;
  padding: 0;
  list-style: none;
}

/* A bar that shows how far the page is read. Nothing without scroll timelines. */
.fx-progress {
  display: none;
}

@media (prefers-reduced-motion: no-preference) {
  /* Headline rise. It moves but never hides the text, so the largest element paints at once.
     Set --d on each line for a stagger. */
  .fx-rise {
    animation: fx-rise 0.9s var(--fx-ease) both;
    animation-delay: var(--d, 0ms);
  }

  .fx-menu::before {
    transition: inset 0.35s var(--fx-ease);
  }

  @supports (animation-timeline: view()) {
    /* Slide up on entry. Not for text that must be readable at the edge of the screen first. */
    .fx-reveal {
      animation: fx-rise linear both;
      animation-timeline: view();
      animation-range: entry 0px entry 220px;
    }

    /* Mask reveal: a picture opens from a slit while it zooms out. <div class="fx-mask"><img></div> */
    .fx-mask {
      overflow: clip; /* not hidden: that would become the scroller the zoom listens to */
      animation: fx-unmask linear both;
      animation-timeline: view();
      animation-range: entry 5% cover 42%;
    }
    .fx-mask > * {
      animation: fx-zoom-out linear both;
      animation-timeline: view();
      animation-range: entry 5% cover 50%;
    }

    /* Line draw: an empty element with a width and a height. */
    .fx-draw {
      background: var(--fx-accent);
      transform-origin: top;
      animation: fx-draw linear both;
      animation-timeline: view();
      animation-range: cover 25% cover 65%;
    }

    /* Cover lift: a colour lifts off a tile. Set --col for a wave across a wall of tiles. */
    .fx-cover {
      position: relative;
    }
    .fx-cover::before {
      content: "";
      position: absolute;
      inset: 0;
      background: var(--fx-accent);
      transform-origin: top;
      animation: fx-lift linear both;
      animation-timeline: view();
      animation-range: entry calc(var(--col, 0) * 5%) cover calc(18% + var(--col, 0) * 1%);
    }

    .fx-progress {
      display: block;
      position: fixed;
      inset: 0 0 auto;
      z-index: 10;
      height: 3px;
      background: var(--fx-accent);
      transform-origin: left;
      animation: fx-grow linear both;
      animation-timeline: scroll(root);
    }

    /* --w is the width of a card, --r the distance from the axis to a card. */
    .fx-ring.is-on {
      --w: min(40rem, 86vw);
      --h: calc(var(--w) * 0.625);
      --r: calc(var(--h) * 0.9 + 6rem);
      --turn: 60deg;
      height: calc(var(--n) * 70svh);
      view-timeline: --fx-ring block;
    }
    .is-on .fx-ring-pin {
      position: sticky;
      top: 0;
      height: 100svh;
      grid-template-rows: auto 1fr;
      gap: 0;
      overflow: hidden;
    }
    .is-on .fx-ring-view {
      display: grid;
      place-items: center;
      perspective: 1500px;
    }
    .is-on .fx-ring-list {
      display: block;
      position: relative;
      width: var(--w);
      height: var(--h);
      transform-style: preserve-3d;
      animation: fx-turn linear both;
      animation-timeline: --fx-ring;
      animation-range: contain;
    }
    .is-on .fx-ring-list > li {
      position: absolute;
      inset: 0;
      backface-visibility: hidden;
      transform: rotateX(calc(var(--i) * var(--turn) * -1)) translateZ(var(--r));
    }
  }
}

@keyframes fx-rise {
  from {
    transform: translateY(2rem);
  }
}
@keyframes fx-unmask {
  from {
    clip-path: inset(46% 18%);
  }
  to {
    clip-path: inset(0);
  }
}
@keyframes fx-zoom-out {
  from {
    transform: scale(1.45);
  }
}
@keyframes fx-draw {
  from {
    transform: scaleY(0);
  }
}
@keyframes fx-lift {
  to {
    transform: scaleY(0);
  }
}
@keyframes fx-grow {
  from {
    transform: scaleX(0);
  }
}
@keyframes fx-turn {
  from {
    transform: translateZ(calc(var(--r) * -1)) rotateX(0deg);
  }
  to {
    transform: translateZ(calc(var(--r) * -1)) rotateX(calc((var(--n) - 1) * var(--turn)));
  }
}

/* Page change: a short cross-fade between two pages of the same site. */
@media (prefers-reduced-motion: no-preference) {
  @view-transition {
    navigation: auto;
  }
}
::view-transition-old(*),
::view-transition-new(*) {
  animation-duration: 0.22s;
}

/* Reduced motion: movement goes, short fades and colour changes stay. */
@media (prefers-reduced-motion: reduce) {
  .fx-stage-scene {
    position: absolute;
    inset: 0 0 auto;
    margin: 0;
  }
  .fx-row::before,
  .fx-press {
    transition: none;
  }
  .fx-row-card {
    transform: translate(0, -50%) rotate(var(--tilt, -4deg));
    transition: opacity 0.15s;
  }
}
```
