// Schmetterlinge als echte 3D-Koerper: zwei Fluegelpaare, die um die Koerperachse schlagen.
import { Form, Programm, V } from './kern.js';

const bezier = (p0, p1, p2, p3, n) => Array.from({ length: n }, (_, i) => {
  const t = i / n, s = 1 - t;
  return [0, 1].map(k => s * s * s * p0[k] + 3 * s * s * t * p1[k] + 3 * s * t * t * p2[k] + t * t * t * p3[k]);
});

// Dieselbe Fluegelform wie auf der ersten Seite (dort als Zeichnung), hier als Netz
function netz() {
  const oben = [...bezier([0, -2], [10, -26], [36, -34], [36, -12], 11), ...bezier([36, -12], [36, -2], [16, 2], [0, -1], 8), [0, -1]];
  const unten = [...bezier([0, 1], [18, 2], [28, 20], [16, 26], 10), ...bezier([16, 26], [8, 30], [2, 14], [0, 1], 8), [0, 1]];
  const v = [], d = [];
  for (const seite of [-1, 1]) for (const [umriss, art] of [[oben, 0], [unten, 1]]) {
    const n = umriss.length, wurzel = art ? [3, 5] : [3, -5], stufen = [0, 0.55, 0.86, 1], basis = v.length / 6;
    for (const s of stufen) for (const [x, y] of umriss)
      v.push((wurzel[0] + (x - wurzel[0]) * s) / 36, -(wurzel[1] + (y - wurzel[1]) * s) / 36, s, seite, art, 0);
    for (let k = 0; k < stufen.length - 1; k++) for (let j = 0; j < n - 1; j++) {
      const a = basis + k * n + j; d.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
    }
  }
  // Koerper: schmale Spindel aus zwei gekreuzten Flaechen, Farbe ueber art = 2
  for (const [qx, qz] of [[1, 0], [0, 1]]) {
    const basis = v.length / 6;
    [[0.42, 0], [0.3, 0.035], [0.1, 0.045], [-0.2, 0.03], [-0.5, 0]].forEach(([y, r]) => { for (const s of [-1, 1]) v.push(qx * r * s, y, 0, 0, 2, qz * r * s); });
    for (let k = 0; k < 4; k++) { const a = basis + k * 2; d.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  return [v, d];
}

export const CYAN = [0.22, 0.86, 1.0];

export class Falter {
  constructor(gl, n) {
    const [v, d] = netz();
    this.gl = gl; this.n = n; this.daten = new Float32Array(n * 15); this.m = 0;
    this.form = new Form(gl, v, [[0, 3], [1, 3]], d, [[4, 4], [5, 4], [6, 4], [7, 3]]);
    this.prog = new Programm(gl, 'falter', `
      layout(location=0) in vec3 aA; layout(location=1) in vec3 aB; layout(location=4) in vec4 iOrt; layout(location=5) in vec4 iVorn; layout(location=6) in vec4 iHoch; layout(location=7) in vec3 iTon;
      uniform mat4 uVP; out vec3 vA; out vec2 vL; out float vHell; out vec3 vTon; out float vY;
      void main(){
        float w=iVorn.w*(aB.y>.5?.82:1.); vec3 p=vec3(aA.x*aB.x,aA.y,0.);
        if(aB.y<1.5){ float x=aA.x+.015; p=vec3(x*cos(w)*aB.x,aA.y,x*sin(w)+.10*x*x*sin(w*2.)); } else p=vec3(aA.x,aA.y,aB.z);
        vec3 f=normalize(iVorn.xyz), r=normalize(cross(f,iHoch.xyz)), h=cross(r,f);
        vec3 P=iOrt.xyz+iOrt.w*(r*p.x+f*p.y+h*p.z);
        vA=vec3(aA.z,aB.y,aB.x); vL=aA.xy; vHell=iHoch.w; vTon=iTon; vY=P.y; gl_Position=uVP*vec4(P,1.);
      }`, `
      in vec3 vA; in vec2 vL; in float vHell; in vec3 vTon; in float vY; out vec4 o;
      void main(){
        if(vY<0.) discard;
        if(vA.y>1.5){ o=vec4(vTon*.10*vHell+vec3(.004,.006,.014),1.); return; }
        vec2 q=vL-(vA.y>.5?vec2(.08,-.14):vec2(.08,.14)); float w=atan(q.y,q.x), l=length(q);
        float adern=smoothstep(.16,.0,abs(fract(w*3.2+.5)-.5)*l*3.2)*smoothstep(.05,.3,l);
        float rand=smoothstep(.80,.93,vA.x), saum=smoothstep(.955,1.,vA.x);
        vec3 c=mix(vec3(.72,.96,1.),vTon,smoothstep(.0,.62,l));
        c=mix(c,vTon*vec3(.25,.42,1.),smoothstep(.42,.95,vA.x)*.75);
        c*=1.-adern*.55; c*=1.-rand*.72; c+=vTon*saum*.9;
        c+=vec3(.8,.95,1.)*step(.80,vA.x)*smoothstep(.30,.12,length(vec2(fract(w*4.6)-.5,(vA.x-.885)*7.)))*.9;
        o=vec4(c*vHell+vec3(.006,.010,.024),1.);
      }`);
  }
  leeren() { this.m = 0; }
  // winkel: 0 = Fluegel flach offen, 1.4 = nach oben zusammengeklappt
  setze(ort, gross, vorn, hoch, winkel, hell, ton = CYAN) {
    if (this.m >= this.n) return;
    this.daten.set([ort[0], ort[1], ort[2], gross, vorn[0], vorn[1], vorn[2], winkel, hoch[0], hoch[1], hoch[2], hell, ton[0], ton[1], ton[2]], this.m++ * 15);
  }
  fertig() { this.form.exemplare(this.daten.subarray(0, this.m * 15), this.m); }
  zeichne(b) { if (!this.m) return; this.prog.an({ uVP: b.vp }); this.form.zeichne(); }
}

// Der eine Schmetterling, der sie durch alle Raeume fuehrt
export class Fuehrer {
  constructor() { this.p = [0, 2, -5]; this.v = [0, 0, 0]; this.vorn = [0, 0.6, -0.8]; this.hoch = [0, 0.7, 0.7]; this.takt = 0; this.ruhe = 0; this.hell = 0; }
  // Fliegt weich auf ein Ziel zu. zug: wie stark, bremse: wie schnell er sich beruhigt
  fliege(ziel, dt, zug = 5, bremse = 3) {
    for (let k = 0; k < 3; k++) { this.v[k] += (ziel[k] - this.p[k]) * zug * dt; this.v[k] *= Math.exp(-bremse * dt); this.p[k] += this.v[k] * dt; }
  }
  haltung(auge, dt, sitzt = 0) {
    const t = V.norm(V.minus(auge, this.p)), tempo = V.lang(this.v);
    const richtung = tempo > 0.12 && !sitzt ? V.norm(V.plus(V.norm(this.v), [0, 0.55, 0])) : [0, 1, 0];
    this.vorn = V.norm(V.misch(this.vorn, richtung, 1 - Math.exp(-6 * dt)));
    this.hoch = V.norm(V.misch(this.hoch, V.norm(V.plus(V.mal(t, 0.9), [0, 0.35, 0])), 1 - Math.exp(-5 * dt)));
    this.ruhe += (sitzt - this.ruhe) * (1 - Math.exp(-4 * dt));
    this.takt += dt * (13 + tempo * 2.2) * (1 - this.ruhe * 0.86);
  }
  get winkel() { return 0.12 + (0.62 + 0.62 * Math.sin(this.takt)) * (1 - this.ruhe * 0.25); }
  setze(schar, gross) { schar.setze(this.p, gross, this.vorn, this.hoch, this.winkel, this.hell); }
}
