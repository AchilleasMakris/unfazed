// The five card backgrounds. Lengths are in card heights, so a picture keeps its shape in every card
// size. At time 0 nothing has moved yet; from there things sway a little, without an exact repeat.
const rgb = (hex: string) =>
  `vec3(${[1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(4)).join(', ')})`;

export const vertex = `
attribute vec2 corner;
varying vec2 at;
void main() {
  at = corner * 0.5 + 0.5;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

const start = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 at;
uniform float aspect;
uniform float time;

float sway(float rate) { return 0.5 * (sin(time * rate) + sin(time * rate * 1.618)); }
// A slow bending of the picture that is not there at time 0.
vec2 drift(vec2 p, float bends, float rate) { return sin(p.yx * bends + time * vec2(rate, -rate * 0.8)) - sin(p.yx * bends); }
vec2 turn(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x + s * p.y, c * p.y - s * p.x); }

// 1 in the middle of an oval, 0 at its edge, less outside. size: half width and half height.
float oval(vec2 p, vec2 centre, float angle, vec2 size) { return 1.0 - length(turn(p - centre, angle) / size); }

// The edge of a glass rod bends light far more than its middle. t: 0 in the middle, 1 at the edge.
float bend(float t) { return 1.0 - sqrt(max(0.0, 1.0 - t * t)); }
`;

// Light dots hide the steps between two close colours.
const end = `
void main() {
  vec2 p = vec2((at.x - 0.5) * aspect, at.y);
  float dots = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  gl_FragColor = vec4(card(p) + dots / 255.0, 1.0);
}`;

// One very big arc over a soft white light.
const discover = `
vec3 light(vec2 p) {
  p += 0.03 * drift(p, 6.0, 0.19) + 0.02 * vec2(sin(p.y * 9.0), sin(p.x * 8.0));
  float wide = oval(p, vec2(-0.11 + 0.05 * sway(0.13), 0.475 + 0.03 * sway(0.17)), 0.62 + 0.1 * sway(0.11), vec2(0.43, 0.24)) - 1.4 * min(0.0, p.x + 0.2);
  float core = oval(p, vec2(-0.31 + 0.05 * sway(0.15), 0.45 + 0.04 * sway(0.12)), 0.58 + 0.12 * sway(0.1), vec2(0.37, 0.17));
  vec3 c = mix(${rgb('#3452C7')}, ${rgb('#6E8BF7')}, smoothstep(-0.12, 0.45, wide));
  c = mix(c, ${rgb('#A9BCFF')}, smoothstep(-0.1, 0.5, core));
  return mix(c, ${rgb('#D5DEFF')}, smoothstep(0.25, 0.85, core));
}
vec3 card(vec2 p) {
  vec3 c = vec3(light(p).rg, light(mix(p, vec2(-0.3, 0.45), 0.06)).b);
  float outside = smoothstep(0.8755, 0.8785, length(p));
  if (outside == 0.0) return c;
  // Outside the arc the same light shows again, larger and split into its colours.
  p = p * vec2(0.60, 0.48) - vec2(0.06, 0.0);
  return mix(c, vec3(light(p * 0.96).r, light(p).g, light(p * 1.05).b), outside);
}`;

// Many thin rings around the middle of the bottom edge.
const research = `
vec3 light(vec2 p, float ring, float glow) {
  // At a ring the picture jumps towards the middle. The lower rings also show a light and a dark line.
  glow *= 1.15 * max(0.0, oval(p, vec2(0.18, 0.0), 2.05, vec2(0.92, 0.38)));
  glow *= 1.0 - smoothstep(-0.35, 0.4, oval(p, vec2(0.33, 0.60), -0.6, vec2(0.42, 0.30)));
  float dark = smoothstep(-0.1, 0.15, p.x + 0.12 - 0.5 * length(p));
  p *= 1.0 - 0.75 * ring;
  p += 0.03 * drift(p, 5.0, 0.21) + 0.02 * vec2(sin(p.y * 9.0), sin(p.x * 8.0));
  float deep = oval(p, vec2(0.31 - 0.04 * sway(0.12), 0.53 + 0.04 * sway(0.15)), -0.6, vec2(0.42, 0.34));
  vec3 rim = mix(${rgb('#D5DEFF')}, ${rgb('#A9BCFF')}, smoothstep(-0.3, 0.2, p.y - p.x * 0.9 - 0.1));
  vec3 c = mix(${rgb('#8AA4FF')}, rim, smoothstep(-0.2, 0.1, deep));
  c = mix(c, ${rgb('#3452C7')}, smoothstep(-0.02, 0.4, deep));
  c = mix(c, ${rgb('#D5DEFF')}, 0.85 * smoothstep(0.04, 0.28, glow));
  return mix(c, mix(${rgb('#A9BCFF')}, ${rgb('#3452C7')}, dark), smoothstep(0.28, 0.6, glow));
}
vec3 card(vec2 p) {
  float ring = pow(bend(1.0 - abs(fract(length(p) / 0.15 + 0.5) - 0.5) * 2.0), 0.85);
  return vec3(light(p, ring * 0.9, ring * 1.06).r, light(p, ring, ring).g, light(p, ring * 1.1, ring * 0.94).b);
}`;

// Soft leaning waves of blue light on black.
const design = `
// A wave with its crest at 0. left and right: how far it reaches to each side.
float wave(float x, float left, float right) { x /= x < 0.0 ? left : right; return exp(-x * x); }
vec3 card(vec2 p) {
  p += 0.04 * drift(p, 4.0, 0.27);
  float x = p.x + 0.4167, y = 1.0 - p.y;
  float crest = 0.001 + 0.464 * y - 0.208 * y * y + 0.05 * sway(0.16);
  float bright = 0.82 * wave(x - crest, 0.08 + 0.08 * wave(y - 0.66, 0.25, 0.12), 0.05 + 0.09 * smoothstep(0.25, 0.6, y))
    + wave(x - 0.25 * y + 0.165 + 0.03 * sway(0.19), 0.05, 0.05) * smoothstep(0.4, 0.8, y)
    + 0.26 * wave(x + 0.28 - 1.1 * y + 0.04 * sway(0.14), 0.18, 0.05) * smoothstep(0.3, 0.55, y) * (1.0 - smoothstep(0.6, 0.85, y));
  float deep = wave(x - crest * 0.6, 0.8, 0.34 - 0.15 * smoothstep(0.5, 0.75, y))
    + 0.42 * wave(x - 0.36 - 0.42 * y - 0.5 * y * y + 0.06 * sway(0.13), 0.09, 0.08) * (1.0 - smoothstep(0.2, 0.65, y));
  vec3 c = mix(${rgb('#1E222B')}, ${rgb('#111318')}, y);
  c = mix(c, ${rgb('#3452C7')}, min(deep, 1.0));
  return mix(c, ${rgb('#8AA4FF')}, min(bright, 1.0));
}`;

// Upright glass bars. Each one pulls the picture together at its sides.
const build = `
vec3 tone(vec2 p, float pull, float side) {
  float x = p.x + side;
  float middle = 0.43 - 0.28 * x + 0.05 * sway(0.17) + 0.03 * sin(x * 5.0 + time * 0.3);
  float high = (p.y - middle) * (1.0 - pull);
  float low = (middle - p.y - 0.23 - 0.42 * x + 0.07 * sway(0.14)) * (1.0 - pull);
  float blue = max(max(smoothstep(-0.08, 0.14, high), smoothstep(-0.1, 0.16, low)), 0.28 - 0.28 * smoothstep(-0.4, 0.1, x));
  return mix(mix(${rgb('#1E222B')}, ${rgb('#8AA4FF')}, blue), ${rgb('#D5DEFF')}, max(smoothstep(0.15, 0.3, high), smoothstep(0.14, 0.34, low)));
}
vec3 card(vec2 p) {
  float bar = fract(p.x / 0.1351) - 0.5, t = abs(bar) * 2.0, pull = 0.35 * t * t + 0.38 * bend(t), side = 0.05 * bar * t * t;
  return vec3(tone(p, pull * 0.94, side).r, tone(p, pull, side).g, tone(p, pull * 1.06, side).b);
}`;

// Slow liquid: dark pools, blue in between, a thin light crest around every pool.
const launch = `
// How far a point is from the shore of a long pool from a to b; below 0 in the pool.
float pool(vec2 p, vec2 a, vec2 b, float size) {
  p -= a; b -= a;
  return length(p - b * clamp(dot(p, b) / dot(b, b), 0.0, 1.0)) - size;
}
float join(float a, float b, float soft) { float h = max(0.0, 1.0 - abs(a - b) / soft); return min(a, b) - h * h * soft * 0.25; }
vec3 card(vec2 p) {
  p += 0.05 * drift(p, 4.0, 0.22) + 0.02 * drift(p, 9.0, -0.17);
  p += 0.015 * sin(p.yx * 8.0 + vec2(1.0, 2.5));
  float shore = join(pool(p, vec2(-0.24, 1.04), vec2(-0.085, 0.45), 0.13), pool(p, vec2(-0.42, 0.515), vec2(-0.15, 0.42), 0.055), 0.15);
  shore = join(shore, pool(p, vec2(-0.43, 0.87), vec2(-0.23, 0.81), 0.04), 0.12);
  shore = join(shore, pool(p, vec2(0.23, 1.065), vec2(0.42, 0.795), 0.125), 0.04);
  shore = join(shore, pool(p, vec2(-0.48, 0.335), vec2(0.27, -0.125), 0.07), 0.04);
  // A fold that opens to the right.
  shore = join(shore, max(0.055, 0.075 + 0.9 * abs(p.y - 0.25) - 0.4 * (p.x - 0.27)), 0.05);
  vec3 c = mix(${rgb('#111318')}, ${rgb('#3452C7')}, smoothstep(-0.01, 0.045, shore));
  c = mix(c, ${rgb('#6E8BF7')}, smoothstep(0.03, 0.07, shore) - 0.75 * smoothstep(0.08, 0.15, shore));
  float crest = max(0.0, 1.0 - abs(shore - 0.075) / (shore < 0.075 ? 0.028 : 0.045));
  c = mix(c, ${rgb('#A9BCFF')}, min(1.0, crest * 1.4));
  return mix(c, ${rgb('#D5DEFF')}, crest * crest);
}`;

export const cards = [discover, research, design, build, launch].map((card) => start + card + end);
