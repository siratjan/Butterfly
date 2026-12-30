// Raum 5: die Netze der beiden Figuren. Koepfe, Haare, Oberteile, Schuhe, Schmuck und die gruene Jacke. Masse in Metern, vorn ist +z.
import { TAU, klemm, misch, weich, wuerfel, V, farbe, Netz, Form, NETZ_FELDER } from './kern.js';
import { drehe } from './dinge.js';
export const HAUT = 0, GESICHT = 1, STOFF = 2, JEANS = 3, STRICK = 5, RIPPE = 6, JACKE = 7, BUND = 8, METALL = 9, SCHUH = 10, HAAR = 11, KAPPE = 12;
export const TON = { er: farbe('#cfa27f'), sie: farbe('#dca785'), shirt: farbe('#26262c'), hose: farbe('#dedad0'), rost: farbe('#a4542c'), strick: farbe('#f0dfc0'), jacke: farbe('#3f8f4a'), bund: farbe('#2f7039'), haarEr: farbe('#121015'), haarSie: farbe('#2a1914'), gold: farbe('#f2c268'), silber: farbe('#dfe4ea'), weiss: farbe('#f2f1ec') };
const form = (gl, n) => new Form(gl, n.v, NETZ_FELDER, n.i), g = (x, m, s) => Math.exp(-(((x - m) / s) ** 2));

/* ───────────── Kopf. Ursprung ist die Kopfmitte auf Augenhoehe ───────────── */
// a: Winkel von vorn (0) nach hinten (pi), b: von oben (0) nach unten (pi)
function schaedel(er, a, b) {
  const y0 = Math.cos(b), unten = klemm(-y0), r = Math.sin(b) ** misch(1, er ? 0.70 : 0.80, unten), dx = Math.sin(a) * r, dz = Math.cos(a) * r; let y = y0 * (er ? 0.119 : 0.112), x = dx * (er ? 0.081 : 0.079), z = dz * (dz > 0 ? 0.090 : 0.102); const k = weich(0, -0.115, y), v = klemm(dz * 1.4);
  x *= 1 - k * (er ? 0.22 : 0.33); z += 0.010 * k * v; if (dz < 0) z *= 1 - 0.36 * weich(-0.02, -0.10, y);
  if (dz > 0.2) { const t = klemm((0.016 - y) / 0.054), s = Math.abs(x); // Nase, Brauenbogen, Augenhoehlen, Wangen, Lippen, Kinn
    z += (er ? 0.022 : 0.0145) * t ** 1.3 * weich(-0.050, -0.037, y) * g(x, 0, misch(0.0075, er ? 0.0120 : 0.0095, t)) + (er ? 0.007 : 0.005) * g(s, 0.0115, 0.005) * g(y, -0.037, 0.007) + (er ? 0.0045 : 0.002) * g(y, 0.023, 0.009) * g(s, 0.024, 0.022) - 0.0065 * g(s, 0.032, 0.016) * g(y, 0.002, 0.011) + 0.003 * g(s, 0.046, 0.018) * g(y, -0.028, 0.014) + (er ? 0.0045 : 0.0066) * g(x, 0, 0.018) * g(y, er ? -0.069 : -0.066, 0.0085) - 0.002 * g(x, 0, 0.014) * g(y, -0.084, 0.006) + 0.0055 * g(x, 0, 0.017) * g(y, -0.103, 0.011) * v; }
  return [x, y, z];
}
const dreh = w => w - 0.55 * Math.sin(w); // vorn liegen die Punkte dichter
function schale(n, er, S, R, ort, f, a) { const p = [], d = []; for (let i = 0; i <= R; i++) for (let j = 0; j < S; j++) p.push(ort(dreh(j / S * TAU - Math.PI), misch(0.02, Math.PI - 0.02, i / R))); for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const q = i * S + j, r = i * S + (j + 1) % S; d.push(q, r, q + S, r, r + S, q + S); } n.stueck(p, d, f, a); }

export function bauKopf(gl, er) {
  const n = new Netz(), H = er ? TON.er : TON.sie; schale(n, er, 72, 64, (a, b) => schaedel(er, a, b), H, GESICHT);
  for (const s of [-1, 1]) { const x = s * (er ? 0.081 : 0.079); n.huelle([[-0.028, 0.003, 0.004, 0.003], [-0.022, 0.007, 0.009, 0.001], [-0.006, 0.008, 0.013, -0.004], [0.010, 0.009, 0.017, -0.007], [0.022, 0.008, 0.013, -0.008], [0.029, 0.004, 0.006, -0.007]].map(([y, rx, rz, z]) => ({ m: [x + s * 0.004 * weich(-0.03, 0.02, y), y - 0.004, z - 0.006], rx, rz })), 14, H, HAUT); n.kugel([x + s * 0.007, -0.002, -0.006], [0.0045, 0.012, 0.006], 8, V.mal(H, 0.55), HAUT); }
  if (!er) for (const s of [-1, 1]) n.rohr(Array.from({ length: 25 }, (_, i) => { const w = i / 24 * TAU; return [s * 0.087 + Math.sin(w) * 0.004, -0.054 + Math.cos(w) * 0.021, -0.002 + Math.sin(w) * 0.019]; }), 0.0027, 7, TON.gold, METALL);
  return form(gl, n);
}

/* ───────────── Haare ───────────── */
const haarRand = w => misch(0.074, 0.038, weich(0.52, 1.18, w)) - 0.024 * weich(1.9, 2.7, w), haarDick = y => misch(0.0012, 0.0080, weich(0.030, 0.098, y));
export function bauHaarEr(gl) {
  const n = new Netz(), r = wuerfel(12), F = TON.haarEr;
  schale(n, true, 72, 60, (a, b) => { const p = schaedel(true, a, b), rand = haarRand(Math.abs(a)), da = weich(rand - 0.004, rand + 0.004, p[1]), q = V.norm(V.plus(p, [0, 0.02, 0])); return V.plus(p, V.mal(q, da * haarDick(p[1]) - 0.003 * (1 - da))); }, F, KAPPE);
  // Kurz geschnitten: viele kleine Spitzen, oben gut einen Zentimeter lang, zu den Seiten und zum Nacken hin immer kuerzer
  for (let i = 0; i < 2600; i++) {
    const a = (r() * 2 - 1) * Math.PI, w = Math.abs(a), rand = haarRand(w), b = Math.acos(1 - r() * 0.86), y = Math.cos(b) * 0.119, vorn = weich(1.0, 0.5, w), l = misch(0.0040, 0.0125, weich(0.055, 0.100, y)) * (0.75 + r() * 0.5); if (y < misch(rand + 0.004, 0.062, weich(0.9, 1.3, w)) + vorn * 0.007 + r() * 0.008 * (1 - vorn)) continue;
    const da = (r() - 0.5) * 0.10 / Math.max(0.25, Math.sin(b)), hoch = (0.0012 + r() * 0.0022) * weich(0.040, 0.085, y) + 0.0030 * vorn * weich(0.45, 0.95, b), k = [];
    for (let t = 0; t <= 3; t++) { const u = t / 3, q = schaedel(true, a + da * u, b + u * l / 0.105), v = V.norm(V.plus(q, [0, 0.02, 0])); k.push(V.plus(q, V.mal(v, haarDick(q[1]) - 0.0004 + hoch * Math.sin(u * 2.2)))); }
    n.rohr(k, u => misch(0.0014, 0.0034, weich(0.058, 0.098, y)) * (1 - u) ** 0.6 + 0.0004, 4, V.mal(F, 0.7 + r() * 1.5), HAAR);
  }
  return form(gl, n);
}
// Lange dunkle Locken mit Mittelscheitel. Der Gelenkanteil sagt, wie sehr eine Locke am Oberkoerper statt am Kopf haengt.
export function bauHaarSie(gl) {
  const n = new Netz(), r = wuerfel(44), F = TON.haarSie; n.gelenk = p => weich(-0.07, -0.25, p[1]);
  schale(n, false, 60, 44, (a, b) => { const p = schaedel(false, a, b), w = Math.abs(a), rand = misch(0.080, 0.020, weich(0.25, 1.25, w)) - 0.15 * weich(1.25, 1.8, w), da = weich(rand - 0.004, rand + 0.012, p[1]), scheitel = 1 - 0.75 * g(p[0], 0, 0.006) * weich(0.05, 0.09, p[1]), q = V.norm(V.plus(p, [0, 0.03, 0])); return V.plus(p, V.mal(q, da * (0.017 + 0.004 * Math.sin(a * 14 + p[1] * 40)) * scheitel - 0.006 * (1 - da))); }, F, KAPPE);
  const locke = (s, az, laenge, weit, dick, amp, frei) => {
    const z0 = misch(0.066, -0.06, klemm((az - 0.5) / 2.6)), oben = [s * 0.006, 0.120 * Math.sqrt(Math.max(0.1, 1 - (z0 / 0.105) ** 2)) + 0.010, z0], ph = r() * TAU, w0 = 4.6 + r() * 2.0, N = dick < 0.004 ? 40 : 60, k = [], sinn = r() < 0.5 ? -1 : 1, c = Math.sin(az), v = Math.cos(az), A = [0.094, 0.106];
    for (let i = 0; i <= N; i++) { const t = i / N, y = misch(oben[1], -laenge, t ** 1.08), h = klemm((oben[1] - y) / 0.13), bg = Math.sin(h * Math.PI / 2) ** 0.8; let x = s * c * A[0] * bg * weit, z = misch(z0, v * A[1] * weit, bg); const fall = weich(-0.02, -0.26, y);
      x += s * c * 0.050 * fall * frei; z += (v > 0 ? 0.060 * weich(0.0, 0.5, v) : -0.045 * weich(0, 0.6, -v)) * fall; if (v > 0.1) z += 0.035 * weich(-0.13, -0.24, y); // ueber die Brust und den Ruecken
      const am = amp * weich(0.10, 0.5, t), w = ph + sinn * t * w0 * TAU; k.push([x + Math.cos(w) * am * (0.35 + 0.65 * Math.abs(v)) + s * 0.004 * Math.sin(t * 9 + ph), y + Math.sin(w) * am * 0.35, z + Math.sin(w) * am * (0.35 + 0.65 * c)]); }
    n.rohr(k, u => dick * (0.55 + 0.45 * Math.sin(Math.PI * klemm(u * 1.15 + 0.12))) * (1 - 0.75 * weich(0.72, 1, u)), 5, V.mal(V.misch(F, farbe('#5a3a2c'), r() * 0.45), 0.75 + r() * 0.5), HAAR); };
  // Reihenfolge gemischt: Spiegelbild und Schatten zeichnen nur die erste Haelfte
  { for (let k = 0; k < 54; k++) for (const s of [-1, 1]) { const i = (k * 23) % 54, u = (i + r() * 0.8) / 54, az = misch(1.12, 3.08, u), seite = g(az, 1.72, 0.30); locke(s, az, misch(0.36, 0.42, r()) - 0.17 * seite, 1.02 + r() * 0.30, 0.0068 + r() * 0.0036, 0.015 + r() * 0.013, 0.6 + r() * 0.7); }
    for (let i = 0; i < 15; i++) for (const s of [-1, 1]) locke(s, misch(1.08, 1.45, r()), 0.30 + r() * 0.11, 1.02 + r() * 0.2, 0.0068 + r() * 0.004, 0.015 + r() * 0.012, 0.45 + r() * 0.6);
    for (let i = 0; i < 16; i++) for (const s of [-1, 1]) locke(s, misch(1.0, 3.0, r()), 0.16 + r() * 0.24, 1.25 + r() * 0.35, 0.0026 + r() * 0.0015, 0.016 + r() * 0.012, 0.9 + r() * 0.7);
    for (const s of [-1, 1]) locke(s, 0.98, 0.20, 0.98, 0.0045, 0.010, 0.25); }
  return form(gl, n);
}

/* ───────────── Oberkoerper. Ursprung ist die Huefte ───────────── */
const H = (n, l, f, a, seg = 44, e = 2.35) => n.huelle(l.map(([y, rx, rz, z = 0]) => ({ m: [0, y, z], rx, rz, e })), seg, f, a, false);
const ring = (y, rx, rz, z, von, bis, N, hoch = () => 0) => Array.from({ length: N + 1 }, (_, i) => { const w = misch(von, bis, i / N); return [Math.sin(w) * rx, y + hoch(w), z + Math.cos(w) * rz]; });
// Der Halsausschnitt liegt vorn tiefer als hinten
const halsloch = (n, von, bis, tief) => { for (let i = 0; i < n.v.length; i += 12) if (n.v[i + 1] > von && n.v[i + 2] > 0) n.v[i + 1] -= tief * weich(von, bis, n.v[i + 1]) * klemm(n.v[i + 2] / 0.07) ** 1.5; };
export function bauTorsoEr(gl) {
  const n = new Netz(), T = TON; n.huelle([[-0.115, 0.09, 0.07], [-0.10, 0.150, 0.110], [-0.05, 0.172, 0.124], [0.06, 0.168, 0.118]].map(([y, rx, rz]) => ({ m: [0, y, 0], rx, rz, e: 2.5 })), 30, T.hose, JEANS);
  // Hals und Schluesselbein unter dem runden Ausschnitt
  H(n, [[0.40, 0.110, 0.092], [0.48, 0.108, 0.088], [0.525, 0.086, 0.074], [0.555, 0.062, 0.060]], T.er, HAUT);
  // Schwarzes T-Shirt, etwas weiter geschnitten
  const PROFIL = [[-0.082, 0.184, 0.141], [-0.078, 0.190, 0.147], [-0.02, 0.193, 0.150], [0.05, 0.189, 0.147], [0.14, 0.184, 0.142], [0.25, 0.191, 0.141], [0.36, 0.204, 0.138], [0.43, 0.205, 0.125], [0.475, 0.186, 0.110], [0.510, 0.146, 0.097], [0.532, 0.112, 0.087]];
  H(n, PROFIL, T.shirt, STOFF); H(n, [[0.528, 0.115, 0.089], [0.540, 0.102, 0.083], [0.550, 0.090, 0.077], [0.553, 0.085, 0.073]], T.shirt, RIPPE); halsloch(n, 0.470, 0.553, 0.034);
  // Kette: kommt aus dem Ausschnitt und liegt dann auf dem Stoff
  const vor = (x, y) => { let o = y, z = 0; for (let i = 0; i < 12; i++) { const j = klemm(PROFIL.findIndex(p => p[0] >= o), 1, PROFIL.length - 1), [y0, a0, b0] = PROFIL[j - 1], [y1, a1, b1] = PROFIL[j], u = klemm((o - y0) / (y1 - y0)), rx = misch(a0, a1, u), rz = misch(b0, b1, u); z = rz * Math.max(0, 1 - (Math.abs(x) / rx) ** 2.35) ** (1 / 2.35); o = y + 0.034 * weich(0.470, 0.553, o) * klemm(z / 0.07) ** 1.5; } return o > 0.5525 ? 0 : z + 0.0035; };
  const kette = ring(0.556, 0.074, 0.040, 0.028, -1.6, 1.6, 90, w => -0.120 * Math.max(0, Math.cos(w)) ** 1.1).map(([x, y]) => [x, y, vor(x, y)]).filter(p => p[1] < 0.494), rein = ([x, y, z]) => [x * 1.03, y + 0.006, z - 0.012]; kette.unshift(rein(kette[0])); kette.push(rein(kette.at(-1)));
  n.rohr(kette, 0.0019, 6, T.silber, METALL); return form(gl, n);
}
export function bauTorsoSie(gl) {
  const n = new Netz(), T = TON; n.huelle([[-0.115, 0.09, 0.07], [-0.10, 0.156, 0.116], [-0.05, 0.176, 0.128], [0.06, 0.160, 0.116]].map(([y, rx, rz]) => ({ m: [0, y, 0], rx, rz, e: 2.5 })), 30, T.rost, JEANS);
  H(n, [[-0.072, 0.176, 0.136], [-0.066, 0.190, 0.148], [-0.018, 0.190, 0.148]], T.strick, RIPPE); H(n, [[-0.020, 0.192, 0.150], [0.004, 0.212, 0.170], [0.05, 0.212, 0.168], [0.14, 0.200, 0.156], [0.25, 0.194, 0.152], [0.34, 0.198, 0.146], [0.41, 0.196, 0.128], [0.455, 0.174, 0.108], [0.495, 0.126, 0.090], [0.520, 0.090, 0.076]], T.strick, STRICK); H(n, [[0.512, 0.094, 0.080], [0.522, 0.092, 0.079], [0.548, 0.076, 0.068], [0.552, 0.071, 0.063]], T.strick, RIPPE); halsloch(n, 0.470, 0.552, 0.022);
  n.rohr(ring(0.520, 0.074, 0.062, 0.030, -1.6, 1.6, 26, w => -0.055 * Math.cos(w)), 0.0022, 6, T.gold, METALL); n.rohr(ring(0.520, 0.080, 0.066, 0.036, -1.6, 1.6, 26, w => -0.095 * Math.cos(w)), 0.0022, 6, T.gold, METALL); n.kugel([0, 0.418, 0.107], [0.0085, 0.010, 0.007], 10, T.gold, METALL); return form(gl, n);
}

/* ───────────── Turnschuh. Ursprung ist der Knoechel, die Sohle liegt bei -0.088 ───────────── */
export function bauSchuh(gl) {
  const n = new Netz(), W = TON.weiss; n.huelle([[-0.088, 0.044, 0.138], [-0.085, 0.049, 0.145], [-0.062, 0.050, 0.146], [-0.058, 0.047, 0.142]].map(([y, rx, rz]) => ({ m: [0, y, 0.050], rx, rz, e: 2.7 })), 30, V.mal(W, 0.92), SCHUH);
  n.huelle([[-0.060, 0.046, 0.139, 0.050], [-0.040, 0.047, 0.132, 0.046], [-0.018, 0.043, 0.104, 0.024], [0.006, 0.040, 0.072, -0.002], [0.030, 0.038, 0.055, -0.014], [0.044, 0.036, 0.050, -0.016]].map(([y, rx, rz, z]) => ({ m: [0, y, z], rx, rz, e: 2.4 })), 30, W, SCHUH); for (let i = 0; i < 4; i++) { const u = i / 3; n.rohr([[-0.024, misch(-0.016, 0.022, u), misch(0.108, 0.056, u)], [0, misch(-0.008, 0.031, u), misch(0.115, 0.063, u)], [0.024, misch(-0.016, 0.022, u), misch(0.108, 0.056, u)]], 0.0042, 6, V.mal(W, 0.78), SCHUH); }
  return form(gl, n);
}
// Das goldene Armband mit der Acht. Ursprung ist das Handgelenk, y zeigt zur Hand
export function bauArmband(gl) { const n = new Netz(); n.rohr(ring(0, 0.032, 0.032, 0, 0.42, TAU - 0.42, 30), 0.0021, 6, TON.gold, METALL); n.rohr(Array.from({ length: 41 }, (_, i) => { const u = i / 40 * TAU, s = Math.sin(u), c = Math.cos(u), d = 1 + s * s; return [c / d * 0.017, s * c / d * 0.019, 0.032]; }), 0.0024, 6, TON.gold, METALL); return form(gl, n); }

/* ───────────── Die gruene Jacke: vorn offen, mit Kragen, Reissverschluss und Buendchen. Ursprung ist die Huefte des Traegers ───────────── */
export function bauJacke(gl) {
  const n = new Netz(), J = TON.jacke, B = TON.bund, Z = 60, hoch = (w, e, r) => Math.sign(Math.sin(w)) * Math.abs(Math.sin(w)) ** e * r, tief = (w, e, r) => Math.sign(Math.cos(w)) * Math.abs(Math.cos(w)) ** e * r;
  const bahn = (l, f, a) => { const p = [], d = [], e = 2 / 2.35; l.forEach(([y, rx, rz, luecke, z = 0], i) => { for (let j = 0; j <= Z; j++) { const w = misch(luecke, TAU - luecke, j / Z); p.push([hoch(w, e, rx), y, z + tief(w, e, rz)]); if (i && j) { const q = i * (Z + 1) + j; d.push(q - Z - 2, q - 1, q - Z - 1, q - Z - 1, q - 1, q); } } }); n.stueck(p, d, f, a); return p; };
  bahn([[-0.118, 0.196, 0.158, 0.42], [-0.114, 0.204, 0.166, 0.42], [-0.066, 0.204, 0.166, 0.42], [-0.060, 0.206, 0.168, 0.42]], B, BUND);
  const l = [[-0.062, 0.208, 0.170, 0.42], [-0.040, 0.230, 0.190, 0.42], [0.02, 0.232, 0.190, 0.43], [0.10, 0.222, 0.180, 0.45], [0.20, 0.216, 0.172, 0.47], [0.30, 0.222, 0.168, 0.50], [0.38, 0.228, 0.160, 0.55], [0.440, 0.218, 0.143, 0.62], [0.485, 0.186, 0.124, 0.72], [0.520, 0.146, 0.108, 0.84], [0.545, 0.118, 0.100, 0.95]]; bahn(l, J, JACKE);
  for (const s of [0, 1]) { const kante = l.map(([y, rx, rz, luecke]) => { const w = s ? TAU - luecke : luecke, e = 2 / 2.35; return [hoch(w, e, rx), y, tief(w, e, rz) + 0.002]; }); kante.unshift([kante[0][0], -0.116, kante[0][2]]); n.rohr(kante, 0.0036, 7, TON.silber, METALL); n.rohr(kante.map(q => [q[0] + (s ? -0.009 : 0.009), q[1], q[2] - 0.001]), 0.0060, 7, V.mal(J, 0.85), JACKE); const q = s ? -1 : 1; n.rohr([[q * 0.150, 0.015, 0.166], [q * 0.182, 0.115, 0.146]], 0.0055, 6, V.mal(B, 0.8), JACKE); }
  // Kragen: am Hals hoch und nach aussen umgeschlagen, vorn spitz
  const p = [], d = [], R = [[0.540, 0.112, 0.096], [0.575, 0.110, 0.098], [0.596, 0.114, 0.104], [0.598, 0.122, 0.112], [0.582, 0.135, 0.125], [0.552, 0.150, 0.138], [0.534, 0.156, 0.143]], N = 64; R.forEach(([y, rx, rz], i) => { for (let j = 0; j <= N; j++) { const w = misch(0.80, TAU - 0.80, j / N), vorn = klemm(Math.cos(w)) ** 1.4, u = i / 6; p.push([Math.sin(w) * rx, y - 0.075 * vorn - 0.050 * vorn * u * u, -0.006 + Math.cos(w) * rz * (1 + 0.10 * vorn * u)]); if (i && j) { const q = i * (N + 1) + j; d.push(q - N - 2, q - 1, q - N - 1, q - N - 1, q - 1, q); } } }); n.stueck(p, d, V.mal(J, 0.92), JACKE);
  return form(gl, n);
}
