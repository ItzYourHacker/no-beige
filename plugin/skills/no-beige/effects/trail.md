# Image trail

Save this block as `trail.js`, unchanged.

```js
// Image trail: every 90 pixels of pointer travel leaves a picture behind. Mouse and trackpad only.
//
//   <section class="fx-trail">
//     <div class="fx-trail-pool" aria-hidden="true"><img alt="" …> 5 to 8 pictures</div>
//     <div class="fx-trail-content">heading, text and links</div>
//   </section>

export function trail(section, { every = 90 } = {}) {
  const pool = section.querySelector(".fx-trail-pool").children;
  const listeners = new AbortController();
  let last = null;
  let n = 0;
  section.addEventListener("pointerleave", () => (last = null), { signal: listeners.signal });
  section.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (!last) return void (last = [e.clientX, e.clientY]);
      const [dx, dy] = [e.clientX - last[0], e.clientY - last[1]];
      if (Math.hypot(dx, dy) < every) return;
      last = [e.clientX, e.clientY];

      const box = section.getBoundingClientRect();
      const el = pool[n % pool.length];
      el.style.zIndex = n++;
      const at = "translate(" + (e.clientX - box.left) + "px, " + (e.clientY - box.top) + "px) translate(-50%, -50%)";
      const tilt = "rotate(" + ((n % 3) * 5 - 5) + "deg)";
      el.animate(
        [
          { opacity: 0, transform: at + " translate(" + -dx * 0.6 + "px, " + -dy * 0.6 + "px) " + tilt + " scale(.6)" },
          { opacity: 1, transform: at + " " + tilt, offset: 0.22, easing: "linear" },
          { opacity: 1, transform: at + " " + tilt, offset: 0.6 },
          { opacity: 0, transform: at + " translateY(40px) " + tilt + " scale(.92)" },
        ],
        { duration: 1300, easing: "cubic-bezier(0.32, 0.72, 0, 1)" },
      );
    },
    { signal: listeners.signal },
  );
  return () => listeners.abort();
}
```
