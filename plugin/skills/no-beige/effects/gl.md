# WebGL runner. Every WebGL effect needs it

Save this block as `gl.js`, unchanged.

```js
// Runs a WebGL scene inside an element and looks after everything around it. No libraries.
//
//   import { scene } from "./gl.js";
//   const stop = scene(host, () => import("./fluid.js").then((m) => m.default({ color: "#ffd23f" })));
//
// Whatever the host contains is the still version. It stays on screen when motion is reduced, data
// saver is on, WebGL 2 is missing, or the device is too slow.

export function scene(host, load) {
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  let stop;
  const sync = () => {
    stop?.();
    stop = motion.matches ? start(host, load) : undefined;
  };
  sync();
  motion.addEventListener("change", sync);
  return () => {
    motion.removeEventListener("change", sync);
    stop?.();
  };
}

function start(host, load) {
  if (navigator.connection?.saveData || navigator.hardwareConcurrency <= 2) return;

  const listeners = new AbortController();
  let canvas, running;
  let visible = false;
  let raf = 0, last = 0, frames = 0, slow = 0;
  let density = Math.min(devicePixelRatio, 1.5);

  const size = () => {
    if (!canvas) return;
    canvas.width = Math.round(host.clientWidth * density);
    canvas.height = Math.round(host.clientHeight * density);
  };

  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const ms = now - last;
    last = now;
    running.frame(now / 1000, Math.min(ms / 1000, 0.05));
    canvas.style.opacity = "1";

    // Under about 25 frames a second: fewer pixels first, then the still version.
    if (ms > 40) slow++;
    if (++frames < 90) return;
    if (slow > 45) {
      if (density > 0.75) {
        density = 0.75;
        size();
      } else end();
    }
    frames = slow = 0;
  };

  const run = () => {
    cancelAnimationFrame(raf);
    if (!running || !visible || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  const begin = async () => {
    canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;transition:opacity .7s";
    // After the main content: wait for the page to load and for a quiet moment.
    if (document.readyState !== "complete")
      await new Promise((done) => addEventListener("load", done, { once: true }));
    await new Promise((done) =>
      "requestIdleCallback" in window ? requestIdleCallback(done, { timeout: 1500 }) : setTimeout(done, 300),
    );
    try {
      const setup = await load();
      if (listeners.signal.aborted) return;
      const made = await setup(canvas, host, listeners.signal);
      if (listeners.signal.aborted || !made) return;
      canvas.addEventListener("webglcontextlost", end, { signal: listeners.signal });
      host.append(canvas);
      size();
      running = made;
      run();
    } catch (error) {
      console.warn("Scene not started, the still version stays:", error);
      end();
    }
  };

  const seen = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !canvas) begin();
      else run();
    },
    { rootMargin: "15%" },
  );
  const resized = new ResizeObserver(size);
  seen.observe(host);
  resized.observe(host);
  document.addEventListener("visibilitychange", run, { signal: listeners.signal });

  function end() {
    if (listeners.signal.aborted) return;
    listeners.abort();
    running = undefined;
    cancelAnimationFrame(raf);
    seen.disconnect();
    resized.disconnect();
    canvas?.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
    canvas?.remove();
  }
  return end;
}

/** The element that receives the pointer and the scroll: [data-fx-area] around the host, or the host. */
export const area = (host) => host.closest("[data-fx-area]") ?? host;

export const finePointer = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Null when WebGL 2 is missing or runs on the processor, which is too slow. */
export const context = (canvas) =>
  canvas.getContext("webgl2", { alpha: false, antialias: false, failIfMajorPerformanceCaveat: true });

/** "#ffd23f" becomes [1, 0.82, 0.25]. */
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** One triangle that covers the screen. `v` runs from 0 to 1. */
export const FULL = `#version 300 es
out vec2 v;
void main() {
  v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(v * 2. - 1., 0., 1.);
}`;

export function program(gl, vertex, fragment) {
  const id = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(id, shader);
  }
  gl.linkProgram(id);
  if (!gl.getProgramParameter(id, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(id));
  const at = new Map();
  return {
    id,
    use: () => gl.useProgram(id),
    u: (name) => {
      if (!at.has(name)) at.set(name, gl.getUniformLocation(id, name));
      return at.get(name);
    },
  };
}

export function texture(gl, filter = gl.LINEAR) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

/** A texture to draw into. */
export function target(gl, w, h, float = false) {
  const tex = texture(gl);
  if (float) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return { tex, fbo, w, h };
}

export function bind(gl, unit, tex) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, tex);
}

/** The host's <img> or <video> as a texture, cropped like object-fit: cover. Null when it has none. */
export async function media(gl, host) {
  const el = host.querySelector("img, video");
  if (!el) return null;
  const film = el instanceof HTMLVideoElement;
  if (!film) await el.decode();
  else if (el.readyState < 2) await new Promise((done) => el.addEventListener("loadeddata", done, { once: true }));
  const tex = texture(gl);
  const upload = () => {
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  };
  upload();
  const shape = (el.naturalWidth || el.videoWidth) / (el.naturalHeight || el.videoHeight);
  return {
    /** Binds the picture to a texture unit. A video sends its current frame. */
    bind(unit) {
      bind(gl, unit, tex);
      if (film) upload();
    },
    /** Multiply (v - .5) by this, then add .5. */
    cover(w, h) {
      const screen = w / h;
      return [Math.min(screen / shape, 1), Math.min(shape / screen, 1)];
    },
  };
}
```
