# Fluid

Save this block as `fluid.js`, unchanged.

```js
// Fluid: the pointer stirs a real fluid. With an <img> or <video> in the host it bends the picture,
// otherwise it leaves coloured smoke. Mouse and trackpad only. Smoke takes its still version from a CSS
// background on the host, because an <img> would become the picture.
// The method is Jos Stam's "Stable Fluids" (1999). Velocity is in cells per second.
import { area, bind, context, finePointer, FULL, media, program, rgb, target } from "./gl.js";

const W = 160;
const H = 90;
const head = `#version 300 es
precision highp float;
in vec2 v; out vec4 o; uniform sampler2D a, b; const vec2 px = vec2(` + (1 / W) + ", " + (1 / H) + `);
`;

const ADVECT = head + `uniform float dt, keep;
void main() { o = texture(a, v - dt * texture(b, v).xy * px) * keep; }`;
const SPLAT = head + `uniform vec2 at; uniform vec3 add; uniform float size;
void main() { vec2 d = (v - at) / px; o = texture(a, v) + vec4(add, 0.) * exp(-dot(d, d) / size); }`;
const DIVERGE = head + `
void main() {
  float l = texture(a, v - vec2(px.x, 0.)).x, r = texture(a, v + vec2(px.x, 0.)).x;
  float d = texture(a, v - vec2(0., px.y)).y, u = texture(a, v + vec2(0., px.y)).y;
  o = vec4(.5 * (r - l + u - d));
}`;
const PRESSURE = head + `
void main() {
  float s = texture(a, v - vec2(px.x, 0.)).x + texture(a, v + vec2(px.x, 0.)).x
    + texture(a, v - vec2(0., px.y)).x + texture(a, v + vec2(0., px.y)).x;
  o = vec4((s - texture(b, v).x) * .25);
}`;
const PROJECT = head + `
void main() {
  vec2 g = vec2(texture(b, v + vec2(px.x, 0.)).x - texture(b, v - vec2(px.x, 0.)).x,
    texture(b, v + vec2(0., px.y)).x - texture(b, v - vec2(0., px.y)).x);
  o = vec4(texture(a, v).xy - .5 * g, 0., 1.);
}`;
// a: smoke, b: speed, c: picture.
const SHOW = head + `uniform sampler2D c; uniform vec3 color, background; uniform vec2 cover; uniform float picture, warp;
void main() {
  float smoke = min(texture(a, v).x, 1.);
  vec3 under = background;
  if (picture > .5) under = texture(c, (v - texture(b, v).xy * px * warp - .5) * cover + .5).rgb;
  o = vec4(mix(under, color, smoke * (picture > .5 ? .12 : .6)), 1.);
}`;

/** `warp` is how far the picture bends. */
export default function fluid({ color = "#ffffff", background = "#101010", warp = 0.14 } = {}) {
  return async (canvas, host, signal) => {
    if (!finePointer()) return null;
    const gl = context(canvas);
    if (!gl) return null;
    if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) return null;

    const [advect, splat, diverge, pressure, project, show] = [ADVECT, SPLAT, DIVERGE, PRESSURE, PROJECT, SHOW].map(
      (source) => program(gl, FULL, source),
    );
    const picture = await media(gl, host);
    const pair = () => [target(gl, W, H, true), target(gl, W, H, true)];
    const speed = pair();
    const press = pair();
    const dye = pair();
    const div = target(gl, W, H, true);

    const inputs = (p, a, b) => {
      bind(gl, 0, a);
      bind(gl, 1, b);
      gl.uniform1i(p.u("a"), 0);
      gl.uniform1i(p.u("b"), 1);
    };
    const draw = (p, to, a, b = null) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.fbo);
      inputs(p, a, b);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    let push = null;
    let last = null;
    const zone = area(host);
    zone.addEventListener(
      "pointermove",
      (e) => {
        const box = host.getBoundingClientRect();
        const x = (e.clientX - box.left) / box.width;
        const y = 1 - (e.clientY - box.top) / box.height;
        if (last) push = [x, y, (push?.[2] ?? 0) + x - last[0], (push?.[3] ?? 0) + y - last[1]];
        last = [x, y];
      },
      { signal },
    );
    zone.addEventListener("pointerleave", () => (last = null), { signal });

    return {
      frame(_, dt) {
        gl.viewport(0, 0, W, H);
        if (push) {
          const [x, y, dx, dy] = push;
          push = null;
          splat.use();
          gl.uniform2f(splat.u("at"), x, y);
          gl.uniform1f(splat.u("size"), 45);
          gl.uniform3f(splat.u("add"), dx * W * 9, dy * H * 9, 0);
          draw(splat, speed[1], speed[0].tex);
          speed.reverse();
          gl.uniform3f(splat.u("add"), Math.min(0.5, Math.hypot(dx, dy) * 7), 0, 0);
          draw(splat, dye[1], dye[0].tex);
          dye.reverse();
        }

        advect.use();
        gl.uniform1f(advect.u("dt"), dt);
        gl.uniform1f(advect.u("keep"), Math.exp(-1.1 * dt));
        draw(advect, speed[1], speed[0].tex, speed[0].tex);
        speed.reverse();

        diverge.use();
        draw(diverge, div, speed[0].tex);
        pressure.use();
        for (let i = 0; i < 14; i++) {
          draw(pressure, press[1], press[0].tex, div.tex);
          press.reverse();
        }
        project.use();
        draw(project, speed[1], speed[0].tex, press[0].tex);
        speed.reverse();

        advect.use();
        gl.uniform1f(advect.u("keep"), Math.exp(-0.9 * dt));
        draw(advect, dye[1], dye[0].tex, speed[0].tex);
        dye.reverse();

        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        show.use();
        inputs(show, dye[0].tex, speed[0].tex);
        gl.uniform3fv(show.u("color"), rgb(color));
        gl.uniform3fv(show.u("background"), rgb(background));
        gl.uniform1f(show.u("picture"), picture ? 1 : 0);
        gl.uniform1f(show.u("warp"), warp);
        if (picture) {
          picture.bind(2);
          gl.uniform1i(show.u("c"), 2);
          gl.uniform2fv(show.u("cover"), picture.cover(canvas.width, canvas.height));
        }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
    };
  };
}
```
