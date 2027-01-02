# Scroll 3D

Save this block as `particles.js`, unchanged.

```js
// Scroll 3D: thousands of points that change from one shape to the next as the visitor scrolls.
// Put the host in a sticky stage: <section data-fx-area class="fx-stage"><div class="fx-stage-scene">.
//
// A shape is the body of a GLSL function that returns vec4(x, y, z, accent) for one point.
//   r       four random numbers from 0 to 1, fixed for each point
//   t       seconds
//   hash(n) a random number for n
//   TAU     a full turn
// Keep x within about -2.5 to 2.5 and y and z within -1.6 to 1.6. accent 1 paints it in the accent colour.
import { area, context, finePointer, program, rgb } from "./gl.js";

/** Examples. Write your own that mean something for the page, such as the steps of the product. */
export const shapes = {
  strands: `
    float strand = floor(r.x * 24.) / 24.;
    float u = fract(r.y + t * (.03 + .03 * r.z)) * 2. - 1.;
    float open = .05 + 1.5 * pow(abs(u), 1.8), a = strand * TAU + u * 2.4 + (r.w - .5) * .13;
    return vec4(cos(a) * open, -u * 2.2, sin(a) * open, step(.7, hash(strand)));`,
  burst: `
    vec3 d = normalize(r.xyz - .5 + 1e-4);
    float k = fract(r.w + t * .16);
    return vec4(d * (.15 + 2.2 * pow(k, .6)), 1. - .5 * k);`,
  lanes: `
    float lane = floor(r.x * 9.), x = fract(floor(r.y * 12.) / 12. + r.w * .05 + t * (.02 + .02 * hash(lane)));
    return vec4((x - .5) * 4.6, (lane - 4.) * .36 + (r.z - .5) * .1, (r.w - .5) * .1, step(abs(lane - 5.), .1));`,
  ring: `
    float a = r.y * TAU + t * .12, b = r.z * TAU, w = .05 + .3 * r.w, q = 1.25 + cos(b) * w;
    return vec4(cos(a) * q, sin(a) * q, sin(b) * w, step(.85, r.x));`,
  sphere: `
    float z = r.x * 2. - 1., a = r.y * TAU + t * .15, q = sqrt(1. - z * z) * 1.35;
    return vec4(cos(a) * q, z * 1.35, sin(a) * q, step(.9, r.z));`,
};

const vertex = (list) => `#version 300 es
precision highp float;
in vec4 r;
uniform float t, at, aspect, scale;
uniform vec2 look, shift;
uniform vec3 color, accent;
out vec4 tint;
const float TAU = 6.2831853;
float hash(float n) { return fract(sin(n * 91.345) * 47453.53); }
vec4 shape(int i) {
` + list.map((body, i) => "  if (i == " + i + ") {" + body + "\n  }").join("\n") + `
  return vec4(0.);
}
void main() {
  int i = int(at);
  float k = smoothstep(.1 + .3 * r.z, .55 + .3 * r.z, fract(at));
  vec4 q = mix(shape(i), shape(min(i + 1, ` + (list.length - 1) + `)), k);
  vec3 p = q.xyz + sin(k * 3.1416) * (r.wxy - .5) * 1.4;
  float ay = look.x * .3 + .18 * sin(t * .13), ax = look.y * -.18 + .05;
  p.xz = mat2(cos(ay), sin(ay), -sin(ay), cos(ay)) * p.xz;
  p.yz = mat2(cos(ax), sin(ax), -sin(ax), cos(ax)) * p.yz;
  p += vec3(shift, aspect > 1. ? -5.4 : -6.6);
  gl_Position = vec4(p.x * 1.75 / aspect, p.y * 1.75, 0., -p.z);
  gl_PointSize = scale * (1.3 + 2.4 * r.w * r.w) * 5. / -p.z;
  tint = vec4(mix(color, accent, q.w), .62 * smoothstep(9.5, 3., -p.z));
}`;
const DOT = `#version 300 es
precision mediump float;
in vec4 tint; out vec4 o;
void main() { o = vec4(tint.rgb, tint.a * smoothstep(.5, .15, length(gl_PointCoord - .5))); }`;

/** `side` moves the scene right (or left, when negative) on wide screens. On tall ones it moves up instead. */
export default function particles({
  steps = [shapes.strands, shapes.burst, shapes.lanes, shapes.ring],
  color = "#f5eee6",
  accent = "#ffd23f",
  background = "#101010",
  side = 0,
  count = 36000,
  phoneCount = 9000,
} = {}) {
  return (canvas, host, signal) => {
    const gl = context(canvas);
    if (!gl) return null;
    const mouse = finePointer();
    const total = mouse ? count : phoneCount;
    const points = program(gl, vertex(steps), DOT);
    const paper = rgb(background);

    gl.bindVertexArray(gl.createVertexArray());
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: total * 4 }, Math.random), gl.STATIC_DRAW);
    const r = gl.getAttribLocation(points.id, "r");
    gl.enableVertexAttribArray(r);
    gl.vertexAttribPointer(r, 4, gl.FLOAT, false, 0, 0);

    const stage = area(host);
    const to = [0, 0];
    const look = [0, 0];
    if (mouse)
      stage.addEventListener(
        "pointermove",
        (e) => {
          to[0] = (e.clientX / innerWidth) * 2 - 1;
          to[1] = 1 - (e.clientY / innerHeight) * 2;
        },
        { signal },
      );

    let at = 0;
    return {
      frame(time, dt) {
        const box = stage.getBoundingClientRect();
        const room = box.height - innerHeight;
        const goal = room > 0 ? Math.min(1, Math.max(0, -box.top / room)) * (steps.length - 1) : 0;
        at += (goal - at) * Math.min(1, dt * 9);
        for (const i of [0, 1]) look[i] += (to[i] - look[i]) * Math.min(1, dt * 3);

        const { width: w, height: h } = canvas;
        gl.viewport(0, 0, w, h);
        gl.clearColor(...paper, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        // Points add light on a dark page. On a light one that would wash them out.
        gl.blendFunc(gl.SRC_ALPHA, paper[0] + paper[1] + paper[2] < 1.5 ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
        points.use();
        gl.uniform1f(points.u("t"), time);
        gl.uniform1f(points.u("at"), Math.min(at, steps.length - 1.001));
        gl.uniform1f(points.u("aspect"), w / h);
        gl.uniform1f(points.u("scale"), h / host.clientHeight);
        gl.uniform2f(points.u("look"), look[0], look[1]);
        gl.uniform2f(points.u("shift"), w > h ? side : 0, w > h || !side ? 0 : 1.05);
        gl.uniform3fv(points.u("color"), rgb(color));
        gl.uniform3fv(points.u("accent"), rgb(accent));
        gl.drawArrays(gl.POINTS, 0, total);
      },
    };
  };
}
```
