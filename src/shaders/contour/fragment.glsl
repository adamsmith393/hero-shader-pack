// contour: slow topographic lines over paper. One low-frequency elevation field
// (2 simplex octaves) is sliced into evenly spaced levels; the lines are the
// iso-bands of that field, drawn soft and low-contrast so they sit behind type.
// Cost: 2 simplex evaluations per pixel, single drift; no loops, no trig except
// the hash dither. (Reactive adds 1 exp per pixel.)

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0) * 2.2;
  float t = uTime * 0.03; // very slow: the hills barely crawl

  float f = snoise(p + vec2(t, t * 0.6)) * 0.65
          + snoise(p * 2.3 + vec2(7.3 - t * 0.7, 3.1)) * 0.35;

  if (uPointer.x >= 0.0) { // reactive: contours swell gently around the pointer
    vec2 d = (vUv - uPointer) * vec2(aspect, 1.0);
    f += 0.35 * exp(-dot(d, d) / 0.08); // d*d via dot(), not pow(): pow is undefined for a negative base
  }

  float level = f * 7.0;
  float fr = fract(level);
  float dLine = min(fr, 1.0 - fr); // 0 on a contour, 0.5 midway between contours
  float line = 1.0 - smoothstep(0.0, 0.09, dLine);

  vec3 paper  = vec3(0.957, 0.945, 0.918); // #f4f1ea
  vec3 peach  = vec3(0.969, 0.776, 0.690);
  vec3 lilac  = vec3(0.851, 0.839, 0.902);
  vec3 ink    = vec3(0.067, 0.067, 0.067); // #111
  vec3 accent = vec3(1.000, 0.302, 0.102); // #ff4d1a

  vec3 col = mix(paper, lilac, smoothstep(-0.8, 0.8, f) * 0.35);
  col = mix(col, peach, smoothstep(0.25, 0.85, f) * 0.25); // warmth gathers on the high ground only
  col = mix(col, ink, line * 0.14);
  col = mix(col, accent, line * smoothstep(0.5, 0.8, f) * 0.12); // barest trace on the highest contours

  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0; // hides banding in soft gradients
  gl_FragColor = vec4(col, 1.0);
}
