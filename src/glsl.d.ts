// Lets TypeScript resolve the pack's shader imports outside Vite (Next.js, webpack).
declare module '*.glsl?raw' {
  const source: string;
  export default source;
}
