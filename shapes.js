// Every flat drawing on the site. Each one lives in a 100 x 100 box.
// g is a 2D canvas context. ink(n) picks the colour: 0 main, 1 second colour, 0.5 halftone dots, -1 cut a hole.
const TAU = Math.PI * 2;
const dot = (g, x, y, r, r2 = r, a = 0) => { g.beginPath(); g.ellipse(x, y, r, r2, a, 0, TAU); g.fill(); };
const box = (g, x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const path = (g, d) => g.fill(new Path2D(d));
const line = (g, d, w) => { g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.strokeStyle = g.fillStyle; g.stroke(new Path2D(d)); };

export const SHAPES = {
  /* the ancient sea */
  diatom(g, ink) { ink(0); dot(g, 50, 50, 44); ink(-1); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; dot(g, 50 + Math.cos(a) * 27, 50 + Math.sin(a) * 27, 6.5); } ink(1); dot(g, 50, 50, 12); },
  star(g, ink) { ink(0); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; line(g, `M50 50L${50 + Math.cos(a) * 45} ${50 + Math.sin(a) * 45}`, 5); } dot(g, 50, 50, 23); ink(1); dot(g, 50, 50, 11); },
  boat(g, ink) { ink(0); path(g, "M3 50Q50 12 97 50Q50 88 3 50Z"); ink(-1); for (const x of [26, 38, 62, 74]) box(g, x - 1.7, 38, 3.4, 24, 1.7); ink(1); dot(g, 50, 50, 8); },
  copepod(g, ink) { ink(0); path(g, "M30 34Q50 12 70 34Q74 62 50 76Q26 62 30 34Z"); line(g, "M50 72L50 92M50 88L40 98M50 88L60 98", 4.5); line(g, "M42 26Q22 22 4 44M58 26Q78 22 96 44", 4); ink(1); dot(g, 50, 30, 6); },
  chain(g, ink) { for (let i = 0; i < 5; i++) { ink(0); dot(g, 14 + i * 18, 50 + Math.sin(i * 1.3) * 10, 11); ink(1); dot(g, 14 + i * 18, 50 + Math.sin(i * 1.3) * 10, 4); } },

  /* underground */
  core(g, ink) {
    ink(0); box(g, 24, 2, 52, 96, 3); g.save(); g.beginPath(); g.roundRect(24, 2, 52, 96, 3); g.clip();
    const wave = (y, h, t) => { ink(t); path(g, `M20 ${y}Q37 ${y - 4} 50 ${y}T80 ${y}V${y + h}Q63 ${y + h + 4} 50 ${y + h}T20 ${y + h}Z`); };
    wave(12, 10, 0.5); wave(30, 3, -1); wave(42, 14, 1); wave(66, 3, -1); wave(76, 9, 0.5);
    ink(-1); [[34, 26], [58, 38], [44, 62], [66, 60], [36, 92], [62, 93]].forEach(([x, y]) => dot(g, x, y, 2.6)); g.restore();
  },
  drop(g, ink) { ink(0); path(g, "M50 3C62 26 84 44 84 65A34 33 0 0 1 16 65C16 44 38 26 50 3Z"); ink(1); path(g, "M28 62Q26 84 47 88Q34 78 34 62Z"); },

  /* the first plastics */
  ball(g, ink) { ink(0); dot(g, 50, 50, 44); g.save(); g.beginPath(); g.arc(50, 50, 44, 0, TAU); g.clip(); ink(0.5); box(g, 0, 28, 100, 44); g.restore(); ink(0); dot(g, 50, 50, 17); ink(-1); g.font = "900 25px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("9", 50, 51.5); },
  phone(g, ink) {
    ink(0); path(g, "M33 38H67Q71 60 88 76V90Q88 94 84 94H16Q12 94 12 90V76Q29 60 33 38Z"); path(g, "M4 26Q6 6 50 6T96 26V38Q96 42 92 42H76Q72 42 72 38V31Q50 25 28 31V38Q28 42 24 42H8Q4 42 4 38Z");
    ink(1); dot(g, 50, 67, 19); ink(0); dot(g, 50, 67, 7); for (let i = 0; i < 9; i++) { const a = i / 11 * TAU - 0.8; dot(g, 50 + Math.cos(a) * 13.4, 67 + Math.sin(a) * 13.4, 2.8); }
  },
  stocking(g, ink) { ink(0.5); path(g, "M36 4H66Q68 36 62 58Q60 68 70 74L88 84Q95 88 91 95H54Q38 92 38 74Q42 40 36 4Z"); ink(0); path(g, "M35 3H67L66 19H37Z"); path(g, "M38 72Q38 92 54 95Q58 84 48 74Z"); path(g, "M76 77L88 84Q95 88 91 95H72Q70 84 76 77Z"); },

  /* things we made */
  bottle(g, ink) { ink(1); path(g, "M40 3H60L58 11H42Z"); ink(0); path(g, "M44 13H56C55 25 70 30 70 44C70 54 63 57 63 64C63 72 70 75 70 84C70 94 66 98 50 98C34 98 30 94 30 84C30 75 37 72 37 64C37 57 30 54 30 44C30 30 45 25 44 13Z"); ink(-1); for (const y of [38, 47, 81, 90]) line(g, `M36 ${y}Q50 ${y + 5} 64 ${y}`, 1.6); ink(1); line(g, "M42 64Q50 67 58 64", 3); },
  cup(g, ink) { ink(1); path(g, "M22 8Q22 4 26 4H74Q78 4 78 8L80 16H20Z"); ink(0); path(g, "M24 18H76L69 93Q68 97 64 97H36Q32 97 31 93Z"); ink(0.5); path(g, "M27.5 40H72.5L70 68H30Z"); },
  bag(g, ink) { ink(0); path(g, "M50 26C38 24 30 6 20 6C12 8 24 20 36 29C14 40 4 62 9 82C14 98 34 92 50 96C66 92 88 100 92 82C96 60 84 40 64 29C76 20 88 8 80 6C70 6 62 24 50 26Z"); ink(-1); for (const d of ["M46 31C36 46 24 58 22 80", "M50 32C48 50 44 66 45 86", "M54 31C62 46 66 62 66 84", "M59 31C72 42 80 56 80 72"]) line(g, d, 1.7); ink(1); line(g, "M40 28Q50 33 60 28", 4.5); },
  radio(g, ink) { ink(0); line(g, "M70 28L88 5", 4); box(g, 6, 27, 88, 60, 9); ink(0.5); dot(g, 34, 57, 21); ink(-1); box(g, 63, 38, 23, 7, 2); ink(1); dot(g, 74.5, 64, 9.5); },
  tube(g, ink) { ink(0); path(g, "M12 13H88Q80 42 66 66H34Q20 42 12 13Z"); box(g, 7, 2, 86, 9, 2); ink(0.5); path(g, "M18 22H82Q78 34 72 46H28Q22 34 18 22Z"); ink(1); box(g, 36, 68, 28, 17, 3); },

  /* things that wear away */
  tyre(g, ink) { ink(0); for (let i = 0; i < 26; i++) { g.save(); g.translate(50, 50); g.rotate(i / 26 * TAU); box(g, -3.7, -49, 7.4, 11, 1.4); g.restore(); } dot(g, 50, 50, 44); ink(-1); dot(g, 50, 50, 25); ink(1); dot(g, 50, 50, 21); ink(-1); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; dot(g, 50 + Math.cos(a) * 13, 50 + Math.sin(a) * 13, 4); } },
  shirt(g, ink) { ink(0); path(g, "M33 8Q50 22 67 8L82 14L98 37L84 47L77 39V92Q50 97 23 92V39L16 47L2 37L18 14Z"); ink(1); path(g, "M23 48H77V56H23Z"); path(g, "M23 64H77V72H23Z"); ink(0.5); path(g, "M18 14L2 37L16 47L23 39Z"); path(g, "M82 14L98 37L84 47L77 39Z"); },
  ship(g, ink) { ink(0); path(g, "M3 56H97Q93 82 80 90H20Q7 78 3 56Z"); box(g, 26, 34, 34, 20, 2); box(g, 42, 12, 11, 24, 1); ink(1); box(g, 42, 17, 11, 6); path(g, "M9 74H92Q87 86 80 90H20Q13 84 9 74Z"); ink(-1); for (const x of [31, 40, 49]) box(g, x, 40, 5.5, 5.5, 1); },

  /* breaking down */
  apple(g, ink) { ink(0); path(g, "M22 20Q36 10 50 19Q64 10 78 20Q80 30 64 34Q52 50 64 68Q80 72 78 82Q64 94 50 87Q36 94 22 82Q20 72 36 68Q48 50 36 34Q20 30 22 20Z"); line(g, "M50 18Q50 8 57 3", 4); ink(1); dot(g, 47, 48, 2.6, 5); dot(g, 53.5, 54, 2.6, 5); },
  trawl(g, ink) { ink(0); path(g, "M2 38H50Q48 53 41 58H12Q4 52 2 38Z"); box(g, 13, 23, 18, 13, 1); line(g, "M37 38V9", 2.5); line(g, "M37 12L58 34M48 46L66 56", 1.8); ink(0.5); path(g, "M62 40Q96 50 97 66Q92 80 62 76Q72 58 62 40Z"); ink(1); box(g, 13, 27, 18, 4); },
  five(g, ink) { ink(0); g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 74px 'Hanken Grotesk', sans-serif"; g.fillText("5", 50, 38); g.font = "900 26px 'Hanken Grotesk', sans-serif"; g.fillText("mm", 50, 74); ink(1); box(g, 24, 91, 52, 3); box(g, 24, 86, 3, 13); box(g, 73, 86, 3, 13); },

  /* everywhere */
  mountain(g, ink) { ink(0); path(g, "M0 96L34 38L50 62L66 44L100 96Z"); ink(1); path(g, "M34 38L23 57L30 54L35 60L40 54L45 55Z"); path(g, "M66 44L57 55L63 57L68 54L73 58L75 57Z"); ink(0); dot(g, 60, 21, 13); dot(g, 44, 23, 9); dot(g, 76, 24, 9); box(g, 36, 23, 48, 10, 5); },
  wheat(g, ink) { ink(0); line(g, "M50 98V14", 3); path(g, "M50 92Q22 88 14 56Q40 62 50 92Z"); path(g, "M50 84Q74 78 84 50Q58 56 50 84Z"); for (let i = 0; i < 4; i++) { dot(g, 38.5, 19 + i * 12, 4.6, 8.4, -0.75); dot(g, 61.5, 19 + i * 12, 4.6, 8.4, 0.75); } dot(g, 50, 9, 4.6, 8.4); ink(1); [[50, 94], [50, 76], [50, 62], [38.5, 43], [61.5, 31], [50, 9]].forEach(([x, y]) => dot(g, x, y, 2.8)); },
  fish(g, ink) { ink(0); path(g, "M4 52Q28 20 62 34Q74 40 80 48L97 28Q92 52 97 76L80 57Q72 68 58 72Q26 80 4 52Z"); path(g, "M36 29Q48 12 62 18L58 36Z"); ink(1); path(g, "M35 58Q48 50 62 58Q50 70 35 58Z"); ink(-1); dot(g, 19, 47, 3); line(g, "M31 36Q38 50 31 65", 2); },
  amphipod(g, ink) { ink(0); line(g, "M22 42Q28 18 54 22T82 56Q82 74 68 80", 22); ink(-1); for (const d of ["M38 12L41 37", "M56 11L53 35", "M73 22L63 41", "M84 40L70 50", "M95 60L71 62"]) line(g, d, 1.8); ink(0); line(g, "M22 40Q8 44 4 60M24 44Q14 54 14 70", 3); line(g, "M40 36L34 60M50 36L46 64M58 42L56 70M64 52L60 76", 3.6); ink(1); dot(g, 22, 38, 4); },

  /* in us */
  blood(g, ink) { [[26, 24, 19, -0.3], [70, 20, 15, 0.5], [50, 52, 23, 0.2], [18, 66, 14, 0.8], [83, 58, 15, -0.4], [34, 87, 12, 0], [71, 85, 14, 0.4]].forEach(([x, y, r, a]) => { ink(0); dot(g, x, y, r, r * 0.82, a); ink(0.5); dot(g, x, y, r * 0.48, r * 0.36, a); }); ink(1); [[47, 26, 3], [48, 77, 3.4], [88, 38, 2.6], [32, 45, 2.4], [8, 46, 2.8]].forEach(([x, y, r]) => box(g, x - r, y - r, r * 2, r * 2, 1)); },
  cell(g, ink) {
    ink(0); path(g, "M50 3Q72 0 86 18Q101 36 96 58Q92 84 68 94Q44 102 22 88Q0 74 4 46Q8 8 50 3Z");
    ink(1); dot(g, 56, 45, 19, 17); ink(0); dot(g, 60, 42, 6); ink(-1); line(g, "M22 34Q31 28 36 36", 5); line(g, "M66 77Q76 78 80 69", 5); line(g, "M22 66Q30 74 38 69", 5);
    ink(1); [[27, 50, 3], [48, 80, 3], [80, 32, 2.6], [40, 18, 2.6]].forEach(([x, y, r]) => box(g, x - r, y - r, r * 2, r * 2, 1));
  },
};

/* ---------- the person ---------- */
export const BODY = g => {                   // same 100 x 100 box; one half, drawn twice
  const half = "M49.6 14H53.6C53.4 18 53.8 20.4 57 21.6C62 23 67.6 23.4 70 28C72.4 33 74 42 77 49C79 54 80.4 58 80.6 62C80.6 65.4 78.4 66.6 76.6 64.4C74.6 61.6 73.4 57 71.6 53C69 47.4 66.6 42 65.6 36.6C65.4 41 63.8 44.6 64 48.6C64.2 53 66.6 56 66.9 62C67.2 71 65.4 82 64.4 93C66.6 94.6 68.4 96.4 67.6 98C67 99 58 99 55.6 98.6C54.4 98 55 95 54.9 92C54.6 82 52.6 72 50.9 63H49.6Z";
  dot(g, 50, 9.2, 6.7, 8.2); path(g, half); g.save(); g.translate(100, 0); g.scale(-1, 1); path(g, half); g.restore();
};
// the journey, laid out in the body: one chapter in each limb, every trail leading to the same cell. [drawing, x, y, size]
export const CELL = ["cell", 50, 33.5, 9.5];
export const TRAILS = [
  [["diatom", 39.8, 93.5, 5.4], ["star", 39.4, 85.6, 6.6], ["copepod", 40.2, 77, 7], ["core", 41, 67.4, 8.4], ["drop", 42, 55.6, 8.6]],
  [["ball", 60.2, 93.5, 5.4], ["radio", 60.6, 85.6, 7], ["cup", 59.8, 76.4, 7.6], ["bottle", 59, 65.4, 9.8], ["phone", 58, 54, 8.4]],
  [["tube", 22.6, 58.6, 4.6], ["shirt", 25.8, 50.6, 5.6], ["ship", 28.6, 43, 5.8], ["tyre", 31, 35.4, 6], ["bag", 35.4, 27.4, 6.8]],
  [["trawl", 77.4, 58.6, 4.8], ["amphipod", 74.2, 50.6, 5.4], ["fish", 71.4, 43, 6], ["wheat", 69, 35, 6.4], ["five", 64.6, 27.4, 6.4]],
  [["mountain", 50, 9.4, 8.6]], [["blood", 50, 45.6, 8]],
];
export const ORGANS = {
  gut: g => { line(g, "M43 50Q50 46 57 50Q57 54 50 53.5Q43 53 43 57Q50 60 57 57", 3); },
  blood: g => { line(g, "M50 20V58L41.4 66V92M50 58L58.6 66V92M50 27Q36 24 32 34L24.6 54M50 27Q64 24 68 34L75.4 54", 1.8); dot(g, 52, 33, 3.8, 4.4, 0.4); },
  lungs: g => { path(g, "M47.6 26Q40 25 38 40Q44 43 47.6 39Z"); path(g, "M52.4 26Q60 25 62 40Q56 43 52.4 39Z"); },
  artery: g => { line(g, "M47.8 14V24M52.2 14V24", 1.8); },
  placenta: g => { dot(g, 50, 54.5, 6.4, 5); },
  brain: g => { dot(g, 50, 6.6, 5.2, 4.2); },
};
