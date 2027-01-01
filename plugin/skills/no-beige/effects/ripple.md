# Ripple

Save this block as `ripple.js`, unchanged.

```js
// Ripple: rings spread from the pointer and bend the picture under them. The picture is grey until
// a ring brings its colour back. The host holds one <img> or <video>. Mouse and trackpad only.
import { area, context, finePointer, FULL, media, program } from "./gl.js";

const RINGS = 10;
const WATER = `#version 300 es
#define RINGS 10
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D img; uniform vec3 ring[RINGS]; uniform vec2 cover; uniform float aspect, grey;
void main() {
  vec2 bend = vec2(0.); float colour = 0.;
  for (int i = 0; i < RINGS; i++) {
    float age = ring[i].z;
    if (age > 2.2) continue;
    vec2 d = (v - ring[i].xy) * vec2(aspect, 1.);
    float far = length(d) - age * .55, fade = exp(-age * 1.9), near = exp(-far * far * 220.);
    bend += normalize(d + 1e-5) * sin(far * 46.) * near * fade * .035;
    colour += (near + smoothstep(.02, -.1, far)) * fade;
  }
  vec3 c = texture(img, (v - bend - .5) * cover + .5).rgb;
  vec3 dull = mix(c, vec3(dot(c, vec3(.299, .587, .114))), grey);
  o = vec4(mix(dull, c, clamp(colour, 0., 1.)) + length(bend) * 2., 1.);
}`;

/** `grey` 0 keeps the picture in colour all the time. */
export default function ripple({ grey = 1 } = {}) {
  return async (canvas, host, signal) => {
    if (!finePointer()) return null;
    const gl = context(canvas);
    if (!gl) return null;
    const picture = await media(gl, host);
    if (!picture) throw new Error("ripple needs an <img> or <video> in its host");
    const water = program(gl, FULL, WATER);

    const rings = Float32Array.from({ length: RINGS * 3 }, () => 9);
    let next = 0;
    let last = [-1e3, -1e3];
    area(host).addEventListener(
      "pointermove",
      (e) => {
        if (Math.hypot(e.clientX - last[0], e.clientY - last[1]) < 70) return;
        last = [e.clientX, e.clientY];
        const box = host.getBoundingClientRect();
        rings.set([(e.clientX - box.left) / box.width, 1 - (e.clientY - box.top) / box.height, 0], next * 3);
        next = (next + 1) % RINGS;
      },
      { signal },
    );

    return {
      frame(_, dt) {
        for (let i = 2; i < rings.length; i += 3) rings[i] += dt;
        gl.viewport(0, 0, canvas.width, canvas.height);
        water.use();
        picture.bind(0);
        gl.uniform1i(water.u("img"), 0);
        gl.uniform3fv(water.u("ring"), rings);
        gl.uniform2fv(water.u("cover"), picture.cover(canvas.width, canvas.height));
        gl.uniform1f(water.u("aspect"), canvas.width / canvas.height);
        gl.uniform1f(water.u("grey"), grey);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
    };
  };
}
```
