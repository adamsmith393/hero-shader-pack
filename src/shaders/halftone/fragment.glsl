// halftone: print-style dot screen. Ink dots on a screen rotated 18 degrees, dot radius
// following a slow noise field sampled at each dot's centre (so every dot is a clean
// circle). A second, coarser accent screen at 71 degrees at low coverage gives a
// two-colour print feel. Cost: 2 simplex evaluations per pixel (one per screen), single
// octave. Rotation angles are compile-time constants, so there is no runtime trig; no loops.

vec2 rotate2(vec2 p, float a) {
  float c = cos(a), s = sin(a);
  return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  float cell = clamp(uResolution.y / 64.0, 9.0, 20.0); // screen pitch in buffer pixels
  float t = uTime * 0.05;
  float px = 1.0; // anti-alias half-width in pixels

  // Ink screen.
  float a1 = radians(18.0);
  vec2 g1 = rotate2(frag, -a1) / cell;
  vec2 c1 = (floor(g1) + 0.5) * cell;               // dot centre, rotated space
  vec2 w1 = rotate2(c1, a1);                        // same centre, buffer pixels
  float n1 = snoise(w1 / (uResolution.y * 0.7) + vec2(t, -t * 0.6));
  float cover1 = smoothstep(-0.55, 0.85, n1) * 0.9 + 0.04;

  // Accent screen: coarser, different angle, low coverage.
  float cell2 = cell * 1.7;
  float a2 = radians(71.0);
  vec2 g2 = rotate2(frag, -a2) / cell2;
  vec2 c2 = (floor(g2) + 0.5) * cell2;
  vec2 w2 = rotate2(c2, a2);
  float n2 = snoise(w2 / (uResolution.y * 0.9) + vec2(19.4 - t * 0.8, 6.1 + t));
  float cover2 = smoothstep(0.15, 0.95, n2) * 0.45;

  if (uPointer.x >= 0.0) { // reactive: dots swell near the pointer
    vec2 pp = uPointer * uResolution;
    vec2 d1 = w1 - pp;
    vec2 d2 = w2 - pp;
    float r2 = uResolution.y * uResolution.y * 0.045;
    cover1 = min(cover1 + 0.6 * exp(-dot(d1, d1) / r2), 1.0);
    cover2 = min(cover2 + 0.25 * exp(-dot(d2, d2) / r2), 0.8);
  }

  // Radius from area coverage; 0.5 * cell is the largest dot that stays inside its cell.
  float r1 = 0.5 * cell * sqrt(cover1);
  float r2d = 0.5 * cell2 * sqrt(cover2);
  float d1l = length((g1 - floor(g1) - 0.5) * cell);
  float d2l = length((g2 - floor(g2) - 0.5) * cell2);
  float m1 = 1.0 - smoothstep(r1 - px, r1 + px, d1l);
  float m2 = 1.0 - smoothstep(r2d - px, r2d + px, d2l);

  vec3 paper  = vec3(0.957, 0.945, 0.918); // #f4f1ea
  vec3 ink    = vec3(0.067, 0.067, 0.067); // #111
  vec3 accent = vec3(1.000, 0.302, 0.102); // #ff4d1a

  vec3 col = mix(paper, accent, m2 * step(0.02, cover2));
  col = mix(col, ink, m1 * step(0.02, cover1));
  gl_FragColor = vec4(col, 1.0);
}
