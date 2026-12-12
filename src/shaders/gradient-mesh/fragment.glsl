// gradient-mesh: domain-warped simplex noise blending the editorial palette.
// Cost: fbm2 (2 octaves) x4 for the warp + fbm3 (3 octaves) x1 for the final field
// = 11 simplex evaluations per pixel. The warp fields are low-frequency, so a third
// octave there is invisible; only the final field gets one for a little grain of detail.

float fbm2(vec2 p) {
  return snoise(p) * 0.6 + snoise(p * 2.0 + 7.3) * 0.4;
}

float fbm3(vec2 p) {
  return snoise(p) * 0.5 + snoise(p * 2.0 + 7.3) * 0.3 + snoise(p * 4.0 + 3.1) * 0.2;
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0) * 1.3;
  if (uPointer.x >= 0.0) p += (uPointer - 0.5) * 0.12; // gentle parallax when reactive

  float t = uTime * 0.045; // very slow: one full drift takes minutes

  vec2 q = vec2(fbm2(p + t), fbm2(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(
    fbm2(p + 2.0 * q + vec2(1.7, 9.2) + 0.6 * t),
    fbm2(p + 2.0 * q + vec2(8.3, 2.8) - 0.5 * t)
  );
  float f = fbm3(p + 2.0 * r);

  // Palette (sRGB, written straight to the framebuffer).
  vec3 paper  = vec3(0.957, 0.945, 0.918); // #f4f1ea
  vec3 peach  = vec3(0.969, 0.776, 0.690); // soft tint
  vec3 lilac  = vec3(0.851, 0.839, 0.902); // soft tint
  vec3 accent = vec3(1.000, 0.302, 0.102); // #ff4d1a
  vec3 ink    = vec3(0.067, 0.067, 0.067); // #111

  vec3 col = mix(paper, peach, smoothstep(-0.35, 0.65, f));
  col = mix(col, lilac, smoothstep(0.05, 0.85, length(q)));
  col = mix(col, accent, smoothstep(0.45, 0.95, r.x * 0.5 + 0.5) * 0.5); // accent stays a glow, not a flood
  col = mix(col, ink, smoothstep(0.85, 1.2, length(r)) * 0.08);          // faintest depth in the folds

  // +-0.5/255 dither hides banding in these low-contrast gradients.
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
