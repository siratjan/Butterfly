// Menschen aus Code: ein Koerper mit Gelenken, der im Grafikchip laeuft. Verschiedene Kleidung, Haare und Taschen.
import { weich, misch, farbe, V, Netz, Form, Programm, NETZ_FELDER, LICHT, SCHATTEN } from './kern.js';

const HAUT = farbe('#b98560'), LEDER = farbe('#2a1a16'), SCHWARZ = farbe('#0d0b0d');

function koerper(o) {
  const n = new Netz(), S = o.fein ? 14 : 9, b = o.breite ?? 1, oben = o.oben ?? [1, 1, 1], tO = o.oben ? 0 : 1, hose = o.hose ?? farbe('#1b1a22');
  const teil = (k, gelenk) => { n.knochen = k; n.gelenk = gelenk; };
  const knie = p => weich(0.57, 0.43, p[1]), ellbogen = p => weich(1.19, 1.08, p[1]);
  const [r1, r2, r3] = o.bein ?? [0.088, 0.062, 0.05];
  for (const s of [1, -1]) {
    teil(s > 0 ? 1 : 2, knie);
    const x = (o.stand ?? 0.088) * b;
    n.huelle([[0.07, r3 * 1.02, r3 * 1.1, 0], [0.14, r3 * 1.06, r3 * 1.12, 0], [0.28, r3 * 1.12, r3 * 1.22, -0.012], [0.42, r2, r2 * 1.06, 0], [0.5, r2 * 1.06, r2 * 1.1, 0.006], [0.6, r2 * 1.12, r2 * 1.16, 0.004],
      [0.76, r1 * 0.98, r1 * 1.08, 0], [0.9, r1, r1 * 1.18, -0.004], [0.96, r1 * 0.85, r1 * 1.05, -0.002]].map(([y, rx, rz, z]) => { const q = o.shirt && y > 0.85 ? 0.80 : 1; return { m: [s * x * (q < 1 ? 0.85 : 1), y > 0.93 && o.shirt ? 0.93 : y, z], rx: rx * q, rz: rz * q, e: 2.3 }; }), S, hose);
    n.huelle([[0.0, 0.045, 0.125], [0.03, 0.05, 0.135], [0.065, 0.045, 0.11], [0.1, 0.036, 0.06]].map(([y, rx, rz], i) => ({ m: [s * x, y, 0.045 - i * 0.012], rx, rz, e: 2.5 })), S, o.schuh ?? LEDER);
    teil(s > 0 ? 3 : 4, ellbogen);
    const a = o.arm ?? 0.05, ax = 0.205 * b;
    if (o.kurzarm) {
      n.glied([s * ax * 0.98, 1.33, -0.004], [s * ax * 1.13, 1.13, -0.004], 0.055, 0.045, S, o.haut ?? HAUT); n.glied([s * ax * 1.13, 1.13, -0.004], [s * ax * 1.19, 0.90, 0.024], 0.047, 0.031, S, o.haut ?? HAUT, 0, 6);
      // Aermel: runde Schulter, unten weit und offen
      n.huelle([[1.135, 0.080, 0.084, 1.150], [1.150, 0.083, 0.088, 1.140], [1.24, 0.079, 0.086, 1.060], [1.33, 0.073, 0.082, 0.955], [1.395, 0.062, 0.072, 0.840], [1.432, 0.042, 0.050, 0.730], [1.446, 0.014, 0.02, 0.660]].map(([y, rx, rz, x2]) => ({ m: [s * ax * x2, y, -0.004], rx, rz, e: 2.2 })), S + 4, oben, tO);
    } else { n.glied([s * ax * 0.98, 1.38, 0], [s * ax * 1.16, 1.13, 0], a * 1.12, a * 0.9, S, oben, tO); n.glied([s * ax * 1.16, 1.13, 0], [s * ax * 1.2, 0.885, 0.02], a * 0.9, a * 0.72, S, oben, tO); }
    if (o.fein) { const hx = s * ax * 1.205, hf = o.haut; n.kugel([hx, 0.842, 0.032], [0.021, 0.048, 0.040], S, hf);
      for (let q = 0; q < 4; q++) { const z = 0.058 - q * 0.0185, l = [0.058, 0.068, 0.064, 0.05][q]; n.glied([hx, 0.812, z], [hx - s * 0.006, 0.812 - l * 0.55, z + 0.004], 0.0105, 0.0098, 6, hf, 0, 2); n.glied([hx - s * 0.006, 0.812 - l * 0.55, z + 0.004], [hx - s * 0.018, 0.812 - l, z + 0.004], 0.0098, 0.0082, 6, hf, 0, 2); }
      n.glied([hx - s * 0.010, 0.858, 0.062], [hx - s * 0.020, 0.818, 0.086], 0.0125, 0.0105, 6, hf, 0, 2); }
    else { n.kugel([s * ax * 1.21, 0.815, 0.03], [0.026, 0.062, 0.042], S, o.haut ?? HAUT); n.glied([s * ax * 1.12, 0.84, 0.05], [s * ax * 1.10, 0.79, 0.07], 0.014, 0.011, 6, o.haut ?? HAUT, 0, 2); }
    if (o.uhr && s > 0) n.huelle([[0.898, 0.034], [0.902, 0.0385], [0.922, 0.0395], [0.926, 0.036]].map(([y, r]) => ({ m: [s * ax * 1.185, y, 0.022], rx: r, rz: r * 1.06 })), 14, farbe('#aab2bf'));
  }
  teil(0, null);
  const w = o.weit ?? 0;
  n.huelle([[0.88, 0.150, 0.110, 0], [0.95, 0.160, 0.115, 0], [1.05, 0.150, 0.108, 0.004], [1.18, 0.166, 0.116, 0.006], [1.30, 0.184, 0.120, 0.004], [1.39, 0.186, 0.104, -0.004], [1.45, 0.130, 0.080, -0.010], [1.49, 0.066, 0.062, -0.012]]
    .map(([y, rx, rz, z]) => ({ m: [0, y, z], rx: (rx + (y < 1.44 ? w : 0)) * b, rz: rz + (y < 1.44 ? w * 0.9 : 0), e: 2.5 })), S + 5, oben, tO);
  if (o.shirt) n.huelle([[0.815, 0.196, 0.140, 0.002], [0.83, 0.201, 0.146, 0.002], [0.92, 0.196, 0.143, 0.002], [1.05, 0.186, 0.134, 0.004], [1.18, 0.190, 0.133, 0.006], [1.30, 0.197, 0.130, 0.004], [1.39, 0.186, 0.112, -0.004], [1.445, 0.128, 0.086, -0.010], [1.478, 0.080, 0.070, -0.010], [1.490, 0.070, 0.064, -0.010]].map(([y, rx, rz, z]) => ({ m: [0, y, z], rx, rz, e: 2.5 })), S + 10, oben, tO);
  if (o.kette) n.rohr(Array.from({ length: 25 }, (_, i) => { const w = i / 24 * Math.PI * 2; return [Math.sin(w) * 0.083, 1.452 - 0.048 * (0.5 + 0.5 * Math.cos(w)), -0.012 + Math.cos(w) * 0.108]; }), 0.0032, 5, farbe('#cfd6e2'));
  if (o.mantel) n.huelle([[o.mantel, 0.215, 0.165], [o.mantel + 0.15, 0.2, 0.155], [0.85, 0.182, 0.142], [1.02, 0.166, 0.126]].map(([y, rx, rz]) => ({ m: [0, y, 0], rx: rx * b, rz, e: 2.3 })), S + 5, oben, tO);
  // Kopf
  teil(5, null);
  const haut = o.haut ?? HAUT, haar = o.haar ?? SCHWARZ, kopfAb = n.v.length;
  n.glied([0, 1.46, -0.012], [0, 1.57, 0.004], 0.054, 0.05, S, haut, 0, 2);
  if (!o.schlicht) n.huelle([[1.545, 0.022, 0.030, 0.046], [1.558, 0.044, 0.058, 0.030], [1.59, 0.062, 0.080, 0.016], [1.64, 0.072, 0.092, 0.006], [1.70, 0.075, 0.096, 0], [1.75, 0.066, 0.086, -0.004], [1.785, 0.036, 0.05, -0.006]].map(([y, rx, rz, z]) => ({ m: [0, y, z], rx, rz, e: 2.15 })), S + 2, haut);
  const h = o.frisur ?? 'kurz';
  // Schlichte Figur: ein einziger glatter Kopf, unten schmal, oben rund
  if (o.schlicht) n.huelle(Array.from({ length: 19 }, (_, i) => { const w = Math.PI * misch(0.03, 0.985, i / 18), c = -Math.cos(w), r = Math.sin(w) * (1 + 0.13 * c); return { m: [0, 1.672 + c * 0.130, 0.004 - 0.008 * c], rx: 0.0755 * r, rz: 0.0965 * r, e: 2 }; }), S + 14, haut);
  else if (h === 'muetze') n.huelle([[1.70, 0.082, 0.102], [1.76, 0.078, 0.098], [1.81, 0.05, 0.064]].map(([y, rx, rz]) => ({ m: [0, y, -0.004], rx, rz })), S, oben, tO).kugel([0, 1.708, 0.095], [0.062, 0.010, 0.055], S, oben, tO);
  else n.huelle((o.fein ? [[1.585, 0.046, 0.034, -0.044], [1.610, 0.057, 0.046, -0.044], [1.640, 0.066, 0.058, -0.040], [1.672, 0.0735, 0.076, -0.028], [1.705, 0.0775, 0.086, -0.016], [1.740, 0.0770, 0.091, -0.009], [1.775, 0.066, 0.082, -0.004], [1.80, 0.03, 0.04, -0.006]]
    : [[1.655, 0.066, 0.066, -0.040], [1.70, 0.080, 0.092, -0.016], [1.745, 0.079, 0.098, -0.004], [1.785, 0.062, 0.080, -0.004], [1.808, 0.03, 0.04, -0.006]]).map(([y, rx, rz, z]) => ({ m: [0, y, z], rx, rz, e: 2.2 })), S + 2, o.fein ? p => { const v = weich(-0.055, -0.012, p[2]); return V.misch(haut, haar, 0.12 + 0.88 * weich(misch(1.592, 1.668, v), misch(1.655, 1.722, v), p[1])); } : haar);
  if (o.fein && !o.schlicht) n.huelle([[1.730, 0.060, 0.076, 0.004], [1.744, 0.0720, 0.089, 0.008], [1.768, 0.0745, 0.094, 0.011], [1.792, 0.068, 0.086, 0.011], [1.810, 0.050, 0.064, 0.009], [1.818, 0.018, 0.024, 0.006]].map(([y, rx, rz, z]) => ({ m: [0.004, y, z], rx, rz, e: 2.7 })), S + 4, haar);
  if (h === 'lang') n.huelle([[1.24, 0.05, 0.02, -0.125], [1.30, 0.098, 0.036, -0.120], [1.42, 0.112, 0.044, -0.098], [1.54, 0.104, 0.056, -0.066], [1.66, 0.092, 0.078, -0.034], [1.74, 0.082, 0.09, -0.016]].map(([y, rx, rz, z]) => ({ m: [0, y, z], rx, rz, e: 2.2 })), S + 3, haar);
  if (h === 'zopf') n.rohr([[0, 1.73, -0.085], [0, 1.73, -0.135], [0, 1.64, -0.165], [0, 1.52, -0.165], [0, 1.42, -0.15]], u => 0.034 * (1 - u * 0.6) + 0.006, 7, haar);
  if (h === 'dutt') n.kugel([0, 1.80, -0.07], [0.05, 0.045, 0.05], S, haar);
  if (o.fein) for (let i = kopfAb; i < n.v.length; i += 12) { n.v[i] *= 1.10; n.v[i + 1] = 1.50 + (n.v[i + 1] - 1.50) * 1.10; n.v[i + 2] *= 1.10; } // Kopf etwas groesser, wirkt lebendiger
  teil(0, null);
  if (o.rucksack) {
    const f = o.rucksack, d = f.map(x => x * 1.7);
    n.huelle([[0.93, 0.135, 0.062], [0.97, 0.155, 0.088], [1.12, 0.158, 0.100], [1.28, 0.148, 0.092], [1.38, 0.118, 0.070], [1.42, 0.06, 0.035]].map(([y, rx, rz]) => ({ m: [0, y, -0.205 - w * 0.6], rx, rz, e: 3.2 })), S + 6, f);
    n.huelle([[0.985, 0.112, 0.03], [1.0, 0.12, 0.042], [1.10, 0.118, 0.042], [1.125, 0.105, 0.028]].map(([y, rx, rz]) => ({ m: [0, y, -0.298 - w * 0.6], rx, rz, e: 3.4 })), S + 2, d);
    n.rohr([[-0.03, 1.40, -0.20], [-0.025, 1.455, -0.19], [0.025, 1.455, -0.19], [0.03, 1.40, -0.20]], 0.009, 6, d);
    for (const s of [1, -1]) n.rohr([[s * 0.075, 1.37, -0.175 - w], [s * 0.098, 1.455, -0.085], [s * 0.112, 1.458, 0.0], [s * 0.118, 1.39, 0.095 + w], [s * 0.125, 1.25, 0.128 + w], [s * 0.148, 1.12, 0.10 + w], [s * 0.172 + s * w, 1.03, -0.02], [s * 0.13, 0.99, -0.14]], 0.0165, 6, d);
  }
  if (o.koffer) {
    n.huelle([[0.05, 0.17, 0.10], [0.09, 0.19, 0.115], [0.56, 0.19, 0.115], [0.60, 0.17, 0.10]].map(([y, rx, rz]) => ({ m: [-0.30, y, -0.42], rx, rz, e: 5 })), 14, farbe('#241318'));
    n.rohr([[-0.30, 0.58, -0.42], [-0.27, 0.80, -0.16], [-0.25, 0.83, -0.02]], 0.011, 5, LEDER); for (const s of [-0.12, 0.12]) n.kugel([-0.30 + s, 0.035, -0.42], 0.035, 7, SCHWARZ);
  }
  if (o.tasche) { n.huelle([[0.80, 0.05, 0.13], [0.84, 0.06, 0.15], [1.02, 0.05, 0.13], [1.05, 0.03, 0.11]].map(([y, rx, rz]) => ({ m: [0.235, y, -0.02], rx, rz, e: 4 })), 12, LEDER); n.rohr([[0.235, 1.04, 0.08], [0.16, 1.30, 0.10], [0.10, 1.47, 0.0], [0.17, 1.30, -0.10], [0.235, 1.04, -0.10]], 0.009, 5, LEDER); }
  // Schlichte Figur: ein einziger Farbton, der von aussen kommt
  if (o.schlicht) for (let i = 0; i < n.v.length; i += 12) { n.v[i + 6] = n.v[i + 7] = n.v[i + 8] = 1; n.v[i + 9] = 1; }
  return n;
}

export const ARTEN = [
  { zahl: 22, o: { frisur: 'kurz', hose: farbe('#191a24'), bein: [0.09, 0.066, 0.054], breite: 1.04, weit: 0.008 } },
  { zahl: 19, o: { frisur: 'lang', haar: farbe('#1b0f0d'), mantel: 0.55, breite: 0.9, bein: [0.078, 0.05, 0.038], hose: farbe('#14121a'), arm: 0.046 } },
  { zahl: 13, o: { frisur: 'muetze', koffer: true, hose: farbe('#22202c'), weit: 0.016 } },
  { zahl: 17, o: { frisur: 'zopf', haar: farbe('#2b1710'), tasche: true, breite: 0.9, bein: [0.082, 0.056, 0.042], hose: farbe('#20222f'), arm: 0.045 } },
  { zahl: 13, o: { frisur: 'kurz', haar: farbe('#23140e'), rucksack: farbe('#2b1b26'), hose: farbe('#1e2230'), bein: [0.094, 0.072, 0.06] } },
  { zahl: 10, o: { frisur: 'dutt', haar: farbe('#1d100c'), mantel: 0.78, breite: 0.92, bein: [0.08, 0.052, 0.04], hose: farbe('#2a1c22') } },
];
// Die Person, die stehen bleibt: eine ganz neutrale Figur ohne Gesicht, Haare, Kleidung oder andere Merkmale
export const PERSON = { schlicht: true, fein: true, haut: [1, 1, 1], oben: [1, 1, 1], hose: [1, 1, 1], schuh: [1, 1, 1], arm: 0.046, bein: [0.092, 0.066, 0.050], breite: 1 };

const VS = `
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec4 aFarbe; layout(location=3) in vec2 aBein;
layout(location=4) in vec4 iOrt; layout(location=5) in vec4 iGang; layout(location=6) in vec4 iTon;
uniform mat4 uVP; uniform float uZeit; out vec3 vP,vN,vF; out vec2 vW;
void biege(inout vec3 p, inout vec3 n, vec2 m, float a){ float c=cos(a),s=sin(a); vec2 q=p.yz-m; p.yz=m+vec2(c*q.x+s*q.y,-s*q.x+c*q.y); n.yz=vec2(c*n.y+s*n.z,-s*n.y+c*n.z); }
void hebe(inout vec3 p, inout vec3 n, vec2 m, float a){ float c=cos(a),s=sin(a); vec2 q=p.xy-m; p.xy=m+vec2(c*q.x+s*q.y,-s*q.x+c*q.y); n.xy=vec2(c*n.x+s*n.y,-s*n.x+c*n.y); }
void dreh(inout vec3 p, inout vec3 n, float a){ float c=cos(a),s=sin(a); p.xz=vec2(c*p.x+s*p.z,-s*p.x+c*p.z); n.xz=vec2(c*n.x+s*n.z,-s*n.x+c*n.z); }
void main(){
  vec3 p=aPos,n=aNor; float k=aBein.x,g=aBein.y,ph=iGang.x,A=iGang.y;
  if(k>.5&&k<2.5){ float f=ph+(k>1.5?3.14159:0.);
    biege(p,n,vec2(.5,0.),-g*A*(.12+1.0*pow(max(cos(f+.35),0.),1.4))); biege(p,n,vec2(.93,0.),A*(.44*sin(f)+.07)); }
  else if(k>2.5&&k<4.5){ float f=ph+(k>3.5?3.14159:0.);
    if(k>3.5&&iGang.w>0.){ float w=iGang.w; hebe(p,n,vec2(-.238,1.13),g*w*(.55+.38*sin(uZeit*7.5))); hebe(p,n,vec2(-.2,1.40),w*2.35); }
    biege(p,n,vec2(1.13,0.),g*(.10+A*(.30+.18*sin(-f)))); biege(p,n,vec2(1.40,0.),-A*.40*sin(f)); }
  else if(k>4.5) dreh(p,n,iTon.a);
  if(k<.5||k>2.5){ float h=smoothstep(.9,1.4,p.y); dreh(p,n,-A*.10*sin(ph)*h); p.z+=A*.05*max(p.y-.9,0.); p.y+=.004*sin(uZeit*1.6+ph)*h; }
  p.y+=A*.026*cos(2.*ph); p*=iOrt.w; dreh(p,n,iOrt.z);
  vP=p+vec3(iOrt.x,0.,iOrt.y); vN=n; vF=mix(aFarbe.rgb,aFarbe.rgb*iTon.rgb,aFarbe.a); vW=vec2(iGang.z,aPos.y); gl_Position=uVP*vec4(vP,1.);
}`;
const WEG = `
float rest(vec3 P, vec2 w){ if(w.x<=0.) return 1.; return rausch3(P*13.)*.55+rausch3(P*41.)*.12+(w.y/1.85)*.45-w.x*1.25; }`;

export function menschProgramme(gl) {
  return {
    licht: new Programm(gl, 'mensch', VS, LICHT + SCHATTEN + WEG + `in vec3 vP,vN,vF; in vec2 vW; out vec4 o; uniform float uEigen;
      void main(){ float r=rest(vP,vW); if(r<0.) discard; vec3 N=normalize(vN);
        vec3 c=beleuchte(vF,N,vP,sichtbar(vP+N*.02));
        c+=vF*uEigen*(.55+.45*max(dot(N,normalize(uAuge+vec3(0.,.6,0.)-vP)),0.));
        c=dunst(c,vP); if(vW.x>0.) c+=mix(vec3(.25,.85,1.3),vec3(1.4,.45,.7),rausch3(vP*3.))*smoothstep(.13,.0,r)*2.6; o=vec4(c,1.); }`),
    schatten: new Programm(gl, 'menschschatten', VS, `float hash3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float rausch3(vec3 p){ vec3 i=floor(p); return hash3(i); }` + WEG + `in vec3 vP,vN,vF; in vec2 vW; void main(){ if(rest(vP,vW)<0.) discard; }`),
  };
}
export function menschForm(gl, o) { const n = koerper(o); return new Form(gl, n.v, NETZ_FELDER, n.i, [[4, 4], [5, 4], [6, 4]]); }
