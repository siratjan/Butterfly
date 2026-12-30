// Kulisse von Raum 4: der See in der Stadt mit Rathauskuppel, Fackeltraeger-Saeule, Baumreihen, Steg, Booten, Schwaenen und Laternen. Alles aus Code.
import { TAU, misch, weich, wuerfel, V, farbe, Netz, Form, NETZ_FELDER } from './kern.js';
import { drehe, walze, kasten, MATT, METALL, LACK, HOLZ, GLAS, TUCH, GLUT, MESSING } from './dinge.js';
import { haus, setze } from './ufer.js';
const FASSADE = 8, STEIN = 9, DACH = 11;
export const UFER = { west: -68, ost: 60, nord: -132, sued: 34 };
const form = (gl, n) => new Form(gl, n.v, NETZ_FELDER, n.i);

/* Das Neue Rathaus, vereinfacht: Sandstein, Giebel, Ecktuerme und die hohe Kuppel */
export function rathaus(n, x, z, s) {
  const S = farbe('#d8bd92'), D = farbe('#5d7468'), K = farbe('#79a692'), p = (a, b, c) => [x + a * s, b * s, z + c * s];
  const block = (a, y0, y1, c, b, t, f = S, m = FASSADE) => n.quader(p(a, (y0 + y1) / 2, c - t / 2), [b * s, (y1 - y0) * s, t * s], f, m);
  const dach = (a, y, c, b, t, h, f = D) => { const e = 0.8, v = p(a, y, c + e), r = p(a, y, c - t - e), o = p(a, y + h, c - t / 2), q = b / 2 * s; n.stueck([[v[0] - q, v[1], v[2]], [v[0] + q, v[1], v[2]], [r[0] - q, r[1], r[2]], [r[0] + q, r[1], r[2]], [o[0] - q, o[1], o[2]], [o[0] + q, o[1], o[2]]], [0, 1, 4, 1, 5, 4, 2, 4, 3, 3, 4, 5], f, DACH, true); };
  const spitz = (a, y, c, b, t, h, f = D) => { const q = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([i, j]) => p(a + i * b / 2, y, c - t / 2 + j * t / 2)); n.stueck([...q, p(a, y + h, c - t / 2)], [0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4], f, DACH, true); };
  const giebel = (a, y, c, b, h) => { const q = b / 2; n.stueck([p(a - q, y, c), p(a + q, y, c), p(a + q * 0.55, y + h * 0.5, c), p(a - q * 0.55, y + h * 0.5, c), p(a, y + h, c)], [0, 1, 2, 0, 2, 3, 3, 2, 4], S, FASSADE, true); };
  const turm = (a, c, r, h, dh) => { drehe(n, [[0, r], [h - 2, r], [h - 1.6, r * 1.12], [h, r * 1.12]].map(q => q.map(w => w * s)), S, MATT, 14, p(a, 0, c)); drehe(n, [[h, r * 1.2], [h + dh * 0.35, r * 0.75], [h + dh * 0.8, r * 0.18], [h + dh, 0.05]].map(q => q.map(w => w * s)), K, MATT, 14, p(a, 0, c)); };
  block(0, 0, 21, 0, 112, 40); dach(0, 21, 0, 112, 40, 11); for (const q of [-1, 1]) { block(q * 52, 0, 26, 3, 17, 46); spitz(q * 52, 26, 3, 19, 48, 14); turm(q * 43, 3, 2.6, 27, 9); turm(q * 60, 3, 2.6, 27, 9); giebel(q * 30, 21, 0.4, 14, 11); }
  block(0, 0, 29, 6, 38, 52); dach(0, 29, 6, 38, 52, 12); giebel(0, 29, 6.4, 22, 17); for (const q of [-1, 1]) { turm(q * 18, 6, 3.0, 36, 13); giebel(q * 13, 29, 6.2, 9, 9); }
  block(0, 0, 50, -10, 29, 29); for (const q of [-1, 1]) for (const c of [-10, -39]) turm(q * 14, c, 2.5, 54, 9);
  const m = p(0, 0, -24.5); drehe(n, [[48, 13.4], [51, 13.4], [51.5, 12.2], [62, 12.0], [62.4, 13.6], [64, 13.6]].map(q => q.map(w => w * s)), S, MATT, 36, m);
  for (let i = 0; i < 16; i++) { const w = i / 16 * TAU; n.quader([m[0] + Math.sin(w) * 12.2 * s, 56.5 * s, m[2] + Math.cos(w) * 12.2 * s], [2.1 * s, 7.5 * s, 0.7 * s], farbe('#33302c'), MATT, w); }
  drehe(n, [[64, 13.0], [69, 13.3], [75, 12.4], [81, 10.2], [86, 7.0], [89, 4.6]].map(q => q.map(w => w * s)), K, MATT, 36, m); for (let i = 0; i < 12; i++) { const w = i / 12 * TAU + 0.13; n.rohr([[64, 13.2], [69, 13.5], [75, 12.6], [81, 10.4], [86, 7.2], [89, 4.8]].map(([y, r]) => [m[0] + Math.sin(w) * r * s, y * s, m[2] + Math.cos(w) * r * s]), 0.28 * s, 5, V.mal(K, 0.75), MATT); }
  drehe(n, [[89, 4.9], [90, 4.9], [90.2, 3.2], [96, 3.1], [96.4, 4.0], [97, 3.6], [100, 1.6], [102, 0.5], [107, 0.08]].map(q => q.map(w => w * s)), K, MATT, 18, m); n.quader([m[0], 93.2 * s, m[2]], [6.6 * s, 4.2 * s, 2.2 * s], farbe('#ffc26a'), GLUT); n.quader([m[0], 93.2 * s, m[2]], [2.2 * s, 4.2 * s, 6.6 * s], farbe('#ffc26a'), GLUT);
}
function fackeltraeger(n, x, z) {
  const S = farbe('#c9b893'), B = farbe('#8f7440'); kasten(n, [x - 1.5, 0.5, z - 1.5], [x + 1.5, 1.7, z + 1.5], 0.1, S, STEIN); kasten(n, [x - 0.62, 1.6, z - 0.62], [x + 0.62, 12.6, z + 0.62], 0.05, S, STEIN); kasten(n, [x - 0.8, 12.5, z - 0.8], [x + 0.8, 13.0, z + 0.8], 0.06, S, STEIN);
  for (const s of [-1, 1]) n.glied([x + s * 0.18, 13.1, z + s * 0.12], [x + s * 0.12, 14.3, z], 0.12, 0.17, 8, B, METALL); n.glied([x, 14.4, z], [x, 15.3, z], 0.24, 0.30, 10, B, METALL); n.kugel([x, 15.85, z], 0.21, 10, B, METALL); n.glied([x - 0.3, 15.3, z], [x - 0.5, 14.5, z + 0.1], 0.10, 0.08, 7, B, METALL); n.glied([x + 0.3, 15.35, z], [x + 0.55, 16.3, z + 0.1], 0.10, 0.08, 7, B, METALL); n.rohr([[x + 0.55, 16.2, z + 0.1], [x + 0.60, 16.8, z + 0.1]], u => 0.06 + 0.07 * u, 7, B, METALL); n.kugel([x + 0.62, 17.05, z + 0.1], [0.15, 0.28, 0.15], 9, farbe('#ffb054'), GLUT);
}

export const START = [0, 0, 5]; // hier legt das Boot ab
export function bauSee(gl) {
  const n = new Netz(), r = wuerfel(5), U = UFER, W = farbe('#7f9a4a'), S = farbe('#b8a88a'), P = farbe('#d3c09a'), mx = (U.west + U.ost) / 2, b = U.ost - U.west, mz = (U.nord + U.sued) / 2, h = U.sued - U.nord;
  // Wiesen rundherum, Ufermauer und Promenade
  for (const [x, z, bx, bz] of [[mx, U.nord - 75, 420, 150], [mx, U.sued + 60, 420, 120], [U.west - 75, mz, 150, h], [U.ost + 75, mz, 150, h]]) n.quader([x, 0.14, z], [bx, 0.6, bz], W, MATT);
  for (const [x, z, bx, bz] of [[mx, U.nord, b, 0.7], [mx, U.sued, b, 0.7], [U.west, mz, 0.7, h], [U.ost, mz, 0.7, h]]) n.quader([x, 0.12, z], [bx, 0.92, bz], S, STEIN);
  for (const [x, z, bx, bz] of [[mx, U.nord - 3, b + 12, 4], [U.west - 3, mz, 4, h], [U.ost + 3, mz, 4, h]]) n.quader([x, 0.42, z], [bx, 0.09, bz], P, MATT);
  rathaus(n, 5, -196, 0.50); fackeltraeger(n, -13, U.nord - 6);
  // Haeuser hinter den Baeumen
  const F = ['#efe0c0', '#e3c49a', '#d9b79a', '#cfd3c0', '#dcd0c4', '#c9a58a'], R = ['#8a4a3a', '#6d4a40', '#7c5a48']; let i = 0; const eins = (bb, hh) => { const q = new Netz(); haus(q, 0, 0, 1, bb, hh, 10, F[i % 6], false, r() < 0.45, R[i++ % 3], i * 1.7); return q; };
  for (let x = -120; x < 130;) { const bb = 11 + r() * 7; if (Math.abs(x + bb / 2 - 5) > 42) setze(n, eins(bb, 11 + r() * 5), [x + bb / 2, 0.4, -172 - r() * 6], 0); x += bb + 2 + r() * 5; }
  for (const s of [-1, 1]) for (let z = -120; z < 28;) { const bb = 12 + r() * 8; setze(n, eins(bb, 9 + r() * 5), [s > 0 ? U.ost + 26 + r() * 5 : U.west - 34 - r() * 8, 0.4, z + bb / 2], -s * Math.PI / 2); z += bb + 7 + r() * 12; }
  // Das Stadion am Westufer: helles Ringdach mit Masten
  drehe(n, [[0, 30], [9, 33], [12.5, 35], [13.4, 35.5], [13.6, 34], [12.6, 21]], farbe('#dfe4e6'), MATT, 48, [U.west - 62, 0, -92]); for (let k = 0; k < 14; k++) { const w = k / 14 * TAU, c = Math.cos(w), t = Math.sin(w), m = [U.west - 62, 0, -92]; n.rohr([[m[0] + c * 35, 8, m[2] + t * 35], [m[0] + c * 37, 21, m[2] + t * 37]], 0.35, 5, farbe('#eef1f2'), MATT); n.rohr([[m[0] + c * 37, 21, m[2] + t * 37], [m[0] + c * 24, 13.2, m[2] + t * 24]], 0.12, 4, farbe('#eef1f2'), MATT); }
  // Laternen am Ufer
  const mast = (x, z) => { n.rohr([[x, 0.4, z], [x, 3.9, z]], 0.055, 5, farbe('#23302e'), MATT); n.kugel([x, 4.1, z], 0.26, 10, farbe('#ffd9a0'), GLUT); };
  for (let x = U.west + 4; x < U.ost; x += 8.4) mast(x, U.nord - 1.4); for (let z = U.nord + 6; z < U.sued; z += 11) { mast(U.west - 1.4, z); mast(U.ost + 1.4, z); }
  // Staemme
  for (const [x, z, hh] of BAEUME) n.rohr([[x, 0.2, z], [x + 0.1, hh * 0.5, z], [x, hh * 0.9, z]], u => 0.22 * (1 - u * 0.6), 5, farbe('#56473a'), HOLZ);
  // Steg mit zwei wartenden Booten
  const H = farbe('#9a7a56'); for (let k = 0; k < 34; k++) n.quader([-2.6, 0.42, 1.2 + k * 0.29], [1.7, 0.06, 0.26], V.mal(H, 0.8 + r() * 0.4), HOLZ); for (let k = 0; k < 6; k++) for (const s of [-1, 1]) n.rohr([[-2.6 + s * 0.8, -0.6, 1.5 + k * 1.8], [-2.6 + s * 0.8, k % 2 ? 0.95 : 0.6, 1.5 + k * 1.8]], 0.07, 7, V.mal(H, 0.6), HOLZ); n.quader([-2.6, 0.42, 21], [1.7, 0.06, 20], H, HOLZ);
  for (const [z, f, w] of [[4.4, '#d8432e', 0.05], [7.9, '#2f7fb0', -0.04]]) setze(n, tretboot(f), [-4.5, 0, z], w); drehe(n, [[1.2, 0.16], [1.3, 0.16], [1.55, 0.02]], farbe('#ffcf8a'), GLUT, 12, [-1.8, 0, 1.5]); n.rohr([[-1.8, 0.4, 1.5], [-1.8, 1.22, 1.5]], 0.03, 6, farbe('#23302e'), MATT);
  // Bojen
  for (const [x, z] of [[-24, -36], [19, -44], [-22, -78], [24, -92]]) { drehe(n, [[-0.2, 0.30], [0.1, 0.36], [0.3, 0.30], [0.75, 0.10], [0.85, 0.08]], farbe('#e2542c'), LACK, 16, [x, 0, z]); }
  return form(gl, n);
}

// Baeume am Ufer: [x, z, Hoehe]. Vor dem Rathaus bleibt eine Luecke.
export const BAEUME = (() => {
  const r = wuerfel(31), l = [], U = UFER; for (let x = U.west - 12; x < U.ost + 14; x += 6.4) { const mitte = Math.abs(x - 5); if (mitte > 21) l.push([x + r() * 2, U.nord - 7 - r() * 3, 7 + r() * 3]); if (mitte > 30) l.push([x + 3 + r() * 2, U.nord - 16 - r() * 6, 9 + r() * 3.5]); else if (mitte > 9) l.push([x + r(), U.nord - 26 - r() * 5, 5 + r() * 1.5]); }
  for (let z = U.nord - 2; z < U.sued + 8; z += 7.2) for (const s of [-1, 1]) { const x = s > 0 ? U.ost : U.west; l.push([x + s * (7 + r() * 3), z + r() * 3, 7 + r() * 3]); if (r() < 0.8) l.push([x + s * (15 + r() * 6), z + 3 + r() * 3, 9 + r() * 4]); } return l;
})();
export function bauBaeume(gl) {
  const r = wuerfel(12), d = []; for (const [x, z, h] of BAEUME) { const R = 3.0 + r() * 0.9, k = 46; for (let i = 0; i < k; i++) { const w = r() * TAU, c = r() * 2 - 1, q = Math.cbrt(misch(0.3, 1, r())), s = Math.sqrt(1 - c * c), v = [Math.cos(w) * s, c, Math.sin(w) * s], g = 1 + 0.2 * Math.sin(v[0] * 5 + x) * Math.sin(v[2] * 4 + z); d.push(x + v[0] * R * q * g, h + v[1] * R * 0.95 * q * g, z + v[2] * R * q * g, 1.5 + r() * 0.8, ...V.norm(V.plus(v, [0, 0.35, 0])), r()); } }
  const f = new Form(gl, [-1, -1, 1, -1, 1, 1, -1, 1], [[0, 2]], [0, 1, 2, 0, 2, 3], [[4, 4], [5, 4]]); f.exemplare(new Float32Array(d), d.length / 8); return f;
}

/* ───────────── Das Tretboot. Vorne ist -z, die Wasserlinie bei y = 0 ───────────── */
export const SITZ = 0.40, KURBEL = [0.47, -0.44]; // Sitzabstand von der Mitte, Kurbelachse (y, z)
export const RAD = [0, 0.13, 1.02];
function tretboot(f = '#f4b52c') {
  const n = new Netz(), F = farbe(f), W = farbe('#f3efe4'), D = farbe('#2b3138');
  for (const s of [-1, 1]) n.huelle([[-0.16, 0.10, 1.22, 0.05], [-0.10, 0.17, 1.38, 0.02], [0.02, 0.215, 1.50, 0], [0.13, 0.225, 1.54, 0], [0.19, 0.20, 1.50, 0], [0.205, 0.16, 1.44, 0]].map(([y, rx, rz, z]) => ({ m: [s * 0.56, y, z], rx, rz, e: 2.9 })), 40, p => p[1] > 0.075 && p[1] < 0.135 ? W : F, LACK);
  kasten(n, [-0.66, 0.17, -1.12], [0.66, 0.235, 0.74], 0.03, W, LACK); for (let i = 0; i < 9; i++) n.quader([0, 0.238, -1.0 + i * 0.09], [1.0, 0.006, 0.03], V.mal(W, 0.7), MATT);
  // Bug mit Haltebuegel, Mittelkonsole mit Lenkhebel
  n.huelle([[0.20, 0.52, 0.24], [0.34, 0.50, 0.23], [0.44, 0.43, 0.17], [0.47, 0.36, 0.12]].map(([y, rx, rz], i) => ({ m: [0, y, -1.12 + i * 0.03], rx, rz, e: 4 })), 32, F, LACK); n.rohr([[-0.42, 0.42, -1.16], [-0.40, 0.58, -1.20], [-0.30, 0.64, -1.21], [0.30, 0.64, -1.21], [0.40, 0.58, -1.20], [0.42, 0.42, -1.16]], 0.016, 8, farbe('#cfd4d8'), METALL);
  kasten(n, [-0.085, 0.22, -0.72], [0.085, 0.50, 0.34], 0.03, F, LACK); walze(n, [0, 0.49, -0.05], [0, 1, 0], [[0, 0.045], [0.02, 0.04], [0.03, 0.02]], D, LACK, 16);
  // Zwei Sitze mit Lehne und Armstuetze
  for (const s of [-1, 1]) { kasten(n, [s * SITZ - 0.215, 0.23, 0.08], [s * SITZ + 0.215, 0.50, 0.60], 0.05, W, LACK, 4); kasten(n, [s * SITZ - 0.20, 0.495, 0.10], [s * SITZ + 0.20, 0.535, 0.56], 0.02, D, TUCH); const ab = n.v.length; kasten(n, [-0.21, 0, -0.035], [0.21, 0.56, 0.035], 0.034, W, LACK, 4); kasten(n, [-0.17, 0.05, -0.048], [0.17, 0.50, -0.030], 0.01, D, TUCH); const c = Math.cos(0.17), t = Math.sin(0.17), v = n.v; for (let i = ab; i < v.length; i += 12) for (const [k, o] of [[0, [s * SITZ, 0.47, 0.60]], [3, [0, 0, 0]]]) { const y = v[i + k + 1], z = v[i + k + 2]; v[i + k] += o[0]; v[i + k + 1] = y * c - z * t + o[1]; v[i + k + 2] = y * t + z * c + o[2]; } }
  // Radkasten hinten, unten offen
  const p = [], d = [], N = 14; for (let i = 0; i <= N; i++) { const w = misch(-0.10, Math.PI * 0.70, i / N), y = RAD[1] + 0.05 + Math.sin(w) * 0.42, z = RAD[2] - Math.cos(w) * 0.42; for (const x of [-0.27, 0.27]) p.push([x, y, z]); if (i) d.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); } n.stueck(p, d, F, LACK); for (const s of [-1, 1]) { const q = Array.from({ length: N + 1 }, (_, i) => { const w = misch(-0.10, Math.PI * 0.70, i / N); return [s * 0.27, RAD[1] + 0.05 + Math.sin(w) * 0.42, RAD[2] - Math.cos(w) * 0.42]; }); q.push([s * 0.27, RAD[1] + 0.05, RAD[2]]); n.stueck(q, Array.from({ length: N }, (_, i) => [N + 1, i, i + 1]).flat(), F, LACK, true); }
  n.quader([0, 0.60, 1.02], [0.20, 0.012, 0.32], W, LACK);
  return n;
}
export const bauTretboot = gl => form(gl, tretboot());
export function bauRad(gl) { const n = new Netz(); for (let i = 0; i < 7; i++) { const w = i / 7 * TAU, c = Math.cos(w), s = Math.sin(w), a = 0.10, b = 0.36, q = 0.05; n.stueck([[-0.22, c * a, s * a], [0.22, c * a, s * a], [-0.22, c * b - s * q, s * b + c * q], [0.22, c * b - s * q, s * b + c * q]], [0, 1, 2, 1, 3, 2], farbe('#e9e4d6'), LACK, true); } walze(n, [-0.25, 0, 0], [1, 0, 0], [[0, 0.05], [0.5, 0.05]], farbe('#4a5058'), METALL, 12); return form(gl, n); }
export function bauSchwan(gl) {
  const n = new Netz(), W = farbe('#f7f5ef'); n.huelle([[-0.10, 0.10, 0.22, 0], [-0.04, 0.17, 0.36, 0], [0.06, 0.205, 0.44, 0.01], [0.17, 0.19, 0.42, 0.04], [0.26, 0.13, 0.30, 0.08], [0.31, 0.05, 0.14, 0.12]].map(([y, rx, rz, z]) => ({ m: [0, y, z], rx, rz, e: 2.1 })), 20, W, MATT); for (const s of [-1, 1]) n.huelle([[0.08, 0.03, 0.22, 0.08], [0.18, 0.055, 0.34, 0.14], [0.30, 0.045, 0.30, 0.20], [0.37, 0.015, 0.16, 0.28]].map(([y, rx, rz, z]) => ({ m: [s * 0.155, y, z], rx, rz })), 14, V.mal(W, 0.96), MATT); n.rohr([[0, 0.40, 0.44], [0, 0.26, 0.40], [0, 0.16, 0.30]], u => 0.02 + 0.05 * u, 8, W, MATT);
  n.rohr([[0, 0.12, -0.30], [0, 0.24, -0.42], [0, 0.40, -0.44], [0, 0.55, -0.37], [0, 0.67, -0.34], [0, 0.735, -0.39], [0, 0.72, -0.46]], u => 0.075 - 0.038 * Math.min(1, u * 1.5), 12, W, MATT); n.kugel([0, 0.725, -0.445], [0.045, 0.043, 0.062], 12, W, MATT); n.rohr([[0, 0.72, -0.49], [0, 0.695, -0.575]], u => 0.026 * (1 - u * 0.6), 8, farbe('#e8762c'), LACK); n.kugel([0, 0.742, -0.496], 0.014, 7, farbe('#171310'), LACK); return form(gl, n);
}
export function bauSegler(gl) {
  const n = new Netz(), W = farbe('#f6f1e4'); n.huelle([[-0.25, 0.25, 1.5, 0.1], [0.05, 0.62, 2.3, 0], [0.42, 0.74, 2.6, -0.1], [0.46, 0.66, 2.45, -0.1]].map(([y, rx, rz, z]) => ({ m: [0, y, z], rx, rz, e: 1.7 })), 26, p => p[1] < 0.12 ? farbe('#27507c') : W, LACK); n.rohr([[0, 0.4, -0.3], [0, 7.2, -0.25]], 0.045, 7, farbe('#cfd4d8'), METALL); n.rohr([[0, 1.1, -0.3], [0.35, 1.1, 2.3]], 0.035, 6, farbe('#cfd4d8'), METALL);
  const segel = (A, B, C, bauch) => { const p = [], d = [], N = 9; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const u = i / N, v = j / N * (1 - u), q = V.plus(V.plus(V.mal(A, 1 - u - v), V.mal(B, v)), V.mal(C, u)); q[0] += bauch * 4 * v * (1 - u - v) * (1 + u); p.push(q); if (i && j) { const a = i * (N + 1) + j; d.push(a - N - 2, a - 1, a - N - 1, a - N - 1, a - 1, a); } } n.stueck(p, d, W, TUCH); }; segel([0, 1.2, -0.24], [0.34, 1.2, 2.25], [0, 7.0, -0.22], 0.5); segel([0, 0.7, -2.4], [0.25, 0.9, -0.5], [0, 5.9, -0.35], 0.35); return form(gl, n);
}
export function bauLaterne(gl) {
  const n = new Netz(), P = farbe('#ffb765'), H = farbe('#6b4a2c'), r = y => 0.20 * Math.sqrt(Math.max(0.12, 1 - ((y - 0.27) / 0.235) ** 2)); drehe(n, [[-0.03, 0.20], [0.0, 0.26], [0.035, 0.26], [0.045, 0.10]], H, HOLZ, 24);
  drehe(n, Array.from({ length: 23 }, (_, i) => { const y = 0.05 + i * 0.02; return [y, r(y) * (i % 2 ? 1.025 : 0.985)]; }), P, GLUT, 28); drehe(n, [[0.485, 0.075], [0.50, 0.085], [0.515, 0.085], [0.52, 0.05]], H, HOLZ, 20); n.rohr([[-0.075, 0.51, 0], [-0.05, 0.62, 0], [0, 0.66, 0], [0.05, 0.62, 0], [0.075, 0.51, 0]], 0.006, 6, H, METALL); return form(gl, n);
}

/* ───────────── Rumpf und Kopf der beiden schlichten Figuren, im Sitzen. Ursprung ist die Huefte ───────────── */
export function bauRumpf(gl) {
  const n = new Netz(), W = [1, 1, 1]; n.huelle([[-0.08, 0.110, 0.095, -0.02], [-0.03, 0.158, 0.120, -0.01], [0.06, 0.160, 0.118, 0], [0.17, 0.148, 0.108, 0.002], [0.30, 0.165, 0.114, 0], [0.42, 0.182, 0.116, 0], [0.51, 0.180, 0.100, 0.004], [0.57, 0.128, 0.078, 0.008], [0.61, 0.066, 0.060, 0.010]].map(([y, rx, rz, z]) => ({ m: [0, y, z], rx, rz, e: 2.4 })), 26, W, 1); n.glied([0, 0.57, 0.010], [0, 0.70, -0.004], 0.052, 0.048, 16, W, 1, 2); return form(gl, n);
}
export function bauKopf(gl) { const n = new Netz(); n.huelle(Array.from({ length: 21 }, (_, i) => { const w = Math.PI * misch(0.03, 0.985, i / 20), c = -Math.cos(w), r = Math.sin(w) * (1 + 0.13 * c); return { m: [0, 0.095 + c * 0.140, -0.004 + 0.008 * c], rx: 0.082 * r, rz: 0.105 * r, e: 2 }; }), 30, [1, 1, 1], 1); return form(gl, n); }
