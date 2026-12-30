// Rechnen mit Achsen und Gelenken: Matrizen, Punkte umrechnen, Arme und Beine beugen
import { V } from './kern.js';
export const mat = (x, y, z, o, s = 1) => new Float32Array([x[0] * s, x[1] * s, x[2] * s, 0, y[0] * s, y[1] * s, y[2] * s, 0, z[0] * s, z[1] * s, z[2] * s, 0, o[0], o[1], o[2], 1]);
export const EINS = mat([1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0]);
export const lage = (o, h, nick = 0, roll = 0, s = 1) => { const x = [Math.cos(h), 0, Math.sin(h)], z = [-Math.sin(h), 0, Math.cos(h)], y1 = V.plus(V.mal([0, 1, 0], Math.cos(nick)), V.mal(z, Math.sin(nick))), z1 = V.minus(V.mal(z, Math.cos(nick)), V.mal([0, 1, 0], Math.sin(nick))); return mat(V.plus(V.mal(x, Math.cos(roll)), V.mal(y1, Math.sin(roll))), V.minus(V.mal(y1, Math.cos(roll)), V.mal(x, Math.sin(roll))), z1, o, s); };
export const punkt = (m, p) => [0, 1, 2].map(i => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]), dir = (m, p) => [0, 1, 2].map(i => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2]);
export const bogen = a => Math.atan2(Math.sin(a), Math.cos(a));
// Zwei Knochen zum Ziel beugen: gibt das Gelenk dazwischen zurueck. pol: wohin es zeigt
export const beuge = (a, c, l1, l2, pol) => { const d = V.minus(c, a), L = Math.min(V.lang(d), (l1 + l2) * 0.998), r = V.norm(d), x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); return V.plus(a, V.plus(V.mal(r, x), V.mal(V.norm(V.minus(pol, V.mal(r, V.punkt(pol, r)))), h))); };
export const acht = u => { const s = Math.sin(u), c = Math.cos(u), d = 1 + s * s; return [c / d, s * c / d, 0.3 * s]; };
