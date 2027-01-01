# React, Motion, GSAP and Lenis

Check the installed version in `package.json` first. These examples were run with the versions named in each heading.

- [React and Next.js wrapper](#react-and-nextjs-wrapper)
- [Motion](#motion)
- [GSAP](#gsap)
- [Lenis](#lenis)

## React and Next.js wrapper

Keep the effect files as they are, for example in `lib/fx/`. The children are the still version.

```tsx
"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { scene } from "@/lib/fx/gl.js";

const load = () =>
  import("@/lib/fx/particles.js").then((m) => m.default({ accent: "#e4572e", background: "#14110f" }));

export default function HeroScene({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => scene(host.current!, load), []);
  return (
    <div ref={host} className="fx-scene">
      {children}
    </div>
  );
}
```

The other scripts work the same way, because each returns its own clean-up:

```tsx
useEffect(() => scramble(heading.current!), []);
useEffect(() => carousel(ring.current!), []);
```

`scramble` needs plain text as the only child. Next.js: `@view-transition` works for full page loads only, not for `<Link>`.

## Motion

Formerly Framer Motion. Run with `motion` 15.1.0. Import from `motion/react`; older projects have `framer-motion` with the same names.

Wrap the app once, so transforms stop for people who ask for less motion:

```tsx
<MotionConfig reducedMotion="user">{children}</MotionConfig>
```

**Shared highlight** for tabs and menus. Give each menu on the page its own `layoutId`:

```tsx
{tabs.map((tab) => (
  <button key={tab} onClick={() => setActive(tab)} aria-pressed={tab === active}>
    {tab === active && <motion.span layoutId="tab-key" className="key" />}
    <span>{tab}</span>
  </button>
))}
```

**Leaving the page.** The child needs a `key`, and `AnimatePresence` must stay mounted:

```tsx
<AnimatePresence>
  {open && (
    <motion.div
      key="panel"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ type: "spring", visualDuration: 0.3, bounce: 0.1 }}
    />
  )}
</AnimatePresence>
```

**Scroll-linked.** `useScroll` and `useTransform` change the element without rendering React again. Never put scroll position in state.

```tsx
const ref = useRef<HTMLDivElement>(null);
const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
const y = useTransform(scrollYProgress, [0, 1], [60, -60]);
const still = useReducedMotion();
return <div ref={ref}><motion.img style={{ y: still ? 0 : y }} /></div>;
```

`MotionConfig` does not stop scroll-linked values, so check `useReducedMotion` there.

`initial={{ opacity: 0 }}` is also in the server's HTML: without JavaScript that content stays invisible. Use it for things that open later, not for headings or text.

## GSAP

Run with `gsap` 3.15.1 and `@gsap/react` 2.1.2. Use it for pinned sections and long timelines.

**Pinned sideways section.** It is a normal row that wraps on phones and with reduced motion:

```tsx
gsap.registerPlugin(ScrollTrigger, useGSAP);

useGSAP(
  () => {
    gsap.matchMedia().add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const row = track.current!;
      const distance = () => row.scrollWidth - innerWidth;
      gsap.to(row, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          pin: true,
          scrub: 1,
          end: () => `+=${distance()}`,
          invalidateOnRefresh: true,
        },
      });
    });
  },
  { scope: section },
);
```

- `ease: "none"` on everything tied to the scrollbar.
- Everything made inside `useGSAP` is removed on unmount. Wrap later event handlers in `contextSafe`.
- Call `ScrollTrigger.refresh()` after pictures or fonts change the height of the page.

## Lenis

Run with `lenis` 1.3.32. Smooth scrolling changes how the whole page feels, so add it only when asked or when a scroll scene looks rough with a mouse wheel. Touch keeps its own scrolling, and reduced motion never loads it:

```ts
const allowed = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
if (allowed.matches) {
  const { default: Lenis } = await import("lenis");
  const lenis = new Lenis({ autoRaf: true, anchors: true });
  allowed.addEventListener("change", () => lenis.destroy(), { once: true });
}
```

With ScrollTrigger, let GSAP run it instead, and leave out `autoRaf`:

```ts
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
```
