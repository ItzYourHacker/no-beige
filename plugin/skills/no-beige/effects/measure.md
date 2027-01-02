# Measure the open page

Run this block in the page with a browser tool. It changes nothing.

```js
// Measures the open page. Run the whole file in the page with a browser tool; the last value is the result.
// It sees what is on the page now: run it again at another width. Text over pictures and drawn shapes is listed in overPictures, not judged.
(() => {
  const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgba = (color) => {
    pen.clearRect(0, 0, 1, 1);
    pen.fillStyle = color;
    pen.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3]));
  const light = (c) => {
    const [r, g, b] = c.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  // A colour or picture drawn by ::before or ::after, which may or may not sit behind the text.
  const painted = (node, part) => {
    const style = getComputedStyle(node, part);
    return style.content !== "none" && style.content !== "normal" && (style.backgroundImage !== "none" || rgba(style.backgroundColor)[3] > 0);
  };
  // The colour behind an element, or null when a picture or a drawn shape is in the way.
  const behind = (el) => {
    const layers = [];
    for (let node = el; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.backgroundImage !== "none" || painted(node, "::before") || painted(node, "::after")) return null;
      const color = rgba(style.backgroundColor);
      if (color[3] > 0) layers.push(color);
      if (color[3] === 1) break;
    }
    return layers.reverse().reduce((under, layer) => over(layer, under), [255, 255, 255]);
  };
  const name = (el) => el.tagName.toLowerCase() + ' "' + (el.innerText || el.getAttribute("aria-label") || "").trim().slice(0, 40) + '"';
  const shown = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden" && !el.closest("[aria-hidden=true]");

  const sizes = {};
  const fonts = new Set();
  const lowContrast = [], tinyText = [], longLines = [], overPictures = [], hiddenText = [];
  for (const el of document.body.querySelectorAll("*")) {
    const words = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data.trim()).join("");
    if (!words || !shown(el) || el.closest("script, style, noscript, svg")) continue;
    const style = getComputedStyle(el);
    const size = parseFloat(style.fontSize);
    const px = Math.round(size) + "px";
    sizes[px] = (sizes[px] ?? 0) + 1;
    fonts.add(style.fontFamily.split(",")[0].replace(/"/g, ""));
    let solid = 1;
    for (let node = el; node; node = node.parentElement) solid *= +getComputedStyle(node).opacity;
    if (solid < 0.1) {
      hiddenText.push(name(el));
      continue;
    }
    if (size < 12) tinyText.push(name(el) + " " + size + "px");
    const box = el.getBoundingClientRect();
    if (words.length > 120 && box.width / (size * 0.5) > 90) longLines.push(name(el) + " about " + Math.round(box.width / (size * 0.5)) + " characters");
    const back = behind(el);
    if (!back) overPictures.push(name(el));
    else {
      const ink = rgba(style.color);
      const got = ratio(over([ink[0], ink[1], ink[2], ink[3] * solid], back), back);
      const big = size >= 24 || (size >= 18.66 && +style.fontWeight >= 700);
      if (got < (big ? 3 : 4.5)) lowContrast.push(name(el) + " " + got.toFixed(1) + ":1");
    }
  }
  const smallTargets = [...document.querySelectorAll("a, button, input, select, textarea, [role=button]")]
    .filter((el) => shown(el) && !(el.tagName === "A" && el.closest("p, li, dd") && getComputedStyle(el).display === "inline"))
    .filter((el) => {
      const box = el.getBoundingClientRect();
      return box.width < 24 || box.height < 24;
    })
    .map(name);
  const page = document.documentElement;
  return {
    width: innerWidth,
    screens: +(page.scrollHeight / innerHeight).toFixed(1),
    sidewaysScroll: Math.max(0, page.scrollWidth - page.clientWidth),
    h1: document.querySelectorAll("h1").length,
    textSizes: sizes,
    fonts: [...fonts],
    lowContrast,
    tinyText,
    longLines,
    smallTargets,
    hiddenText,
    overPictures,
    picturesWithoutAlt: [...document.images].filter((img) => !img.hasAttribute("alt")).map((img) => img.src.split("/").pop()),
  };
})();
```
