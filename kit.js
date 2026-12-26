// Shared tools: colours, maths, and ways to turn a drawing from shapes.js into something to play with.
import { SHAPES } from "./shapes.js";
export const T = "#43B3AF", S = "#F3E3A1", I = "#17206F", TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
export const ramp = (v, a, b) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
let seed = 11; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const dice = Array.from({ length: 6000 }, rnd);
export const sheet = (w, h = w) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d", { willReadFrequently: w <= 300 })]; };

// engraver's hatching: thin slanted lines of one colour over another
const hatches = {};
export function hatch(under, line) {
  const key = under + line; if (hatches[key]) return hatches[key];
  const [c, g] = sheet(12); g.fillStyle = under; g.fillRect(0, 0, 12, 12); g.strokeStyle = line; g.lineWidth = 3.4; for (const o of [-12, 0, 12]) { g.beginPath(); g.moveTo(o - 2, 14); g.lineTo(o + 14, -2); g.stroke(); }
  return hatches[key] = g.createPattern(c, "repeat");
}
// a drawing as a picture, in two colours
let pics = {};
export function pic(name, main, second, size = 400) {
  const key = name + main + second + size; if (pics[key]) return pics[key];
  const [c, g] = sheet(size); g.scale(size / 100, size / 100); const h = hatch(main, second); h.setTransform(new DOMMatrix().scale(26 / size));
  SHAPES[name](g, n => { g.globalCompositeOperation = n < 0 ? "destination-out" : "source-over"; g.fillStyle = n === 1 ? second : n === 0.5 ? h : main; });
  return pics[key] = c;
}
// only the edge of a drawing, as a thin line
export function edge(name, colour, w = 3, size = 300) {
  const key = "e" + name + colour + w; if (pics[key]) return pics[key];
  const solid = pic(name, colour, colour, size), [c, g] = sheet(size + 20); for (let i = 0; i < 12; i++) g.drawImage(solid, 10 + Math.cos(i / 12 * TAU) * w, 10 + Math.sin(i / 12 * TAU) * w);
  g.globalCompositeOperation = "destination-out"; g.drawImage(solid, 10, 10); return pics[key] = c;
}
// what is at a spot of a drawing (u and v from 0 to 1): 0 nothing, 1 main colour, 2 second colour
const masks = {};
export function mask(name) {
  if (masks[name]) return masks[name];
  const d = pic(name, "#0000ff", "#ff0000", 200).getContext("2d").getImageData(0, 0, 200, 200).data, m = new Uint8Array(40000);
  for (let i = 0; i < 40000; i++) m[i] = d[i * 4 + 3] < 128 ? 0 : d[i * 4] > 128 ? 2 : 1;
  const at = (u, v) => u < 0 || v < 0 || u >= 1 || v >= 1 ? 0 : m[(v * 200 | 0) * 200 + (u * 200 | 0)];
  at.spots = []; for (let i = 0; i < 40000; i++) if (m[i]) at.spots.push(i); return masks[name] = at;
}
// a drawing cut into n little squares, each with a place and a colour
const grids = {};
export function grains(name, n) {
  const key = name + n; if (grids[key]) return grids[key]; const at = mask(name); let step = Math.sqrt(at.spots.length / 40000 / n) * 1.02, list;
  do { step *= 0.985; list = []; for (let v = step / 2; v < 1; v += step) for (let u = step / 2; u < 1; u += step) { const k = at(u, v); if (k) list.push([u - 0.5, v - 0.5, k - 1]); } } while (list.length < n);
  while (list.length > n) list.splice(rnd() * list.length | 0, 1); return grids[key] = { list, step };
}
export const forget = () => { pics = {}; delete masks.five; };
