// One fragment shader draws every step of the breakdown; u_stage picks how far
// down the After Effects stack it goes. Positions are in "aspect space": y runs
// 0..1 up the canvas and x is scaled by width / height, so circles stay round.

export const VERTEX = `#version 300 es
in vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

export const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 u_res;
uniform float u_time;
uniform int u_stage;
uniform vec2 u_ripple;   // ripple centre in uv, y up
uniform float u_wave;    // Caustics wave height
uniform float u_ior;     // Caustics refractive index
uniform sampler2D u_text;

out vec4 o;

const int GRADIENT = 0;
const int TWIST = 1;
const int TEXT = 2;
const int RING = 3;
const int REFRACT = 4;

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
  for (int i = 0; i < 4; i++) {
    s += a * noise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return s;
}

vec2 aspect() { return vec2(u_res.x / u_res.y, 1.0); }

// 4-Color Gradient: each colour weighs in by inverse distance to its point.
// The points drift slowly so the field never sits still.
vec3 gradient(vec2 q) {
  vec2 points[4] = vec2[4](
    vec2(0.28, 0.69), vec2(0.34, 0.11), vec2(0.94, 0.87), vec2(0.62, 0.31));
  vec3 colors[4] = vec3[4](
    vec3(0.725, 0.827, 0.984), vec3(0.902, 0.871, 0.980),
    vec3(0.969, 0.973, 0.965), vec3(0.651, 0.796, 0.949));
  vec3 sum = vec3(0);
  float weights = 0.0;
  for (int i = 0; i < 4; i++) {
    float k = float(i);
    vec2 p = points[i] * aspect()
      + 0.08 * vec2(sin(u_time * 0.21 + k * 1.7), cos(u_time * 0.17 + k * 2.3));
    float w = 1.0 / pow(max(distance(q, p), 1e-3), 2.2);
    sum += colors[i] * w;
    weights += w;
  }
  return sum / weights;
}

// Turbulent Displace: noise warped by noise, so the offsets curl into swirls
// instead of shifting the field sideways. Evolution is the time term.
vec2 twist(vec2 q) {
  vec2 p = q * 1.6;
  float t = u_time * 0.05;
  vec2 a = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3 - t)));
  vec2 b = vec2(fbm(p + 3.5 * a + vec2(1.7, 9.2) + t),
                fbm(p + 3.5 * a + vec2(8.3, 2.8) - t));
  return q + 0.85 * (b - 0.5);
}

vec3 backdrop(vec2 uv) {
  vec2 q = uv * aspect();
  return gradient(u_stage >= TWIST ? twist(q) : q);
}

float ink(vec2 uv) {
  return u_stage >= TEXT ? texture(u_text, uv).a : 0.0;
}

vec3 composite(vec2 uv) {
  return mix(backdrop(uv), vec3(0.18, 0.23, 0.31), ink(uv));
}

// The ring comp: a soft ring around the caret, with a fainter one outside it,
// its edge roughened by a little turbulence.
float height(vec2 uv) {
  vec2 q = (uv - u_ripple) * aspect();
  q += 0.03 * (vec2(noise(q * 9.0 + u_time * 0.6),
                    noise(q * 9.0 + 3.1 - u_time * 0.5)) - 0.5);
  float d = length(q);
  float r = 0.14 + 0.03 * sin(u_time * 1.3);
  float inner = exp(-pow((d - r) / 0.055, 2.0));
  float outer = 0.45 * exp(-pow((d - r * 2.1) / 0.08, 2.0));
  return inner + outer;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec3 col;
  if (u_stage < RING) {
    col = composite(uv);
  } else if (u_stage == RING) {
    col = mix(vec3(height(uv)) * 0.9, vec3(1), ink(uv));
  } else {
    // The surface slope bends each ray; a denser liquid bends it further.
    vec2 e = vec2(1.5 / u_res.y, 0);
    vec2 slope = vec2(height(uv + e.xy / aspect()) - height(uv - e.xy / aspect()),
                      height(uv + e.yx) - height(uv - e.yx)) / (2.0 * e.x);
    vec2 bend = -slope * u_wave * (1.0 - 1.0 / u_ior) * 0.02;
    col = composite(uv + bend / aspect());
    if (u_stage > REFRACT) {
      vec3 n = normalize(vec3(-slope * u_wave * 0.06, 1.0));
      vec3 light = normalize(vec3(-0.5, 0.6, 0.65));
      float diffuse = max(dot(n, light), 0.0) / light.z;
      float spec = pow(max(reflect(-light, n).z, 0.0), 60.0);
      col = col * (0.73 + 0.27 * diffuse) + 0.5 * spec;
    }
  }
  // Dither: the pale gradient bands visibly in 8 bits without it.
  col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  o = vec4(col, 1.0);
}
`;
