// caustics: pool-floor light. The classic iterated sin/cos interference caustic
// (after Dave Hoskins' "tileable water caustic"), kept low-contrast and drawn as light
// lines on a tinted lilac/peach floor. Cost: 1 simplex evaluation per pixel (slow tint
// drift) plus 5 iterations x (3 sin + 3 cos) = 30 sin/cos, 5 length/divides; no texture reads.
// (Reactive adds 1 sin + 1 length per pixel.)

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

float caustic(vec2 p, float t) {
  vec2 i = p;
  float c = 1.0;
  const float inten = 0.005;
  for (int n = 0; n < 5; n++) {
    float tt = t * (1.0 - 3.5 / float(n + 1));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 5.0;
  c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.0);
}

void main() {
  float aspect = uResolution.x / uResolution.y;
  vec2 uv = (vUv - 0.5) * vec2(aspect, 1.0);
  vec2 p = uv * 6.0 - 250.0; // the large offset sets the line brightness; near 0 it all clips to white
  float t = uTime * 0.18 + 23.0;

  if (uPointer.x >= 0.0) { // reactive: a gentle ripple centred on the pointer
    vec2 d = uv - (uPointer - 0.5) * vec2(aspect, 1.0);
    float r = length(d);
    p += normalize(d + 0.0001) * sin(r * 22.0 - uTime * 2.2) * 0.22 * exp(-r * r / 0.06);
  }

  float c = clamp(caustic(p, t), 0.0, 1.0);

  vec3 paper  = vec3(0.957, 0.945, 0.918); // #f4f1ea
  vec3 peach  = vec3(0.969, 0.776, 0.690);
  vec3 lilac  = vec3(0.851, 0.839, 0.902);
  vec3 accent = vec3(1.000, 0.302, 0.102); // #ff4d1a

  float drift = snoise(uv * 0.8 + vec2(uTime * 0.01, 4.2));
  vec3 floorCol = mix(lilac, peach, smoothstep(-0.6, 0.9, drift) * 0.45);
  floorCol = mix(floorCol, paper, 0.18);

  vec3 col = mix(floorCol, vec3(1.0, 0.99, 0.97), c * 0.55);    // light lines, low contrast
  col = mix(col, accent, smoothstep(0.85, 1.0, c) * 0.06);      // barest warm trace on the brightest peaks

  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
