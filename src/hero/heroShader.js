export const vertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

// Day and night films are frame-matched renders of the same house.
// The night film is revealed by a soft circular wipe from the switch; a thin warm band rides the edge
// like lamplight catching, then settles. Mouse adds a small parallax; film grain keeps gradients honest.
export const fragment = /* glsl */ `
precision highp float;
uniform sampler2D uDay;
uniform sampler2D uNight;
uniform float uMix;        // 0 day .. 1 night (linear, eased here)
uniform vec2 uOrigin;      // wipe centre in screen uv
uniform vec2 uMouse;       // -1..1
uniform vec2 uRes;         // canvas px
uniform float uVideoAspect;
uniform float uTime;
varying vec2 vUv;

vec2 cover(vec2 uv) {
  float screen = uRes.x / uRes.y;
  vec2 s = screen > uVideoAspect ? vec2(1.0, uVideoAspect / screen) : vec2(screen / uVideoAspect, 1.0);
  return (uv - 0.5) * s + 0.5;
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec2 uv = cover(vUv);
  uv = (uv - 0.5) * 0.965 + 0.5 + uMouse * vec2(0.012, 0.008);   // overscan for parallax room

  vec3 day = texture2D(uDay, uv).rgb;
  vec3 night = texture2D(uNight, uv).rgb;

  float m = uMix * uMix * (3.0 - 2.0 * uMix);
  vec2 p = (vUv - uOrigin) * vec2(uRes.x / uRes.y, 1.0);
  float d = length(p);
  float reach = m * 2.4;                       // far corner always covered at m = 1
  float edge = 0.16;
  float t = smoothstep(reach, reach - edge, d);
  t = mix(t, 1.0, step(0.999, m));

  vec3 col = mix(day, night, t);
  float band = smoothstep(edge, 0.0, abs(d - reach + edge * 0.5)) * (1.0 - step(0.999, m)) * step(0.001, m);
  col += vec3(1.0, 0.72, 0.42) * band * 0.10;

  float g = hash(vUv * uRes + fract(uTime) * 97.0) - 0.5;
  col += g * 0.028;
  vec2 v = vUv - 0.5;
  col *= 1.0 - dot(v, v) * mix(0.22, 0.5, m);   // night pulls the edges in a little more
  gl_FragColor = vec4(col, 1.0);
}
`
