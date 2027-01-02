# Halftone

Save this block as `halftone.js`, unchanged.

```js
// Halftone: a solid object, lit in 3D and printed as dots. It turns by itself and follows the pointer.
// The host must be square.
//
// `solid` is the body of a GLSL function that returns the distance from point p to the object, with
// the object inside -1 to 1. `bar` and `arch` help to draw letters with round strokes.
import { area, bind, context, FULL, program, rgb, target } from "./gl.js";

export const solids = {
  torus: `return length(vec2(length(p.xy) - .78, p.z)) - .3;`,
  cube: `vec3 q = abs(p) - .62; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - .1;`,
  // A letter: a flat drawing in d, then given thickness.
  m: `
    float d = min(min(bar(p.xy, -.84, .72), min(bar(p.xy, 0., .22), bar(p.xy, .84, .22))), min(arch(p.xy, -.42), arch(p.xy, .42)));
    vec2 w = vec2(d - .15, abs(p.z) - .2);
    return min(max(w.x, w.y), 0.) + length(max(w, 0.)) - .05;`,
};

const light = (body) => `#version 300 es
precision highp float;
in vec2 v; out vec4 o; uniform vec2 turn;
float bar(vec2 p, float x, float top) { p.x -= x; p.y -= clamp(p.y, -.72, top); return length(p); }
float arch(vec2 p, float x) { p -= vec2(x, .22); return p.y > 0. ? abs(length(p) - .42) : 9.; }
float map(vec3 p) { ` + body + ` }
mat2 rot(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }
void main() {
  vec2 p = (v * 2. - 1.) * 1.35;
  vec3 e = vec3(p * .35, 3.6), d = normalize(vec3(p * .65, -2.6));
  e.yz = rot(turn.y) * e.yz; d.yz = rot(turn.y) * d.yz;
  e.xz = rot(turn.x) * e.xz; d.xz = rot(turn.x) * d.xz;
  float s = 0.;
  for (int i = 0; i < 48; i++) { float h = map(e + d * s); s += h; if (h < .002 || s > 7.) break; }
  if (s > 7.) { o = vec4(0.); return; }
  vec3 q = e + d * s; vec2 h = vec2(.003, 0.);
  vec3 n = normalize(vec3(map(q + h.xyy) - map(q - h.xyy), map(q + h.yxy) - map(q - h.yxy), map(q + h.yyx) - map(q - h.yyx)));
  vec3 l = normalize(vec3(-.5, .75, .8));
  l.yz = rot(turn.y) * l.yz; l.xz = rot(turn.x) * l.xz;
  float f = max(dot(n, l), 0.);
  o = vec4(.16 + .84 * f, pow(f, 14.), 0., 1.);
}`;
const PRINT = `#version 300 es
precision highp float;
in vec2 v; out vec4 o; uniform sampler2D solid; uniform float cells; uniform vec3 color, shine, background;
void main() {
  vec2 g = v * cells;
  vec4 s = texture(solid, (floor(g) + .5) / cells);
  float size = s.a < .01 ? .05 : mix(.09, .52, sqrt(s.x));
  float ink = smoothstep(size, size - .09, length(fract(g) - .5));
  vec3 col = s.a < .01 ? mix(background, shine, .2) : mix(color, shine, s.y);
  o = vec4(mix(background, col, ink), 1.);
}`;

export default function halftone({
  solid = solids.torus,
  color = "#ffd23f",
  shine = "#fff8e0",
  background = "#101010",
  cells = 58,
} = {}) {
  return (canvas, host, signal) => {
    const gl = context(canvas);
    if (!gl) return null;
    const lit = program(gl, FULL, light(solid));
    const print = program(gl, FULL, PRINT);
    const small = target(gl, cells, cells);
    const to = [0, 0];
    const turn = [-0.5, 0.15];
    let held = -9;
    area(host).addEventListener(
      "pointermove",
      (e) => {
        const box = host.getBoundingClientRect();
        to[0] = ((e.clientX - box.left) / box.width - 0.5) * 1.8;
        to[1] = ((e.clientY - box.top) / box.height - 0.5) * 0.9;
        held = performance.now() / 1000;
      },
      { signal },
    );

    return {
      frame(time, dt) {
        const idle = time - held > 1.5;
        const ease = Math.min(1, dt * (idle ? 1.5 : 8));
        turn[0] += ((idle ? Math.sin(time * 0.5) * 0.75 : to[0]) - turn[0]) * ease;
        turn[1] += ((idle ? 0.15 : to[1]) - turn[1]) * ease;

        gl.bindFramebuffer(gl.FRAMEBUFFER, small.fbo);
        gl.viewport(0, 0, cells, cells);
        lit.use();
        gl.uniform2f(lit.u("turn"), turn[0], turn[1]);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        print.use();
        bind(gl, 0, small.tex);
        gl.uniform1i(print.u("solid"), 0);
        gl.uniform1f(print.u("cells"), cells);
        gl.uniform3fv(print.u("color"), rgb(color));
        gl.uniform3fv(print.u("shine"), rgb(shine));
        gl.uniform3fv(print.u("background"), rgb(background));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
    };
  };
}
```
