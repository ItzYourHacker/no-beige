# Text scramble

Save this block as `scramble.js`, unchanged.

```js
// Scramble: a heading runs through random characters, then locks in from left to right.
// The real text never changes. The characters are drawn over it by .fx-scramble::after in fx.css, so
// nothing moves, and screen readers, search engines and pages without scripts get the plain heading.
//
//   <h2 class="fx-scramble">Selected work</h2>     one line of plain text for each element
//   document.querySelectorAll(".fx-scramble").forEach((el) => scramble(el));

const glyphs = "ABCDEFGHKLMNPRSTUVXYZ0123456789#%/<>+=";

export function scramble(el, { time = 850, delay = 0 } = {}) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const text = el.textContent;
  let timer = 0;
  const play = (begin) => {
    const k = (performance.now() - begin - delay) / time;
    if (k >= 1) return el.removeAttribute("data-scramble");
    const locked = Math.max(0, Math.floor(k * text.length));
    el.dataset.scramble =
      text.slice(0, locked) +
      text.slice(locked).replace(/\S/g, () => glyphs[Math.floor(Math.random() * glyphs.length)]);
    timer = setTimeout(play, 40, begin);
  };
  const seen = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      play(performance.now());
    },
    { threshold: 0.6 },
  );
  seen.observe(el);
  return () => {
    seen.disconnect();
    clearTimeout(timer);
    el.removeAttribute("data-scramble");
  };
}
```
