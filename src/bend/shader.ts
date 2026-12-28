// The symbol as a lit relief. The lanes are bands of equal distance from a rounded corner, so one
// function, bendR(), describes the whole object. Lengths are in symbol units, y points down.
export const vertex = /* glsl */ `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }
`;

export const fragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;      // canvas in css pixels
uniform vec2 uCenter;   // centre of the turn in css pixels
uniform float uUnit;    // css pixels per unit
uniform float uTime;
uniform vec2 uMouse;    // -0.5 to 0.5, lagged
uniform float uRise;    // 0 flat, 1 full height
uniform float uFront;   // where the light is along the lanes
uniform float uLight;   // strength of the light
uniform vec3 uFrom;     // corner colour ahead of the light
uniform vec3 uTo;       // corner colour behind it
uniform vec3 uGround;
uniform vec3 uLane;
uniform float uDpr;

const float LANE_H = 5.2;
const float CORNER_H = 8.0;

float bendR(vec2 p) { return length(max(p, 0.0)) + min(max(p.x, p.y), 0.0); }

// Distance along the lanes: 0 where the turn begins, negative to the left, growing upwards.
float bendS(vec2 p) {
  const float RS = 48.0;
  if (p.x < 0.0 && p.y > 0.0) return p.x;
  if (p.y < 0.0) return RS * 1.5708 - p.y;
  return RS * atan(p.x, max(p.y, 0.0001));
}

float rbox(vec2 q, vec2 b, float r) {
  vec2 d = abs(q) - b + r;
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - r;
}

float map(vec3 p) {
  float R = bendR(p.xy);
  float h = LANE_H * uRise + 0.02;
  float hc = CORNER_H * uRise + 0.02;
  float d = rbox(vec2(R - 24.36, p.z), vec2(9.28, h), min(1.5, h));
  d = min(d, rbox(vec2(R - 51.04, p.z), vec2(9.28, h), min(1.5, h)));
  d = min(d, rbox(vec2(R - 368.44, p.z), vec2(300.0, hc), min(1.8, hc)));
  return min(d, p.z);
}

vec3 normalAt(vec3 p) {
  const vec2 e = vec2(0.06, -0.06);
  return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
}

float shadow(vec3 p, vec3 l, float far) {
  float res = 1.0;
  float t = 0.35;
  for (int i = 0; i < 16; i++) {
    vec3 q = p + l * t;
    if (q.z > 9.0 || t > far) break;
    float d = map(q);
    res = min(res, 7.0 * d / t);
    if (res < 0.01) break;
    t += clamp(d, 0.35, 5.0);
  }
  return smoothstep(0.0, 1.0, clamp(res, 0.0, 1.0));
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float lines(float x) {
  float i = floor(x), f = fract(x);
  return mix(hash(vec2(i, 3.0)), hash(vec2(i + 1.0, 3.0)), smoothstep(0.0, 1.0, f));
}
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }

vec3 render(vec2 px) {
  vec2 g = (px - uCenter) / uUnit;           // hit point on the ground plane
  vec2 mid = (uRes * 0.5 - uCenter) / uUnit;

  // Looking straight down from far away. The pointer moves the eye, the ground stays put.
  vec3 eye = vec3(mid + uMouse * vec2(150.0, 110.0) + vec2(sin(uTime * 0.21), cos(uTime * 0.17)) * 9.0, 430.0);
  vec3 rd = normalize(vec3(g, 0.0) - eye);
  float t = (CORNER_H * uRise + 0.1 - eye.z) / rd.z;
  vec3 p = eye + rd * t;

  float R0 = bendR(g);
  bool open = R0 < 15.08 - 6.0;              // inside the curve there is only ground
  if (!open) {
    for (int i = 0; i < 30; i++) {
      float d = map(p);
      if (d < 0.012 || p.z < 0.004) break;
      p += rd * d;
    }
  } else {
    p = vec3(g, 0.0);
  }

  float R = bendR(p.xy);
  float S = bendS(p.xy);
  vec3 n = open ? vec3(0.0, 0.0, 1.0) : normalAt(p);
  vec2 grad = normalize(vec2(bendR(p.xy + vec2(0.1, 0.0)) - bendR(p.xy - vec2(0.1, 0.0)), bendR(p.xy + vec2(0.0, 0.1)) - bendR(p.xy - vec2(0.0, 0.1))) + 1e-5);
  vec3 tan3 = vec3(-grad.y, grad.x, 0.0);

  bool corner = R > 66.0 && p.z > 0.05;
  bool lane = !corner && p.z > 0.05;
  bool ground = !corner && !lane;

  // One key light above the inside of the curve. It drifts, and leans toward the pointer.
  vec3 lp = vec3(-38.0 + uMouse.x * 120.0 + sin(uTime * 0.16) * 26.0, -52.0 + uMouse.y * 90.0 + cos(uTime * 0.13) * 18.0, 92.0);
  vec3 L = lp - p;
  float dist = length(L);
  L /= dist;
  vec3 V = -rd;
  vec3 H = normalize(L + V);
  float ndl = max(dot(n, L), 0.0);
  float sh = open ? 1.0 : shadow(p + n * 0.05, L, dist);
  float fall = 1.0 / (1.0 + dist * dist * 0.000022);

  // Metal turned on a lathe: fine rings along the lane, and a sheen that fans out round the turn.
  float dpu = uUnit * uDpr;
  float rings = lines(R * min(9.0, dpu * 0.26)) * 0.6 + lines(R * min(23.0, dpu * 0.46)) * 0.4;
  float th = dot(normalize(tan3 - n * dot(tan3, n)), H);
  float fan = pow(sqrt(max(1.0 - th * th, 0.0)), 46.0);
  float tight = pow(sqrt(max(1.0 - th * th, 0.0)), 340.0);
  float edge = pow(max(dot(n, H), 0.0), 60.0);

  // The light that runs through the channels. It has a sharp head and a long tail.
  float behind = uFront - S;
  float head = behind > 0.0 ? exp(-behind / 26.0) : exp(-behind * behind / 10.0);
  float halo = behind > 0.0 ? exp(-behind / 34.0) : exp(behind / 7.0);
  float ch = min(abs(R - 37.7), abs(R - 64.38));
  float glow = (head * exp(-ch * ch / 9.0) + halo * 0.13 * exp(-ch / 6.5)) * uLight * (ground ? 1.0 : 0.62);

  vec3 cornerCol = lin(mix(uFrom, uTo, smoothstep(-3.0, 5.0, behind)));
  vec3 col;
  if (corner) {
    float face = smoothstep(0.75, 1.0, n.z);
    vec3 a = cornerCol;
    col = a * mix(0.16 + 0.5 * ndl * sh, 0.9 + 0.16 * sh * ndl * fall, face);
    col += a * fan * sh * 0.16 * (0.7 + 0.6 * rings);
    col += (a * 0.6 + 0.4) * edge * sh * (1.0 - face) * 0.55;
  } else if (lane) {
    vec3 a = lin(uLane);
    col = a * (0.42 + 0.78 * ndl * sh * fall);
    col += vec3(0.50, 0.57, 0.74) * fan * sh * fall * (0.035 + 0.075 * rings) * smoothstep(0.2, 1.0, n.z);
    col += vec3(0.70, 0.78, 1.0) * tight * sh * fall * 0.10 * (0.4 + rings);
    col += vec3(0.62, 0.70, 0.95) * edge * sh * (1.0 - smoothstep(0.86, 1.0, n.z)) * 0.55;
  } else {
    // Ground keeps the page colour exactly where nothing is near it, so the edges never show.
    float near = smoothstep(9.0, 15.0, R);
    col = lin(uGround) * mix(1.0, 0.45 + 0.55 * sh, near);
  }
  vec3 lightCol = mix(lin(uTo), vec3(1.0), 0.22);
  col += lightCol * glow * (ground ? 1.5 : 0.55);
  // The side walls of the channels catch it too.
  col += lightCol * head * uLight * (1.0 - smoothstep(0.5, 0.95, n.z)) * 0.8;

  return pow(max(col, 0.0), vec3(1.0 / 2.2));
}

void main() {
  vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uRes;
  float R = bendR((px - uCenter) / uUnit);
  // Only the edges need more than one sample.
  float e = min(min(abs(R - 15.08), abs(R - 33.64)), min(min(abs(R - 41.76), abs(R - 60.32)), abs(R - 68.6)));
  vec3 col;
  if (e < 1.9) {
    float d = 0.25 / uDpr;
    col = 0.25 * (render(px + vec2(d * 0.5, -d * 1.5)) + render(px + vec2(d * 1.5, d * 0.5)) + render(px + vec2(-d * 0.5, d * 1.5)) + render(px + vec2(-d * 1.5, -d * 0.5)));
  } else {
    col = render(px);
  }
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 160.0;
  gl_FragColor = vec4(col, 1.0);
}
`;
