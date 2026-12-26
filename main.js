// Runs the page: which scene you are in, how one scene wipes into the next, the string timeline, and the buttons.
// The effects themselves are in scenes.js.
import { S, I, TAU, clamp, ramp, dice, sheet, forget } from "./kit.js";
import { scenes, v, stir, pullBack } from "./scenes.js";
import { FIRSTS, WEAR, PLACES, FOUND } from "./facts.js";
const $ = s => document.querySelector(s), root = document.documentElement, art = $("#art"), g = v.g = art.getContext("2d", { alpha: false }), m = v.m;
const stops = [...document.querySelectorAll("main > section")].map(el => ({ el, name: el.dataset.scene, ch: +el.dataset.ch || 0 })), links = [...document.querySelectorAll("nav a")];
v.say = (id, text) => { const e = $(id); if (e.textContent !== text) e.textContent = text; }; v.set = (id, key, val) => { const e = $(id); if (e[key] !== val) e[key] = val; };
v.calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// split the headings into letters so they can arrive one by one
document.querySelectorAll("h1, section h2").forEach((h, n) => {
  const text = h.textContent; h.setAttribute("aria-label", text); let i = n * 31;
  h.innerHTML = text.split(" ").map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<i style="--a:${(dice[++i] * 2 - 1).toFixed(2)};--b:${(dice[i + 999] * 2 - 1).toFixed(2)}">${c}</i>`).join("")}</span>`).join(" ");
});

let dpr, snap, sg;
v.box = side => { const { W, H, phone } = v, h = innerHeight; return phone ? { x: W / 2 - 8, y: h * 0.275, s: Math.min(W * 0.84, h * 0.42) } : { x: W * (side === "right" ? 0.27 : 0.69), y: h * 0.5, s: Math.min(W * 0.43, h * 0.84) }; };
function resize() {
  v.W = root.clientWidth; v.H = art.clientHeight; v.phone = v.W <= 760; dpr = Math.min(devicePixelRatio, v.phone ? 2 : 1.6);
  art.width = v.W * dpr; art.height = v.H * dpr; [snap, sg] = sheet(art.width, art.height); wipe = null; stops.forEach(s => { s.top = s.el.offsetTop; s.len = s.el.offsetHeight; });
}

/* ---------- wipes: the old scene leaves in a different way each time. k runs from 0 to 1 ---------- */
const wipes = {                              // each one outlines the part of the OLD picture that is still there
  wave(k, W, H) { const y = H * (1.12 - k * 1.25); g.moveTo(0, 0); g.lineTo(W, 0); for (let x = W; x >= -20; x -= 20) g.lineTo(x, y + Math.sin(x * 0.009 + k * 7) * 34 + Math.sin(x * 0.021 - k * 9) * 14); },
  sink(k, W, H) { const y = H * (k * 1.25 - 0.12); g.moveTo(0, H); g.lineTo(W, H); for (let x = W; x >= -20; x -= 20) g.lineTo(x, y + Math.sin(x * 0.007 + 2) * 40 + Math.sin(x * 0.03) * 7); },
  iris(k, W, H, B) { g.rect(0, 0, W, H); const r = Math.hypot(W, H) * k * 1.05; for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, q = r * (1 + Math.sin(a * 6 + k * 5) * 0.06); g[i ? "lineTo" : "moveTo"](B.x + Math.cos(a) * q, B.y + Math.sin(a) * q); } g.closePath(); },
  slats(k, W, H) { const n = 16; for (let i = 0; i < n; i++) { const q = 1 - clamp(k * 1.7 - i / n * 0.7), w = W / n; g.rect(i * w, 0, w * q + (q ? 1 : 0), H); } },
  tiles(k, W, H) { const c = Math.max(W, H) / 13; for (let y = 0; y * c < H; y++) for (let x = 0; x * c < W; x++) { const q = 1 - clamp(k * 2 - dice[y * 31 + x]); if (q > 0) g.rect((x + 0.5 - q / 2) * c - 0.5, (y + 0.5 - q / 2) * c - 0.5, c * q + 1, c * q + 1); } },
  drip(k, W, H) { const n = 22, w = W / n; for (let i = 0; i < n; i++) { const y = H * clamp(k * 1.8 - dice[i + 70] * 0.8, 0, 1.1); g.moveTo(i * w, H); g.lineTo(i * w, y - w / 2); g.quadraticCurveTo(i * w, y, (i + 0.5) * w, y); g.quadraticCurveTo((i + 1) * w + 1, y, (i + 1) * w + 1, y - w / 2); g.lineTo((i + 1) * w + 1, H); g.closePath(); } },
  tear(k, W, H) { const x = W * (1.15 - k * 1.35); g.moveTo(0, 0); for (let i = 0; i <= 26; i++) g.lineTo(x + (i % 2 ? 26 : -18) + dice[i] * 44 + i * 5, i / 26 * H); g.lineTo(0, H); },
  blow(k, W, H) { const n = 34, h = H / n; for (let i = 0; i < n; i++) { const x = W * clamp(k * 1.9 - dice[i + 20] * 0.9); g.rect(x, i * h, W - x, h + 1); } },
};
let wipe = null;

/* ---------- the string timeline ---------- */
const string = { a: 0, v: 0 }; let lastY = 0;
function drawString(dt, sy, far, fg) {
  const { W, H, phone, calm } = v, x0 = W - (phone ? 14 : 34), top = innerHeight * 0.16, len = innerHeight * 0.68;
  string.v += (sy - lastY) * 0.9; if (Math.abs(m.x - x0) < 14 && performance.now() - m.at < 60) string.v += clamp(m.vx * 0.06, -90, 90); lastY = sy; string.v += (-string.a * 900 - string.v * 5) * dt; string.a = calm ? 0 : clamp(string.a + string.v * dt, -11, 11);
  const X = y => x0 + Math.sin(clamp((y - top) / len) * Math.PI * 4) * string.a, run = (a, b, w) => { g.beginPath(); for (let y = a; y < b; y += 8) g.lineTo(X(y), y); g.lineTo(X(b), b); g.lineWidth = w; g.stroke(); };
  g.lineCap = "round"; g.strokeStyle = fg === S ? I : S; run(-10, H + 10, 6); if (far > 0) run(-10, top + len * far, phone ? 8 : 10); g.strokeStyle = fg; run(-10, H + 10, 1.6); if (far > 0) run(-10, top + len * far, phone ? 4 : 5.5);
}

/* ---------- every frame ---------- */
let now = null, name = "", last = 0, t = 0, look = "", scan = 1;
function dress(pal) { if (look === pal[0]) return; look = pal[0]; root.style.setProperty("--bg", pal[0]); root.style.setProperty("--fg", pal[1]); }
function frame(ms) {
  requestAnimationFrame(frame); const dt = Math.min((ms - last) / 1000, 0.033); last = ms; const sy = scrollY, end = stops.at(-1), { W, H } = v; root.classList.toggle("at-top", sy < innerHeight * 0.8);
  if (sy > end.top + end.len) return; t += v.calm ? 0 : dt;
  const stop = stops.findLast(s => s.top <= sy + innerHeight * 0.5) ?? stops[0], p = clamp((sy - stop.top) / (stop.len - innerHeight));
  if (stop.name !== name) {
    const next = scenes[stop.name]; if (now) { now.held = false; if (!v.calm && next.wipe) { sg.drawImage(art, 0, 0); wipe = { k: 0, kind: next.wipe }; } } name = stop.name; now = next; v.B = v.box(now.side ?? "left"); now.enter?.();
    stops.forEach(s => s.el.classList.toggle("on", s === stop));
  }
  v.B = v.box(now.side ?? "left"); const q = name === "you" ? 1 : name === "reveal" ? ramp(p, 0.02, 0.86) * 0.35 + clamp((p - 0.02) / 0.84) * 0.65 : 0;
  dress(name === "reveal" && q > 0.72 ? scenes.you.pal : now.pal);
  const chapters = links.map((a, i) => { const c = stops.filter(s => s.ch === i + 1); return clamp((sy + innerHeight * 0.5 - c[0].top) / (c.at(-1).top + c.at(-1).len - innerHeight - c[0].top + innerHeight * 0.5)); }), at = chapters.findLastIndex(k => k > 0);
  links.forEach((a, i) => { a.classList.toggle("here", i === at); a.classList.toggle("done", i < at); if (i === at) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });

  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; g.lineCap = "butt"; g.lineJoin = "round"; scan = Math.min(1, scan + dt * 0.9);
  if (name === "reveal" || name === "you") pullBack(q, t, name === "you" ? now.pick : null, v.calm ? 1 : scan); else { g.fillStyle = now.pal[0]; g.fillRect(0, 0, W, H); now.draw(t, dt, p); }
  if (wipe) { wipe.k += dt / 0.95; if (wipe.k >= 1) wipe = null; else { const k = wipe.k * wipe.k * (3 - 2 * wipe.k); g.save(); g.beginPath(); wipes[wipe.kind](k, W, H, v.B); g.clip("evenodd"); g.drawImage(snap, 0, 0, W, H); g.restore(); } }
  drawString(dt, sy, at < 0 ? 0 : Math.min(1, (at + chapters[at]) / 4), look === I ? S : I); m.v *= 0.9; m.vx *= 0.88; m.vy *= 0.88;
}

/* ---------- hands ---------- */
let stirred = 0;
addEventListener("pointermove", e => {
  const now = performance.now(), gap = Math.max(8, now - m.at); if (gap < 200) { m.vx = clamp((e.clientX - m.x) / gap * 1000, -4000, 4000); m.vy = clamp((e.clientY - m.y) / gap * 1000, -4000, 4000); m.v = Math.max(m.v, Math.hypot(m.vx, m.vy)); } m.x = e.clientX; m.y = e.clientY; m.at = now;
  if (now - stirred > 130) { stirred = now; stir.push({ x: m.x, y: m.y, t: now / 1000 }); if (stir.length > 14) stir.shift(); }
});
function hold(id, scene) {
  const b = $(id), off = () => { scene.held = false; }; b.addEventListener("pointerdown", e => { b.setPointerCapture(e.pointerId); scene.held = true; }); for (const e of ["pointerup", "pointercancel", "blur", "keyup"]) b.addEventListener(e, off);
  b.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); scene.held = true; } }); b.addEventListener("contextmenu", e => e.preventDefault());
}
hold("#press", scenes.oil); hold("#squeeze", scenes.tiny); $("#rub").onclick = () => { scenes.wear.robot = 1.6; };
$("#boomYear").oninput = e => { scenes.boom.yr = +e.target.value; }; $("#rotTime").oninput = e => { scenes.rot.years = +e.target.value; };
function picker(box, out, scene, data, html, done) {
  const b = {}, show = () => { for (const k in b) b[k].setAttribute("aria-pressed", k === scene.pick); $(out).innerHTML = html(data[scene.pick]); done?.(scene.pick); };
  for (const id in data) { b[id] = document.createElement("button"); b[id].textContent = data[id].name; b[id].onclick = () => { scene.pick = id; scan = 0; show(); }; $(box).append(b[id]); } show();
}
const plain = d => d.fact;
picker("#firstPicks", "#firstFact", scenes.firsts, FIRSTS, plain, k => v.say("#firstDate", { ball: "1869", phone: "1907", stocking: "1935" }[k]));
picker("#wearPicks", "#wearFact", scenes.wear, WEAR, plain); picker("#placePicks", "#placeFact", scenes.everywhere, PLACES, plain);
picker("#youPicks", "#youFact", scenes.you, FOUND, d => d ? `<p class="sure">${[1, 2, 3].map(i => `<i class="${i <= d.sure ? "full" : ""}"></i>`).join("")}${d.word}</p><p>${d.fact}</p>` : "<p>Nobody can yet say how much is in you, or what it does there.</p>");

addEventListener("resize", resize); resize(); document.fonts?.ready.then(() => { forget(); resize(); }); requestAnimationFrame(frame);
// for checking a scene quickly: jump("reveal", .5)
window.jump = (n, k = 0.5) => { const s = stops.find(s => s.name === n); scrollTo({ top: s.top + k * (s.len - innerHeight), behavior: "instant" }); };
