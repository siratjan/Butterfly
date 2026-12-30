// Raum 1: der See mit der Acht aus Schmetterlingen. Alles erlischt, einer bleibt. Danach fuehrt er durch den Rosentunnel.
import { ruettle, TAU, klemm, misch, weich, naeher, wuerfel, V, farbe, Kamera, Netz, Programm, Form, LICHT, Funken } from './kern.js';
import { Falter, Fuehrer, CYAN } from './falter.js';

/* ───────────── Stimmungen ───────────── */
const ABEND = { uOben: farbe('#15163f'), uMitte: farbe('#6b4a96'), uWarm: farbe('#d2708c'), uUnten: farbe('#f79c62'), uNebel: farbe('#8a5580'),
  uSonnenfarbe: farbe('#ffa868', 2.3), uSonne: V.norm([-0.17, 0.052, -1]), uNebelD: 0.0035, uSterne: 0, uWolken: 1, uScheibe: 7, uKante: 1 };
const NACHT = { uOben: farbe('#04061a'), uMitte: farbe('#10123a'), uWarm: farbe('#231d52'), uUnten: farbe('#33286a'), uNebel: farbe('#0d0f30'),
  uSonnenfarbe: farbe('#4c5cc0', 0.7), uSonne: V.norm([-0.17, -0.02, -1]), uNebelD: 0.018, uSterne: 1, uWolken: 0.5, uScheibe: 0, uKante: 1.5 };
const GLUT = { uOben: farbe('#1c0714'), uMitte: farbe('#8a1c33'), uWarm: farbe('#ff5a3a'), uUnten: farbe('#ffb26e'), uNebel: farbe('#6d1626'),
  uSonnenfarbe: farbe('#ff9455', 3), uSonne: V.norm([0.02, 0.085, -1]), uNebelD: 0.022, uSterne: 0, uWolken: 0.8, uScheibe: 8, uKante: 1.6 };
export function mischLicht(a, b, t) {
  const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? V.misch(a[k], b[k], t) : misch(a[k], b[k], t);
  o.uSonne = V.norm(o.uSonne); return o;
}

/* ───────────── Weg durch den Tunnel ───────────── */
const ANFANG = 15, ENDE = 104, RADIUS = 2.25;
const pfad = s => [1.7 * Math.sin(s * 0.055) * weich(0, 25, s) + 0.7 * Math.sin(s * 0.13) * weich(10, 30, s), 0, -s];
const richtung = s => V.norm(V.minus(pfad(s + 0.4), pfad(s - 0.4)));

function bauTunnel(gl) {
  const r = wuerfel(8), v = [], d = [], stellen = [], rosen = [];
  const ecke = (p, n, m, s, g, f) => v.push(...p, ...n, ...m, s, g, ...f);
  const rohr = (kette, dicke, seg, s, g0, g1, f) => {
    const n = kette.length, basis = v.length / 14; let quer = null;
    kette.forEach((p, i) => {
      const t = V.norm(V.minus(kette[Math.min(n - 1, i + 1)], kette[Math.max(0, i - 1)]));
      if (!quer) quer = V.norm(V.kreuz(t, Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
      quer = V.norm(V.minus(quer, V.mal(t, V.punkt(quer, t)))); const hoch = V.kreuz(quer, t), u = i / (n - 1), R = dicke(u);
      for (let j = 0; j < seg; j++) {
        const w = j / seg * TAU, q = V.plus(V.mal(quer, Math.cos(w)), V.mal(hoch, Math.sin(w)));
        ecke(V.plus(p, V.mal(q, R)), q, p, s, misch(g0, g1, u), f);
      }
      if (i) for (let j = 0; j < seg; j++) { const a = basis + (i - 1) * seg + j, b = basis + (i - 1) * seg + (j + 1) % seg; d.push(a, a + seg, b, b, a + seg, b + seg); }
    });
  };
  const blatt = (p, dir, seit, norm, gross, s, g, f) => {
    const basis = v.length / 14, q = (a, b, c) => V.plus(p, V.plus(V.mal(dir, a * gross), V.plus(V.mal(seit, b * gross), V.mal(norm, c * gross))));
    for (const [a, b, c] of [[0, 0, 0], [0.32, -0.26, 0.09], [0.36, 0, 0], [0.32, 0.26, 0.09], [0.68, -0.21, 0.02], [0.72, 0, -0.06], [0.68, 0.21, 0.02], [1.05, 0, -0.2]])
      ecke(q(a, b, c), V.norm(V.plus(norm, V.mal(seit, -b * 1.6))), p, s, g, f);
    for (const k of [0, 1, 2, 0, 2, 3, 1, 4, 5, 1, 5, 2, 2, 5, 6, 2, 6, 3, 4, 7, 5, 5, 7, 6]) d.push(basis + k);
  };
  const HOLZ = farbe('#1c4a33'), JUNG = farbe('#2f7a55');
  for (let nr = 0, s0 = ANFANG; s0 < ENDE; nr++, s0 += misch(1.9, 1.0, weich(ANFANG, ANFANG + 20, s0))) {
    if (nr % 6 === 0) stellen.push([s0 - 4, d.length]);
    for (const seite of [1, -1]) {
      const versatz = r() * 0.8, ph = r() * TAU, kipp = (4.4 + r() * 2.4) * (r() < 0.5 ? 1 : -1);
      const ort = g => {
        const w = Math.PI * misch(-0.05, 1.05, g), s = s0 + versatz + (g - 0.5) * kipp, R = RADIUS * (1 + 0.06 * Math.sin(g * 9 + ph) + 0.03 * Math.sin(g * 23 + ph * 2));
        return V.plus(pfad(s), [seite * Math.cos(w) * R, Math.sin(w) * R * 1.12, 0]);
      };
      const kette = Array.from({ length: 42 }, (_, i) => ort(i / 41));
      rohr(kette, u => 0.043 * (1 - u * 0.62), 5, s0, 0, 0.8, HOLZ);
      const rahmen = g => {
        const p = ort(g), t = V.norm(V.minus(ort(g + 0.01), ort(g - 0.01))), m = V.plus(pfad(-p[2]), [0, 0.7, 0]);
        let n = V.minus(m, p); n[2] = 0; n = V.norm(V.minus(n, V.mal(t, V.punkt(n, t)))); return { p, t, n, b: V.kreuz(t, n) };
      };
      // Triebe, die sich zur Schnecke einrollen
      for (let k = 0, n = 1 + (r() < 0.6); k < n; k++) {
        const g = 0.16 + r() * 0.66, R = rahmen(g), dreh = r() < 0.5 ? 1 : -1, laenge = 0.8 + r() * 0.5, c = [R.p]; let w = 0.5 * dreh, p = R.p;
        for (let i = 0; i < 24; i++) {
          w += dreh * (0.05 + 0.62 * (i / 24) ** 2.2); const st = laenge / 24;
          p = V.plus(p, V.plus(V.plus(V.mal(R.t, Math.cos(w) * st), V.mal(R.b, Math.sin(w) * st)), V.mal(R.n, 0.008))); c.push(p);
        }
        rohr(c, u => 0.02 * (1 - u * 0.75) + 0.004, 4, s0, g * 0.8 + 0.05, g * 0.8 + 0.4, JUNG);
      }
      for (let k = 0; k < 6; k++) {
        const g = 0.05 + (k + r() * 0.8) / 6 * 0.9, R = rahmen(g), sg = r() < 0.5 ? 1 : -1, w = 0.5 + r() * 0.7;
        const dir = V.norm(V.plus(V.plus(V.mal(R.t, Math.cos(w)), V.mal(R.b, sg * Math.sin(w))), V.mal(R.n, 0.25 + r() * 0.5)));
        const sei = V.norm(V.kreuz(dir, R.n)); blatt(R.p, dir, sei, V.kreuz(sei, dir), 0.16 + r() * 0.16, s0, g * 0.8 + 0.04, r() < 0.5 ? HOLZ : JUNG);
      }
      if (r() < 0.9) {
        const g = 0.1 + r() * 0.8, R = rahmen(g), z = V.norm(V.plus(V.plus(R.n, [0, 0, 0.75]), [(r() - 0.5) * 0.6, (r() - 0.5) * 0.6, 0]));
        rosen.push({ s: s0, d: [...V.plus(R.p, V.mal(R.n, 0.05)), 0.17 + r() * 0.17, ...z, r() * TAU, s0, g * 0.8, r(), 0] });
      }
    }
  }
  stellen.push([1e9, d.length]);
  return { ranken: new Form(gl, v, [[0, 3], [1, 3], [2, 3], [3, 2], [4, 3]], d), stellen, rosen };
}

// Eine Rose aus gebogenen Blaettern, einmal als Knospe und einmal offen; dazwischen wird ueberblendet
export function bauRose(gl) {
  const N = 15, U = 5, W = 5, v = [], d = [];
  const flaeche = (i, u, w, offen) => {
    const t = i / (N - 1), phi = i * 2.39996, neig = offen ? misch(0.10, 1.32, t ** 1.15) : misch(0.02, 0.24, t), lang = misch(0.62, 1.0, t) * (offen ? 1 : 0.85);
    const breit = misch(1.25, 0.72, t) * (offen ? 1 : 1.15) * Math.sin(Math.PI * (0.2 + 0.62 * w)) ** 0.7, h = w * (1 - 0.2 * u ** 4);
    const bog = neig * (0.45 + 0.85 * h) + (offen ? 0.5 * t * weich(0.7, 1, h) : 0), rad = 0.03 + 0.09 * t + lang * h * Math.sin(bog), a = phi + u * breit;
    return [Math.cos(a) * rad, Math.sin(a) * rad, lang * h * Math.cos(bog) - 0.15 * t];
  };
  for (let i = 0; i < N; i++) {
    const basis = v.length / 14;
    for (let a = 0; a < U; a++) for (let b = 0; b < W; b++) {
      const u = a / (U - 1) * 2 - 1, w = b / (W - 1), satz = [];
      for (const offen of [false, true]) {
        const e = 0.02, p = flaeche(i, u, w, offen);
        const n = V.norm(V.kreuz(V.minus(flaeche(i, u + e, w, offen), flaeche(i, u - e, w, offen)), V.minus(flaeche(i, u, w + e, offen), flaeche(i, u, Math.max(0, w - e), offen))));
        satz.push(p, n);
      }
      v.push(...satz[0], ...satz[2], ...satz[1], ...satz[3], w, i / (N - 1));
      if (a && b) { const q = basis + a * W + b; d.push(q, q - 1, q - W, q - W, q - 1, q - W - 1); }
    }
  }
  return new Form(gl, v, [[0, 3], [1, 3], [2, 3], [3, 3], [4, 2]], d, [[5, 4], [6, 4], [7, 4]]);
}
export const ROSE_VS = `
layout(location=0) in vec3 aZu; layout(location=1) in vec3 aAuf; layout(location=2) in vec3 aNZu; layout(location=3) in vec3 aNAuf; layout(location=4) in vec2 aW;
layout(location=5) in vec4 iOrt; layout(location=6) in vec4 iAchse; layout(location=7) in vec4 iArt;
uniform mat4 uVP; uniform float uFront, uZeit; out vec3 vP, vN; out vec2 vW; out vec2 vA;
void main(){
  float alter=(uFront-iArt.x)/7.-iArt.y, da=smoothstep(.02,.45,alter), auf=smoothstep(.25,1.5,alter)*(.86+.08*sin(uZeit*.7+iArt.z*30.));
  vec3 p=mix(aZu,aAuf,auf)*iOrt.w*da, n=mix(aNZu,aNAuf,auf);
  vec3 z=normalize(iAchse.xyz), x=normalize(cross(vec3(.13,.98,.1),z)), y=cross(z,x); float c=cos(iAchse.w), s=sin(iAchse.w);
  vec3 X=x*c+y*s, Y=y*c-x*s;
  vP=iOrt.xyz+X*p.x+Y*p.y+z*p.z; vN=X*n.x+Y*n.y+z*n.z; vW=aW; vA=vec2(alter,iArt.z); gl_Position=uVP*vec4(vP,1.);
}`;
export const ROSE_FS = `
in vec3 vP, vN; in vec2 vW; in vec2 vA; out vec4 o;
void main(){
  if(vP.y<0.) discard;
  vec3 tief=vec3(.055,.003,.012), mitte=vec3(.55,.018,.085), hell=vec3(1.,.20,.36), saum=vec3(1.,.66,.78);
  float k=vW.x*(.55+.45*vW.y); vec3 a=mix(tief,mitte,smoothstep(.0,.45,k)); a=mix(a,hell,smoothstep(.42,.9,k)); a=mix(a,saum,smoothstep(.86,1.,vW.x)*.55);
  a=mix(a,a.rrr*vec3(1.,.82,.86),step(.86,vA.y)*.75);
  vec3 c=beleuchte(a,normalize(vN),vP,1.);
  float frisch=exp(-max(vA.x-.4,0.)*1.1);
  c+=a*(.16+.9*frisch*smoothstep(.1,.5,vA.x));
  o=vec4(dunst(c,vP),1.);
}`;

/* ───────────── Berge und Lichter am Ufer ───────────── */
function bauUfer(gl) {
  const r = wuerfel(21), v = [], d = [], l = [];
  [[300, 30, 0.62], [235, 19, 0.36], [185, 9, 0.12]].forEach(([R, hoch, fern], k) => {
    const n = 200, basis = v.length / 4, ph = [r() * 9, r() * 9, r() * 9, r() * 9];
    for (let i = 0; i <= n; i++) {
      const w = misch(-2.2, 2.2, i / n), h = hoch * (0.42 + 0.3 * Math.sin(w * 4.1 + ph[0]) + 0.18 * Math.sin(w * 9.7 + ph[1]) + 0.1 * Math.sin(w * 23 + ph[2]) + 0.05 * Math.sin(w * 61 + ph[3]));
      const x = Math.sin(w) * R, z = -Math.cos(w) * R; v.push(x, -1, z, fern, x, Math.max(1.2, h), z, fern);
      if (i) { const a = basis + i * 2; d.push(a - 2, a - 1, a, a, a - 1, a + 1); }
    }
  });
  for (let i = 0; i < 260; i++) { const w = misch(-1.6, 1.6, r()), R = 180; l.push(Math.sin(w) * R, 0.4 + r() * r() * 4, -Math.cos(w) * R, r()); }
  return [new Form(gl, v, [[0, 4]], d), new Form(gl, l, [[0, 4]])];
}

const acht = (u, a) => { const s = Math.sin(u), c = Math.cos(u), d = 1 + s * s; return [a * c / d, a * s * c / d, a * 0.42 * s]; };

export class See {
  constructor(buehne, ton, melde, texte) {
    const gl = this.gl = buehne.gl; this.buehne = buehne; this.ton = ton; this.melde = melde; this.texte = texte;
    this.kamera = new Kamera(); this.mitSpiegel = true; this.t = 0; this.phase = 'warten'; this.nacht = 0; this.licht = { ...ABEND };
    this.zeiger = { x: 0, y: 0, da: false, unten: false, still: 0 }; this.blick = [0, 0];
    this.schar = new Falter(gl, 130); this.f = new Fuehrer(); this.funken = new Funken(gl, 2200); this.funken.boden = 0;
    this.ringe = new Float32Array(40); this.ringNr = 0; this.s = 0; this.tempo = 0; this.front = 0; this.wach = 0;
    [this.berge, this.lichter] = bauUfer(gl);
    Object.assign(this, bauTunnel(gl)); this.rose = bauRose(gl); this.rosenDaten = new Float32Array(this.rosen.length * 12);
    this.wasser = new Form(gl, [-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1], [[0, 2]]);
    this.programme(gl); this.anpassen();
  }
  programme(gl) {
    this.pBerg = new Programm(gl, 'berg', `layout(location=0) in vec4 a; uniform mat4 uVP; out vec3 vP; out float vF; void main(){ vP=a.xyz; vF=a.w; gl_Position=uVP*vec4(a.xyz,1.); }`,
      LICHT + `in vec3 vP; in float vF; out vec4 o; void main(){ if(vP.y<0.) discard; vec3 d=normalize(vP-uAuge); vec3 h=himmel(d,false);
        vec3 c=mix(uOben*.10+uMitte*.05,h*.62,vF); c=mix(c,h*.8,smoothstep(7.,0.,vP.y)*.30); o=vec4(c,1.); }`);
    this.pLicht = new Programm(gl, 'ufer', `layout(location=0) in vec4 a; uniform mat4 uVP; uniform float uZeit,uGuete; out float vH; void main(){ gl_Position=uVP*vec4(a.xyz,1.); gl_PointSize=(1.4+a.w*1.6)*uGuete; vH=.5+.5*sin(uZeit*(1.+a.w*2.)+a.w*70.); }`,
      `in float vH; out vec4 o; void main(){ o=vec4(vec3(1.,.72,.42)*(.4+vH)*1.1,1.); }`);
    this.pWasser = new Programm(gl, 'wasser', `layout(location=0) in vec2 a; uniform mat4 uVP; uniform vec3 uAuge; out vec3 vP; void main(){ vP=vec3(a.x*420.+uAuge.x,0.,a.y*420.+uAuge.z); gl_Position=uVP*vec4(vP,1.); }`,
      LICHT + `in vec3 vP; out vec4 o; uniform sampler2D uSpiegel; uniform vec2 uSchirm; uniform vec4 uRinge[10];
      vec2 gefaelle(vec2 p){ float e=.06; float a=rausch(p),b=rausch(p+vec2(e,0)),c=rausch(p+vec2(0,e)); return vec2(b-a,c-a)/e; }
      void main(){
        vec3 r=vP-uAuge; float d=length(r); float nah=1./(1.+d*.05);
        vec2 p=vP.xz; vec2 g=gefaelle(p*vec2(.8,1.9)+vec2(uZeit*.22,uZeit*.35))*.030+gefaelle(p*vec2(2.6,5.)-vec2(uZeit*.4,-uZeit*.55))*.018*nah;
        for(int i=0;i<10;i++){ vec4 q=uRinge[i]; if(q.w<=0.) continue; vec2 w=p-q.xy; float l=length(w)+1e-3, f=q.z*.95, x=(l-f);
          g+=w/l*cos(x*15.)*exp(-x*x*7.)*exp(-q.z*.75)*q.w*.30; }
        vec3 N=normalize(vec3(-g.x,1.,-g.y)), W=-r/d;
        vec2 s=gl_FragCoord.xy/uSchirm+N.xz*vec2(.32,.55)*(.25+.75*nah);
        vec3 sp=texture(uSpiegel,clamp(s,vec2(.002),vec2(.998))).rgb;
        float fr=mix(.16,1.,pow(1.-max(dot(N,W),0.),3.5));
        vec3 c=mix(uOben*.10+uMitte*.02,sp*.92,fr);
        vec3 R=reflect(-W,normalize(vec3(-g.x*2.2,1.,-g.y*2.2)));
        c+=uSonnenfarbe*pow(max(dot(R,uSonne),0.),260.)*.55;
        vec3 L=uFalter-vP; float d2=dot(L,L); c+=uFalterfarbe*(.05+.5*pow(max(dot(R,normalize(L)),0.),110.))/(.4+d2);
        vec3 h=himmel(-W*vec3(1.,-1.,1.)*vec3(1.,1.,1.),false); c=mix(c,h*.75,1.-exp(-d*uNebelD*.45));
        o=vec4(c,1.);
      }`);
    this.pLinie = new Programm(gl, 'linie', `layout(location=0) in vec4 a; uniform mat4 uVP; uniform vec3 uMitteA; uniform vec2 uDreh; out float vU; void main(){ vec3 p=vec3(a.x*uDreh.x+a.z*uDreh.y,a.y,-a.x*uDreh.y+a.z*uDreh.x)+uMitteA; vU=a.w; gl_Position=uVP*vec4(p,1.); }`,
      `in float vU; out vec4 o; uniform vec2 uVonBis; uniform float uHell; void main(){ if(vU<uVonBis.x||vU>uVonBis.y) discard; float k=exp(-(uVonBis.y-vU)*26.)*step(uVonBis.y,.999); o=vec4(vec3(.62,.80,1.)*uHell+vec3(1.,1.2,1.6)*k*4.,1.); }`);
    this.pTitel = new Programm(gl, 'titel', `layout(location=0) in vec4 a; layout(location=1) in vec4 b; uniform mat4 uVP; uniform float uDa,uWeg,uZeit,uPunkt; uniform vec4 uOrt; out vec3 vF;
      void main(){
        float d=clamp(uDa*1.7-b.x*.25-abs(a.x)*.5,0.,1.); d=1.-pow(1.-d,3.); float w=max(uWeg*1.5-b.y*.35-(a.x*.5+.5)*.5,0.);
        vec3 p=vec3(a.xy*uOrt.w,0.)+uOrt.xyz; p+=(1.-d)*vec3((b.x-.5)*2.4,.6+b.y*1.8,(b.z-.5)*2.4);
        p+=.008*vec3(sin(uZeit*1.3+b.x*40.),cos(uZeit*1.1+b.y*40.),0.); p.y-=w*w*3.2; p.x+=sin(w*4.+b.z*20.)*w*.12;
        gl_Position=uVP*vec4(p,1.); gl_PointSize=max((.018+.014*b.z)*uPunkt/gl_Position.w,1.2);
        vF=mix(vec3(.75,.92,1.),vec3(.22,.86,1.),a.w)*(.75+.5*sin(uZeit*2.+b.w*50.)*b.z)*d*step(0.,p.y)*exp(-w*1.2); }`,
      `in vec3 vF; out vec4 o; void main(){ float d=length(gl_PointCoord-.5)*2.; o=vec4(vF*exp(-d*d*2.6)*1.25,1.); }`);
    this.pRanke = new Programm(gl, 'ranke', `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aM; layout(location=3) in vec2 aW; layout(location=4) in vec3 aF;
      uniform mat4 uVP; uniform float uFront; out vec3 vP,vN,vF; out float vA;
      void main(){ float al=(uFront-aW.x)/7.-aW.y; float g=smoothstep(0.,.16,al); vP=mix(aM,aP,g); vN=aN; vF=aF; vA=al; gl_Position=uVP*vec4(vP,1.); }`,
      LICHT + `in vec3 vP,vN,vF; in float vA; out vec4 o; void main(){ if(vP.y<0.||vA<=0.) discard; vec3 c=beleuchte(vF,normalize(vN),vP,1.);
        c+=vec3(.25,.9,1.)*exp(-vA*9.)*1.6+vF*exp(-vA*1.2)*.5; o=vec4(dunst(c,vP),1.); }`);
    this.pRose = new Programm(gl, 'rose', ROSE_VS, LICHT + ROSE_FS);
  }
  // Groesse der Acht und des Schriftzugs nach dem Seitenverhaeltnis
  anpassen() {
    const asp = this.buehne.asp; if (asp === this.aspAlt) return; this.aspAlt = asp;
    const gl = this.gl, k = this.kamera; k.fov = asp < 0.8 ? 1.08 : asp < 1.3 ? 0.95 : 0.82;
    const halb = 9 * Math.tan(k.fov / 2) * asp; this.a = klemm(halb * 0.86, 1.6, 3.9); this.hoehe = asp < 0.8 ? 3.35 : 3.05;
    const n = 260, seg = 5, m = new Netz(), kette = Array.from({ length: n + 1 }, (_, i) => acht(i / n * TAU, this.a)); m.rohr(kette, 0.011, seg, [1, 1, 1], 0, false);
    const v = []; for (let i = 0; i < m.ecken; i++) v.push(m.v[i * 12], m.v[i * 12 + 1], m.v[i * 12 + 2], Math.floor(i / seg) / n);
    this.linie = new Form(gl, v, [[0, 4]], m.i);
    const lw = document.createElement('canvas'); lw.width = 1100; lw.height = 240; const g = lw.getContext('2d', { willReadFrequently: true });
    g.font = '600 170px Syne, sans-serif'; const txt = this.texte.titel, br = g.measureText(txt).width, sk = Math.min(1, 1040 / br);
    g.font = `600 ${170 * sk}px Syne, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#fff'; const x0 = (1100 - br * sk) / 2; g.fillText(txt, x0, 120);
    const raute = txt[0] === '#' ? x0 + g.measureText('#').width : 0, px = g.getImageData(0, 0, 1100, 240).data, r = wuerfel(3), p = [];
    for (let y = 0; y < 240; y += 4) for (let x = 0; x < 1100; x += 4) if (px[(y * 1100 + x) * 4 + 3] > 120 && r() < 0.8)
      p.push((x + r() * 3 - 550) / 550, (120 - y - r() * 3) / 550, 0, x < raute ? 1 : 0, r(), r(), r(), r());
    this.titel = new Form(gl, p, [[0, 4], [1, 4]]); this.titelBreite = Math.min(halb * 0.80, 2.7);
  }
  eintreten() {
    this.phase = 'acht'; this.t = 0; this.nacht = 0; const r = Math.random, z = (a, b) => a + r() * (b - a), ga = () => (r() + r() + r() - 1.5) / 1.5;
    this.bfs = Array.from({ length: 110 }, (_, i) => {
      const u0 = i / 110 * TAU + z(-0.02, 0.02), w = z(0, TAU), m = z(0.25, 0.75);
      return { u0, q: ga() * 0.085, oz: ga() * 0.13, gr: z(0.105, 0.20), ph: z(0, 7), fl: z(9, 14), wob: z(0.6, 1.4), b: [Math.cos(w) * m, Math.sin(w) * m, z(-0.5, 0.5)], weg: [0, 0, 0], aus: 0, p: [0, 0, 0], v: [0, 0, 0] };
    });
    this.f.hell = 0; this.fang = { modus: 'frei', zeit: 0, sitz: 0, versuche: 0 };
  }
  ring(x, z, st = 1) { this.ringe.set([x, z, 0, st], this.ringNr * 4); this.ringNr = (this.ringNr + 1) % 10; }
  druck(unten) {
    const z = this.zeiger; z.unten = unten; z.still = 0;
    if (this.phase === 'fangen') this.greife(unten);
  }

  /* ── Der letzte Schmetterling ── */
  finger(tiefe = 3) { const k = this.kamera, d = k.strahl(this.zeiger.x, this.zeiger.y); return V.plus(k.auge, V.mal(d, tiefe / V.punkt(d, k.vorn))); }
  greife(unten) {
    const g = this.fang, s = this.kamera.aufSchirm(this.f.p), b = this.buehne;
    const nah = Math.hypot((s[0] - this.zeiger.x) * b.w / 2, (s[1] - this.zeiger.y) * b.h / 2) < Math.min(120, b.w * 0.27);
    if (unten) {
      g.getippt = (g.getippt || 0) + 1; // jedes Tippen zaehlt, auch daneben
      const getroffen = nah && g.modus === 'frei'; if (getroffen) { g.versuche++; this.scheuche(1.2); }
      // Ab dem dritten Tippen (oder dem zweiten Fluchtversuch) kommt der Hinweis. Weiteres Tippen verschiebt ihn nie nach hinten.
      if (!g.tipp && (g.getippt >= 3 || g.versuche >= 2)) g.tippAb = Math.min(g.tippAb ?? 1e9, this.t + (g.getippt >= 3 ? 0 : 1.1));
      else if (getroffen && !g.tipp) this.melde('satz', this.texte.fast[Math.min(g.versuche, this.texte.fast.length) - 1]);
      return;
    }
    this.melde('versuch', { kommt: 'Zu früh losgelassen', sitzt: 'Ganz kurz vorher losgelassen' }[g.modus] || 'Nur angetippt', false);
    if (g.modus === 'kommt' || g.modus === 'sitzt') {
      if (g.modus === 'sitzt') this.melde('satz', this.texte.bleib);
      g.tipp = false; g.tippAb = this.t + (g.modus === 'sitzt' ? 2.6 : 0.4); this.scheuche(0.7);
    }
  }
  scheuche(kraft) {
    const g = this.fang, k = this.kamera, w = V.minus(this.f.p, this.finger(V.punkt(V.minus(this.f.p, k.auge), k.vorn))), n = V.lang(w) > 0.02 ? V.norm(w) : [0, 1, 0];
    this.f.v = V.plus(V.mal(n, 5.5 * kraft), [0, 1.6 * kraft, 0]); g.modus = 'flieht'; g.zeit = 0.9; g.sitz = 0; this.ton.flattern();
    for (let i = 0; i < 26; i++) this.funken.neu([...this.f.p], [(Math.random() - 0.5) * 1.2, Math.random() * 0.6, (Math.random() - 0.5) * 1.2], [0.3, 0.9, 1.3], 0.7 + Math.random() * 0.8, 0.03, 0.8);
  }
  fange(dt) {
    const g = this.fang, z = this.zeiger, k = this.kamera, f = this.f, t = this.t, halb = 4.4 * k.tan;
    if (g.tippAb && t >= g.tippAb && !g.tipp) { g.tipp = true; this.melde('satz', this.texte.tipp, 600); this.melde('hinweis', this.texte.tipp); } // bleibt stehen, bis sie es tut
    if (!g.tippAb && t > g.start + 16) g.tippAb = t;
    if (z.unten) z.still += dt;
    if (g.modus === 'flieht') { g.zeit -= dt; if (g.zeit <= 0) g.modus = 'frei'; }
    if (g.modus === 'frei' && z.unten && z.still > 0.4) { g.modus = 'kommt'; this.melde('satz', this.texte.kommt, 4); g.tipp = false; g.tippAb = null; g.getippt = 0; g.versuche = Math.max(0, g.versuche - 1); }
    let ziel, zug = 5, bremse = 2.6;
    if (g.modus === 'frei' || g.modus === 'flieht') {
      ziel = V.plus(V.plus(V.plus(k.auge, V.mal(k.vorn, 4.4 + 0.7 * Math.sin(t * 0.5))), V.mal(k.rechts, halb * k.asp * 0.66 * Math.sin(t * 0.83 + Math.sin(t * 0.41)))), V.mal(k.oben, halb * (0.10 + 0.36 * Math.sin(t * 1.13) + 0.08 * Math.sin(t * 3.7))));
      ziel[1] = Math.max(0.55, ziel[1]); if (g.modus === 'flieht') { zug = 1.2; bremse = 1.6; }
    } else {
      const F = this.finger(3), ab = V.lang(V.minus(F, f.p)), kr = g.modus === 'kommt' ? Math.min(0.5, ab * 0.35) : 0;
      ziel = V.plus(F, [Math.sin(t * 4.2) * kr, 0.15 + Math.cos(t * 4.2) * kr * 0.6, 0]); zug = 9; bremse = 4.6;
      if (Math.random() < dt * 40) { const w = Math.random() * TAU, q = V.plus(V.mal(k.rechts, Math.cos(w)), V.mal(k.oben, Math.sin(w))); this.funken.neu(V.plus(F, V.mal(q, 0.55)), V.mal(q, -0.75), [0.25, 0.8, 1.2], 0.7, 0.022); }
      if (g.modus === 'kommt' && ab < 0.42) { g.modus = 'sitzt'; g.sitz = 0; this.ton.landen(); ruettle(12); }
      if (g.modus === 'sitzt') { g.sitz += dt; if (g.sitz > 1.5) this.gefangen(); }
    }
    f.fliege(ziel, dt, zug, bremse);
    // Er bleibt immer im Bild: am Rand wird er weich gebremst und dreht um
    if (g.modus === 'frei' || g.modus === 'flieht') { const w = V.minus(f.p, k.auge), h = Math.max(1, V.punkt(w, k.vorn)) * k.tan; for (const [achse, plus, minus] of [[k.rechts, h * k.asp * 0.80, h * k.asp * 0.80], [k.oben, h * 0.70, h * 0.42]]) { const x = V.punkt(w, achse), s = Math.sign(x), rand = x > 0 ? plus : minus, zuViel = Math.abs(x) - rand; if (zuViel > 0) { const raus = V.punkt(f.v, achse) * s; f.v = V.minus(f.v, V.mal(achse, s * (Math.max(0, raus) * (1 - Math.exp(-14 * dt)) + zuViel * 30 * dt))); const hart = zuViel - rand * 0.14; if (hart > 0) f.p = V.minus(f.p, V.mal(achse, s * hart)); } } }
    f.haltung(k.auge, dt, g.modus === 'sitzt' ? 1 : 0);
  }
  gefangen() {
    this.melde('versuch', 'Festgehalten, bis er da war', true); this.phase = 'gefangen'; this.zeit = 0; const p = this.f.p; ruettle([20, 60, 30]);
    for (let i = 0; i < 260; i++) { const w = Math.random() * TAU, h = Math.acos(Math.random() * 2 - 1), s = 0.5 + Math.random() * 2.2; this.funken.neu([...p], [Math.cos(w) * Math.sin(h) * s, Math.cos(h) * s, Math.sin(w) * Math.sin(h) * s], Math.random() < 0.6 ? [0.3, 0.95, 1.4] : [1.3, 0.5, 0.9], 1 + Math.random() * 1.6, 0.034, 0.35); }
    this.ring(p[0], p[2], 1.4); this.melde('satz', this.texte.gefangen); this.melde('geloest', 1);
  }

  update(dt) {
    this.t += dt; const t = this.t, k = this.kamera, z = this.zeiger, f = this.f; this.anpassen();
    for (let i = 0; i < 10; i++) this.ringe[i * 4 + 2] += dt;
    this.blick[0] = naeher(this.blick[0], z.da ? z.x : 0, 2.2, dt); this.blick[1] = naeher(this.blick[1], z.da ? z.y : 0, 2.2, dt);
    const [mx, my] = this.blick;
    if (this.phase === 'warten') { k.auge = [Math.sin(t * 0.1) * 0.3, 1.7, 0]; k.gier = 0; k.nick = 0.13; this.licht = { ...ABEND }; return this.fuelle(0, dt); }

    const AUS = 10.5; // ab hier geht das Licht aus
    if (this.phase === 'acht') {
      if (t > 4.2 && !this.titelDa) this.titelDa = true;
      if (t > AUS && !this.erlischt) { this.erlischt = true; this.ton.verloeschen(); }
      this.nacht = weich(AUS - 1, AUS + 6.5, t);
      if (t > AUS + 5.2) {
        this.phase = 'fangen'; this.fang.start = t; this.melde('aufgabe', 'Schmetterling fangen'); this.melde('satz', this.texte.einer); setTimeout(() => this.phase === 'fangen' && !this.fang.versuche && this.melde('satz', this.texte.fang), 3600);
      }
      const letzter = this.bfs[0]; f.p = [...letzter.p]; f.takt = t * 11; f.vorn = letzter.fw || f.vorn; f.hell = 0;
    }
    if (this.phase === 'acht' || this.phase === 'fangen' || this.phase === 'gefangen') {
      const n = this.phase === 'acht' ? 0 : 1; this.tiefer = naeher(this.tiefer ?? 0, n, 0.9, dt);
      k.auge = [mx * 0.35 + Math.sin(t * 0.13) * 0.15, misch(1.7, 1.55, this.tiefer) + my * 0.12, 0];
      k.gier = -mx * 0.045; k.nick = misch(0.165, 0.075, this.tiefer) + my * 0.03; k.roll = 0;
    }
    if (this.phase === 'fangen') { f.hell = naeher(f.hell, 1.5, 1.6, dt); this.fange(dt); }
    if (this.phase === 'gefangen') {
      this.zeit += dt; const h = this.zeit < 1.1 ? 1 : 0; f.fliege(h ? V.plus(f.p, [0, 0.05, 0]) : V.plus(pfad(5), [0, 1.5 + 0.2 * Math.sin(t * 2), 0]), dt, 3, 2.6); f.haltung(k.auge, dt, h);
      if (this.zeit > 3.4) { this.phase = 'flug'; this.s = 0; this.flugT = 0; this.melde('satz', this.texte.folgen, 6); }
    }
    if (this.phase === 'flug') {
      this.flugT += dt; const soll = z.unten ? 9.5 : 2.5; this.tempo = naeher(this.tempo, soll * weich(0, 1.6, this.flugT), 1.5, dt); this.s += this.tempo * dt; this.ton.fahrt(this.tempo / 9.5);
      const s = this.s, voraus = 5 + this.tempo * 0.22, p = pfad(s + voraus);
      f.fliege([p[0] + Math.sin(t * 1.25) * 0.5, 1.45 + 0.32 * Math.sin(t * 1.9), p[2]], dt, 14, 4.2); f.haltung(k.auge, dt, 0);
      const c = pfad(s), r = V.minus(pfad(s + 6), c), an = weich(0, 2.2, this.flugT), kurve = richtung(s + 5)[0] - richtung(s)[0];
      k.auge = [c[0] + mx * 0.4, 1.5 + my * 0.22 + Math.sin(t * 1.7) * 0.02, c[2]]; k.gier = misch(k.gier, Math.atan2(r[0], -r[2]) - mx * 0.10, an); k.nick = misch(k.nick, 0.03 + my * 0.05, an); k.roll = naeher(k.roll, -kurve * 0.7, 2, dt);
      if (Math.random() < dt * (14 + this.tempo * 5)) this.funken.neu(V.plus(f.p, [(Math.random() - 0.5) * 0.1, 0, 0]), [(Math.random() - 0.5) * 0.3, -0.1, 0.3], [0.25, 0.8, 1.2], 1 + Math.random(), 0.024, 0.15);
      if (Math.random() < dt * 9 && s > ANFANG) { const q = pfad(s + 4 + Math.random() * 12); this.funken.neu([q[0] + (Math.random() - 0.5) * 3, 2.6, q[2]], [(Math.random() - 0.5) * 0.5, -0.4, 0], [0.9, 0.16, 0.34], 4, 0.035, 0.12); }
      if (s > ENDE - 5 && !this.vorbei) { this.vorbei = true; this.melde('fertig'); }
    }
    // Ranken wachsen dem Schmetterling voraus
    this.front = this.phase === 'flug' ? Math.max(this.front, this.s + 21) : this.phase === 'gefangen' ? naeher(this.front, 19, 0.8, dt) : 0;
    const L = mischLicht(ABEND, NACHT, this.nacht); this.licht = this.phase === 'flug' ? mischLicht(L, GLUT, weich(48, ENDE - 8, this.s)) : L;
    this.fuelle(t, dt);
  }

  fuelle(t, dt) {
    const S = this.schar, k = this.kamera; S.leeren();
    const mitte = [0, this.hoehe, -9], dreh = 0.42 * Math.sin(t * 0.2) + this.blick[0] * 0.35 + (1 - weich(0, 3.2, t)) * 1.1, c = Math.cos(dreh), s = Math.sin(dreh);
    this.mitteA = mitte; this.dreh = [c, s];
    if (this.phase === 'acht' || this.phase === 'fangen') {
      const welt = p => [p[0] * c + p[2] * s + mitte[0], p[1] + mitte[1], -p[0] * s + p[2] * c + mitte[2]];
      const zd = this.zeiger.da ? k.vorn && k.strahl(this.zeiger.x, this.zeiger.y) : null;
      this.bfs.forEach((b, i) => {
        const alter = t - 1.5 - b.u0 / TAU * 1.6; if (alter < 0 || b.weg0) return;
        const zuk = Math.exp(1 - alter * 3) * alter * 3;
        if (!b.aus && this.erlischt && i && t > 10.6 + (b.u0 / TAU) * 3.6 + (i % 7) * 0.07) { b.aus = t; b.v = [(Math.random() - 0.5) * 0.4, 0.15, (Math.random() - 0.5) * 0.4]; }
        let hell = 1.15;
        if (!b.aus) {
          const u = b.u0 + 0.11 * alter, P0 = acht(u, this.a), P1 = acht(u + 0.01, this.a), tx = V.norm(V.minus(P1, P0)), seit = V.norm([-tx[1], tx[0], 0.001]);
          const q = b.q + Math.sin(t * b.wob + b.ph) * 0.035;
          let p = welt(V.plus(V.plus(P0, V.mal(seit, q)), [b.b[0] * zuk + Math.sin(t * 1.7 * b.wob + b.ph) * 0.03, b.b[1] * zuk + Math.cos(t * 1.3 * b.wob + b.ph) * 0.03, b.b[2] * zuk + b.oz]));
          if (zd) { const w = V.minus(p, k.auge), l = V.punkt(w, zd), a = V.minus(w, V.mal(zd, l)), ab = V.lang(a), st = ab < 0.85 ? (0.85 - ab) * 0.8 : 0; b.weg = V.misch(b.weg, V.mal(a, st / (ab || 1)), 1 - Math.exp(-4 * dt)); }
          b.p = V.plus(p, b.weg); b.fw = V.norm([tx[0] * c + tx[2] * s, tx[1], -tx[0] * s + tx[2] * c]);
          if (alter < 0.3) hell += (0.3 - alter) * 8;
        } else {
          const a = t - b.aus; hell = a < 0.18 ? 1.15 + a * 9 : Math.exp(-(a - 0.18) * 2.4) * 1.2 + 0.03;
          b.v[1] -= 0.75 * dt; b.v[1] *= Math.exp(-0.45 * dt); b.p = V.plus(b.p, [b.v[0] * dt + Math.sin(t * 5 + b.ph) * 0.006, b.v[1] * dt, b.v[2] * dt]); b.fw = V.norm(V.plus(b.fw, [Math.sin(t * 3 + b.ph) * 0.05, -0.02, 0]));
          if (Math.random() < dt * 5 && a < 1.4) this.funken.neu([...b.p], [0, -0.1, 0], [0.2, 0.6, 1.1], 0.9, 0.022, 0.3);
          if (b.p[1] < 0.03) { b.weg0 = true; if (i % 3 === 0) { this.ring(b.p[0], b.p[2], 0.55); if (i % 9 === 0) this.ton.tropfen(); } for (let q = 0; q < 5; q++) this.funken.neu([b.p[0], 0.03, b.p[2]], [(Math.random() - 0.5) * 0.7, 0.5 + Math.random() * 0.6, (Math.random() - 0.5) * 0.7], [0.3, 0.8, 1.2], 0.8, 0.02, 2.2); return; }
        }
        if (i === 0 && this.phase === 'fangen') return;
        if (i === 0) hell = 1.4;
        const zu = V.norm(V.minus(k.auge, b.p)), hoch = V.norm(V.plus(V.mal(zu, 0.8), [Math.sin(b.ph) * 0.35, 0.45, 0]));
        const pop = alter < 0.45 ? klemm(alter / 0.45) * (1 + 0.5 * Math.sin(alter / 0.45 * Math.PI)) : 1;
        S.setze(b.p, b.gr * pop * (b.aus ? weich(0, 0.7, b.p[1]) : 1), b.fw, hoch, 0.1 + 0.62 * (1 + Math.sin(t * b.fl + b.ph)), hell);
      });
    }
    if (this.f.hell > 0.01) this.f.setze(S, this.phase === 'flug' ? 0.24 : 0.215);
    S.fertig(); this.funken.update(dt || 0.001);
    const h = this.f.hell * 0.42; this.schein = { uFalter: this.f.p, uFalterfarbe: V.mal(CYAN, h * (this.phase === 'flug' ? 3.6 : 1.4)) };
    let n = 0; const ab = this.s - 2, bis = Math.min(this.front, this.s + 46);
    if (this.phase === 'flug' || this.phase === 'gefangen') for (const r of this.rosen) if (r.s > ab - 2 && r.s < bis) this.rosenDaten.set(r.d, n++ * 12);
    this.rose.exemplare(this.rosenDaten.subarray(0, n * 12), n);
  }

  zeichne(B, b) {
    const gl = this.gl, k = this.kamera, L = this.licht, t = this.t;
    const U = { ...L, ...this.schein, uVP: b.vp, uAuge: b.spiegel ? [k.auge[0], -k.auge[1], k.auge[2]] : k.auge, uZeit: t, uFront: this.front, uPunkt: b.punkt };
    if (b.spiegel) { U.uAuge = k.auge; }
    B.himmel(k, U, b.spiegel);
    this.pBerg.an(U); this.berge.zeichne();
    this.pLicht.an(U, { uGuete: B.ziele.h / B.h }); this.lichter.zeichne(gl.POINTS);
    if (!b.spiegel) { this.pWasser.an(U, { uSpiegel: B.ziele.spiegel.bild, uSchirm: [B.ziele.b, B.ziele.h], uRinge: this.ringe }); this.wasser.zeichne(); }
    if (this.phase === 'acht' || this.phase === 'fangen') {
      const T = this.t, bis = 1 - (1 - klemm(T / 1.4)) ** 3, von = weich(10.8, 14.6, T), hell = (T < 1.6 ? 1.5 : misch(0.75, 1.5, Math.exp(-(T - 1.6)))) * (1 - 0.6 * weich(10.5, 12, T));
      if (von < 1) { this.pLinie.an(U, { uMitteA: this.mitteA, uDreh: this.dreh, uVonBis: [von, bis], uHell: hell }); this.linie.zeichne(); }
    }
    this.schar.zeichne(b);
    if (this.phase === 'flug' || this.phase === 'gefangen') {
      this.pRanke.an(U); const ab = this.s - 4, bis = Math.min(this.front, this.s + 48);
      for (let i = 0; i < this.stellen.length - 1; i++) if (this.stellen[i + 1][0] + 8 > ab && this.stellen[i][0] < bis) this.ranken.zeichne(gl.TRIANGLES, this.stellen[i][1], this.stellen[i + 1][1] - this.stellen[i][1]);
      this.pRose.an(U); this.rose.zeichne();
    }
    if (this.phase === 'acht' && this.t > 4.2 || this.phase === 'fangen') {
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
      this.pTitel.an(U, { uDa: klemm((this.t - 4.2) / 2.2), uWeg: klemm((this.t - 11) / 4), uOrt: [0, 0.78, -8, this.titelBreite] }); this.titel.zeichne(gl.POINTS);
      gl.disable(gl.BLEND); gl.depthMask(true);
    }
    this.funken.zeichne(b);
  }
}
