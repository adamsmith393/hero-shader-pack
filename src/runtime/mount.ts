import {
  BufferGeometry,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  type IUniform,
  type WebGLRenderer,
} from 'three';
import vertex from './fullscreen.vert.glsl?raw';
import prelude from './prelude.glsl?raw';
import { createRenderer, SlowStartDetector, watchReducedMotion } from './fallback';
import { createPoster } from './poster';
import type { HeroHandle, HeroShader, HeroState, MountOptions } from '../types';

const FADE_MS = 600;
const MAX_DT = 0.1; // clamp so a long stall does not teleport the animation

function cloneUniforms(src: Record<string, IUniform> = {}): Record<string, IUniform> {
  const out: Record<string, IUniform> = {};
  for (const [k, u] of Object.entries(src)) {
    const v = u.value as { clone?: () => unknown };
    out[k] = { value: typeof v?.clone === 'function' ? v.clone() : u.value };
  }
  return out;
}

export function mountHero(el: HTMLElement, shader: HeroShader, opts: MountOptions = {}): HeroHandle {
  const { dprCap = 1.5, poster: posterUrl, reactive = false, debugForce } = opts;

  // Layer stack: [poster][canvas], behind the hero's own content (z-index -1 inside
  // an isolated stacking context, so the caller's markup needs no extra CSS).
  const prevPosition = el.style.position;
  const prevIsolation = el.style.isolation;
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.style.isolation = 'isolate';

  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none';
  const poster = createPoster(shader, dprCap, posterUrl);
  layer.appendChild(poster.el);
  const canvas = document.createElement('canvas');
  canvas.style.cssText = `position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity ${FADE_MS}ms ease`;
  layer.appendChild(canvas);
  el.prepend(layer);

  let state: HeroState | null = null;
  let destroyed = false;
  let raf = 0;
  let visible = true;
  let lastTs = 0;
  let time = 0;
  let renderer: WebGLRenderer | null = null;
  let glTimer = 0;
  let geometry: BufferGeometry | null = null;
  let material: ShaderMaterial | null = null;
  let io: IntersectionObserver | null = null;
  let ro: ResizeObserver | null = null;
  const detector = new SlowStartDetector(debugForce);
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pointerTarget = new Vector2(-1, -1);
  const pointer = new Vector2(-1, -1);

  const setState = (next: HeroState) => {
    state = next;
    el.dataset.heroState = next;
    if (next !== 'running') poster.show();
  };

  function releaseGL() {
    window.clearTimeout(glTimer);
    geometry?.dispose();
    material?.dispose();
    renderer?.dispose();
    renderer?.forceContextLoss();
    geometry = material = renderer = null;
  }

  /** Stop the loop and fade to the poster; GL resources are freed after the fade. */
  function toPoster(reason: Exclude<HeroState, 'running'>) {
    if (state === reason) return;
    setState(reason);
    cancelAnimationFrame(raf);
    raf = 0;
    canvas.style.opacity = '0';
    glTimer = window.setTimeout(releaseGL, FADE_MS + 50);
  }

  const shouldRun = () => state === 'running' && visible && !document.hidden;

  function frame(ts: number) {
    raf = 0;
    if (!renderer || !material || !shouldRun()) return;
    const deltaMs = lastTs ? ts - lastTs : 0;
    lastTs = ts;
    const dt = Math.min(deltaMs / 1000, MAX_DT);
    time += dt;
    material.uniforms.uTime!.value = time;
    if (reactive && pointerTarget.x >= 0) {
      if (pointer.x < 0) pointer.copy(pointerTarget);
      pointer.lerp(pointerTarget, 1 - Math.exp(-dt * 6)); // frame-rate independent smoothing
      (material.uniforms.uPointer!.value as Vector2).copy(pointer);
    }
    renderer.render(scene, camera);
    if (canvas.style.opacity === '0') canvas.style.opacity = '1'; // first frame is drawn: reveal
    if (deltaMs > 0 && detector.push(deltaMs) === true) {
      toPoster('poster-slow');
      return;
    }
    schedule();
  }

  function schedule() {
    if (!raf && shouldRun()) raf = requestAnimationFrame(frame);
  }

  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
    lastTs = 0; // the gap while paused must not count as a frame time
  }

  function sync() {
    if (shouldRun()) schedule();
    else pause();
  }

  // --- Rung 1: reduced motion -------------------------------------------------
  const motion = watchReducedMotion(debugForce, (reduced) => {
    if (reduced) toPoster('poster-reduced-motion');
  });

  const onVisibility = () => sync();
  const onPointer = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    pointerTarget.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
  };
  const onContextLost = (e: Event) => {
    e.preventDefault();
    if (state === 'running') toPoster('poster-no-webgl'); // our own releaseGL() also lands here
  };

  if (motion.reduced) {
    setState('poster-reduced-motion');
  } else {
    // --- Rung 2: WebGL -------------------------------------------------------
    renderer = createRenderer(canvas, debugForce);
    if (!renderer) {
      setState('poster-no-webgl');
    } else {
      setState('running');
      geometry = new PlaneGeometry(2, 2);
      material = new ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: `${prelude}\n${shader.fragment}`,
        uniforms: {
          uTime: { value: 0 },
          uResolution: { value: new Vector2(1, 1) },
          uPointer: { value: new Vector2(-1, -1) },
          ...cloneUniforms(shader.uniforms),
        },
        depthTest: false,
        depthWrite: false,
      });
      scene.add(new Mesh(geometry, material));

      const resize = () => {
        if (!renderer || !material) return;
        const w = Math.max(1, el.clientWidth);
        const h = Math.max(1, el.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
        renderer.setSize(w, h, false); // CSS sizes the canvas; false keeps our inline style
        const buf = renderer.getDrawingBufferSize(new Vector2());
        (material.uniforms.uResolution!.value as Vector2).copy(buf);
        if (shouldRun()) renderer.render(scene, camera); // avoid a blank flash while resizing
      };
      ro = new ResizeObserver(resize);
      ro.observe(el);
      resize();

      // --- Rung 3 runs inside frame() via the SlowStartDetector ---------------
      io = new IntersectionObserver((entries) => {
        visible = entries[entries.length - 1]?.isIntersecting ?? true;
        sync();
      });
      io.observe(el);
      document.addEventListener('visibilitychange', onVisibility);
      canvas.addEventListener('webglcontextlost', onContextLost);
      if (reactive) el.addEventListener('pointermove', onPointer, { passive: true });
      schedule();
    }
  }

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelAnimationFrame(raf);
      motion.dispose();
      io?.disconnect();
      ro?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      el.removeEventListener('pointermove', onPointer);
      releaseGL();
      poster.dispose();
      layer.remove();
      delete el.dataset.heroState;
      el.style.position = prevPosition;
      el.style.isolation = prevIsolation;
    },
  };
}
