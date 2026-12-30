// Die Kulisse von Raum 3: Promenade am Fluss, Steinbruecke, alte Haeuser, Baeume, Staende. Alles aus Code.
import { TAU, klemm, misch, weich, wuerfel, V, farbe, Netz, Form, NETZ_FELDER } from './kern.js';
import { DINGE, drehe, kasten, MATT, METALL, HOLZ, TUCH, GLUT, PAPIER, GOLD, MESSING } from './dinge.js';

export const WASSER = -2.2, KAI = -4.2, DRUEBEN = -26, BRUECKE = [7, 11];
export const TISCHE = [{ x: -2.5, f: '#8c2c40' }, { x: 0, f: '#2f6f60' }, { x: 2.5, f: '#40539a' }];
const FASSADE = 8, STEIN = 9, ZIEGEL = 10, DACH = 11, DECKE = 12;
export const HOEHE = 0.785, STUFE = 0.10; // Tischhoehe und Absatz hinten

// Ein fertiges Netz verkleinert und gedreht in ein anderes einsetzen
export function setze(n, q, ort, dreh = 0, s = 1) {
  const c = Math.cos(dreh), t = Math.sin(dreh), basis = n.ecken, v = q.v;
  for (let i = 0; i < v.length; i += 12) { const [x, y, z, a, b, d] = [v[i], v[i + 1], v[i + 2], v[i + 3], v[i + 4], v[i + 5]]; n.v.push(ort[0] + (x * c + z * t) * s, ort[1] + y * s, ort[2] + (-x * t + z * c) * s, a * c + d * t, b, -a * t + d * c, v[i + 6], v[i + 7], v[i + 8], v[i + 9], 0, 0); }
  for (const k of q.i) n.i.push(basis + k);
}

function tisch(n, x, z, seite, b, t, f, stufen = []) {
  const T = farbe(f), H = HOEHE, v = z, h = z - seite * t; // v = Vorderkante, h = Hinterkante
  n.quader([x, H - 0.012, (v + h) / 2], [b, 0.024, t], T, DECKE); for (const [x0, x1, tief] of stufen) kasten(n, [x + x0, H, Math.min(h, h + seite * tief)], [x + x1, H + STUFE, Math.max(h, h + seite * tief)], 0.008, T, DECKE);
  // Das Tuch faellt vorne und seitlich in Falten
  const falte = (von, nach, nx, aus) => { const p = [], d = [], ny = 5; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, s = j / ny, L = Math.hypot(nach[0] - von[0], nach[1] - von[1]), w = (Math.sin(u * L * 27 + 0.7 * Math.sin(u * L * 7)) * 0.022 + 0.030) * weich(0, 0.7, s) + 0.004; p.push([misch(von[0], nach[0], u) + aus[0] * w, H - 0.001 - s * (H - 0.09 - 0.02 * Math.sin(u * L * 5)), misch(von[1], nach[1], u) + aus[1] * w]); if (i && j) { const a = j * (nx + 1) + i; d.push(a - nx - 2, a - 1, a - nx - 1, a - nx - 1, a - 1, a); } } n.stueck(p, d, q => V.mal(T, 0.82 + 0.18 * weich(0.1, H, q[1])), TUCH); };
  falte([x - b / 2, v], [x + b / 2, v], Math.round(b * 34), [0, seite]); for (const s of [-1, 1]) falte([x + s * b / 2, v], [x + s * b / 2, h], 18, [s, 0]);
}
function schirm(n, x, z, r, f1, f2, h = 2.25) {
  const p = [], d = [], fa = [], k = 8; for (let i = 0; i < k; i++) { const a = (i + 0.5) / k * TAU, b = (i + 1.5) / k * TAU, A = [x + Math.cos(a) * r, h, z + Math.sin(a) * r], B = [x + Math.cos(b) * r, h, z + Math.sin(b) * r], o = [x, h + r * 0.36, z], m = i % 2 ? farbe(f1) : farbe(f2);
    n.stueck([o, A, B, [A[0], h - 0.16, A[2]], [B[0], h - 0.16, B[2]]], [0, 1, 2, 1, 3, 2, 2, 3, 4], m, TUCH, true); }
  n.rohr([[x, 0, z], [x, h + r * 0.4, z]], 0.024, 8, farbe('#7a5a38'), HOLZ); for (let i = 0; i < k; i++) { const a = (i + 0.5) / k * TAU; n.rohr([[x, h - 0.1, z], [x + Math.cos(a) * r * 0.95, h + 0.01, z + Math.sin(a) * r * 0.95]], 0.008, 4, farbe('#7a5a38'), HOLZ); }
}
// Haus, Vorderseite zeigt nach seite * z. giebel: Dreieck zur Strasse, sonst Traufe
export function haus(n, x, z, seite, b, h, t, f, fach, giebel, dach, saat) {
  const F = farbe(f), D = farbe(dach), m = z - seite * t / 2, g = giebel ? b * 0.62 : t * 0.5; n.knochen = fach ? 1 : 0; n.gelenk = () => saat;
  n.quader([x, h / 2, m], [b, h, t], F, FASSADE); const e = 0.35, v = z + seite * 0.25, r = z - seite * (t + 0.25);
  if (giebel) { n.stueck([[x - b / 2, h, z], [x + b / 2, h, z], [x, h + g, z]], [0, 1, 2], F, FASSADE, true); n.knochen = 0; const o = 0.16; for (const s of [-1, 1]) n.stueck([[x + s * (b / 2 + e), h - e * 1.2, v], [x + s * (b / 2 + e), h - e * 1.2, r], [x, h + g + o, v], [x, h + g + o, r], [x + s * (b / 2 + e), h - e * 1.2 - 0.14, v], [x, h + g + o - 0.2, v]], [0, 1, 2, 1, 3, 2, 4, 0, 2, 4, 2, 5], D, DACH, true); }
  else { n.knochen = 0; const o = [x - b / 2 - 0.2, x + b / 2 + 0.2]; for (const s of [v, r]) n.stueck([[o[0], h - 0.1, s], [o[1], h - 0.1, s], [o[0], h + g, m], [o[1], h + g, m]], [0, 1, 2, 1, 3, 2], D, DACH, true); for (const q of o) n.stueck([[q, h - 0.1, v], [q, h - 0.1, r], [q, h + g, m]], [0, 1, 2], F, MATT, true); n.quader([x, h - 0.1, v], [b + 0.4, 0.2, 0.16], V.mal(F, 0.75), MATT);
    for (let i = -1; i <= 1; i += 2) if (b > 7) { n.quader([x + i * b * 0.24, h + g * 0.34, z - seite * t * 0.16], [1.3, 1.5, 1.6], V.mal(F, 0.9), MATT); n.quader([x + i * b * 0.24, h + g * 0.36, z - seite * t * 0.16 + seite * 0.81], [0.8, 0.95, 0.03], farbe('#2b3440'), 4); n.quader([x + i * b * 0.24, h + g * 0.34 + 0.82, z - seite * t * 0.16], [1.6, 0.14, 1.9], D, DACH); } }
  n.quader([x + b * 0.22, h + g * 0.9, m], [0.7, 1.6, 0.7], farbe('#7d4636'), ZIEGEL); n.gelenk = null;
}
function bruecke(n) {
  const S = farbe('#b7a07c'), [x0, x1] = BRUECKE, z0 = KAI, z1 = DRUEBEN, k = 3, pf = 0.9, sp = (z0 - z1 - pf * (k - 1)) / k, N = 16;
  const unten = z => { const q = (z0 - z) % (sp + pf); if (q > sp) return -3.4; const u = q / sp * 2 - 1; return -3.0 + 2.45 * Math.sqrt(Math.max(0, 1 - u * u)); };
  const zs = []; for (let i = 0; i < k; i++) { const a = z0 - i * (sp + pf); for (let j = 0; j <= N; j++) zs.push(a - sp * (0.5 - 0.5 * Math.cos(j / N * Math.PI)) - (j === 0 ? 1e-4 : j === N ? -1e-4 : 0)); }
  for (const x of [x0, x1]) for (let i = 0; i < zs.length - 1; i++) { const a = zs[i], b = zs[i + 1], ua = unten(a), ub = unten(b); n.stueck([[x, 0.02, a], [x, 0.02, b], [x, Math.max(ua, -3.4), a], [x, Math.max(ub, -3.4), b]], [0, 1, 2, 1, 3, 2], S, STEIN); }
  for (let i = 0; i < zs.length - 1; i++) { const a = zs[i], b = zs[i + 1]; if (a - b > pf * 0.9 && a - b < pf * 1.1) { for (const z of [a, b]) n.stueck([[x0, -0.6, z], [x1, -0.6, z], [x0, -3.4, z], [x1, -3.4, z]], [0, 1, 2, 1, 3, 2], S, STEIN); continue; } n.stueck([[x0, unten(a), a], [x1, unten(a), a], [x0, unten(b), b], [x1, unten(b), b]], [0, 1, 2, 1, 3, 2], V.mal(S, 0.75), STEIN); }
  n.quader([(x0 + x1) / 2, -0.02, (z0 + z1) / 2], [x1 - x0, 0.08, z0 - z1], farbe('#a08f74'), STEIN);
  for (const x of [x0, x1]) { n.quader([x, 0.46, (z0 + z1) / 2], [0.32, 0.92, z0 - z1], S, STEIN); n.quader([x, 0.97, (z0 + z1) / 2], [0.46, 0.12, z0 - z1 + 0.1], V.mal(S, 1.15), STEIN); n.quader([x, 0.0, (z0 + z1) / 2], [0.5, 0.14, z0 - z1], V.mal(S, 1.1), STEIN);
    for (let i = 0; i <= k; i++) { const z = z0 - i * (sp + pf) + pf / 2 + (i === 0 ? -0.6 : i === k ? 0.6 : 0); kasten(n, [x - 0.34, -0.1, z - 0.34], [x + 0.34, 1.18, z + 0.34], 0.03, V.mal(S, 1.1), STEIN); drehe(n, [[0, 0.09], [0.12, 0.055], [2.1, 0.035], [2.14, 0.11], [2.2, 0.13], [2.62, 0.19], [2.66, 0.22], [2.86, 0.05], [2.95, 0.02]], p => p[1] > 3.36 && p[1] < 3.80 ? farbe('#ffe9b8') : farbe('#2a2f2e'), MATT, 10, [x, 1.16, z]); }
    for (let i = 1; i < k; i++) { const z = z0 - i * (sp + pf) + pf / 2; n.huelle([{ m: [x, -3.4, z], rx: 0.75, rz: pf * 0.62, e: 1.6 }, { m: [x, -0.9, z], rx: 0.7, rz: pf * 0.6, e: 1.6 }, { m: [x, -0.55, z], rx: 0.2, rz: pf * 0.4, e: 1.6 }], 12, V.mal(S, 1.05), STEIN); } }
}

export function bauUfer(gl) {
  const n = new Netz(), r = wuerfel(21), S = farbe('#a89778'), E = farbe('#26312e');
  // Kaimauer und Gelaender, mit Luecke an der Bruecke
  for (const [a, b] of [[-110, BRUECKE[0]], [BRUECKE[1], 110]]) {
    n.quader([(a + b) / 2, -1.7, KAI - 0.2], [b - a, 3.4, 0.4], S, STEIN); n.quader([(a + b) / 2, 0.05, KAI], [b - a, 0.14, 0.62], V.mal(S, 1.2), STEIN);
    const g0 = Math.max(a, -34), g1 = Math.min(b, 40); for (const y of [0.22, 1.02]) n.quader([(g0 + g1) / 2, y, KAI], [g1 - g0, y > 1 ? 0.05 : 0.03, y > 1 ? 0.07 : 0.03], E, MATT);
    for (let x = g0; x <= g1 + 0.01; x += (g1 - g0) / Math.round((g1 - g0) / 1.8)) { n.quader([x, 0.56, KAI], [0.055, 1.0, 0.055], E, MATT); n.kugel([x, 1.09, KAI], 0.045, 8, E, MATT); }
    for (let x = Math.max(g0, -12); x < Math.min(g1, 16); x += 0.15) n.quader([x, 0.62, KAI], [0.014, 0.80, 0.014], E, MATT);
  }
  // Das andere Ufer
  n.quader([0, -1.8, DRUEBEN - 0.3], [220, 3.2, 0.6], V.mal(S, 0.9), STEIN); n.quader([0, -0.25, DRUEBEN - 40], [220, 0.4, 79.6], farbe('#7d8a45'), MATT); n.quader([0, -0.02, DRUEBEN - 4], [220, 0.06, 3], farbe('#c9b48e'), MATT);
  bruecke(n);
  const PUTZ = ['#efe0c0', '#e3b98a', '#d98f6c', '#cfd3c0', '#e9cf8f', '#c97d62', '#dcd0c4', '#b9c4c8'], ROT = ['#9c4a34', '#8a3f30', '#a8583c', '#7a4a3c'];
  let i = 0; for (let x = -62; x < 62;) { const b = 7 + r() * 4, h = 8 + r() * 5; haus(n, x + b / 2, -39 - r() * 2, 1, b, h, 9, PUTZ[i++ % 8], r() < 0.35, r() < 0.4, ROT[i % 4], i * 1.7); x += b + (r() < 0.18 ? 4 : 0.1); }
  i = 3; for (let x = -46; x < 44;) { const b = 5.4 + r() * 3.2, h = 7.2 + r() * 3.2; haus(n, x + b / 2, 9.4 + r() * 0.5, -1, b, h, 9, PUTZ[(i++ * 3) % 8], r() < 0.62, r() < 0.6, ROT[i % 4], i * 2.3); x += b + 0.08; }
  // Runder Turm am Ufer und Kirchturm dahinter
  drehe(n, [[0, 4.4], [0.4, 4.2], [11, 4.0], [11.1, 4.35], [11.5, 4.35]], farbe('#b59c78'), STEIN, 34, [-19, 0, 4.5]); drehe(n, [[11.5, 4.7], [11.6, 4.7], [14.5, 2.4], [16.4, 0.3], [17.4, 0.06]], farbe('#7a4436'), DACH, 34, [-19, 0, 4.5]); for (let k = 0; k < 12; k++) { const w = k / 12 * TAU; n.quader([-19 + Math.cos(w) * 4.13, 4 + (k % 3) * 2.4, 4.5 + Math.sin(w) * 4.13], [0.5, 0.9, 0.5], farbe('#1c1a1c'), MATT, -w); }
  const K = farbe('#a4553c'), kx = -6, kz = 62; n.quader([kx, 24, kz], [11, 48, 11], K, ZIEGEL); for (const y of [14, 27, 39]) { n.quader([kx, y, kz - 5.6], [3.2, 7.5, 0.4], farbe('#33211e'), MATT); n.quader([kx, y + 6.4, kz], [11.6, 0.5, 11.6], V.mal(K, 1.2), ZIEGEL); } const G = farbe('#5f8f7c'); for (const [a, b, c, d] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) { n.stueck([[kx + a * 5.8, 48, kz + b * 5.8], [kx + c * 5.8, 48, kz + d * 5.8], [kx + (a + c) * 2.7, 57, kz + (b + d) * 2.7]], [0, 1, 2], K, ZIEGEL, true); n.stueck([[kx + a * 4.4, 50, kz + b * 4.4], [kx + c * 4.4, 50, kz + d * 4.4], [kx, 72, kz]], [0, 1, 2], G, MATT, true); }
  // Unsere drei Tische, gleich hinter ihnen Gelaender und Fluss
  TISCHE.forEach((t, k) => tisch(n, t.x, -0.55, 1, 2.1, 0.85, t.f, [[[-0.46, 1.02, 0.22]], [[-0.44, 1.02, 0.22]], [[-1.02, 1.02, 0.22]]][k]));
  // Weitere Staende: links am Fluss entlang und gegenueber
  const waren = [['vase', {}], ['buecher', { saat: 2 }], ['teekanne', {}], ['kerzenstaender'], ['matroschka', {}], ['oellampe'], ['buecher', { saat: 5, zahl: 6 }], ['vase', { f: farbe('#b2342e'), g: farbe('#f0d9a8') }], ['muehle'], ['kerzenstaender']].map(([a, o]) => DINGE[a](o)), TUECHER = ['#8a5a2c', '#5a2a4a', '#2c4a6a', '#6a6a3a', '#7a2f2a'], SCH = [['#c8433a', '#f4ead6'], ['#3d6b52', '#f4ead6'], ['#d39a34', '#f4ead6'], ['#31557f', '#f4ead6']];
  const stand = (x, z, s, k, mitSchirm) => { tisch(n, x, z, s, 2.2, 0.85, TUECHER[k % 5]); for (let j = 0; j < 7; j++) { const w = waren[(k * 3 + j) % waren.length]; setze(n, w, [x - 0.9 + j * 0.3 + (r() - 0.5) * 0.08, HOEHE, z - s * (0.22 + r() * 0.42)], r() * TAU, 1); } if (mitSchirm) schirm(n, x + 0.2, z - s * 1.05, 1.55, ...SCH[k % 4], 2.2 + r() * 0.2); };
  [-5.6, -8.4, -11.2, -14].forEach((x, k) => stand(x, -0.55, 1, k + 1, k % 2 === 1)); [-12.4, -9.4, -6.4, -3.4, -0.4, 2.6].forEach((x, k) => stand(x, 3.7, -1, k + 2, k % 2 === 0));
  // Was zwischen und hinter den Tischen steht
  const LE = farbe('#7a4726'); let y = 0; for (const [b, h, t, w] of [[0.36, 0.20, 0.52, 0.05], [0.34, 0.17, 0.46, -0.12], [0.30, 0.14, 0.40, 0.1]]) { n.quader([1.25, y + h / 2, -1.02], [b, h, t], V.mul3(LE, [1 - y, 1 - y * 0.8, 1 - y * 0.5]), MATT, w); n.quader([1.25, y + h / 2, -1.02 + t / 2 + 0.004], [0.10, 0.018, 0.02], MESSING, METALL, w); for (const q of [-0.3, 0.3]) n.quader([1.25 + q * b, y + h / 2, -1.02], [0.022, h + 0.008, t + 0.010], V.mal(LE, 0.5), MATT, w); y += h + 0.004; }
  n.quader([-1.25, 0.16, -0.95], [0.34, 0.02, 0.44], farbe('#9a7044'), HOLZ); for (const s of [-1, 1]) { n.quader([-1.25 + s * 0.16, 0.30, -0.95], [0.016, 0.28, 0.44], farbe('#9a7044'), HOLZ); n.quader([-1.25, 0.30, -0.95 + s * 0.21], [0.34, 0.28, 0.016], farbe('#9a7044'), HOLZ); } n.quader([-1.25, 0.08, -0.95], [0.30, 0.14, 0.40], farbe('#6b4a2c'), HOLZ); for (let k = 0; k < 18; k++) n.quader([-1.25, 0.34, -1.14 + k * 0.022], [0.29, 0.29 + r() * 0.02, 0.006], farbe(['#c8433a', '#e0b13c', '#2f5d7a', '#efe2c6', '#2a2a2e', '#7a3f5e', '#4d7a56'][k % 7]), PAPIER, (r() - 0.5) * 0.06);
  // Gemaelde am Gelaender: abstrakte Farbflaechen, und zwei Teppiche ueber der Stange
  [[-3.3, 0.9, 0.7], [-2.2, 0.62, 0.8], [0.2, 1.0, 0.72], [2.35, 0.7, 0.9]].forEach(([x, b, h], k) => { const z = KAI + 0.32, zo = KAI + 0.12, nx = 16, ny = 12, p = [], d = []; for (let j = 0; j <= ny; j++) for (let q = 0; q <= nx; q++) { const u = q / nx, v = j / ny; p.push([x + (u - 0.5) * b, 0.08 + v * h, misch(z, zo, v)]); if (q && j) { const a = j * (nx + 1) + q; d.push(a - nx - 2, a - 1, a - nx - 1, a - nx - 1, a - 1, a); } }
    const P = [['#e8a24a', '#c8553a', '#3a4a6a'], ['#9fc0c8', '#e9d9a8', '#5a7a4a'], ['#f0cf8a', '#7a9fb8', '#2f4a5a'], ['#d98a8a', '#efe0c8', '#6a3a4a']][k].map(q => farbe(q)); n.stueck(p, d, (c, q) => { const v = Math.floor(q / (nx + 1)) / ny, u = (q % (nx + 1)) / nx, w = 0.42 + 0.10 * Math.sin(u * 7 + k) + 0.05 * Math.sin(u * 17); return v < w ? V.misch(P[2], P[1], v / w * 0.5) : V.misch(P[1], P[0], weich(w, 1, v)); }, PAPIER);
    for (const [qx, qv, br, ho] of [[0, 0, b + 0.1, 0.07], [0, 1, b + 0.1, 0.07], [-b / 2, 0.5, 0.07, h], [b / 2, 0.5, 0.07, h]]) n.quader([x + qx, 0.08 + qv * h, misch(z, zo, qv) + 0.02], [br, ho, 0.05], qv === 0.5 ? GOLD : MESSING, HOLZ); });
  [[-1.05, 0.95, '#8a2430', '#e0b060'], [3.7, 1.1, '#24476a', '#e6d2a0']].forEach(([x, b, f1, f2]) => { const A = farbe(f1), B = farbe(f2), nx = 30, ny = 26, p = [], d = []; for (let j = 0; j <= ny; j++) for (let q = 0; q <= nx; q++) { const u = q / nx, v = j / ny; p.push([x + (u - 0.5) * b, 1.07 - v * 0.95, KAI + 0.055 + 0.02 * Math.sin(u * 14) * v]); if (q && j) { const a = j * (nx + 1) + q; d.push(a - nx - 2, a - 1, a - nx - 1, a - nx - 1, a - 1, a); } } n.stueck(p, d, (c, q) => { const u = Math.abs((q % (nx + 1)) / nx - 0.5) * 2, v = Math.abs(Math.floor(q / (nx + 1)) / ny - 0.5) * 2, m = Math.max(u, v); return m > 0.93 ? B : m > 0.80 ? (Math.sin(u * 40) * Math.sin(v * 40) > 0 ? A : B) : m > 0.74 ? B : (u + v < 0.5 && u + v > 0.36) || u + v < 0.16 || Math.abs(u + v - 0.86) < 0.05 ? B : A; }, TUCH); });
  // Stehlampe zwischen den Tischen
  drehe(n, [[0, 0.13], [0.02, 0.13], [0.035, 0.03], [0.05, 0.013], [1.42, 0.012], [1.44, 0.02]], MESSING, METALL, 18, [-1.27, 0, -1.72]); drehe(n, [[1.36, 0.19], [1.361, 0.19], [1.62, 0.10], [1.625, 0.10]], farbe('#f0cd90'), TUCH, 26, [-1.27, 0, -1.72]);
  // Wimpelkette quer ueber den Weg
  const W = ['#c8433a', '#f4ead6', '#d9a13a', '#3d6b52', '#31557f'].map(q => farbe(q)); for (const [a, b] of [[[-15, 4.3, 1.2], [-8, 4.1, 2.2]], [[-8, 4.1, 2.2], [-1.5, 4.2, 1.6]], [[-1.5, 4.2, 1.6], [5.4, 4.4, 2.4]]]) { const p = u => [misch(a[0], b[0], u), misch(a[1], b[1], u) - 0.7 * 4 * u * (1 - u), misch(a[2], b[2], u)]; n.rohr(Array.from({ length: 13 }, (_, q) => p(q / 12)), 0.010, 4, farbe('#efe6d2'), MATT); for (let q = 1; q < 20; q++) { const c = p(q / 20), e = V.norm(V.minus(p(q / 20 + 0.01), c)); n.stueck([V.minus(c, V.mal(e, 0.11)), V.plus(c, V.mal(e, 0.11)), V.plus(c, [0, -0.27, 0.02])], [0, 1, 2], W[q % 5], TUCH, true); } } for (const [x, z] of [[-15, 1.2], [-8, 2.2], [-1.5, 1.6], [5.4, 2.4]]) n.rohr([[x, 0, z], [x, 4.4, z]], 0.035, 8, farbe('#e9dfc8'), HOLZ);
  // Staemme
  for (const [x, z, h, sx, sz] of BAEUME) { const B = farbe('#5d4a3a'); n.rohr([[x, -0.3, z], [x, 0.3, z], [x + sx * 0.15, h * 0.4, z + sz * 0.2], [x + sx * 0.5, h * 0.72, z + sz * 0.55], [x + sx, h, z + sz]], u => 0.20 * (1 - u * 0.62) + (u < 0.05 ? 0.08 : 0), 9, B, HOLZ); for (let k = 0; k < 6; k++) { const w = k * 1.1 + x, u = 0.55 + k * 0.06, m = [x + sx * u * 0.8, h * u, z + sz * u * 0.75]; n.rohr([m, V.plus(m, [Math.cos(w) * 0.7, 0.55, Math.sin(w) * 0.7]), V.plus(m, [Math.cos(w) * 1.6, 1.2, Math.sin(w) * 1.6])], q => 0.075 * (1 - q * 0.75), 6, B, HOLZ); } }
  return new Form(gl, n.v, NETZ_FELDER, n.i);
}

// [x, z, Hoehe, Neigung x, Neigung z]
export const BAEUME = [[-4.6, -3.5, 5.2, -0.3, -1.4], [4.9, -3.5, 5.0, 0.3, -1.3], [-10.2, -3.5, 5.6, 0.2, -1.0], [15, -3.5, 5.6, 0.2, -0.8], [21, -3.5, 5.4, 0, -0.8], [-16.5, -3.4, 5.4, 0, -0.8], [13.5, 5.5, 5.2, 0, 0], [-34, -31, 6, 0, 0], [-25, -32, 6.6, 0, 0], [-17, -31, 5.8, 0, 0], [-8.5, -32.5, 6.8, 0, 0], [-1, -31, 5.9, 0, 0], [16, -31, 6.4, 0, 0], [24, -32, 6, 0, 0], [33, -31, 6.6, 0, 0]];
// Laub: Bueschel als kleine Flaechen. Vorne dicht, drueben sparsamer, dazu ein paar fallende Blaetter
export function bauLaub(gl) {
  const r = wuerfel(77), d = []; for (const [x, z, h, sx, sz] of BAEUME) { const fern = z < -20, k = fern ? 90 : 300, R = fern ? 3.4 : 2.7; for (let i = 0; i < k; i++) { const w = r() * TAU, c = r() * 2 - 1, q = Math.cbrt(misch(0.25, 1, r())), s = Math.sqrt(1 - c * c), v = [Math.cos(w) * s, c, Math.sin(w) * s], g = 1 + 0.22 * Math.sin(v[0] * 5 + x) * Math.sin(v[2] * 4 + z); d.push(x + sx + v[0] * R * q * g, h + 0.5 + v[1] * R * 0.72 * q * g, z + sz + v[2] * R * q * g, fern ? 1.35 + r() * 0.5 : 0.52 + r() * 0.26, ...V.norm(V.plus(v, [0, 0.35, 0])), r()); } }
  for (let i = 0; i < 46; i++) d.push(misch(-7, 8, r()), 5.5 * r(), misch(-3.8, 2.8, r()), -(0.045 + r() * 0.03), 0, 1, 0, r());
  const f = new Form(gl, [-1, -1, 1, -1, 1, 1, -1, 1], [[0, 2]], [0, 1, 2, 0, 2, 3], [[4, 4], [5, 4]]); f.exemplare(new Float32Array(d), d.length / 8); return f;
}
