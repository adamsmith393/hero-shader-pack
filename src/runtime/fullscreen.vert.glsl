varying vec2 vUv;

void main() {
  vUv = uv;
  // The plane is 2x2 in clip space, so no matrices are needed.
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
