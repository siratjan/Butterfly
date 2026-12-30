// Alles, was auf dem Flohmarkt liegt. Jeder Gegenstand ist ein Netz aus Code: Boden bei y = 0, vorne ist +z, Masse in Metern.
import { TAU, misch, weich, wuerfel, V, farbe, Netz } from './kern.js';

// Der vierte Farbwert eines Eckpunkts sagt, aus welchem Stoff er ist
export const MATT = 0, METALL = 1, LACK = 2, HOLZ = 3, GLAS = 4, TUCH = 5, GLUT = 6, PAPIER = 7;
export const GOLD = farbe('#f8cb70'), MESSING = farbe('#cf9f4c'), SILBER = farbe('#d6dae0'), KUPFER = farbe('#c97b52'), EISEN = farbe('#7a736b');
const SCHWARZ = farbe('#0b0b0d'), CREME = farbe('#efe2c6'), NUSS = farbe('#7d4a28'), DUNKEL = farbe('#4b2a19'), ROT = farbe('#a81f22'), WEISS = farbe('#f4f0e6');

/* ───────────── Bausteine ───────────── */
// Drehkoerper: profil = [[y, radius], ...]
export const drehe = (n, profil, f, a = 0, seg = 22, m = [0, 0, 0]) => n.huelle(profil.map(([y, r]) => ({ m: [m[0], m[1] + y, m[2]], rx: Math.max(r, 1e-4), rz: Math.max(r, 1e-4) })), seg, f, a);
// Drehkoerper entlang einer beliebigen Achse: profil = [[weg, radius], ...]
export const walze = (n, p, richtung, profil, f, a = 0, seg = 18) => { const t = V.norm(richtung), r = profil.map(q => Math.max(q[1], 1e-4)); return n.rohr(profil.map(([w]) => V.plus(p, V.mal(t, w))), u => r[Math.round(u * (r.length - 1))], seg, f, a); };
export const scheibe = (n, p, richtung, r, d, f, a = 0, seg = 22) => walze(n, p, richtung, [[0, r * 0.94], [d * 0.12, r], [d * 0.88, r], [d, r * 0.94]], f, a, seg);
// Kasten mit gerundeten Kanten. Grosse Flaechen bleiben durch die gewichteten Normalen eben.
export function kasten(n, [x0, y0, z0], [x1, y1, z1], r, f, a = 0, k = 3) {
  const p = [], d = [], R = Math.min(r, (x1 - x0) / 2, (z1 - z0) / 2), b = Math.min(R, (y1 - y0) / 2);
  const unten = Array.from({ length: k + 1 }, (_, i) => { const w = i / k * TAU / 4; return [y0 + b * (1 - Math.cos(w)), b * (1 - Math.sin(w))]; }), oben = unten.map(([y, e]) => [y1 - (y - y0), e]).reverse();
  const reihen = [...unten, ...oben], seg = 4 * (k + 1);
  for (const [y, ein] of reihen) [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sz], q) => { for (let i = 0; i <= k; i++) { const w = (q + i / k) * TAU / 4; p.push([(sx > 0 ? x1 - R : x0 + R) + Math.cos(w) * (R - ein), y, (sz > 0 ? z1 - R : z0 + R) + Math.sin(w) * (R - ein)]); } });
  for (let i = 0; i < reihen.length - 1; i++) for (let j = 0; j < seg; j++) { const a0 = i * seg + j, b0 = i * seg + (j + 1) % seg; d.push(a0, a0 + seg, b0, b0, a0 + seg, b0 + seg); }
  for (const [i, s] of [[0, 1], [reihen.length - 1, -1]]) { const m = p.length; p.push([(x0 + x1) / 2, reihen[i][0], (z0 + z1) / 2]); for (let j = 0; j < seg; j++) { const a0 = i * seg + j, b0 = i * seg + (j + 1) % seg; s > 0 ? d.push(m, a0, b0) : d.push(m, b0, a0); } }
  return n.stueck(p, d, f, a);
}
// Weiche Kurve durch wenige Punkte
const weichzug = (P, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n * (P.length - 1), a = Math.min(Math.floor(u), P.length - 2), t = u - a, p = q => P[Math.max(0, Math.min(P.length - 1, q))]; return [0, 1, 2].map(c => 0.5 * (2 * p(a)[c] + (p(a + 1)[c] - p(a - 1)[c]) * t + (2 * p(a - 1)[c] - 5 * p(a)[c] + 4 * p(a + 1)[c] - p(a + 2)[c]) * t * t + (3 * p(a)[c] - p(a - 1)[c] - 3 * p(a + 1)[c] + p(a + 2)[c]) * t ** 3)); });
// Saeule mit Rillen
function gerillt(n, m, r, y0, y1, zahn, tief, f, a) {
  const p = [], d = [], seg = zahn * 4; for (const [y, k] of [[y0, 0.9], [y0 + r * 0.12, 1], [y1 - r * 0.12, 1], [y1, 0.9]]) for (let j = 0; j < seg; j++) { const w = j / seg * TAU, q = r * k * (1 - tief * Math.abs(Math.sin(w * zahn / 2)) ** 3 * 1); p.push([m[0] + Math.cos(w) * q, y, m[2] + Math.sin(w) * q]); }
  for (let i = 0; i < 3; i++) for (let j = 0; j < seg; j++) { const a0 = i * seg + j, b0 = i * seg + (j + 1) % seg; d.push(a0, a0 + seg, b0, b0, a0 + seg, b0 + seg); }
  for (const i of [0, 3]) { const c = p.length; p.push([m[0], i ? y1 : y0, m[2]]); for (let j = 0; j < seg; j++) d.push(c, i * seg + j, i * seg + (j + 1) % seg); }
  return n.stueck(p, d, f, a);
}
const ring = (n, m, r, dick, f, a, achse = 'z', seg = 26, s2 = 7) => n.rohr(Array.from({ length: seg + 1 }, (_, i) => { const w = i / seg * TAU, c = Math.cos(w) * r, s = Math.sin(w) * r; return V.plus(m, achse === 'z' ? [c, s, 0] : achse === 'y' ? [c, 0, s] : [0, c, s]); }), dick, s2, f, a, false);
// Alles ab Eckpunkt "ab" drehen (um x) und verschieben
function wende(n, ab, winkel, ort) { const c = Math.cos(winkel), s = Math.sin(winkel), v = n.v; for (let i = ab; i < v.length; i += 12) { for (const [k, o] of [[0, ort], [3, [0, 0, 0]]]) { const y = v[i + k + 1], z = v[i + k + 2]; v[i + k] += o[0]; v[i + k + 1] = y * c - z * s + o[1]; v[i + k + 2] = y * s + z * c + o[2]; } } }
// Zifferblatt in der xy-Ebene bei z
function zifferblatt(n, x, y, z, r, stunde, minute, f = WEISS) {
  scheibe(n, [x, y, z], [0, 0, 1], r, r * 0.04, f, PAPIER, 28); const zz = z + r * 0.05;
  for (let i = 0; i < 12; i++) { const w = i / 12 * TAU, l = i % 3 ? 0.08 : 0.17, c = Math.sin(w), s = Math.cos(w); n.rohr([[x + c * r * 0.9, y + s * r * 0.9, zz], [x + c * r * (0.9 - l), y + s * r * (0.9 - l), zz]], r * (i % 3 ? 0.014 : 0.026), 4, SCHWARZ, MATT); }
  for (const [w, l, b] of [[(stunde + minute / 60) / 12 * TAU, 0.5, 0.034], [minute / 60 * TAU, 0.76, 0.024]]) n.rohr([[x - Math.sin(w) * r * 0.12, y - Math.cos(w) * r * 0.12, zz + r * 0.02], [x + Math.sin(w) * r * l, y + Math.cos(w) * r * l, zz + r * 0.02]], u => r * b * (1.1 - 0.7 * u), 5, SCHWARZ, MATT);
  scheibe(n, [x, y, zz], [0, 0, 1], r * 0.06, r * 0.05, MESSING, METALL, 10);
}
const wellen = (p, k) => Math.sin(p[0] * k + 1.3) * Math.sin(p[1] * k * 1.13 + 4.1) + Math.sin(p[2] * k * 0.91 + 2.2) * Math.sin(p[0] * k * 0.57 + p[1] * k * 0.8) + 0.5 * Math.sin(p[0] * k * 2.3 + p[2] * k * 2.1) * Math.sin(p[1] * k * 2.7 + 0.6);

/* ───────────── Das Feuerzeug: Gold, schwarzer Lack, Saeulen an den Kanten, Reibwalze rechts ───────────── */
export const FEUERZEUG = { gelenk: [-0.0190, 0.0471], flamme: [-0.0025, 0.0585, 0] };
export function feuerzeug() {
  const n = new Netz(), B = 0.0190, T = 0.00625, H1 = 0.0468, H0 = 0.0474, H2 = 0.0645, L = farbe('#060607');
  // Schwarze Lacktafel mit goldenem Rahmen, vorne und hinten
  const tafel = (x0, y0, x1, y1) => { for (const s of [1, -1]) {
    n.quader([(x0 + x1) / 2, (y0 + y1) / 2, s * (T + 0.00005)], [x1 - x0, y1 - y0, 0.0005], L, LACK);
    for (const [x, y, b, h] of [[(x0 + x1) / 2, y0, x1 - x0 + 0.0011, 0.0011], [(x0 + x1) / 2, y1, x1 - x0 + 0.0011, 0.0011], [x0, (y0 + y1) / 2, 0.0011, y1 - y0], [x1, (y0 + y1) / 2, 0.0011, y1 - y0]]) n.quader([x, y, s * (T + 0.0002)], [b, h, 0.0011], GOLD, METALL); } };
  const saeulen = (xs, y0, y1, r) => { for (const s of [1, -1]) for (const x of xs) n.rohr([[x, y0, s * (T - 0.0002)], [x, y0 + 0.0005, s * (T - 0.0002)], [x, y1 - 0.0005, s * (T - 0.0002)], [x, y1, s * (T - 0.0002)]], u => u < 0.1 || u > 0.9 ? r * 0.72 : r, 12, GOLD, METALL); };
  const seite = (x, y0, y1) => { const s = Math.sign(x), z = 0.0036; n.quader([x + s * 0.00005, (y0 + y1) / 2, 0], [0.0005, y1 - y0, z * 2], L, LACK); for (const [y, zz, h, d] of [[y0, 0, 0.001, z * 2 + 0.001], [y1, 0, 0.001, z * 2 + 0.001], [(y0 + y1) / 2, z, y1 - y0, 0.001], [(y0 + y1) / 2, -z, y1 - y0, 0.001]]) n.quader([x + s * 0.0002, y, zz], [0.0009, h, d], GOLD, METALL); };
  const links = [-B + 0.0021, -B + 0.0053], rechts = [0.0117, 0.0144, 0.0171];
  // Unterteil, rechts die Aussparung fuer die Walze
  kasten(n, [-B, 0, -T], [0.0098, H1, T], 0.0011, GOLD, METALL); kasten(n, [0.0092, 0, -T], [B, 0.0170, T], 0.0011, GOLD, METALL); kasten(n, [0.0092, 0.0160, -T], [B, H1, -0.0040], 0.0008, GOLD, METALL);
  n.quader([0.0099, 0.0319, 0], [0.0006, 0.0290, 0.0100], farbe('#1a1206'), MATT); n.quader([0.0145, 0.0319, -0.0038], [0.0086, 0.0290, 0.0006], farbe('#1a1206'), MATT);
  tafel(-0.0110, 0.0028, 0.0090, 0.0440); saeulen(links, 0.0004, H1 - 0.0003, 0.0015); saeulen(rechts, 0.0004, 0.0166, 0.0013); seite(-B, 0.0030, 0.0436); seite(B, 0.0026, 0.0146);
  gerillt(n, [0.0145, 0, 0.0008], 0.0050, 0.0174, H1 - 0.0004, 20, 0.16, GOLD, METALL);
  // Einsatz mit Brenner, erst bei offenem Deckel zu sehen
  kasten(n, [-0.0140, H1 - 0.001, -0.0043], [0.0090, H1 + 0.0072, 0.0043], 0.0010, V.mal(GOLD, 0.8), METALL); n.quader([-0.0025, H1 + 0.0073, 0], [0.0090, 0.0006, 0.0050], farbe('#1a1206'), MATT); drehe(n, [[0, 0.0021], [0.0014, 0.0021], [0.0020, 0.0014], [0.0036, 0.0012]], MESSING, METALL, 14, [-0.0025, H1 + 0.0071, 0]);
  n.rohr([[-B, H0 - 0.0003, -T * 0.8], [-B, H0 - 0.0003, T * 0.8]], 0.0010, 9, GOLD, METALL);
  // Deckel: Knochen 1 dreht sich um das Scharnier links
  n.knochen = 1; kasten(n, [-B, H0, -T], [B, H2, T], 0.0013, GOLD, METALL); n.quader([0, H0 - 0.00005, 0], [2 * B - 0.0036, 0.0005, 2 * T - 0.0030], farbe('#120c04'), MATT);
  tafel(-0.0110, 0.0500, 0.0090, 0.0618); saeulen(links, H0 + 0.0003, H2 - 0.0008, 0.0015); saeulen(rechts, H0 + 0.0003, H2 - 0.0008, 0.0013); seite(-B, 0.0500, 0.0618); seite(B, 0.0500, 0.0618);
  n.quader([0, H2 + 0.00005, 0], [0.0320, 0.0005, 0.0076], L, LACK); for (const [x, z, b, t] of [[0, 0.0038, 0.0330, 0.001], [0, -0.0038, 0.0330, 0.001], [0.0160, 0, 0.001, 0.0076], [-0.0160, 0, 0.001, 0.0076]]) n.quader([x, H2 + 0.0002, z], [b, 0.0009, t], GOLD, METALL);
  n.knochen = 0; return n;
}

/* ───────────── Die anderen Dinge ───────────── */
export const DINGE = {
  taschenuhr() {
    const n = new Netz(), y = 0.052; walze(n, [0, y, -0.0065], [0, 0, 1], [[0, 0.017], [0.0015, 0.0225], [0.0045, 0.0255], [0.008, 0.0255], [0.0105, 0.0240], [0.0118, 0.0225]], GOLD, METALL, 34); zifferblatt(n, 0, y, 0.0046, 0.0215, 10, 9); ring(n, [0, y, 0.0056], 0.0225, 0.0012, GOLD, METALL, 'z', 34);
    drehe(n, [[0, 0.003], [0.004, 0.003], [0.005, 0.0048], [0.010, 0.0048], [0.011, 0.003]], GOLD, METALL, 14, [0, y + 0.0245, 0]); ring(n, [0, y + 0.043, 0], 0.0085, 0.0013, GOLD, METALL, 'z', 20);
    for (let i = 0; i < 26; i++) { const u = i / 25, x = 0.004 + Math.sin(u * 5.2) * 0.034 * (0.4 + u), h = y + 0.052 - u * 0.004 + Math.sin(u * 7) * 0.010; ring(n, [x, h, -0.004], 0.0032, 0.0008, GOLD, METALL, i % 2 ? 'z' : 'y', 9, 4); }
    return n;
  },
  kamera() {
    const n = new Netz(), L = farbe('#17150f'); kasten(n, [-0.068, 0.008, -0.017], [0.068, 0.062, 0.017], 0.012, L, MATT, 4); kasten(n, [-0.068, 0, -0.017], [0.068, 0.009, 0.017], 0.012, SILBER, METALL, 4); kasten(n, [-0.068, 0.061, -0.017], [0.068, 0.082, 0.017], 0.012, SILBER, METALL, 4);
    walze(n, [0.006, 0.036, 0.015], [0, 0, 1], [[0, 0.029], [0.006, 0.029], [0.007, 0.026], [0.018, 0.026], [0.019, 0.0235], [0.028, 0.0235], [0.0285, 0.021]], SILBER, METALL, 34); walze(n, [0.006, 0.036, 0.033], [0, 0, 1], [[0, 0.0245], [0.004, 0.0245]], SCHWARZ, LACK, 34); walze(n, [0.006, 0.036, 0.0405], [0, 0, 1], [[0, 0.018], [0.002, 0.016], [0.0036, 0.010], [0.0042, 0.003]], farbe('#1c2b52'), GLAS, 28);
    for (const [x, b] of [[-0.036, 0.013], [0.044, 0.010], [0.006, 0.016]]) { n.quader([x, 0.072, 0.0172], [b + 0.004, 0.0125, 0.001], SCHWARZ, MATT); n.quader([x, 0.072, 0.0178], [b, 0.0085, 0.001], farbe('#25365c'), GLAS); }
    drehe(n, [[0, 0.011], [0.006, 0.011], [0.0065, 0.009]], SILBER, METALL, 22, [0.048, 0.081, 0]); drehe(n, [[0, 0.009], [0.009, 0.009], [0.0095, 0.007]], SILBER, METALL, 22, [-0.050, 0.081, 0]); drehe(n, [[0, 0.004], [0.006, 0.004]], SILBER, METALL, 12, [0.026, 0.081, 0.002]);
    n.rohr(weichzug([[-0.070, 0.066, 0], [-0.088, 0.050, 0.012], [-0.098, 0.018, 0.026], [-0.085, 0.004, 0.045], [-0.045, 0.003, 0.058], [0.0, 0.003, 0.063], [0.05, 0.003, 0.056], [0.088, 0.005, 0.038], [0.096, 0.024, 0.018], [0.086, 0.052, 0.005], [0.070, 0.066, 0]], 44), 0.0032, 6, farbe('#5b3218'), MATT); return n;
  },
  grammophon() {
    const n = new Netz(); kasten(n, [-0.155, 0.016, -0.155], [0.155, 0.130, 0.155], 0.010, NUSS, HOLZ); kasten(n, [-0.168, 0, -0.168], [0.168, 0.020, 0.168], 0.008, DUNKEL, HOLZ); kasten(n, [-0.165, 0.126, -0.165], [0.165, 0.140, 0.165], 0.006, DUNKEL, HOLZ);
    n.quader([0, 0.074, 0.156], [0.17, 0.056, 0.003], MESSING, METALL); n.quader([0, 0.074, 0.1575], [0.155, 0.042, 0.003], DUNKEL, HOLZ);
    drehe(n, [[0, 0.128], [0.010, 0.128]], SILBER, METALL, 40, [0, 0.140, 0]); drehe(n, [[0, 0.124], [0.003, 0.124], [0.0035, 0.120], [0.0032, 0.044], [0.0036, 0.043]], farbe('#0c0b0d'), LACK, 44, [0, 0.150, 0]); drehe(n, [[0, 0.042], [0.0012, 0.042]], ROT, PAPIER, 28, [0, 0.1534, 0]); drehe(n, [[0, 0.004], [0.010, 0.003]], SILBER, METALL, 10, [0, 0.153, 0]);
    // Trichter
    const k = [[0.115, 0.150, -0.125], [0.118, 0.225, -0.130], [0.105, 0.300, -0.125], [0.080, 0.360, -0.095], [0.050, 0.398, -0.045], [0.022, 0.424, 0.015], [-0.004, 0.444, 0.075], [-0.026, 0.460, 0.130], [-0.040, 0.470, 0.165]], fein = weichzug(k, 39);
    n.rohr(fein, u => 0.012 + 0.040 * u * u + 0.135 * u ** 7, 40, MESSING, METALL, 0); const e = fein[39], q = V.norm(V.minus(e, fein[38]));
    const x = V.norm(V.kreuz([0, 1, 0], q)), y = V.kreuz(q, x); n.rohr(Array.from({ length: 41 }, (_, i) => { const w = i / 40 * TAU; return V.plus(e, V.plus(V.mal(x, Math.cos(w) * 0.187), V.mal(y, Math.sin(w) * 0.187))); }), 0.0042, 7, GOLD, METALL, false);
    drehe(n, [[0, 0.020], [0.018, 0.020], [0.022, 0.014]], SILBER, METALL, 18, [0.115, 0.138, -0.125]); n.rohr([[0.112, 0.172, -0.118], [0.085, 0.176, -0.07], [0.055, 0.170, -0.02], [0.05, 0.158, 0.0]], 0.0055, 8, SILBER, METALL); scheibe(n, [0.053, 0.160, 0.004], [-1, 0.2, 0], 0.019, 0.010, SILBER, METALL);
    n.rohr([[0.155, 0.075, 0.03], [0.205, 0.075, 0.03], [0.210, 0.070, 0.03], [0.210, 0.020, 0.03]], 0.0055, 8, SILBER, METALL); n.glied([0.212, 0.020, 0.03], [0.250, 0.020, 0.03], 0.010, 0.012, 10, SCHWARZ, LACK); return n;
  },
  schreibmaschine() {
    const n = new Netz(), L = farbe('#0d0f12'); kasten(n, [-0.150, 0, -0.140], [0.150, 0.026, 0.145], 0.018, L, LACK, 4); kasten(n, [-0.148, 0.02, -0.135], [0.148, 0.112, 0.005], 0.022, L, LACK, 4); for (const s of [-1, 1]) kasten(n, [s > 0 ? 0.128 : -0.150, 0.015, -0.01], [s > 0 ? 0.150 : -0.128, 0.050, 0.143], 0.010, L, LACK);
    n.quader([0, 0.082, 0.0058], [0.13, 0.013, 0.001], GOLD, METALL);
    for (let r = 0; r < 4; r++) for (let i = 0; i < (r ? 10 : 9); i++) { const x = (i - 4.5) * 0.0245 + (r % 2) * 0.010 - (r ? 0 : -0.012), y = 0.035 + r * 0.0125, z = 0.122 - r * 0.029; n.rohr([[x, y - 0.012, z - 0.01], [x, y, z]], 0.0016, 4, SILBER, METALL); drehe(n, [[0, 0.0088], [0.0025, 0.0092], [0.0035, 0.0086]], SILBER, METALL, 12, [x, y, z]); drehe(n, [[0, 0.0074], [0.0008, 0.0070]], CREME, LACK, 12, [x, y + 0.0032, z]); }
    kasten(n, [-0.070, 0.022, 0.128], [0.070, 0.033, 0.142], 0.005, L, LACK);
    walze(n, [-0.165, 0.128, -0.075], [1, 0, 0], [[0, 0.018], [0.330, 0.018]], farbe('#1b1a1c'), MATT, 22); for (const s of [-1, 1]) walze(n, [s * 0.163, 0.128, -0.075], [s, 0, 0], [[0, 0.010], [0.004, 0.017], [0.018, 0.017], [0.021, 0.013]], SCHWARZ, LACK, 20);
    kasten(n, [-0.168, 0.104, -0.112], [0.168, 0.118, -0.045], 0.005, SILBER, METALL); n.rohr([[-0.168, 0.140, -0.06], [0.168, 0.140, -0.06]], 0.0028, 7, SILBER, METALL); n.rohr([[-0.166, 0.128, -0.045], [-0.182, 0.142, -0.015], [-0.190, 0.146, 0.018]], 0.0042, 7, SILBER, METALL);
    const p = [], d = []; for (let i = 0; i <= 12; i++) { const u = i / 12, w = misch(-0.4, 1.9, Math.min(u * 2.2, 1)), z = u * 2.2 < 1 ? -0.075 + Math.cos(w) * 0.0188 : -0.081 - (u - 0.4545) * 0.055, y = u * 2.2 < 1 ? 0.128 + Math.sin(w) * 0.0188 : 0.1458 + (u - 0.4545) * 0.235; for (const x of [-0.085, 0.085]) p.push([x, y, z]); if (i) d.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); } n.stueck(p, d, WEISS, PAPIER);
    for (let i = 0; i < 3; i++) n.quader([-0.012 - i * 0.012, 0.195 + i * 0.020, -0.0905 - i * 0.0046], [0.118 - i * 0.024, 0.0018, 0.0008], farbe('#3a3540'), MATT); return n;
  },
  telefon(o = {}) {
    const n = new Netz(), L = o.f ?? farbe('#101013'); n.huelle([[0, 0.098, 0.088], [0.010, 0.102, 0.092], [0.022, 0.098, 0.088], [0.055, 0.076, 0.066], [0.085, 0.056, 0.042], [0.098, 0.052, 0.036], [0.101, 0.045, 0.030]].map(([y, rx, rz], i) => ({ m: [0, y, -0.01 - y * 0.18], rx, rz, e: 4 })), 40, L, LACK);
    const ab = n.v.length; scheibe(n, [0, 0, 0], [0, 0, 1], 0.042, 0.006, SILBER, METALL, 34); scheibe(n, [0, 0, 0.005], [0, 0, 1], 0.040, 0.003, L, LACK, 34); for (let i = 0; i < 10; i++) { const w = 0.6 + i * 0.52; scheibe(n, [Math.cos(w) * 0.030, Math.sin(w) * 0.030, 0.0074], [0, 0, 1], 0.0062, 0.0012, CREME, PAPIER, 12); } scheibe(n, [0, 0, 0.007], [0, 0, 1], 0.017, 0.0022, CREME, LACK, 20); wende(n, ab, -0.72, [0, 0.050, 0.060]);
    for (const s of [-1, 1]) for (const z of [-0.012, 0.012]) n.rohr([[s * 0.036, 0.095, -0.028 + z], [s * 0.042, 0.118, -0.028 + z * 1.3], [s * 0.050, 0.126, -0.028 + z * 1.4]], 0.0045, 8, L, LACK);
    n.rohr(Array.from({ length: 13 }, (_, i) => { const u = i / 12 * 2 - 1; return [u * 0.088, 0.142 - u * u * 0.016, -0.028]; }), u => 0.0115 + 0.003 * Math.abs(u * 2 - 1), 14, L, LACK); for (const s of [-1, 1]) walze(n, [s * 0.090, 0.134, -0.028], [s * 0.35, -1, 0], [[-0.014, 0.012], [0, 0.019], [0.014, 0.027], [0.024, 0.029], [0.027, 0.025]], L, LACK, 24);
    n.rohr(Array.from({ length: 70 }, (_, i) => { const u = i / 69; return [-0.100 - Math.sin(u * 3.1) * 0.030 + Math.cos(i * 1.3) * 0.004, 0.006 + (1 - u) ** 3 * 0.09 + Math.sin(i * 1.3) * 0.004, -0.02 + u * 0.09]; }), 0.0018, 5, L, LACK); return n;
  },
  buecher(o = {}) {
    const n = new Netz(), r = wuerfel(o.saat ?? 3), F = ['#7a2622', '#23405a', '#3c5a3a', '#8a6a2c', '#4a2f4e', '#6b3d22'].map(h => farbe(h)); let y = 0; const zahl = o.zahl ?? 4;
    for (let i = 0; i < zahl; i++) { const b = 0.150 + r() * 0.045, t = 0.105 + r() * 0.03, h = 0.020 + r() * 0.018, w = (r() - 0.5) * 0.45, f = F[(i + (o.saat ?? 0)) % F.length], m = [(r() - 0.5) * 0.012, 0, (r() - 0.5) * 0.012];
      n.quader([m[0], y + h / 2, m[2]], [b - 0.008, h - 0.006, t - 0.008], CREME, PAPIER, w); for (const q of [0.0015, h - 0.0015]) n.quader([m[0], y + q, m[2]], [b, 0.003, t], f, MATT, w); n.quader([m[0] + Math.sin(w) * t / 2, y + h / 2, m[2] + Math.cos(w) * t / 2], [b, h, 0.004], f, MATT, w); for (const x of [-0.36, 0.36, 0.28]) n.quader([m[0] + Math.sin(w) * (t / 2 + 0.001) + Math.cos(w) * x * b, y + h / 2, m[2] + Math.cos(w) * (t / 2 + 0.001) - Math.sin(w) * x * b], [0.004, h * 1.01, 0.004], GOLD, METALL, w); y += h; }
    return n;
  },
  vase(o = {}) {
    const n = new Netz(), a = o.f ?? farbe('#254a9c'), g = o.g ?? WEISS; drehe(n, [[0, 0.034], [0.006, 0.036], [0.012, 0.032], [0.035, 0.050], [0.075, 0.066], [0.110, 0.068], [0.145, 0.056], [0.175, 0.034], [0.200, 0.025], [0.222, 0.026], [0.238, 0.036], [0.242, 0.038], [0.243, 0.034], [0.225, 0.022]], p => { const w = Math.atan2(p[2], p[0]), y = p[1]; if (Math.abs(y - 0.02) < 0.006 || Math.abs(y - 0.178) < 0.006 || y > 0.236) return a; const bl = Math.sin(w * 5 + Math.sin(y * 70)) * Math.sin(y * 62 + 0.6); return V.misch(g, a, weich(0.32, 0.55, bl)); }, LACK, 56); return n;
  },
  teekanne(o = {}) {
    const n = new Netz(), g = o.f ?? farbe('#d9ead9'), a = farbe('#b2404f'), f = p => { const w = Math.atan2(p[2], p[0]); return V.misch(g, a, weich(0.55, 0.75, Math.sin(w * 4) * Math.sin(p[1] * 58 + 0.3))); };
    drehe(n, [[0, 0.038], [0.004, 0.041], [0.010, 0.040], [0.030, 0.066], [0.060, 0.078], [0.088, 0.070], [0.106, 0.048], [0.112, 0.040]], f, LACK, 48); drehe(n, [[0, 0.043], [0.003, 0.044], [0.012, 0.034], [0.020, 0.018], [0.023, 0.009], [0.028, 0.007], [0.034, 0.012], [0.041, 0.011], [0.046, 0.004]], g, LACK, 30, [0, 0.111, 0]); ring(n, [0, 0.112, 0], 0.044, 0.0016, GOLD, METALL, 'y', 36);
    n.rohr(weichzug([[0.062, 0.040, 0], [0.090, 0.052, 0], [0.108, 0.080, 0], [0.118, 0.108, 0], [0.132, 0.122, 0]]), u => 0.0185 - 0.0115 * u, 16, g, LACK); n.rohr(weichzug([[-0.062, 0.092, 0], [-0.090, 0.104, 0], [-0.116, 0.092, 0], [-0.122, 0.066, 0], [-0.104, 0.042, 0], [-0.070, 0.036, 0]]), 0.0062, 10, g, LACK); return n;
  },
  kerzenstaender() {
    const n = new Netz(); drehe(n, [[0, 0.050], [0.004, 0.052], [0.010, 0.046], [0.016, 0.026], [0.024, 0.016], [0.034, 0.020], [0.042, 0.012], [0.060, 0.009], [0.084, 0.015], [0.092, 0.018], [0.100, 0.011], [0.122, 0.009], [0.140, 0.015], [0.146, 0.027], [0.150, 0.028], [0.151, 0.014], [0.166, 0.014], [0.168, 0.016], [0.170, 0.012]], MESSING, METALL, 32);
    drehe(n, [[0, 0.0105], [0.075, 0.0102], [0.080, 0.0085], [0.079, 0.002]], farbe('#f2e6cc'), LACK, 18, [0, 0.166, 0]); n.rohr([[0.0102, 0.240, 0.002], [0.0118, 0.215, 0.002], [0.0116, 0.200, 0.002]], u => 0.0016 + 0.0014 * u, 6, farbe('#f2e6cc'), LACK); n.rohr([[0, 0.244, 0], [0.001, 0.252, 0], [0.003, 0.256, 0]], 0.0009, 5, SCHWARZ, MATT); return n;
  },
  globus() {
    const n = new Netz(), m = [0, 0.180, 0], R = 0.100, s = [], seg = 60; for (let i = 0; i <= 34; i++) { const w = misch(0.03, Math.PI - 0.03, i / 34); s.push({ m: [0, m[1] - Math.cos(w) * R, 0], rx: Math.sin(w) * R, rz: Math.sin(w) * R }); }
    const MEER = farbe('#7fa6a0'), LAND = farbe('#d9b878'), LAND2 = farbe('#b9744a'); n.huelle(s, seg, p => { const q = V.minus(p, m), v = wellen(V.mal(q, 10), 2.3), l = weich(0.24, 0.32, v); return V.misch(MEER, V.misch(LAND, LAND2, weich(0.55, 0.95, v)), l); }, LACK);
    const bogen = Array.from({ length: 27 }, (_, i) => { const w = misch(-0.42, Math.PI + 0.42 - 0.84, i / 26) - 1.17; return [Math.cos(w) * 0.112, m[1] + Math.sin(w) * 0.112, 0]; }); n.rohr(bogen, 0.0042, 8, MESSING, METALL); const ax = V.norm([Math.cos(1.17), Math.sin(1.17), 0]); for (const v of [1, -1]) n.rohr([V.plus(m, V.mal(ax, v * 0.099)), V.plus(m, V.mal(ax, v * 0.121))], 0.0035, 8, MESSING, METALL);
    drehe(n, [[0, 0.066], [0.010, 0.068], [0.018, 0.058], [0.024, 0.030], [0.034, 0.014], [0.050, 0.011], [0.060, 0.016], [0.068, 0.010]], NUSS, HOLZ, 32); return n;
  },
  fernglas() {
    const n = new Netz(); for (const s of [-1, 1]) { walze(n, [s * 0.034, 0.030, -0.055], [0, 0, 1], [[0, 0.013], [0.004, 0.017], [0.016, 0.017], [0.018, 0.013], [0.042, 0.013], [0.046, 0.022], [0.062, 0.025], [0.066, 0.025]], MESSING, METALL, 26); walze(n, [s * 0.034, 0.030, 0.011], [0, 0, 1], [[0, 0.0262], [0.044, 0.0292]], farbe('#23150e'), MATT, 28); walze(n, [s * 0.034, 0.030, 0.055], [0, 0, 1], [[0, 0.0300], [0.010, 0.0302], [0.011, 0.0265]], MESSING, METALL, 28); walze(n, [s * 0.034, 0.030, 0.0650], [0, 0, 1], [[0, 0.0262], [0.0014, 0.018], [0.002, 0.004]], farbe('#2a3b66'), GLAS, 26); }
    n.rohr([[-0.034, 0.030, 0.028], [0.034, 0.030, 0.028]], 0.0075, 10, MESSING, METALL); n.rohr([[-0.034, 0.030, -0.02], [0.034, 0.030, -0.02]], 0.0060, 10, MESSING, METALL); walze(n, [0, 0.030, -0.038], [0, 0, 1], [[0, 0.009], [0.012, 0.009], [0.013, 0.005], [0.070, 0.005]], MESSING, METALL, 18); return n;
  },
  sanduhr() {
    const n = new Netz(), G = farbe('#cfe3e0'); for (const y of [0, 0.150]) drehe(n, [[0, 0.044], [0.004, 0.047], [0.012, 0.047], [0.016, 0.042]], NUSS, HOLZ, 30, [0, y, 0]); for (let i = 0; i < 3; i++) { const w = i * TAU / 3 + 0.5; drehe(n, [[0, 0.0045], [0.03, 0.0038], [0.063, 0.0062], [0.067, 0.0062], [0.10, 0.0038], [0.138, 0.0045]], MESSING, METALL, 10, [Math.cos(w) * 0.037, 0.014, Math.sin(w) * 0.037]); }
    const S = farbe('#d99a4e'); drehe(n, [[0.0165, 0.0285], [0.030, 0.0285], [0.043, 0.017], [0.050, 0.004]], S, MATT, 24); drehe(n, [[0.083, 0.003], [0.090, 0.006], [0.101, 0.0165], [0.1015, 0.002]], S, MATT, 24); n.rohr([[0, 0.048, 0], [0, 0.088, 0]], 0.0010, 5, S, MATT);
    for (const [y0, s] of [[0.0165, 1], [0.1495, -1]]) for (const w of [0.9, 2.6, 4.4]) n.rohr([[0, 0.029], [0.016, 0.0295], [0.030, 0.026], [0.045, 0.016], [0.058, 0.006], [0.066, 0.0035]].map(([d, r]) => [Math.cos(w) * r, y0 + s * d, Math.sin(w) * r]), 0.0011, 5, G, GLAS); for (const [y, r] of [[0.018, 0.0292], [0.1480, 0.0292], [0.083, 0.0042]]) ring(n, [0, y, 0], r, 0.0014, G, GLAS, 'y', 28); return n;
  },
  kompass() {
    const n = new Netz(), y = 0.036; walze(n, [0, y, -0.009], [0, 0, 1], [[0, 0.028], [0.002, 0.032], [0.013, 0.033], [0.015, 0.031]], MESSING, METALL, 36); scheibe(n, [0, y, 0.0055], [0, 0, 1], 0.0285, 0.0012, CREME, PAPIER, 32); for (let i = 0; i < 16; i++) { const w = i / 16 * TAU, l = i % 4 ? 0.12 : 0.3; n.rohr([[Math.sin(w) * 0.026, y + Math.cos(w) * 0.026, 0.007], [Math.sin(w) * 0.026 * (1 - l), y + Math.cos(w) * 0.026 * (1 - l), 0.007]], i % 4 ? 0.0004 : 0.0009, 4, SCHWARZ, MATT); }
    const w = 0.7, r = 0.021; for (const [s, f] of [[1, ROT], [-1, farbe('#26313f')]]) n.rohr([[0, y, 0.0085], [Math.sin(w) * r * s, y + Math.cos(w) * r * s, 0.0085]], u => 0.0030 * (1 - u) + 0.0002, 4, f, LACK); scheibe(n, [0, y, 0.0080], [0, 0, 1], 0.003, 0.002, MESSING, METALL, 12); drehe(n, [[0, 0.004], [0.006, 0.005], [0.010, 0.003]], MESSING, METALL, 12, [0, y + 0.031, -0.001]); ring(n, [0, y + 0.050, -0.001], 0.0095, 0.0014, MESSING, METALL, 'z', 20); return n;
  },
  schluessel() {
    const n = new Netz(), E = farbe('#8a7a5e'); n.rohr([[0, 0.006, 0], [0, 0.010, 0], [0, 0.080, 0]], 0.0042, 12, E, METALL); for (const y of [0.074, 0.080]) drehe(n, [[0, 0.0045], [0.0015, 0.0072], [0.003, 0.0045]], E, METALL, 14, [0, y, 0]);
    for (const [x, y, r] of [[-0.0115, 0.098, 0.0105], [0.0115, 0.098, 0.0105], [0, 0.114, 0.0105]]) ring(n, [x, y, 0], r, 0.0030, E, METALL, 'z', 22, 8); n.quader([0.0105, 0.016, 0], [0.016, 0.016, 0.0042], E, METALL); n.quader([0.0145, 0.030, 0], [0.010, 0.006, 0.0042], E, METALL); n.quader([0.0205, 0.0215, 0], [0.006, 0.006, 0.0042], E, METALL); return n;
  },
  flakon() {
    const n = new Netz(), A = farbe('#c98b5a'), R = farbe('#8a1d38'); n.huelle([[0, 0.026, 0.013], [0.004, 0.030, 0.015], [0.022, 0.036, 0.017], [0.044, 0.030, 0.015], [0.052, 0.014, 0.010], [0.055, 0.009, 0.009]].map(([y, rx, rz]) => ({ m: [0, y, 0], rx, rz, e: 3 })), 28, A, GLAS); drehe(n, [[0, 0.010], [0.003, 0.011], [0.010, 0.010], [0.012, 0.0065], [0.022, 0.006], [0.024, 0.0035]], GOLD, METALL, 20, [0, 0.054, 0]);
    n.rohr(weichzug([[0.004, 0.070, 0], [0.018, 0.071, 0], [0.036, 0.066, 0.004], [0.052, 0.050, 0.010], [0.060, 0.034, 0.014]]), 0.0024, 8, GOLD, METALL); n.kugel([0.064, 0.019, 0.016], [0.0165, 0.019, 0.0165], 18, R, TUCH); n.quader([-0.012, 0.071, 0], [0.016, 0.004, 0.004], GOLD, METALL); n.quader([0, 0.024, 0.0166], [0.028, 0.014, 0.001], CREME, PAPIER); return n;
  },
  schatulle() {
    const n = new Netz(), S = farbe('#8f1326'); kasten(n, [-0.090, 0, -0.060], [0.090, 0.058, 0.060], 0.006, NUSS, HOLZ); n.quader([0, 0.0585, 0], [0.164, 0.002, 0.104], S, TUCH); const ab = n.v.length; kasten(n, [-0.090, 0, -0.012], [0.090, 0.118, 0.012], 0.006, NUSS, HOLZ); n.quader([0, 0.059, 0.0124], [0.160, 0.098, 0.001], S, TUCH); wende(n, ab, -0.30, [0, 0.060, -0.066]);
    for (const [x, y] of [[0, 0.046], [-0.086, 0.006], [0.086, 0.006], [-0.086, 0.050], [0.086, 0.050]]) kasten(n, [x - 0.008, y - 0.007, 0.056], [x + 0.008, y + 0.007, 0.0625], 0.003, GOLD, METALL);
    for (let i = 0; i < 40; i++) { const u = i / 39, x = -0.055 + u * 0.085 + Math.sin(u * 9) * 0.020, z = u < 0.72 ? -0.022 + Math.cos(u * 11) * 0.022 : misch(0.0, 0.069, weich(0.72, 0.86, u)), y = u < 0.82 ? 0.0635 : 0.0635 - (u - 0.82) * 0.30; n.kugel([x, y, z], 0.0044, 9, farbe('#f3e8df'), LACK); }
    ring(n, [0.052, 0.0625, -0.020], 0.009, 0.0016, GOLD, METALL, 'y', 20); n.kugel([0.052, 0.066, -0.011], 0.0042, 8, farbe('#1f7a5a'), GLAS); return n;
  },
  matroschka(o = {}) {
    const n = new Netz(), K = o.f ?? farbe('#c0262b'), T = o.g ?? farbe('#e0a62a'); drehe(n, [[0, 0.028], [0.004, 0.032], [0.028, 0.040], [0.055, 0.038], [0.075, 0.029], [0.086, 0.0255], [0.100, 0.0285], [0.116, 0.027], [0.130, 0.018], [0.136, 0.006]], p => { const w = Math.atan2(p[0], p[2]), y = p[1]; const g = Math.hypot(w * 0.027, y - 0.103); if (y > 0.086) return g < 0.0175 ? farbe('#f1cfae') : g < 0.020 ? farbe('#3a2014') : T; if (y > 0.080) return farbe('#20402c'); const b = Math.hypot(w * 0.04, y - 0.045); if (b < 0.026) return V.misch(CREME, K, weich(0.25, 0.5, Math.sin(w * 11 + 0.5) * Math.sin(y * 210))); return Math.abs(y - 0.012) < 0.004 ? T : K; }, LACK, 64);
    for (const s of [-1, 1]) { n.kugel([s * 0.0075, 0.106, 0.0272], [0.0019, 0.0022, 0.0010], 7, farbe('#1c1210'), MATT); n.kugel([s * 0.0110, 0.0985, 0.0258], [0.0026, 0.0022, 0.0010], 7, farbe('#dd7a70'), MATT); } n.kugel([0, 0.0955, 0.0275], [0.0024, 0.0011, 0.0010], 7, ROT, MATT); return n;
  },
  radio() {
    const n = new Netz(); kasten(n, [-0.170, 0.008, -0.080], [0.170, 0.228, 0.080], 0.028, NUSS, HOLZ, 5); kasten(n, [-0.158, 0.020, 0.074], [0.158, 0.216, 0.083], 0.004, DUNKEL, HOLZ); kasten(n, [-0.150, 0.082, 0.078], [0.150, 0.208, 0.0855], 0.003, farbe('#b59a62'), TUCH); for (const y of [0.082, 0.208]) n.quader([0, y, 0.0855], [0.304, 0.004, 0.004], GOLD, METALL); for (const x of [-0.150, 0.150]) n.quader([x, 0.145, 0.0855], [0.004, 0.130, 0.004], GOLD, METALL);
    n.quader([0, 0.056, 0.084], [0.196, 0.034, 0.003], farbe('#ffbf66'), GLUT); for (let i = 0; i < 11; i++) n.quader([-0.085 + i * 0.017, 0.056 + (i % 2) * 0.004, 0.0858], [0.001, 0.016, 0.0006], farbe('#33180a'), MATT); n.quader([0.028, 0.056, 0.0863], [0.002, 0.034, 0.0008], ROT, MATT);
    for (const s of [-1, 1]) { walze(n, [s * 0.128, 0.052, 0.082], [0, 0, 1], [[0, 0.021], [0.014, 0.019], [0.016, 0.016]], CREME, LACK, 24); walze(n, [s * 0.128, 0.052, 0.097], [0, 0, 1], [[0, 0.010], [0.002, 0.009]], GOLD, METALL, 18); } for (const x of [-0.13, 0.13]) for (const z of [-0.05, 0.05]) drehe(n, [[0, 0.010], [0.010, 0.012]], SCHWARZ, MATT, 10, [x, 0, z]); return n;
  },
  rahmen(o = {}) {
    const n = new Netz(), b = 0.105, h = 0.270, G = MESSING; for (const [r, d, q] of [[0.016, 0.012, 0.010], [0.004, 0.017, 0.020], [0.028, 0.008, 0.003]]) for (const [x0, y0, x1, y1] of [[-b, 0.02, b, 0.02], [-b, h, b, h], [-b, 0.02, -b, h], [b, 0.02, b, h]]) { const waag = y0 === y1, m = [(x0 + x1) / 2, (y0 + y1) / 2]; n.quader([m[0], m[1], q - 0.010], waag ? [2 * b + r * 2, r * 2 * 0.7, d] : [r * 2 * 0.7, h - 0.02 + r * 2 * 0.7, d], G, METALL); }
    for (const x of [-b, b]) for (const y of [0.02, h]) { n.kugel([x, y, 0.008], [0.022, 0.022, 0.010], 14, GOLD, METALL); n.kugel([x, y, 0.015], [0.010, 0.010, 0.008], 10, GOLD, METALL); } n.kugel([0, h + 0.004, 0.008], [0.034, 0.014, 0.010], 16, GOLD, METALL); n.quader([0, 0.145, -0.012], [2 * b, h - 0.02, 0.006], o.f ?? farbe('#3a2c24'), MATT); return n;
  },
  wecker(o = {}) {
    const n = new Netz(), L = o.f ?? farbe('#2f8f86'), y = 0.066; walze(n, [0, y, -0.024], [0, 0, 1], [[0, 0.038], [0.004, 0.044], [0.044, 0.046], [0.050, 0.044]], L, LACK, 38); ring(n, [0, y, 0.026], 0.0440, 0.0030, SILBER, METALL, 'z', 40, 8); zifferblatt(n, 0, y, 0.0225, 0.0420, 7, 0);
    for (const s of [-1, 1]) { const p = [s * 0.030, y + 0.046, 0], t = V.norm([s * 0.42, 1, 0]); walze(n, p, t, [[0, 0.021], [0.004, 0.0215], [0.012, 0.017], [0.018, 0.008], [0.019, 0.003]], SILBER, METALL, 24); n.rohr([V.minus(p, V.mal(t, 0.012)), V.plus(p, V.mal(t, 0.024))], 0.0020, 8, SILBER, METALL); n.kugel(V.plus(p, V.mal(t, 0.024)), 0.0036, 10, SILBER, METALL); n.glied([s * 0.026, y - 0.036, 0.004], [s * 0.040, 0.005, 0.008], 0.0050, 0.0062, 10, SILBER, METALL); }
    n.rohr([[0, y + 0.044, 0], [0, y + 0.070, 0]], 0.0016, 6, SILBER, METALL); n.kugel([0, y + 0.071, 0], [0.007, 0.004, 0.004], 10, SILBER, METALL); n.rohr(weichzug([[-0.030, y + 0.066, 0], [-0.020, y + 0.088, 0], [0, y + 0.095, 0], [0.020, y + 0.088, 0], [0.030, y + 0.066, 0]]), 0.0026, 8, SILBER, METALL); return n;
  },
  oellampe() {
    const n = new Netz(); drehe(n, [[0, 0.050], [0.005, 0.053], [0.012, 0.046], [0.020, 0.024], [0.030, 0.022], [0.042, 0.044], [0.062, 0.054], [0.080, 0.046], [0.090, 0.026], [0.096, 0.022], [0.112, 0.024], [0.116, 0.034], [0.120, 0.034], [0.122, 0.026]], KUPFER, METALL, 38); drehe(n, [[0, 0.024], [0.016, 0.030], [0.034, 0.036], [0.056, 0.032], [0.086, 0.021], [0.130, 0.018], [0.150, 0.0185]], farbe('#dbe8e2'), GLAS, 34, [0, 0.121, 0]); n.rohr([[0.024, 0.104, 0], [0.050, 0.104, 0]], 0.0025, 7, MESSING, METALL); scheibe(n, [0.050, 0.104, 0], [1, 0, 0], 0.010, 0.003, MESSING, METALL, 16); ring(n, [-0.060, 0.064, 0], 0.019, 0.0040, KUPFER, METALL, 'z', 22, 8); return n;
  },
  muenzen(o = {}) {
    const n = new Netz(), r = wuerfel(o.saat ?? 7); drehe(n, [[0, 0.030], [0.004, 0.034], [0.012, 0.052], [0.018, 0.060], [0.019, 0.058], [0.012, 0.047], [0.006, 0.030]], farbe('#5a4636'), HOLZ, 34); const F = [GOLD, SILBER, KUPFER, MESSING];
    for (let i = 0; i < 19; i++) { const w = r() * TAU, q = Math.sqrt(r()) * 0.036, k = 0.0085 + r() * 0.0045, t = V.norm([(r() - 0.5) * 0.8, 1, (r() - 0.5) * 0.8]); walze(n, [Math.cos(w) * q, 0.0085 + r() * 0.013, Math.sin(w) * q], t, [[0, k * 0.95], [0.0004, k], [0.0016, k], [0.0017, k * 0.86], [0.0013, k * 0.80]], F[i % 4], METALL, 16); } return n;
  },
  auto(o = {}) {
    const n = new Netz(), L = o.f ?? farbe('#c4221f'), z = 0.030; const pr = [[-0.080, 0.018], [0.080, 0.018], [0.082, 0.030], [0.076, 0.041], [0.042, 0.046], [0.024, 0.066], [-0.030, 0.068], [-0.050, 0.048], [-0.078, 0.044], [-0.083, 0.030]]; for (const s of [1]) n.platte(pr, -z, z, L, LACK); n.quader([0, 0.026, 0], [0.170, 0.006, 0.066], SILBER, METALL);
    for (const s of [-1, 1]) { n.platte([[-0.026, 0.050], [-0.004, 0.050], [-0.004, 0.063], [-0.022, 0.063]], s * z - 0.0006, s * z + 0.0006, farbe('#bcd6dd'), GLAS); n.platte([[0.001, 0.050], [0.032, 0.050], [0.021, 0.062], [0.001, 0.063]], s * z - 0.0006, s * z + 0.0006, farbe('#bcd6dd'), GLAS); for (const x of [-0.048, 0.050]) { walze(n, [x, 0.016, s * 0.024], [0, 0, s], [[0, 0.016], [0.010, 0.016], [0.011, 0.014]], SCHWARZ, MATT, 22); walze(n, [x, 0.016, s * 0.0346], [0, 0, s], [[0, 0.009], [0.002, 0.007]], SILBER, METALL, 16); } walze(n, [0.081, 0.034, s * 0.019], [1, 0, 0], [[0, 0.007], [0.004, 0.006], [0.006, 0.003]], farbe('#fff0c8'), GLAS, 14); }
    walze(n, [-0.010, 0.040, z], [0, 0, 1], [[0, 0.003], [0.012, 0.003]], MESSING, METALL, 10); for (const s of [-1, 1]) scheibe(n, [-0.010 + s * 0.008, 0.040, z + 0.011], [0, 0, 1], 0.0075, 0.003, MESSING, METALL, 14); return n;
  },
  teddy() {
    const n = new Netz(), F = farbe('#a8703a'), H = farbe('#d8b27a'), K = (m, r, f = F, s = 20) => n.kugel(m, r, s, f, TUCH); K([0, 0.070, 0], [0.050, 0.060, 0.044]); K([0, 0.066, 0.016], [0.034, 0.042, 0.034], H); K([0, 0.152, 0.004], [0.043, 0.040, 0.039]); K([0, 0.142, 0.036], [0.020, 0.016, 0.016], H, 14);
    for (const s of [-1, 1]) { K([s * 0.033, 0.186, 0], [0.016, 0.016, 0.009], F, 12); K([s * 0.033, 0.186, 0.006], [0.010, 0.010, 0.006], H, 10); n.glied([s * 0.042, 0.108, 0.004], [s * 0.070, 0.062, 0.034], 0.0175, 0.0165, 14, F, TUCH); n.glied([s * 0.032, 0.026, 0.020], [s * 0.046, 0.022, 0.078], 0.024, 0.021, 14, F, TUCH); K([s * 0.048, 0.022, 0.0955], [0.016, 0.017, 0.006], H, 12); n.kugel([s * 0.016, 0.160, 0.0385], 0.0046, 10, SCHWARZ, LACK); }
    n.kugel([0, 0.150, 0.0515], [0.0070, 0.0050, 0.0040], 10, SCHWARZ, LACK); for (const s of [-1, 1]) n.kugel([s * 0.016, 0.113, 0.040], [0.016, 0.010, 0.006], 12, ROT, TUCH); n.kugel([0, 0.113, 0.044], 0.0062, 10, ROT, TUCH); return n;
  },
  billig(o = {}) {
    const n = new Netz(), L = o.f ?? farbe('#1f6fd0'); n.huelle([[0, 0.0110, 0.0055], [0.001, 0.0118, 0.0062], [0.060, 0.0118, 0.0062]].map(([y, rx, rz]) => ({ m: [0, y, 0], rx, rz, e: 3 })), 26, L, LACK); n.huelle([[0.060, 0.0112, 0.0060], [0.079, 0.0106, 0.0058]].map(([y, rx, rz]) => ({ m: [-0.0005, y, 0], rx: rx * 0.82, rz, e: 3.4 })), 24, SILBER, METALL); walze(n, [0.0065, 0.074, -0.0035], [0, 0, 1], [[0, 0.0052], [0.007, 0.0052]], EISEN, METALL, 18); n.quader([0.0090, 0.0655, 0], [0.0060, 0.0070, 0.0080], farbe('#d8261f'), LACK); return n;
  },
  etui() {
    const n = new Netz(); kasten(n, [-0.046, 0, -0.0065], [0.046, 0.074, 0.0065], 0.0055, SILBER, METALL, 4); for (let i = 0; i < 15; i++) for (const s of [-1, 1]) n.rohr([[-0.040, 0.006 + i * 0.0044, s * 0.0064], [0.040, 0.006 + i * 0.0044, s * 0.0064]], 0.0009, 5, SILBER, METALL); scheibe(n, [0, 0.037, 0.0060], [0, 0, 1], 0.0120, 0.0020, SILBER, METALL, 26); ring(n, [0, 0.037, 0.0078], 0.0100, 0.0006, GOLD, METALL, 'z', 26); n.quader([0.046, 0.037, 0], [0.003, 0.012, 0.004], GOLD, METALL); return n;
  },
  schach(o = {}) {
    const n = new Netz(), L = o.f ?? farbe('#1a1210'); drehe(n, [[0, 0.0190], [0.004, 0.0195], [0.008, 0.0165], [0.012, 0.0170], [0.016, 0.0110], [0.030, 0.0075], [0.055, 0.0062], [0.060, 0.0110], [0.063, 0.0110], [0.065, 0.0070], [0.080, 0.0110], [0.083, 0.0115], [0.084, 0.0080], [0.089, 0.0055], [0.090, 0.002]], L, LACK, 30); for (let i = 0; i < 9; i++) { const w = i / 9 * TAU; n.kugel([Math.cos(w) * 0.0100, 0.0850, Math.sin(w) * 0.0100], 0.0024, 7, L, LACK); } n.kugel([0, 0.0930, 0], 0.0036, 12, L, LACK); return n;
  },
  muehle() {
    const n = new Netz(); kasten(n, [-0.058, 0, -0.058], [0.058, 0.012, 0.058], 0.004, DUNKEL, HOLZ); kasten(n, [-0.050, 0.010, -0.050], [0.050, 0.104, 0.050], 0.004, NUSS, HOLZ); kasten(n, [-0.057, 0.100, -0.057], [0.057, 0.112, 0.057], 0.004, DUNKEL, HOLZ); kasten(n, [-0.036, 0.022, 0.046], [0.036, 0.054, 0.0535], 0.003, DUNKEL, HOLZ); n.kugel([0, 0.038, 0.058], 0.0062, 12, MESSING, METALL);
    drehe(n, [[0, 0.048], [0.004, 0.050], [0.024, 0.044], [0.040, 0.028], [0.048, 0.012], [0.050, 0.004]], MESSING, METALL, 32, [0, 0.111, 0]); n.rohr([[0, 0.156, 0], [0, 0.176, 0]], 0.0040, 8, EISEN, METALL); n.rohr([[0, 0.174, 0], [0.040, 0.180, 0.012], [0.082, 0.176, 0.026]], 0.0040, 8, EISEN, METALL); drehe(n, [[0, 0.005], [0.006, 0.010], [0.020, 0.011], [0.028, 0.007], [0.030, 0.002]], NUSS, HOLZ, 16, [0.082, 0.178, 0.026]); return n;
  },
};
