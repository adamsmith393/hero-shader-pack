// GPU cost per shader. Usage: npm run measure [-- gradient-mesh aurora ...]  (builds first; serves dist/ itself)
// Headless Chrome on the real GPU. For each viewport: load the demo, wait out warm-up and the slow-start
// detector, confirm data-hero-state="running", then record requestAnimationFrame intervals for 5 s.
// Dropped = an interval over 25 ms (a missed 60 Hz refresh). 3 runs per shader per viewport, median reported.
import { readdirSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import { preview } from 'vite';

const RUNS = 3;
const VIEWPORTS = [
  { label: '1440×900 @2x', width: 1440, height: 900, deviceScaleFactor: 2 },
  { label: '2560×1440 @2x', width: 2560, height: 1440, deviceScaleFactor: 2 },
];
const server = await preview({ preview: { port: 5194, strictPort: true } });
const BASE = 'http://localhost:5194';
const SHADERS = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync('demos', { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
});
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

for (const name of SHADERS) {
  for (const vp of VIEWPORTS) {
    const runs = [];
    for (let r = 0; r < RUNS; r++) {
      const page = await browser.newPage();
      await page.setViewport(vp);
      await page.goto(`${BASE}/demos/${name}/`, { waitUntil: 'networkidle0' });
      await new Promise((res) => setTimeout(res, 2500)); // compile + 32-frame slow-start sample
      const out = await page.evaluate(async () => {
        const hero = document.querySelector('[data-hero-state]');
        const canvas = hero?.querySelector('canvas');
        const deltas = [];
        let last = performance.now();
        const end = last + 5000;
        await new Promise((done) => {
          const step = (now) => { deltas.push(now - last); last = now; now < end ? requestAnimationFrame(step) : done(); };
          requestAnimationFrame(step);
        });
        return {
          state: hero?.getAttribute('data-hero-state'),
          buffer: canvas ? `${canvas.width}×${canvas.height}` : '-',
          deltas: deltas.slice(1),
        };
      });
      await page.close();
      const d = out.deltas;
      runs.push({ state: out.state, buffer: out.buffer, dropped: (100 * d.filter((x) => x > 25).length) / d.length,
        p95: [...d].sort((a, b) => a - b)[Math.floor(d.length * 0.95)], longest: Math.max(...d) });
    }
    const states = [...new Set(runs.map((x) => x.state))].join('/');
    console.log(JSON.stringify({ shader: name, viewport: vp.label, buffer: runs[0].buffer, state: states,
      droppedPct: +median(runs.map((x) => x.dropped)).toFixed(1), p95Ms: +median(runs.map((x) => x.p95)).toFixed(1),
      longestMs: +median(runs.map((x) => x.longest)).toFixed(1) }));
  }
}
await browser.close();
await server.close();
