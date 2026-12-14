// One plane per photograph. Pixel-space uniforms so corners, ripple and bend look the same at every size.
export const vertex = /* glsl */ `
  uniform vec2 uPlane;      // plane size in px
  uniform float uVel;       // smoothed scroll velocity, px per frame
  uniform float uHover;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    // Scroll: the sheet bows against the direction of travel, most in the middle.
    float bow = sin(uv.x * 3.14159265);
    p.y += bow * clamp(uVel, -60.0, 60.0) * -0.5 / uPlane.y;
    // Hover: a slight lift towards the viewer reads as scale in an ortho camera.
    p.xy *= 1.0 + 0.012 * uHover;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

export const fragment = /* glsl */ `
  uniform sampler2D uTex;
  uniform vec2 uPlane;      // px
  uniform vec2 uImage;      // natural px
  uniform vec4 uRadii;      // px: top-right, bottom-right, top-left, bottom-left
  uniform vec2 uMouse;      // 0..1 within the plane
  uniform float uHover, uReveal, uVel, uTime;
  varying vec2 vUv;

  // Inigo Quilez, rounded box with four radii.
  float sdRoundBox(vec2 p, vec2 b, vec4 r) {
    r.xy = (p.x > 0.0) ? r.xy : r.zw;
    r.x  = (p.y > 0.0) ? r.x  : r.y;
    vec2 q = abs(p) - b + r.x;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r.x;
  }
  vec2 cover(vec2 uv) {
    float rp = uPlane.x / uPlane.y, ri = uImage.x / uImage.y;
    vec2 s = rp > ri ? vec2(1.0, ri / rp) : vec2(rp / ri, 1.0);
    return (uv - 0.5) * s + 0.5;
  }

  void main() {
    vec2 p = (vUv - 0.5) * uPlane;
    float d = sdRoundBox(p, uPlane * 0.5, uRadii);
    float shape = 1.0 - smoothstep(-1.0, 0.5, d);

    // Reveal: a soft, wavering edge rises from the bottom, like wet paint drying upwards.
    float wave = 0.035 * sin(vUv.x * 9.0 + uTime * 1.6) + 0.02 * sin(vUv.x * 23.0 - uTime * 2.3);
    float front = uReveal * 1.25 - 0.12;
    float reveal = 1.0 - smoothstep(front - 0.1, front, vUv.y + wave);

    vec2 uv = cover(vUv);
    float zoom = 1.0 - 0.07 * uHover + 0.14 * (1.0 - uReveal);
    uv = (uv - 0.5) * zoom + 0.5;

    // Hover: rings travel out from the pointer and fade with distance.
    vec2 toM = (vUv - uMouse) * uPlane / max(uPlane.x, uPlane.y);
    float dist = length(toM);
    float ring = sin(dist * 42.0 - uTime * 5.5) * exp(-dist * 5.0);
    uv += normalize(toM + 1e-5) * ring * 0.0045 * uHover;

    // Scroll: colour channels separate along the scroll axis.
    float split = clamp(uVel, -60.0, 60.0) * 0.00035;
    vec4 c = texture2D(uTex, uv);
    c.r = texture2D(uTex, uv + vec2(0.0, split)).r;
    c.b = texture2D(uTex, uv - vec2(0.0, split)).b;
    c.rgb *= 1.0 + 0.07 * uHover * (1.0 - smoothstep(0.0, 0.6, dist));

    gl_FragColor = vec4(c.rgb, shape * reveal);
    #include <colorspace_fragment>
  }
`
