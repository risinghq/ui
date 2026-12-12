// One fragment shader draws every stage; u_stage picks how far it goes. The
// grid is anchored at the bottom-left corner, where gl_FragCoord starts.

export const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 u_res;
uniform float u_cell;     // cell size in backing-store pixels
uniform float u_time;     // drift of the generated field
uniform bool u_has;       // a source frame is bound to u_src
uniform sampler2D u_src;
uniform vec2 u_cover;     // uv scale that crops the source to cover the canvas
uniform bool u_mirror;
uniform int u_pattern;    // 0..2: Bayer 2, 4, 8; 3: noise
uniform int u_stage;
uniform float u_levels;
uniform float u_contrast;
uniform float u_exposure;
uniform vec3 u_ink;       // darkest tone, sRGB
uniform vec3 u_paper;     // lightest tone, sRGB
uniform vec3 u_light;     // pointer uv with y up, and its strength

out vec4 o;

const int TONE = 0;
const int PIXELATE = 1;
const int QUANTIZE = 2;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
             mix(hash(i + vec2(0, 1)), hash(i + 1.0), u.x), u.y);
}

float fbm(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    s += a * noise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return s;
}

// With no source the scene dithers a slow warped noise field, so it works as
// a background on its own.
float field(vec2 uv) {
  vec2 q = vec2(uv.x * u_res.x / u_res.y, uv.y) * 1.8;
  float t = u_time * 0.05;
  vec2 warp = vec2(fbm(q + t), fbm(q - t + 4.7));
  return smoothstep(0.2, 0.8, fbm(q + warp * 1.4 + vec2(t, -t)));
}

float tone(vec2 uv) {
  if (!u_has) return field(uv);
  vec2 s = (uv - 0.5) * u_cover + 0.5;
  if (u_mirror) s.x = 1.0 - s.x;
  return dot(texture(u_src, s).rgb, vec3(0.2126, 0.7152, 0.0722));
}

// The ordered-dither threshold: bit-interleave x xor y with y, lowest bits
// first, so neighbouring thresholds sit as far apart as the matrix allows.
float bayer(ivec2 p, int n) {
  int v = 0;
  for (int i = 0; i < 3; i++) {
    if (i >= n) break;
    int x = (p.x >> i) & 1;
    int y = (p.y >> i) & 1;
    v |= (((x ^ y) << 1) | y) << (2 * (n - 1 - i));
  }
  return (float(v) + 0.5) / float(1 << (2 * n));
}

float threshold(ivec2 p) {
  if (u_pattern == 3) return hash(vec2(p) * 0.618);
  return bayer(p, u_pattern + 1);
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy / u_cell);
  vec2 uv = u_stage == TONE
    ? gl_FragCoord.xy / u_res
    : (cell + 0.5) * u_cell / u_res;

  float l = (tone(uv) - 0.5) * u_contrast + 0.5 + u_exposure;
  vec2 d = (uv - u_light.xy) * vec2(u_res.x / u_res.y, 1.0);
  l = clamp(l + u_light.z * 0.6 * exp(-dot(d, d) * 14.0), 0.0, 1.0);

  float steps = max(1.0, u_levels - 1.0);
  float v = l;
  if (u_stage == QUANTIZE) v = floor(l * steps + 0.5) / steps;
  else if (u_stage > QUANTIZE)
    v = min(1.0, floor(l * steps + threshold(ivec2(cell))) / steps);
  o = vec4(mix(u_ink, u_paper, v), 1.0);
}
`;
