// The kolam line: drawn up to uProgress along its length (tube uv.x), a hot tip where the hand is,
// and once closed, a copper pulse that runs round the whole loop. Values above 1 feed the bloom.
export const lineVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vW;
  void main() {
    vUv = uv;
    vN = normalize(normalMatrix * normal);
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`

export const lineFragment = /* glsl */ `
  uniform float uProgress, uTime, uDone;
  uniform vec3 uFlour, uCopper;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vW;
  void main() {
    float s = vUv.x;
    if (s > uProgress) discard;
    vec3 L = normalize(vec3(0.4, 0.8, 0.6));
    float diff = 0.55 + 0.45 * max(dot(normalize(vN), L), 0.0);
    // Rice flour is grainy: a little speckle along the stroke.
    float grain = fract(sin(dot(floor(vW.xz * 220.0), vec2(12.9898, 78.233))) * 43758.5453);
    vec3 col = uFlour * diff * (0.92 + 0.08 * grain);
    float tip = smoothstep(0.035, 0.0, uProgress - s) * (1.0 - uDone);
    col += uCopper * tip * 3.5;
    // Narrow bands (two, half a loop apart) travelling round the closed line.
    float pulse = smoothstep(0.43, 0.5, abs(fract(2.0 * s - uTime * 0.14) - 0.5)) * uDone;
    col = mix(col, uCopper * 2.6, pulse);
    gl_FragColor = vec4(col, 1.0);
  }
`

// Flour dust hanging in the light: points that drift and breathe.
export const dustVertex = /* glsl */ `
  uniform float uTime, uPixel;
  attribute float aSeed;
  varying float vA;
  void main() {
    vec3 p = position;
    p.y += mod(uTime * (0.04 + aSeed * 0.05) + aSeed * 3.0, 2.4);
    p.x += sin(uTime * 0.3 + aSeed * 12.0) * 0.12;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (0.8 + aSeed * 1.8) * uPixel / -mv.z;
    vA = (0.08 + 0.22 * aSeed) * smoothstep(0.0, 0.4, p.y) * (1.0 - smoothstep(1.8, 2.4, p.y));
    gl_Position = projectionMatrix * mv;
  }
`
export const dustFragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(uColor, vA * smoothstep(0.5, 0.0, d));
  }
`
