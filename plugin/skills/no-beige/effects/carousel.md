# 3D carousel

Save this block as `carousel.js`, unchanged.

```js
// 3D carousel: scrolling turns cards around a horizontal cylinder. fx.css does the turning. Without
// this script, without scroll timelines, or with reduced motion, the cards are a plain grid.
//
//   <div class="fx-ring">
//     <div class="fx-ring-pin">
//       <h2>…</h2>
//       <div class="fx-ring-view"><ul class="fx-ring-list"><li>card</li> 4 to 6 cards</ul></div>
//     </div>
//   </div>

export function carousel(root) {
  const cards = [...root.querySelectorAll(".fx-ring-list > li")];
  const listeners = new AbortController();
  cards.forEach((card, i) => {
    card.style.setProperty("--i", i);
    // A card can get keyboard focus while it is on the far side: bring it to the front.
    card.addEventListener(
      "focusin",
      (e) => {
        if (root.offsetHeight < innerHeight * 2 || !e.target.matches(":focus-visible")) return;
        const top = root.getBoundingClientRect().top + scrollY;
        scrollTo({
          top: top + (i / (cards.length - 1)) * (root.offsetHeight - innerHeight),
          behavior: "instant",
        });
      },
      { signal: listeners.signal },
    );
  });
  root.style.setProperty("--n", cards.length);
  root.classList.add("is-on");
  return () => {
    listeners.abort();
    root.classList.remove("is-on");
  };
}
```
