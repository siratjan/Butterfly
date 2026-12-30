// Kulisse von Raum 5: der Teich hinter dem Rathaus mit der Treppe zum Wasser. +z zeigt aufs Wasser, die Wasserlinie liegt bei z = 0.
import { TAU, misch, wuerfel, klemm, V, farbe, Netz, Form, NETZ_FELDER } from './kern.js';
import { drehe, kasten, MATT, LACK, HOLZ, METALL, GLUT } from './dinge.js';
import { setze } from './ufer.js';
import { rathaus } from './maschufer.js';
const STEIN = 9, form = (gl, n) => new Form(gl, n.v, NETZ_FELDER, n.i);

export const TREPPE = { stufen: 6, tief: 0.34, hoch: 0.19, unten: 0.12, breit: 2.2 }, OBEN = TREPPE.unten + TREPPE.stufen * TREPPE.hoch, KANTE = -TREPPE.stufen * TREPPE.tief;
export const stufe = i => TREPPE.unten + i * TREPPE.hoch; // Hoehe der Stufe i, 0 ist die unterste
export const boden = z => z <= KANTE ? OBEN : stufe(klemm(Math.floor(-z / TREPPE.tief + 1e-4), 0, TREPPE.stufen - 1));
export const bodenGlatt = z => klemm(TREPPE.unten + TREPPE.hoch * (-z / TREPPE.tief - 0.4), TREPPE.unten, OBEN);
export const LATERNEN = [[-1.55, -7.3], [1.55, -7.3]], LICHTER = [[-2.39, 1.02, -0.06], [2.39, 1.02, -0.06]]; // Masten oben am Weg, Leuchten auf den Wangen unten

const BAEUME = (() => {
  const r = wuerfel(8), l = []; for (let x = -46; x < 47; x += 5.6) { l.push([x + r() * 2, -13 - r() * 4, 6.5 + r() * 2.5]); l.push([x + 2.5 + r() * 2, -21 - r() * 5, 8.5 + r() * 3]); }
  for (let z = -4; z < 66; z += 6.6) for (const s of [-1, 1]) { l.push([s * (40 + r() * 4), z + r() * 3, 6.5 + r() * 3]); l.push([s * (49 + r() * 6), z + 3 + r() * 3, 8.5 + r() * 3]); }
  for (let x = -44; x < 46; x += 6) if (Math.abs(x - 3) > 22) { l.push([x + r() * 2, 70 + r() * 3, 6 + r() * 2.5]); l.push([x + 3 + r() * 2, 78 + r() * 5, 8 + r() * 3]); } else l.push([x + r() * 2, 79 + r() * 3, 3.6 + r() * 0.8]);
  return l;
})();

export function bauTeich(gl) {
  const n = new Netz(), r = wuerfel(3), T = TREPPE, S = farbe('#b9ac94'), W = farbe('#5f7f3c'), P = farbe('#b8a888'), D = farbe('#22302d'), B = T.breit;
  for (let i = 0; i < T.stufen; i++) kasten(n, [-B, -0.8, KANTE - 0.1], [B, stufe(i), -i * T.tief], 0.018, V.mal(S, 0.94 + 0.05 * (i % 2)), STEIN, 2);
  // Wangen links und rechts mit Kugeln
  for (const s of [-1, 1]) { const x = s * (B + 0.19); kasten(n, [x - 0.19, -0.8, KANTE - 0.35], [x + 0.19, OBEN + 0.20, KANTE * 0.62], 0.03, S, STEIN, 2); kasten(n, [x - 0.19, -0.8, KANTE * 0.64], [x + 0.19, 0.92, KANTE * 0.28], 0.03, S, STEIN, 2); kasten(n, [x - 0.19, -0.8, KANTE * 0.30], [x + 0.19, 0.60, 0.16], 0.03, S, STEIN, 2);
    const L = [x, 0.60, -0.06]; drehe(n, [[0, 0.13], [0.04, 0.14], [0.06, 0.07], [0.20, 0.05], [0.24, 0.12], [0.26, 0.13]], D, LACK, 14, L); drehe(n, [[0.26, 0.10], [0.36, 0.125], [0.50, 0.13], [0.56, 0.11]], farbe('#ffd49a'), GLUT, 16, L); drehe(n, [[0.55, 0.15], [0.58, 0.15], [0.66, 0.06], [0.72, 0.02]], D, LACK, 14, L); for (let k = 0; k < 4; k++) { const w = k / 4 * TAU + 0.78; n.rohr([[x + Math.cos(w) * 0.115, 0.85, -0.06 + Math.sin(w) * 0.115], [x + Math.cos(w) * 0.14, 1.16, -0.06 + Math.sin(w) * 0.14]], 0.008, 5, D, LACK); } }
  // Vorplatz, Wiese und Boeschung neben der Treppe
  n.quader([0, OBEN - 0.42, KANTE - 2.9], [90, 0.84, 5.8], P, MATT); n.quader([0, OBEN - 0.40, KANTE - 45.9], [170, 0.86, 80.3], W, MATT);
  for (const s of [-1, 1]) { const p = [], d = [], N = 26, K = 7; for (let i = 0; i <= N; i++) for (let k = 0; k <= K; k++) { const x = s * (B + 0.36 + (i / N) ** 1.6 * 42), z = misch(0.05, KANTE - 0.1, k / K), h = misch(0.16, OBEN, (k / K) ** 0.8); p.push([x, h + 0.04 * Math.sin(x * 1.7 + z * 2) * Math.sin(k / K * Math.PI), z]); if (i && k) { const a = i * (K + 1) + k; d.push(a - K - 2, a - 1, a - K - 1, a - K - 1, a - 1, a); } } n.stueck(p, d, W, MATT); n.quader([s * (B + 0.36 + 21), -0.1, 0.12], [42, 0.66, 0.34], S, STEIN); }
  // Uferrand rundherum
  for (const s of [-1, 1]) { n.quader([s * 38.2, 0, 32], [0.6, 0.72, 66], S, STEIN); n.quader([s * 78, 0.12, 34], [79, 0.7, 72], W, MATT); } n.quader([0, 0, 65], [77, 0.72, 0.7], S, STEIN); n.quader([0, 0.10, 115], [240, 0.7, 99.4], W, MATT); n.quader([0, 0.46, 67.6], [77, 0.05, 3.4], P, MATT);
  // Rathaus gegenueber, mit der Front zum Teich
  const q = new Netz(); rathaus(q, 0, 0, 0.36); setze(n, q, [3, 0.2, 112], Math.PI);
  // Laternen: zwei an der Treppe, viele klein am anderen Ufer
  const mast = (x, y, z, h = 2.75) => { drehe(n, [[0, 0.11], [0.10, 0.10], [0.14, 0.055], [h - 0.1, 0.038], [h, 0.07]], D, LACK, 12, [x, y, z]); drehe(n, [[h, 0.09], [h + 0.10, 0.17], [h + 0.24, 0.19], [h + 0.36, 0.14], [h + 0.40, 0.06]], farbe('#ffd49a'), GLUT, 18, [x, y, z]); drehe(n, [[h + 0.39, 0.13], [h + 0.44, 0.10], [h + 0.52, 0.02]], D, LACK, 14, [x, y, z]); };
  for (const [x, z] of LATERNEN) mast(x, OBEN, z); for (let x = -34; x < 36; x += 8.5) mast(x, 0.4, 66.4, 3.6); for (let z = 6; z < 62; z += 9) for (const s of [-1, 1]) mast(s * 39.4, 0.4, z, 3.4); for (const x of [-14, -8.6, 8.6, 14]) mast(x, OBEN, -7.0);
  // Bank am Weg
  for (const s of [-1, 1]) { const x = s * 5.4, H = farbe('#7d5a3a'); for (let k = 0; k < 4; k++) n.quader([x, OBEN + 0.45, -6.7 + k * 0.105], [1.7, 0.035, 0.085], H, HOLZ); for (let k = 0; k < 3; k++) n.quader([x, OBEN + 0.60 + k * 0.12, -6.86 - k * 0.02], [1.7, 0.09, 0.03], H, HOLZ); for (const t of [-0.65, 0.65]) n.quader([x + t, OBEN + 0.22, -6.58], [0.05, 0.46, 0.42], D, METALL); }
  for (const [x, z, h] of BAEUME) { const y = z < 0 ? OBEN : 0.4; n.rohr([[x, y - 0.2, z], [x + 0.12, y + h * 0.4, z], [x, h * 0.92, z]], u => 0.24 * (1 - u * 0.6), 6, farbe('#4a3c30'), HOLZ); }
  // Seerosen
  for (let k = 0; k < 26; k++) { const s = k % 2 ? 1 : -1, x = s * (4.2 + r() * 5), z = 1.2 + r() * 5, g = 0.13 + r() * 0.14, w = r() * TAU, p = [[x, 0.012, z]], d = []; for (let i = 0; i <= 14; i++) { const u = w + (i / 14) * (TAU - 0.5); p.push([x + Math.cos(u) * g, 0.014, z + Math.sin(u) * g]); if (i) d.push(0, i, i + 1); } n.stueck(p, d, V.mal(farbe('#4f7f3a'), 0.8 + r() * 0.5), MATT); if (k % 4 === 0) for (let i = 0; i < 8; i++) { const u = i / 8 * TAU; n.kugel([x + Math.cos(u) * 0.035, 0.045, z + Math.sin(u) * 0.035], [0.022, 0.04, 0.022], 6, farbe('#f3d3dd'), MATT); } }
  return form(gl, n);
}

// Laub: Kugeln aus Blaettern [Mitte, Radius, Anzahl, Blattgroesse] und ein paar fallende Blaetter
export function bauTeichlaub(gl) {
  const r = wuerfel(21), d = [], ball = (x, y, z, R, k, g, flach = 1) => { for (let i = 0; i < k; i++) { const w = r() * TAU, c = r() * 2 - 1, q = Math.cbrt(misch(0.35, 1, r())), s = Math.sqrt(1 - c * c), v = [Math.cos(w) * s, c, Math.sin(w) * s], b = 1 + 0.2 * Math.sin(v[0] * 5 + x) * Math.sin(v[2] * 4 + z); d.push(x + v[0] * R * q * b, y + v[1] * R * flach * q * b, z + v[2] * R * q * b, g * (0.8 + r() * 0.5), ...V.norm(V.plus(v, [0, 0.35, 0])), r()); } };
  for (const [x, z, h] of BAEUME) z < 0 && Math.abs(x) < 24 ? ball(x, h + 1, z, 2.9 + r() * 0.8, z > -18 ? 210 : 90, z > -18 ? 0.62 : 1.0) : ball(x, h, z, h < 5 ? 1.7 : 2.9 + r() * 0.8, h < 5 ? 26 : 44, h < 5 ? 1.0 : 1.7); for (let x = -26; x < 27; x += 1.15) ball(x + r() * 0.3, OBEN + 0.55, -8.9 + r() * 0.3, 0.75, 70, 0.25, 0.9);
  for (const s of [-1, 1]) for (let k = 0; k < 9; k++) ball(s * (3.6 + k * 1.6 + r()), 0.75 + r() * 0.3, -0.7 - r() * 0.8, 0.42 + r() * 0.25, 42, 0.20);
  for (let k = 0; k < 46; k++) d.push((r() * 2 - 1) * 7, 0, -3.5 + r() * 6, -(0.045 + r() * 0.03), 0, 1, 0, r());
  const f = new Form(gl, [-1, -1, 1, -1, 1, 1, -1, 1], [[0, 2]], [0, 1, 2, 0, 2, 3], [[4, 4], [5, 4]]); f.exemplare(new Float32Array(d), d.length / 8); return f;
}
