// Every scene has its own effect. draw(t, dt, p): t is seconds, p is how far through the scene you have scrolled (0 to 1).
// v (the view) carries the canvas pen g, the window size, the picture box B and the pointer m. main.js fills it in.
import { T, S, I, TAU, clamp, mix, ramp, dice, pic, edge, mask, grains, hatch, sheet } from "./kit.js";
import { SHAPES, BODY, CELL, TRAILS, ORGANS } from "./shapes.js";
import { MADE } from "./facts.js";
export const v = { g: null, W: 0, H: 0, phone: false, calm: false, B: null, m: { x: -999, y: -999, vx: 0, vy: 0, v: 0, at: -1e9 }, say() {}, set() {} };
const sin = Math.sin, cos = Math.cos, D = i => dice[i % 6000], R = Math.random;
const fresh = (s = 1.2) => performance.now() - v.m.at < s * 1000;
const ring = (x, y, r) => { v.g.beginPath(); v.g.arc(x, y, Math.max(0, r), 0, TAU); };
const stamp = (img, x, y, s, a = 0) => { const g = v.g; g.save(); g.translate(x, y); g.rotate(a); g.drawImage(img, -s / 2, -s / 2, s, s); g.restore(); };
const alpha = (hex, a) => hex + Math.round(clamp(a) * 255).toString(16).padStart(2, "0");
// soften the picture behind the words so they stay easy to read
function quiet(colour, side = "left", far = 0.56) {
  const { g, W, H, phone } = v, l = phone ? g.createLinearGradient(0, H, 0, H * 0.42) : side === "left" ? g.createLinearGradient(0, 0, W * far, 0) : g.createLinearGradient(W, 0, W * (1 - far), 0);
  l.addColorStop(0, colour); l.addColorStop(0.72, alpha(colour, 0.9)); l.addColorStop(1, alpha(colour, 0)); g.fillStyle = l; g.fillRect(0, 0, W, H);
}
// something that follows the pointer, or wanders on its own when nobody is there
const follow = (o, tx, ty, dt, k = 7) => { const go = fresh(2) && v.m.y > 0; const gx = go ? v.m.x : tx, gy = go ? v.m.y : ty; o.x ??= gx; o.y ??= gy; o.x += (gx - o.x) * Math.min(1, dt * k); o.y += (gy - o.y) * Math.min(1, dt * k); return o; };
const KINDS = ["diatom", "copepod", "star", "chain", "boat"];
const made = yr => { const k = Math.max(1, MADE.findIndex(m => m[0] >= yr)), b = MADE[k], a = MADE[k - 1]; return mix(a[1], b[1], (yr - a[0]) / (b[0] - a[0])); };
export const stir = [];                      // rings on the water, added when the pointer moves

/* 1. engraved sea: lines that ripple away from your hand and swell over whatever swims underneath */
const hero = { pal: [I, S], wipe: "wave", draw(t) {
  const { g, W, H, phone } = v, gap = phone ? 15 : 18, step = phone ? 7 : 9, now = performance.now() / 1000, live = stir.filter(r => now - r.t < 3.2), n = phone ? 5 : 8, swim = [];
  for (let k = 0; k < n; k++) { const s = (phone ? 130 : 210) * (0.8 + D(k) * 0.6), x = ((D(k + 9) * (W + 400) + t * (14 + D(k + 5) * 16)) % (W + 400)) - 200; swim.push([mask(KINDS[k % 5]), x - s / 2, H * ((k + 0.5) / n) + sin(t * 0.4 + k) * 24 - s / 2, s]); }
  const mid = Math.round(H * 0.8 / gap);
  const lit = new Path2D(); for (let row = -1; row * gap < H + 40; row++) {
    let was = false; g.beginPath(); for (let x = -step; x <= W + step; x += step) {
      const y0 = row * gap; let y = y0 + sin(x * 0.006 + t * 0.6 + row * 0.33) * 8 + sin(x * 0.013 - t * 0.9 + row * 0.8) * 4, hit = false;
      for (const [at, sx, sy, s] of swim) if (x > sx && x < sx + s && y0 > sy && y0 < sy + s && at((x - sx) / s, (y0 - sy) / s)) hit = true; if (hit) y -= gap * 0.4;
      for (const r of live) { const a = now - r.t, d = Math.hypot(x - r.x, y0 - r.y) - a * 270; if (d > -130 && d < 130) y += Math.exp(-d * d / 2400) * Math.exp(-a * 1.3) * 26 * sin(d * 0.06 + 1.5); }
      g.lineTo(x, y); if (hit) { if (!was) lit.moveTo(x, y); lit.lineTo(x + 0.1, y); } was = hit; }
    g.strokeStyle = row === mid ? S : T; g.lineWidth = row === mid ? 5 : 1.7; g.stroke(); }
  g.strokeStyle = T; g.lineCap = "round"; g.lineWidth = gap * 0.52; g.stroke(lit);
} };

/* 2. lantern: creatures are faint outlines until your light passes over them */
const light = {}, sparks = [];
const sea = { pal: [I, S], wipe: "iris", draw(t, dt) {
  const { g, W, H, B, phone } = v, L = follow(light, B.x + sin(t * 0.5) * B.s * 0.42, B.y + cos(t * 0.37) * B.s * 0.3, dt, 5), reach = phone ? 170 : 320, n = phone ? 11 : 18;
  const gl = g.createRadialGradient(L.x, L.y, 0, L.x, L.y, reach * 1.25); gl.addColorStop(0, alpha(T, 0.85)); gl.addColorStop(0.45, alpha(T, 0.32)); gl.addColorStop(1, alpha(T, 0)); g.fillStyle = gl; g.fillRect(0, 0, W, H);
  if (v.m.v > 120 && fresh(0.1)) for (let i = 0; i < 3 && sparks.length < 260; i++) sparks.push({ x: v.m.x + (R() - 0.5) * 26, y: v.m.y + (R() - 0.5) * 26, a: 1, vx: (R() - 0.5) * 50, vy: (R() - 0.5) * 50 - 12 });
  for (let k = 0; k < n; k++) { const cols = phone ? 3 : 6, x = ((k % cols) + 0.5 + (D(k) - 0.5) * 0.6) / cols * W + sin(t * 0.3 + k * 2) * 26, y = (Math.floor(k / cols) + 0.5 + (D(k + 50) - 0.5) * 0.5) / Math.ceil(n / cols) * (phone ? H * 0.62 : H) + cos(t * 0.35 + k) * 20;
    const s = (phone ? 86 : 150) * (0.75 + D(k + 20) * 0.6), near = 1 - ramp(Math.hypot(x - L.x, y - L.y), reach * 0.45, reach), a = sin(t * 0.2 + k) * 0.5 + k, kind = KINDS[k % 5];
    g.globalAlpha = 0.45; stamp(edge(kind, T), x, y, s * 1.066, a); if (near > 0.01) { g.globalAlpha = near; stamp(pic(kind, S, I), x, y, s * (1 + near * 0.1), a); } }
  g.globalAlpha = 1; for (let i = sparks.length; i--;) { const q = sparks[i]; q.a -= dt * 0.55; if (q.a <= 0) { sparks.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; g.fillStyle = alpha(S, q.a); ring(q.x, q.y, 1 + q.a * 3); g.fill(); }
  quiet(I, "left", 0.5);
} };

/* 3. mud: layers settle one on another, and bulge away from your hand */
const buried = { pal: [S, I], wipe: "sink", draw(t, dt, p) {
  const { g, W, H, phone, m } = v, n = 7, deep = H * (phone ? 0.5 : 0.58), hs = [1.25, 0.8, 1.1, 0.6, 1.2, 0.7, 1], tot = hs.reduce((a, b) => a + b), squash = 1 - ramp(p, 0.8, 1) * 0.12, tops = []; let up = 0;
  for (let i = 0; i < n; i++) { up += hs[i] / tot * deep * ramp(p * 9 + 2, i, i + 1.6) * squash; tops.push(up); }
  const lift = (x, y) => { if (!fresh(1.5)) return 0; const d = (x - m.x) / 130, e = (y - m.y) / 120; return Math.exp(-d * d - e * e) * 34 * (y < m.y ? -1 : 1); };
  const line = (h, i) => { g.beginPath(); for (let x = -10; x <= W + 12; x += 12) { const y = H - h + (sin(x * 0.005 + i * 2.1) * 15 + sin(x * 0.013 + i * 4.7) * 6) * Math.min(1, h / 80); g.lineTo(x, y + lift(x, y)); } };
  for (let i = 0; i < 120; i++) { const y = (D(i) * H + t * (22 + D(i + 7) * 30)) % H, x = D(i + 300) * W + sin(t + i) * 9; if (y < H - up) { g.fillStyle = i % 3 ? T : I; ring(x, y, 1.6 + D(i + 60) * 3); g.fill(); } }
  for (let i = n - 1; i >= 0; i--) { const h = tops[i], below = i ? tops[i - 1] : 0; if (h - below < 1) continue; line(h, i); g.lineTo(W + 12, H + 9); g.lineTo(-10, H + 9); g.fillStyle = i % 3 === 1 ? T : i % 3 === 2 ? hatch(I, T) : I; g.fill();
    g.lineWidth = 1.5; g.strokeStyle = i % 3 === 1 ? I : T; if (i % 3 !== 2) for (let k = 1; k < 4; k++) { line(mix(h, below, k / 4), i + k * 0.12); g.stroke(); }
    if (i % 3 !== 2) for (let k = 0; k < (phone ? 2 : 5); k++) { const s = Math.min(92, (h - below) * 0.78), x = (k + 0.2 + D(i * 9 + k) * 0.6) / (phone ? 2 : 5) * W, y = H - (h + below) / 2; if (s > 14) stamp(edge(KINDS[(i + k) % 5], S, 5), x, y + lift(x, y), s, D(i + k) * 6); } }
} };

/* 4. pressure: the ground closes in and a drop fills up. Move to slosh it */
const DROP = new Path2D("M50 3C62 26 84 44 84 65A34 33 0 0 1 16 65C16 44 38 26 50 3Z"), slosh = { a: 0, v: 0 };
const oil = { pal: [S, I], side: "right", wipe: "slats", heat: 0, enter() { this.heat = 0; }, draw(t, dt, p) {
  const { g, W, H, B, phone, m } = v; if (this.held) this.heat += dt / 2.8; const h = this.heat = clamp(Math.max(this.heat, ramp(p, 0.45, 0.85))), shake = this.held && h < 1 ? (R() - 0.5) * 5 : 0;
  const w = W, bottom = phone ? H * 0.54 : H, top = B.y - B.s * 0.52, base = B.y + B.s * 0.5; g.save(); g.beginPath(); g.rect(0, 0, w, bottom); g.clip();
  for (const [from, to] of [[-20, top], [bottom + 20, base]]) for (let i = 0; i < 15; i++) { const k = (i / 14) ** (1 - h * 0.62), close = mix(0.62, 1.05, h), y = mix(from, to, k * close); g.beginPath(); for (let x = -10; x < w + 12; x += 12) { const c = (x - B.x) / (B.s * 0.4); g.lineTo(x, y + sin(x * 0.012 + i * 0.5) * 9 * (1 - h) + shake + (from < to ? -1 : 1) * Math.exp(-c * c) * 34 * k); } g.strokeStyle = i % 3 ? I : T; g.lineWidth = 1.5 + k * 5; g.stroke(); }
  g.restore(); if (!phone) quiet(S, "right", 0.62);
  slosh.v += (-slosh.a * 60 - slosh.v * 2.2) * dt + (fresh(0.1) ? clamp(m.vx, -2500, 2500) * 0.0011 : 0); slosh.a = clamp(slosh.a + slosh.v * dt, -26, 26);
  g.save(); g.translate(B.x - B.s * 0.42 + shake, B.y - B.s * 0.42); g.scale(B.s * 0.0084, B.s * 0.0084); g.fillStyle = S; g.fill(DROP); g.save(); g.clip(DROP); const y0 = 100 - h * 100;
  for (const [c, o, amp] of [[T, -3.5, 2.6], [I, 0, 2]]) { g.beginPath(); for (let x = 0; x <= 100; x += 4) g.lineTo(x, y0 + o + sin(x * 0.11 + t * (2.6 + o * 0.2)) * amp + (x - 50) * slosh.a * 0.022); g.lineTo(100, 110); g.lineTo(0, 110); g.fillStyle = c; g.fill(); }
  g.strokeStyle = T; g.lineWidth = 0.7; for (let i = 0; i < 16; i++) { const y = 99 - ((D(i) * 90 + t * (7 + D(i + 3) * 11)) % 92); if (y > y0 + 5) ring(20 + D(i + 40) * 60 + sin(t * 2 + i) * 1.4, y, 0.8 + D(i + 8) * 2.4), g.stroke(); }
  g.restore(); g.strokeStyle = I; g.lineWidth = 1.7; g.stroke(DROP); g.restore();
  v.say("#pressSay", h === 0 ? "0 years" : h < 1 ? Math.max(1, Math.round(h * h * 100)) + " million years" : "100 million years. That's oil."); v.set("#press", "disabled", h >= 1);
} };

/* 5. flip board: the picture turns over square by square */
const firsts = { pal: [T, I], wipe: "tiles", pick: "ball", shown: null, tiles: null, draw(t, dt) {
  const { g, B, m } = v, n = 9, s = B.s * 0.98, c = s / n, x0 = B.x - s / 2, y0 = B.y - s / 2, img = k => k && pic(k, I, T, 540);
  this.tiles ??= Array.from({ length: n * n }, () => ({ k: 1, old: null, now: null }));
  if (this.shown !== this.pick) { this.shown = this.pick; this.tiles.forEach((q, i) => { q.old = q.k > 0.5 ? q.now : q.old; q.now = this.pick; q.k = -((i % n) + Math.floor(i / n)) * 0.07 - D(i) * 0.12; }); }
  if (fresh(0.15)) { const i = Math.floor((m.x - x0) / c), j = Math.floor((m.y - y0) / c), q = i >= 0 && i < n && j >= 0 && j < n && this.tiles[j * n + i]; if (q && q.k >= 1) { q.k = 0; q.old = q.now; } }
  this.tiles.forEach((q, i) => { q.k = Math.min(1, q.k + dt * 2.3); const k = clamp(q.k), a = i % n, b = Math.floor(i / n), wide = Math.abs(cos(k * Math.PI)), src = img(k < 0.5 ? q.old : q.now), x = x0 + (a + 0.5) * c, w = (c - 3) * wide; g.fillStyle = k > 0.25 && k < 0.75 ? I : S; g.fillRect(x - w / 2, y0 + b * c + 1.5, w, c - 3); if (src) g.drawImage(src, a * 60, b * 60, 60, 60, x - w / 2, y0 + b * c + 1.5, w, c - 3); });
} };

/* 6. avalanche: real falling things that pile up. Shove them */
const boom = { pal: [S, I], wipe: "wave", yr: null, things: [], enter() { this.things = []; this.wait = 0; }, draw(t, dt, p) {
  const { g, W, H, B, phone, m } = v, yr = this.yr ?? Math.round(1950 + 69 * ramp(p, 0.1, 0.7)), want = Math.max(1, Math.round(made(yr) / 10)), L = phone ? 0 : W * 0.46, right = W - (phone ? 26 : 66), floor = phone ? H * 0.5 : H, r = Math.sqrt((right - L) * floor * (phone ? 0.6 : 0.66) / 46) * 0.53, a = this.things;
  if (this.yr === null) v.set("#boomYear", "value", yr); v.say("#boomDate", String(yr)); v.say("#boomSay", Math.round(made(yr)) + " million tonnes a year");
  this.wait -= dt; if (a.length < want && this.wait <= 0) { this.wait = 0.045; const i = a.length; a.push({ x: L + r + R() * (right - L - 2 * r), y: -r, vx: (R() - 0.5) * 90, vy: 200, a: R() * 6, w: (R() - 0.5) * 3, r: r * (0.86 + D(i) * 0.3), kind: ["bottle", "bag", "cup", "radio", "shirt", "phone"][i % 6], flip: i % 3 === 1 }); }
  if (a.length > want) a.shift();
  const steps = 3, h = Math.min(dt, 0.02) / steps; for (let n = 0; n < steps; n++) {
    for (const o of a) { o.vy += 2100 * h; if (fresh(0.12)) { const dx = o.x - m.x, dy = o.y - m.y, d = Math.hypot(dx, dy) || 1; if (d < o.r + 46) { o.vx += (dx / d * 420 + m.vx * 0.5 - o.vx) * 0.12; o.vy += (dy / d * 420 + m.vy * 0.5 - o.vy) * 0.12; } } o.x += o.vx * h; o.y += o.vy * h; o.a += o.w * h; }
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const o = a[i], q = a[j], dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1, lap = o.r + q.r - d; if (lap <= 0) continue; const nx = dx / d, ny = dy / d, push = lap * 0.42; o.x -= nx * push; o.y -= ny * push; q.x += nx * push; q.y += ny * push; const rel = (q.vx - o.vx) * nx + (q.vy - o.vy) * ny; if (rel < 0) { const f = rel * 0.58; o.vx += f * nx; o.vy += f * ny; q.vx -= f * nx; q.vy -= f * ny; } }
    for (const o of a) { if (o.y > floor - o.r) { o.y = floor - o.r; o.vy *= -0.18; o.vx *= 0.96; o.w = o.vx / o.r; } if (o.x < L + o.r) { o.x = L + o.r; o.vx = Math.abs(o.vx) * 0.3; } if (o.x > right - o.r) { o.x = right - o.r; o.vx = -Math.abs(o.vx) * 0.3; } o.vx *= 0.998; o.w *= 0.985; } }
  for (const o of a) stamp(o.flip ? pic(o.kind, T, I) : pic(o.kind, I, T), o.x, o.y, o.r * 2.12, o.a); if (phone) { g.fillStyle = I; g.fillRect(0, floor, W, 3); }
} };

/* 7. drain and lens: beads swirl away; the lens shows what they really are */
const lens = {};
const tiny = { pal: [I, S], side: "right", wipe: "drip", beads: [], enter() { this.beads = []; this.due = 0; }, draw(t, dt, p) {
  const { g, B, phone } = v, b = this.beads, cy = B.y + B.s * 0.27, wide = B.s * 0.46, nose = B.y - B.s * 0.1, most = phone ? 700 : 1300; this.due += dt * (this.held ? 330 : 90 + p * 60);
  while (this.due > 1) { this.due--; if (b.length < most) b.push({ age: 0, a: R() * TAU, r: 0.35 + Math.sqrt(R()) * 0.65, k: b.length % 4, s: 1.4 + R() * 1.6, spin: R() * 6, dx: R() - 0.5 }); }
  g.strokeStyle = T; g.lineWidth = 1.6; for (let k = 0; k < 9; k++) { g.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60, r = wide * (1.05 - q), a = q * 5 + k / 9 * TAU + t * 0.9; g.lineTo(B.x + cos(a) * r, cy + sin(a) * r * 0.42); } g.globalAlpha = 0.55; g.stroke(); } g.globalAlpha = 1; g.fillStyle = T; g.beginPath(); g.ellipse(B.x, cy, wide * 0.07, wide * 0.03, 0, 0, TAU); g.fill();
  const spots = []; for (let i = b.length; i--;) { const q = b[i]; q.age += dt; if (q.age > 6.5) { b.splice(i, 1); continue; } const fall = Math.min(1, q.age / 0.55), sw = clamp((q.age - 0.55) / 5.9), r = wide * q.r * (1 - sw) ** 0.8, a = q.a + sw * 4 + sw * sw * 9, ex = B.x + cos(a) * r, ey = cy + sin(a) * r * 0.42; spots.push([mix(B.x + q.dx * 18, ex, fall), mix(nose, ey, fall * fall), q]); }
  for (const c of [S, T]) { g.fillStyle = c; g.beginPath(); for (const [x, y, q] of spots) if ((q.k === 1) === (c === T)) { g.moveTo(x + q.s, y); g.arc(x, y, q.s, 0, TAU); } g.fill(); }
  const sq = this.held ? 1 + sin(t * 34) * 0.02 : 1; stamp(pic("tube", S, T), B.x, B.y - B.s * 0.28, B.s * 0.4 * sq);
  const L = follow(lens, B.x + cos(t * 0.45) * wide * 0.55, cy + sin(t * 0.6) * wide * 0.2, dt), rad = B.s * (phone ? 0.19 : 0.17), zoom = 5;
  g.save(); ring(L.x, L.y, rad); g.fillStyle = S; g.fill(); g.clip();
  for (const [x, y, q] of spots) { const dx = (x - L.x) * zoom, dy = (y - L.y) * zoom, s = q.s * zoom * 1.25; if (dx * dx + dy * dy > (rad + s) ** 2) continue; g.save(); g.translate(L.x + dx, L.y + dy); g.rotate(q.spin + q.age * 1.5); g.fillStyle = q.k === 1 ? T : I; g.beginPath();
    if (q.k === 2) for (let i = 0; i < 6; i++) g.lineTo(cos(i / 6 * TAU) * s, sin(i / 6 * TAU) * s); else if (q.k === 3) g.roundRect(-s, -s * 0.6, s * 2, s * 1.2, s * 0.5); else g.arc(0, 0, s, 0, TAU); g.fill(); g.strokeStyle = S; g.lineWidth = 2; if (q.k !== 2) { g.beginPath(); g.arc(-s * 0.2, -s * 0.15, s * 0.42, 2.6, 4.6); g.stroke(); } g.restore(); }
  g.restore(); g.strokeStyle = T; g.lineWidth = 7; ring(L.x, L.y, rad); g.stroke(); g.lineCap = "round"; g.lineWidth = 12; g.beginPath(); g.moveTo(L.x + rad * 0.76, L.y + rad * 0.76); g.lineTo(L.x + rad * 1.35, L.y + rad * 1.35); g.stroke();
} };

/* 8. mosaic: a picture built from loose squares. Rub them off */
const wear = { pal: [T, I], wipe: "tiles", pick: "tyre", bits: null, crumbs: 0, robot: 0, shown: null, enter() { this.crumbs = 0; this.shown = null; }, draw(t, dt) {
  const { g, B, H, W, phone, m } = v, n = phone ? 2200 : 4600, src = grains(this.pick, n), s = B.s * 0.94, turn = this.pick === "tyre" ? t * 0.12 : 0, c = cos(turn) * s, q = sin(turn) * s, floor = phone ? H * 0.51 : H, reach = B.s * 0.085, size = src.step * s * 0.9;
  this.bits ??= Array.from({ length: n }, (_, i) => ({ x: D(i) * W, y: -20, vx: 0, vy: 0, off: 0, a: 0 }));
  let hx = m.x, hy = m.y, hand = fresh(0.2) ? m.v : 0; if (this.robot > 0) { this.robot -= dt; hx = B.x + sin(this.robot * 7) * B.s * 0.42; hy = B.y + cos(this.robot * 4.3) * B.s * 0.38; hand = 1200; }
  const heaps = [[], []];
  for (let i = 0; i < n; i++) { const o = this.bits[i], [u, w, k] = src.list[i];
    if (o.off > 0) { o.off -= dt; o.vy += 1500 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.vx * dt * 0.05; const f = floor - 4 - D(i + 5) * D(i + 90) * 46; if (o.y > f) { o.y = f; o.vy *= -0.22; o.vx *= 0.7; } }
    else { const gx = B.x + u * c - w * q, gy = B.y + u * q + w * c, e = Math.min(1, dt * (5 + D(i) * 7)); o.x += (gx - o.x) * e; o.y += (gy - o.y) * e; o.a += (turn - o.a) * e; const dx = o.x - hx, dy = o.y - hy; if (hand > 40 && dx * dx + dy * dy < reach * reach && R() < hand / 2400) { o.off = 5 + D(i) * 4; o.vx = dx * 4 + (R() - 0.5) * 300; o.vy = -R() * 380; this.crumbs++; } }
    heaps[k].push(o); }
  heaps.forEach((h, k) => { g.fillStyle = k ? S : I; g.beginPath(); for (const o of h) { const a = cos(o.a) * size / 2, b = sin(o.a) * size / 2; g.moveTo(o.x - a + b, o.y - b - a); g.lineTo(o.x + a + b, o.y + b - a); g.lineTo(o.x + a - b, o.y + b + a); g.lineTo(o.x - a - b, o.y - b + a); } g.fill(); });
  v.say("#wearSay", this.crumbs.toLocaleString("en") + (this.crumbs === 1 ? " crumb" : " crumbs"));
} };

/* 9. shatter: the bag cracks into pieces, and the pieces crack again, while the apple becomes a plant */
const N9 = 7, corner = (i, j, m = N9) => i <= 0 || j <= 0 || i >= m || j >= m ? [i / m, j / m] : [(i + (D(i * 13 + j * 7 + m) - 0.5) * 0.75) / m, (j + (D(i * 5 + j * 17 + m) - 0.5) * 0.75) / m];
const shards = []; for (let j = 0; j < N9; j++) for (let i = 0; i < N9; i++) { const a = corner(i, j), b = corner(i + 1, j), c = corner(i + 1, j + 1), d = corner(i, j + 1), f = (p, q, k) => [mix(p[0], q[0], k), mix(p[1], q[1], k)], z = j * N9 + i, e = f(a, b, 0.3 + D(z) * 0.4), h = f(b, c, 0.3 + D(z + 60) * 0.4), l = f(d, c, 0.3 + D(z + 120) * 0.4), o = f(a, d, 0.3 + D(z + 180) * 0.4), x = f(f(e, l, 0.5), f(o, h, 0.5), 0.5); for (const q of [[a, e, x, o], [e, b, h, x], [x, h, c, l], [o, x, l, d]]) { const mx = q.reduce((s, p) => s + p[0], 0) / 4, my = q.reduce((s, p) => s + p[1], 0) / 4; if (q.concat([[mx, my]]).some(p => mask("bag")(clamp(p[0], 0, 0.999), clamp(p[1], 0, 0.999)))) shards.push({ q, x: mx, y: my, big: z, X: (i + 0.5) / N9, Y: (j + 0.5) / N9 }); } }
const rot = { pal: [S, I], wipe: "tear", years: null, draw(t, dt, p) {
  const { g, B, phone, m } = v, k = this.years ?? Math.round(100 * ramp(p, 0.15, 0.8)); if (this.years === null) v.set("#rotTime", "value", k);
  const ax = B.x - B.s * 0.34, ay = B.y + B.s * 0.17, s0 = B.s * 0.34, gone = ramp(k, 2, 12), grow = ramp(k, 9, 34);
  if (gone < 1) { g.save(); g.globalAlpha = 1 - ramp(gone, 0.75, 1); stamp(pic("apple", I, T), ax, ay + gone * s0 * 0.24, s0 * (1 - gone * 0.4)); g.fillStyle = S; for (let i = 0; i < 9; i++) { ring(ax + cos(i * 2.4) * s0 * 0.3, ay + sin(i * 2.4) * s0 * 0.36, s0 * 0.3 * ramp(gone, i * 0.06, i * 0.06 + 0.5) * (0.5 + D(i) * 0.6)); g.fill(); } g.restore(); }
  const soil = ay + s0 * 0.5; g.strokeStyle = g.fillStyle = I; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); g.moveTo(ax - s0 * 0.5, soil); g.lineTo(ax + s0 * 0.5, soil); g.stroke();
  if (grow > 0) { const h = s0 * 1.7 * grow, sway = sin(t * 1.2) * 9 * grow; g.lineWidth = 5; g.beginPath(); g.moveTo(ax, soil); g.quadraticCurveTo(ax - 12, soil - h * 0.5, ax + sway, soil - h); g.stroke(); for (let i = 0; i < 5; i++) { const q = (i + 1.4) / 6.2, l = s0 * 0.36 * ramp(grow, q * 0.7, q * 0.7 + 0.35), side = i % 2 ? 1 : -1; g.save(); g.translate(ax + sway * q * q - 10 * q * (1 - q), soil - h * q); g.rotate(side * 0.9 + sin(t + i) * 0.06); g.fillStyle = i % 2 ? T : I; g.beginPath(); g.ellipse(0, -l * 0.6, l * 0.24, l * 0.62, 0, 0, TAU); g.fill(); g.restore(); } }
  const s = B.s * 0.66, bx = B.x + B.s * 0.2, by = B.y, a = ramp(k, 8, 42), b = ramp(k, 32, 72), c = ramp(k, 60, 100), img = pic("bag", I, T, 500);
  for (let i = 0; i < shards.length; i++) { const o = shards[i], r1 = D(o.big) - 0.5, r2 = D(o.big + 99) - 0.5, z1 = D(i + 400) - 0.5, z2 = D(i + 900) - 0.5; let x = bx + (o.x - 0.5) * s, y = by + (o.y - 0.5) * s;
    x += s * ((o.X - 0.5) * a * 0.42 + r1 * a * 0.1 + z1 * b * 0.22 + z1 * c * 0.5) + sin(t * 0.7 + o.big) * a * 6; y += s * ((o.Y - 0.5) * a * 0.36 + r2 * a * 0.1 + z2 * b * 0.22 + z2 * c * 0.36) + cos(t * 0.6 + o.big) * a * 6;
    if (fresh(0.6)) { const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - d / 110) * 40 * a; x += dx / d * f; y += dy / d * f; }
    const size = s * (1 - b * 0.22 - c * 0.42), turn = r1 * a * 1.1 + z1 * b * 2.6 + sin(t * 0.5 + i) * c * 0.5; g.save(); g.translate(x, y); g.rotate(turn); g.scale(size, size); g.translate(-o.x, -o.y); g.beginPath(); for (const e of o.q) g.lineTo(e[0] + (e[0] - o.x) * 0.02 * (1 - b), e[1] + (e[1] - o.y) * 0.02 * (1 - b)); g.closePath(); g.clip(); g.drawImage(img, 0, 0, 1, 1); g.restore(); }
  const full = Math.round(k * k / 100); v.say("#rotDate", full < 1 ? "Day one" : "Year " + full); v.say("#rotSay", k < 3 ? "An apple core and a bag" : k < 11 ? "The apple is going" : k < 30 ? "The apple is a plant. The bag is a bag." : k < 62 ? "The bag is many bags" : "Thousands of pieces. Still plastic.");
} };

/* 10. trawl: drag a net through the water and see what sticks */
const net = {};
const found = { pal: [T, I], wipe: "wave", bits: null, got: 0, enter() { this.got = 0; this.bits = null; }, draw(t, dt) {
  const { g, W, H, phone } = v, top = H * (phone ? 0.56 : 0.55), level = x => top + sin(x * 0.007 + t * 0.9) * 9 + sin(x * 0.017 - t * 1.3) * 4, sx = W * (phone ? 0.76 : 0.79), size = phone ? 104 : 190;
  this.bits ??= Array.from({ length: phone ? 90 : 190 }, (_, i) => ({ x: D(i) * W, y: D(i + 500), s: 3 + D(i + 9) * 6, a: D(i + 3) * 6, in: 0 }));
  const boat = level(sx); stamp(pic("ship", I, S), sx, boat - size * 0.27, size, sin(t * 0.9) * 0.05);
  g.beginPath(); for (let x = 0; x <= W + 12; x += 12) g.lineTo(x, level(x)); g.lineTo(W, H); g.lineTo(0, H); g.fillStyle = I; g.fill();
  g.strokeStyle = T; g.lineWidth = 1.3; for (let k = 1; k < 13; k++) { const y0 = (H - top) * (k / 13) ** 1.25; g.globalAlpha = 0.75 - k * 0.045; g.beginPath(); for (let x = 0; x <= W + 14; x += 14) g.lineTo(x, level(x) + y0 + sin(x * 0.011 + t * 0.7 + k) * 6); g.stroke(); } g.globalAlpha = 1;
  const rad = phone ? 46 : 78, o = follow(net, W * (0.5 + cos(t * 0.42) * 0.4), top + (H - top) * (0.55 + sin(t * 0.9) * 0.2), dt, 4); o.y = Math.max(o.y, top + rad * 0.9); const lean = clamp((o.x - (o.lx ?? o.x)) / Math.max(dt, 0.008) * 0.0012, -0.8, 0.8); o.lx = o.x; o.lean = mix(o.lean ?? 0, lean, 0.1);
  for (let i = 0; i < this.bits.length; i++) { const b = this.bits[i]; let x, y;
    if (b.in > 0) { b.in -= dt; b.x += (o.x + cos(i * 2.4) * rad * 0.6 * Math.sqrt(D(i)) - o.lean * rad - b.x) * 0.2; b.py += (o.y + rad * 0.55 + sin(i * 2.4) * rad * 0.42 * Math.sqrt(D(i)) - b.py) * 0.2; x = b.x; y = b.py; if (b.in <= 0) { b.x = -20 - R() * W * 0.4; } }
    else { b.x += (9 + D(i) * 14) * dt; if (b.x > W + 20) b.x = -20; x = b.x; y = level(x) + 14 + b.y * (H - top - 30) + sin(t + i) * 6; if (Math.abs(x - o.x) < rad * 0.85 && y > o.y - 16 && y < o.y + rad) { b.in = 5 + R() * 5; b.py = y; this.got++; } }
    g.save(); g.translate(x, y); g.rotate(b.a + t * 0.4); g.fillStyle = i % 4 ? S : T; g.beginPath(); g.moveTo(-b.s, -b.s * 0.5); g.lineTo(b.s * 0.7, -b.s * 0.8); g.lineTo(b.s, b.s * 0.6); g.lineTo(-b.s * 0.4, b.s * 0.7); g.fill(); g.restore(); }
  g.strokeStyle = S; g.lineWidth = 1.6; g.beginPath(); g.moveTo(sx - size * 0.3, boat - size * 0.1); g.quadraticCurveTo((sx + o.x) / 2, Math.max(boat, o.y) * 0.98, o.x, o.y - rad * 0.2); g.stroke();
  g.save(); g.translate(o.x, o.y); g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, rad, rad * 0.22, 0, 0, TAU); g.stroke(); g.lineWidth = 1.3; const tip = -o.lean * rad * 2; for (let i = 0; i <= 10; i++) { const u = i / 5 - 1; g.beginPath(); g.moveTo(u * rad, Math.sqrt(1 - u * u) * rad * 0.2); g.quadraticCurveTo(u * rad * 0.95 + tip * 0.4, rad * 0.8, tip + u * rad * 0.2, rad * 1.35); g.stroke(); } for (let k = 1; k < 6; k++) { const q = k / 6, w = rad * (1 - q ** 2.4 * 0.8); g.beginPath(); g.ellipse(tip * q * q, rad * 1.35 * q, w, w * 0.2, 0, 0, Math.PI); g.stroke(); } g.restore();
  v.say("#netSay", this.got + (this.got === 1 ? " piece" : " pieces") + " in the net");
} };

/* 11. endless zoom: scroll down through the sizes */
const SIZES = [[6, "rice", "a grain of rice"], [0.5, "sand", "a grain of sand"], [0.08, "hair", "the width of a hair"], [0.008, "blood", "a red blood cell"], [0.0001, "virus", "a virus"]];
const mm = n => n >= 0.001 ? n + " mm" : n >= 0.0001 ? "0.0001 mm" : "";
const named = { pal: [I, S], side: "right", wipe: "iris", draw(t, dt, p) {
  const { g, B, W, phone } = v, e = mix(1.05, -3.75, ramp(p, 0.06, 0.92)), px = B.s * 0.8 / 10 ** e, font = (n, w = 700) => `${w} ${n}px "Hanken Grotesk", sans-serif`; g.save(); g.beginPath(); g.rect(0, 0, phone ? W : W * 0.52, phone ? v.H * 0.52 : v.H); g.clip(); g.textAlign = "center"; g.textBaseline = "middle";
  let best = SIZES[0], gap = 9; for (const s of SIZES) { const d = Math.abs(Math.log10(s[0]) - e + 0.25); if (d < gap) { gap = d; best = s; } }
  for (const [size, kind] of SIZES) { const w = size * px, near = ramp(w, 6, 40) * (1 - ramp(w, B.s * (kind === "hair" ? 0.5 : 0.95), B.s * 2)); if (near <= 0) continue; g.save(); g.globalAlpha = near; g.translate(B.x, B.y); g.rotate(sin(t * 0.3 + size) * 0.08 + 0.3); g.fillStyle = S; g.strokeStyle = T; g.lineWidth = 3;
    if (kind === "rice") { g.beginPath(); g.ellipse(0, 0, w / 2, w * 0.17, 0, 0, TAU); g.fill(); g.clip(); g.fillStyle = hatch(S, T); g.fillRect(-w / 2, 0, w, w); }
    else if (kind === "sand") { g.beginPath(); for (let i = 0; i < 9; i++) { const r = w * (0.42 + D(i + 70) * 0.13); g.lineTo(cos(i / 9 * TAU) * r, sin(i / 9 * TAU) * r); } g.closePath(); g.fillStyle = T; g.fill(); g.strokeStyle = S; for (let i = 0; i < 9; i += 2) { g.beginPath(); g.moveTo(w * 0.04, -w * 0.05); g.lineTo(cos(i / 9 * TAU) * w * 0.4, sin(i / 9 * TAU) * w * 0.4); g.stroke(); } }
    else if (kind === "hair") { g.fillRect(-w / 2, -B.s * 3, w, B.s * 6); for (let y = -30; y < 30; y++) { g.beginPath(); g.moveTo(-w / 2, y * w * 0.24); g.lineTo(-w * 0.1, y * w * 0.24 + w * 0.09); g.lineTo(w * 0.15, y * w * 0.24 - w * 0.02); g.lineTo(w / 2, y * w * 0.24 + w * 0.06); g.stroke(); } }
    else if (kind === "blood") { g.fillStyle = T; ring(0, 0, w / 2); g.fill(); g.strokeStyle = S; for (let i = 1; i < 6; i++) { ring(0, 0, w / 2 * (0.94 - i * 0.12)); g.stroke(); } }
    else { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.strokeStyle = S; g.lineWidth = w * 0.03; g.beginPath(); g.moveTo(0, 0); g.lineTo(cos(a) * w * 0.48, sin(a) * w * 0.48); g.stroke(); ring(cos(a) * w * 0.48, sin(a) * w * 0.48, w * 0.045); g.fill(); } ring(0, 0, w * 0.34); g.fill(); } g.restore(); }
  for (const n of [50, 5, 0.5, 0.05, 0.005, 0.0005]) { const r = n * px / 2; if (r < 24 || r > B.s * 2) continue; const five = n === 5; g.globalAlpha = ramp(r, 24, 90) * (1 - ramp(r, B.s * 0.8, B.s * 1.9)); g.strokeStyle = five ? S : T; g.lineWidth = five ? 5 : 2; g.setLineDash(five ? [] : [3, 9]); ring(B.x, B.y, r); g.stroke(); g.setLineDash([]); const txt = five ? "5 mm: microplastic starts here" : n + " mm", f = five && !phone ? 19 : 15; g.font = font(f, 800); const w = g.measureText(txt).width + 22; if (r < B.s * 0.72) { g.fillStyle = I; g.fillRect(B.x - w / 2, B.y - r - f, w, f * 2); g.fillStyle = five ? S : T; g.fillText(txt, B.x, B.y - r); } }
  g.restore(); v.say("#scaleSay", mm(best[0]) + ", " + best[2]);
} };

/* 12. wind: the place is drawn by thousands of drifting strokes */
let air, ag; const dust = [];
const everywhere = { pal: [T, I], wipe: "blow", pick: "mountain", enter() { dust.length = 0; ag?.clearRect(0, 0, air.width, air.height); }, draw(t, dt) {
  const { g, W, H, B, phone, m } = v, n = phone ? 1500 : 3000; if (!air || air.width !== Math.round(W) || air.height !== Math.round(H)) [air, ag] = sheet(Math.round(W), Math.round(H));
  const at = mask(this.pick), s = B.s * 1.02, x0 = B.x - s / 2, y0 = B.y - s / 2, way = { mountain: [1, 0.12], wheat: [0.12, -1], fish: [1, 0], amphipod: [0.1, 1] }[this.pick], left = phone ? 0 : W * 0.42, low = phone ? H * 0.5 : H;
  ag.globalCompositeOperation = "destination-out"; ag.fillStyle = `rgba(0,0,0,${Math.min(0.5, dt * 5.5)})`; ag.fillRect(0, 0, W, H); ag.globalCompositeOperation = "source-over"; ag.lineCap = "round";
  const strokes = [[], [], []];
  for (let i = 0; i < n; i++) { const o = dust[i] ??= { life: 0 }, out = i % 9 === 0; if ((o.life -= dt) <= 0) { if (out) { o.x = left + R() * (W - left); o.y = R() * low; } else { const q = at.spots[R() * at.spots.length | 0]; o.x = x0 + ((q % 200) + R()) / 200 * s; o.y = y0 + ((q / 200 | 0) + R()) / 200 * s; } o.life = 0.3 + R() * (out ? 2 : 0.7); }
    const wob = sin(o.x * 0.012 + t) + cos(o.y * 0.014 - t * 0.8), sp = out ? 150 : 46; let dx = (way[0] + way[1] * wob * 0.35) * sp, dy = (way[1] + way[0] * wob * 0.35) * sp; if (fresh(0.3)) { const ex = o.x - m.x, ey = o.y - m.y, f = Math.exp(-(ex * ex + ey * ey) / 9000); dx += m.vx * f * 0.6 + ex * f * 3; dy += m.vy * f * 0.6 + ey * f * 3; }
    const x = o.x + dx * dt, y = o.y + dy * dt, k = at((x - x0) / s, (y - y0) / s); if (!out && !k && !fresh(0.4)) { o.life = 0; continue; } strokes[out ? 2 : k === 2 ? 1 : 0].push(o.x, o.y, x, y); o.x = x; o.y = y; }
  strokes.forEach((l, k) => { ag.strokeStyle = k ? S : I; ag.lineWidth = k === 2 ? 1.8 : phone ? 3 : 4.6; ag.beginPath(); for (let i = 0; i < l.length; i += 4) { ag.moveTo(l[i], l[i + 1]); ag.lineTo(l[i + 2] + 0.1, l[i + 3]); } ag.stroke(); }); g.drawImage(air, 0, 0, W, H);
} };

/* 13. vessel: you are carried down a vein, one heartbeat at a time */
const eye = {}, flow = Array.from({ length: 46 }, (_, i) => ({ z: (i + 1) / 46, a: i * 2.4, r: 0.35 + dice[i] * 0.55, spin: dice[i + 50] * 6 })); let ride = 0;
const blood = { pal: [I, S], wipe: "iris", draw(t, dt) {
  const { g, W, H, B, phone } = v, beat = Math.max(0, sin(t * 5.6)) ** 6, go = dt * (0.1 + beat * 0.5), C = { x: B.x, y: B.y }; if (fresh(2)) { C.x += (v.m.x - B.x) * 0.16; C.y += (v.m.y - B.y) * 0.16; } eye.x = mix(eye.x ?? C.x, C.x, 0.06); eye.y = mix(eye.y ?? C.y, C.y, 0.06); ride += go;
  const big = B.s * 0.17, spot = z => [mix(B.x, eye.x, z * 2), mix(B.y, eye.y, z * 2)]; g.strokeStyle = T;
  for (let k = 0; k < 16; k++) { const z = 1 - ((k / 16 + ride * 0.6) % 1), q = big / (z * z + 0.02), [x, y] = spot(z); g.globalAlpha = clamp(1.3 - z); g.lineWidth = 1 + (1 - z) * 7; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = q * (1 + sin(a * 3 + k * 2) * 0.05 + sin(a * 5 - k) * 0.03 + beat * 0.03); g.lineTo(x + cos(a) * r, y + sin(a) * r); } g.closePath(); g.stroke(); }
  for (const o of flow) { o.z -= go * 0.75; if (o.z <= 0.06) o.z += 0.94; } flow.sort((a, b) => b.z - a.z);
  for (const o of flow) { const f = big / (o.z * o.z + 0.02), [x, y] = spot(o.z), cx = x + cos(o.a) * f * o.r * 0.75, cy = y + sin(o.a) * f * o.r * 0.75, s = f * 0.2; if (cx < -s || cx > W + s || cy < -s || cy > H + s) continue; g.globalAlpha = clamp((1 - o.z) * 2.2) * clamp(o.z * 9 - 0.5); g.save(); g.translate(cx, cy); g.rotate(o.spin + t * 0.5);
    if (o.r > 0.78) { g.fillStyle = T; g.beginPath(); g.moveTo(-s * 0.5, -s * 0.3); g.lineTo(s * 0.3, -s * 0.5); g.lineTo(s * 0.5, s * 0.35); g.lineTo(-s * 0.3, s * 0.4); g.fill(); } else { g.fillStyle = S; g.beginPath(); g.ellipse(0, 0, s, s * 0.76, 0, 0, TAU); g.fill(); g.strokeStyle = I; g.lineWidth = Math.max(0.6, s * 0.035); for (let i = 1; i < 5; i++) { g.beginPath(); g.ellipse(0, 0, s * (0.9 - i * 0.16), s * (0.67 - i * 0.12), 0, 0, TAU); g.stroke(); } g.strokeStyle = T; } g.restore(); }
  g.globalAlpha = 1; quiet(I, "left", phone ? 0.5 : 0.52);
} };

/* 14. jelly: a cell that wobbles when you poke it, while the pieces slip in */
const M = 72, skin = Array.from({ length: M }, () => ({ o: 0, v: 0 }));
function drawCell(x, y, s, t, soft, dots = 1) {
  const { g } = v, rad = (i, k) => s * 0.46 * (k * (1 + sin(i / M * TAU * 3 + 1) * 0.035 + sin(i / M * TAU * 2 + 4) * 0.04) + (soft ? skin[i % M].o * k * k : 0)), loop = k => { g.beginPath(); for (let i = 0; i < M; i++) { const a = i / M * TAU, r = rad(i, k); g.lineTo(x + cos(a) * r, y + sin(a) * r); } g.closePath(); };
  loop(1); g.fillStyle = S; g.fill(); g.strokeStyle = T; g.lineWidth = s * 0.011; loop(0.94); g.stroke(); g.lineWidth = s * 0.004; for (let k = 0.86; k > 0.5; k -= 0.075) { loop(k); g.stroke(); }
  const nx = x + s * 0.03, ny = y - s * 0.03; g.fillStyle = I; ring(nx, ny, s * 0.17); g.fill(); g.strokeStyle = S; for (let i = 1; i < 5; i++) { ring(nx + s * 0.008 * i, ny - s * 0.008 * i, s * (0.17 - i * 0.031)); g.stroke(); }
  g.fillStyle = I; for (let i = 0; i < 16; i++) { const a = i * 2.4 + 0.5, q = s * (0.45 - 0.5 * (1 - dots) * -1 * (0.5 + D(i)) - dots * (0.03 + D(i + 4) * 0.2)), c = s * (0.013 + D(i + 30) * 0.012); g.save(); g.translate(x + cos(a + t * 0.04) * q, y + sin(a + t * 0.04) * q); g.rotate(a + t * 0.3); g.fillStyle = dots < 0.5 ? T : I; g.fillRect(-c, -c * 0.8, c * 2, c * 1.6); g.restore(); }
}
const cell = { pal: [I, S], side: "right", wipe: "drip", draw(t, dt, p) {
  const { B, m } = v, s = B.s, h = Math.min(dt, 0.02);
  for (let i = 0; i < M; i++) { const q = skin[i], a = skin[(i + M - 1) % M].o, b = skin[(i + 1) % M].o; let f = -q.o * 70 + (a + b - 2 * q.o) * 420 - q.v * 2.4; if (fresh(0.4)) { const an = i / M * TAU, x = B.x + cos(an) * s * 0.46, y = B.y + sin(an) * s * 0.46, d = Math.hypot(x - m.x, y - m.y); if (d < s * 0.24) f += (Math.hypot(m.x - B.x, m.y - B.y) < s * 0.46 ? 26 : -26) * (1 - d / (s * 0.24)); } q.f = f; }
  for (const q of skin) { q.v += q.f * h; q.o = clamp(q.o + q.v * h, -0.35, 0.35); } drawCell(B.x, B.y, s, t, true, ramp(p, 0.1, 0.75));
} };

/* 15. the ending: pull back from that one cell until you see whose it is */
const ALL = TRAILS.flat();
export function pullBack(q, t, organ, scan) {
  const { g, W, H, phone } = v, A = v.box("right"), Z = v.box("left"), big = A.s / (CELL[3] / 100), end = Z.s * (phone ? 1.05 : 1.1), px = big * Math.pow(end / big, q), e = ((big - px) / (big - end)) ** 2, bx = mix(A.x, Z.x, ramp(q, 0, 0.8)), by = mix(A.y, Z.y + (phone ? 0 : 0), q), fx = mix(CELL[1], 50, e), fy = mix(CELL[2], 50, e), k = px / 100;
  const inBody = f => { g.save(); g.translate(bx - fx * k, by - fy * k); g.scale(k, k); f(); g.restore(); };
  g.fillStyle = S; g.fillRect(0, 0, W, H);
  if (q > 0.45) inBody(() => { g.lineJoin = "round"; const breathe = (t * 0.5) % 2; for (let i = 7; i >= 0; i--) { const w = (i + breathe) * 2.6; if (w <= 0.2) continue; for (const [c, o] of [[T, 0.34], [S, 0]]) { g.fillStyle = g.strokeStyle = c; g.lineWidth = w + o; g.globalAlpha = c === T ? clamp(1.1 - (i + breathe) / 9) : 1; BODY({ __proto__: null, beginPath: () => g.beginPath(), ellipse: (...a) => g.ellipse(...a), fill: d => d ? g.stroke(d) : g.stroke(), save: () => g.save(), restore: () => g.restore(), translate: (a, b) => g.translate(a, b), scale: (a, b) => g.scale(a, b) }); } } g.globalAlpha = 1; });
  inBody(() => { g.fillStyle = I; BODY(g); g.globalAlpha = organ ? 0.16 : 1; g.strokeStyle = T; g.lineWidth = Math.min(0.42, 7 / k); g.lineCap = "round"; for (const way of TRAILS) { const l = [...way, CELL]; g.beginPath(); l.forEach(([, a, b], i) => { if (!i) g.moveTo(a, b); else { const [, c, d] = l[i - 1]; g.quadraticCurveTo((a + c) / 2 + (i % 2 ? 2 : -2) * sin(t * 0.8 + i) - (i % 2 ? 1 : -1), (b + d) / 2, a, b); } }); g.stroke(); } });
  g.globalAlpha = organ ? 0.16 : 1; for (const [name, a, b, s] of ALL) { const w = k * s, x = bx + (a - fx) * k, y = by + (b - fy) * k; if (w < 1 || x < -w || x > W + w || y < -w || y > H + w) continue; g.fillStyle = I; ring(x, y, w * 0.56); g.fill(); stamp(pic(name, S, T, 500), x, y, w, sin(t * 0.8 + a) * 0.06); }
  drawCell(bx + (CELL[1] - fx) * k, by + (CELL[2] - fy) * k, k * CELL[3], t, false); g.globalAlpha = 1;
  if (organ) inBody(() => { const y = scan * 104 - 2; g.save(); g.beginPath(); g.rect(0, -5, 100, y + 5); g.clip(); g.fillStyle = S; ORGANS[organ](g); g.restore(); if (scan < 1) { g.strokeStyle = T; g.lineWidth = 0.8; g.beginPath(); g.moveTo(14, y); g.lineTo(86, y); g.stroke(); } });
}
export const scenes = { hero, sea, buried, oil, firsts, boom, tiny, wear, rot, found, named, everywhere, blood, cell, reveal: { pal: [I, S], wipe: null }, you: { pal: [S, I], wipe: null, pick: null } };
