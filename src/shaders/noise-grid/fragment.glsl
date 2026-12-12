// noise-grid: a fine dot-and-line grid whose sample position is pushed around by
// animated simplex noise. Two simplex evaluations per pixel (displacement x/y) plus
// one reused for dot size, a single octave each: the look is the grid, not the noise.

void main() {
  vec2 frag = gl_FragCoord.xy;
  float cell = clamp(uResolution.y / 36.0, 14.0, 44.0); // grid pitch in buffer pixels
  float t = uTime * 0.12;

  vec2 np = frag / (cell * 10.0);
  float n  = snoise(np + vec2(0.0, t));
  float n2 = snoise(np + vec2(31.7, -t * 0.8));

  vec2 q = frag + vec2(n, n2) * cell * 1.4;

  if (uPointer.x >= 0.0) { // reactive: the grid bulges away from the pointer
    vec2 away = frag - uPointer * uResolution;
    q += normalize(away + 0.001) * cell * 2.0 * exp(-dot(away, away) / (cell * cell * 90.0));
  }

  vec2 g = q / cell;
  float px = 1.0;                                    // anti-alias width in pixels
  vec2 toLine = abs(fract(g + 0.5) - 0.5) * cell;    // distance to nearest grid line
  float line = 1.0 - smoothstep(0.35, 0.35 + px, min(toLine.x, toLine.y));

  float toDot = length(fract(g + 0.5) - 0.5) * cell; // distance to nearest intersection
  float radius = cell * (0.05 + 0.13 * smoothstep(-0.2, 0.9, n));
  float dotMask = 1.0 - smoothstep(radius - px, radius + px, toDot);

  vec3 paper  = vec3(0.957, 0.945, 0.918);
  vec3 ink    = vec3(0.067, 0.067, 0.067);
  vec3 accent = vec3(1.000, 0.302, 0.102);

  // Accent only on the rare dots in the strongest noise crests.
  vec3 dotCol = mix(ink, accent, smoothstep(0.62, 0.72, n));

  vec3 col = mix(paper, ink, line * 0.14);
  col = mix(col, dotCol, dotMask);
  gl_FragColor = vec4(col, 1.0);
}
