// aurora: soft horizontal ribbons of light on paper. Four layered sine bands (peach,
// lilac, peach, and one thin accent), each warped by shared low-frequency noise and
// given a gaussian falloff, so there are no hard edges. Cost: 2 simplex evaluations per
// pixel (a shared vertical warp and a shared width modulation), single octave each;
// 4 sin + 4 exp for the four bands; no loops.

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

// Light contribution of one ribbon: centre line y0, undulation amp, speed, width.
float band(vec2 p, float y0, float amp, float freq, float phase, float width, float warp) {
  float y = y0 + sin(p.x * freq + phase) * amp + warp;
  float d = (p.y - y) / width;
  return exp(-d * d);
}

void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = vec2(vUv.x * aspect, vUv.y);
  float t = uTime * 0.06;

  float w1 = snoise(vec2(p.x * 0.55 + t, t * 0.7));        // slow vertical warp
  float w2 = snoise(vec2(p.x * 0.4 - t * 0.8 + 7.7, 3.1)); // slow width breathing
  float warp = w1 * 0.12;
  float breathe = 1.0 + w2 * 0.25;

  float lean = 0.0;
  if (uPointer.x >= 0.0) { // reactive: ribbons lean subtly toward the pointer
    // d*d, not pow(d, 2.0): GLSL pow() is undefined for a negative base (NaN on some GPUs).
    float dx = (p.x - uPointer.x * aspect) / (0.45 * aspect);
    float near = exp(-dx * dx);
    lean = (uPointer.y - 0.5) * 0.12 * near;
  }

  float b1 = band(p, 0.62 + lean, 0.07, 2.1, t * 3.0,       0.17 * breathe, warp);
  float b2 = band(p, 0.45 + lean, 0.09, 1.6, t * 2.2 + 2.0, 0.21 * breathe, warp * 1.3);
  float b3 = band(p, 0.30 + lean, 0.06, 2.7, t * 3.6 + 4.0, 0.14 * breathe, warp * 0.8);
  float b4 = band(p, 0.54 + lean, 0.08, 1.9, t * 2.6 + 1.0, 0.018,          warp * 1.1); // thin accent line

  vec3 paper  = vec3(0.957, 0.945, 0.918); // #f4f1ea
  vec3 peach  = vec3(0.969, 0.776, 0.690);
  vec3 lilac  = vec3(0.851, 0.839, 0.902);
  vec3 accent = vec3(1.000, 0.302, 0.102); // #ff4d1a

  vec3 col = paper;
  col = mix(col, lilac, b2 * 0.85);
  col = mix(col, peach, b1 * 0.8);
  col = mix(col, peach, b3 * 0.55);
  col = mix(col, accent, b4 * 0.35 * (0.5 + 0.5 * b2)); // accent stays a hairline, not a flood

  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0; // hides banding in soft falloffs
  gl_FragColor = vec4(col, 1.0);
}
