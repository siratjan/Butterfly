// Raum 2: der Platz vor dem Bahnhof bei tiefer Sonne. Alle gehen, einer steht still.
import { ruettle, TAU, klemm, misch, weich, naeher, wuerfel, V, farbe, Kamera, Netz, Programm, Form, NETZ_FELDER, LICHT, SCHATTEN, Schatten, Funken } from './kern.js';
import { Falter, Fuehrer, CYAN } from './falter.js';
import { ARTEN, PERSON, menschForm, menschProgramme } from './mensch.js';

const SONNE = V.norm([Math.sin(0.41), Math.tan(0.285), -Math.cos(0.41)]);
const GLUT = { uOben: farbe('#351238'), uMitte: farbe('#c2405a'), uWarm: farbe('#ff7a4c'), uUnten: farbe('#ffc588'), uNebel: farbe('#a53a44'),
  uSonnenfarbe: farbe('#ff9a5a', 2.7), uSonne: SONNE, uNebelD: 0.0135, uSterne: 0, uWolken: 1.15, uScheibe: 9, uKante: 1.5 };
const DENKMAL = [5.1, -17.5], LAMPEN = [[-6.5, -10], [7.5, -8], [-10.5, -22], [12, -23], [-9, 5], [9.5, 6], [-4, 14], [5, 17]];

function bauPlatz(gl) {
  const n = new Netz(), r = wuerfel(5), Z = -34;
  const ZIEGEL = farbe('#8a3f30'), STEIN = farbe('#c39a78'), DACH = farbe('#3a2026'), GLAS = farbe('#ffb35c'), RAHMEN = farbe('#2b1518'), BRONZE = farbe('#3b2621');
  const bogen = (x, y, b, h, glut = 1.3, sprossen = 3) => {
    const u = [], rad = b / 2, unten = [[x - rad, y], [x + rad, y]];
    for (let i = 0; i <= 14; i++) { const w = i / 14 * Math.PI; u.push([x + Math.cos(w) * rad, y + h - rad + Math.sin(w) * rad]); }
    n.platte([unten[0], unten[1], ...u], Z + 0.02, Z + 0.06, p => V.mul3(V.misch([1, 0.95, 0.9], [0.62, 0.34, 0.30], weich(y, y + h, p[1])), GLAS), glut);
    n.rohr([[unten[0][0], y, Z + 0.1], ...[...u].reverse().map(p => [p[0], p[1], Z + 0.1]), [unten[1][0], y, Z + 0.1]], 0.05 * b + 0.05, 5, STEIN);
    for (let i = 1; i <= sprossen; i++) { const sx = x - rad + b * i / (sprossen + 1), hoch = h - rad + Math.sqrt(Math.max(0, rad * rad - (sx - x) ** 2)); n.quader([sx, y + hoch / 2, Z + 0.1], [0.07, hoch, 0.08], RAHMEN); }
    for (let sy = y + 1.1; sy < y + h - 0.4; sy += 1.1) n.quader([x, sy, Z + 0.1], [b * (sy > y + h - rad ? Math.sqrt(Math.max(0.05, 1 - ((sy - y - h + rad) / rad) ** 2)) : 1), 0.06, 0.08], RAHMEN);
  };
  const vor = (dz, ...a) => { const q = n.v.length; bogen(...a); for (let i = q; i < n.v.length; i += 12) n.v[i + 2] += dz; };
  // Mittelbau mit drei hohen Bogenfenstern
  n.quader([0, 7.4, Z - 5], [17.6, 14.8, 10], ZIEGEL); n.quader([0, 14.95, Z - 4.8], [18.4, 0.5, 10.6], STEIN); n.quader([0, 4.55, Z + 0.1], [17.8, 0.4, 0.5], STEIN);
  n.platte([[-6.2, 15.2], [6.2, 15.2], [4.2, 17.0], [1.7, 18.1], [-1.7, 18.1], [-4.2, 17.0]], Z - 1.2, Z - 0.1, ZIEGEL); n.rohr([[-6.4, 15.2, Z], [-4.3, 17.05, Z], [-1.7, 18.2, Z], [1.7, 18.2, Z], [4.3, 17.05, Z], [6.4, 15.2, Z]], 0.2, 5, STEIN);
  for (const x of [-5.1, 0, 5.1]) bogen(x, 5.3, 3.9, 8.1);
  for (const x of [-7.65, -2.55, 2.55, 7.65]) { n.quader([x, 9.6, Z + 0.15], [0.62, 9.8, 0.4], STEIN); n.quader([x, 14.6, Z + 0.2], [0.85, 0.35, 0.55], STEIN); }
  for (const s of [-1, 1]) {
    n.quader([s * 10.2, 8.4, Z - 2.2], [3.0, 16.8, 5], ZIEGEL); n.quader([s * 10.2, 16.95, Z - 2.2], [3.5, 0.45, 5.5], STEIN);
    n.huelle([{ m: [s * 10.2, 17.1, Z - 2.2], rx: 1.7, rz: 2.4, e: 6 }, { m: [s * 10.2, 18.4, Z - 2.2], rx: 1.0, rz: 1.5, e: 5 }, { m: [s * 10.2, 19.4, Z - 2.2], rx: 0.1, rz: 0.1 }], 12, DACH);
    for (const y of [5.2, 9.2, 13]) vor(0.33, s * 10.2, y, 1.15, 2.6, 0.9, 1);
    // Fluegel
    n.quader([s * 26.5, 4.9, Z - 3.2], [29.8, 9.8, 7], ZIEGEL); n.quader([s * 26.5, 9.95, Z - 3.1], [30.2, 0.4, 7.5], STEIN); n.quader([s * 26.5, 5.05, Z + 0.35], [29.8, 0.26, 0.3], STEIN); n.quader([s * 26.5, 10.7, Z - 3.6], [29.4, 1.2, 5.2], DACH);
    for (let i = 0; i < 8; i++) { const x = s * (13.6 + i * 3.55), an = r() < 0.72; vor(0.33, x, 1.0, 2.1, 3.6, an ? 0.95 : 0.12, 2); vor(0.33, x, 5.7, 1.75, 3.3, r() < 0.6 ? 0.85 : 0.10, 2); }
    n.quader([s * 45, 6.8, Z - 3], [7.4, 13.6, 8], ZIEGEL); n.quader([s * 45, 13.8, Z - 3], [8, 0.45, 8.6], STEIN); for (const x of [-1.8, 1.8]) for (const y of [1.2, 5.6, 9.8]) vor(1.03, s * 45 + x, y, 1.6, 3, r() < 0.6 ? 0.9 : 0.12, 1);
  }
  // Vordach und Eingang
  n.quader([0, 3.85, Z + 1.9], [16.6, 0.32, 4], DACH); for (let x = -7.5; x <= 7.5; x += 3) { n.quader([x, 1.85, Z + 3.6], [0.16, 3.7, 0.16], RAHMEN); if (x < 7) n.quader([x + 1.5, 1.7, Z + 0.1], [2.5, 3.2, 0.12], V.mal(GLAS, 0.8), 1.25); }
  // Denkmal: Reiter auf hohem Sockel
  const [dx, dz] = DENKMAL, P = (x, y, z) => [dx + x, 5.35 + y, dz + z], G = (a, b, ra, rb, s = 9) => n.glied(P(...a), P(...b), ra, rb, s, BRONZE);
  n.quader([dx, 0.2, dz], [4.6, 0.4, 2.9], STEIN); n.quader([dx, 0.55, dz], [4.0, 0.4, 2.4], STEIN); n.quader([dx, 1.95, dz], [3.3, 2.5, 1.8], farbe('#8f6a58')); n.quader([dx, 3.3, dz], [3.8, 0.3, 2.2], STEIN); n.quader([dx, 3.6, dz], [3.4, 0.32, 1.8], STEIN);
  G([-0.78, 0, 0], [0.62, 0.03, 0], 0.49, 0.50, 14); G([0.72, 0.2, 0], [1.28, 0.98, 0], 0.36, 0.21, 11); G([1.25, 1.05, 0], [1.74, 0.72, 0], 0.2, 0.115); G([1.22, 1.2, 0.08], [1.2, 1.36, 0.09], 0.05, 0.015, 5); G([1.22, 1.2, -0.08], [1.2, 1.36, -0.09], 0.05, 0.015, 5);
  n.rohr([P(0.62, 0.62, 0), P(0.86, 0.94, 0), P(1.06, 1.2, 0)], 0.1, 6, BRONZE);
  for (const [a, b, c, z] of [[[0.6, -0.25], [0.66, -0.88], [0.6, -1.5], 0.22], [[0.72, -0.2], [1.2, -0.42], [1.06, -0.98], -0.2], [[-0.82, -0.15], [-1.0, -0.8], [-0.82, -1.5], 0.24], [[-0.75, -0.15], [-0.72, -0.85], [-0.5, -1.5], -0.24]]) {
    G([...a, z], [...b, z], 0.22, 0.115); G([...b, z], [...c, z], 0.11, 0.075); G([...c, z], [c[0] + 0.06, c[1] - 0.05, z], 0.095, 0.1, 7); }
  n.rohr([P(-1.2, 0.18, 0), P(-1.46, 0.0, 0), P(-1.55, -0.5, 0), P(-1.42, -1.05, 0)], u => 0.12 * (1 - u * 0.6), 7, BRONZE);
  G([-0.05, 0.6, 0], [-0.02, 1.3, 0], 0.27, 0.29, 11); G([-0.02, 1.5, 0], [0.0, 1.66, 0], 0.1, 0.09, 7); n.kugel(P(0.02, 1.84, 0), [0.15, 0.19, 0.15], 10, BRONZE);
  n.huelle([{ m: P(0.02, 1.95, 0), rx: 0.175, rz: 0.175 }, { m: P(0.01, 2.3, 0), rx: 0.2, rz: 0.2 }], 11, BRONZE); G([0.02, 2.32, 0], [0.03, 2.66, 0], 0.05, 0.075, 7);
  for (const z of [0.3, -0.3]) { G([-0.03, 1.32, z], [0.22, 0.98, z * 1.35], 0.105, 0.085); G([0.22, 0.98, z * 1.35], [0.56, 0.98, z * 0.4], 0.08, 0.06); G([0.02, 0.52, z * 1.2], [0.42, 0.12, z * 1.85], 0.17, 0.12); G([0.42, 0.12, z * 1.85], [0.28, -0.48, z * 1.85], 0.115, 0.08); G([0.28, -0.52, z * 1.85], [0.46, -0.56, z * 1.85], 0.07, 0.05, 7); }
  // Laternen
  for (const [x, z] of LAMPEN) {
    n.huelle([{ m: [x, 0, z], rx: 0.17, rz: 0.17 }, { m: [x, 0.5, z], rx: 0.11, rz: 0.11 }, { m: [x, 0.6, z], rx: 0.06, rz: 0.06 }, { m: [x, 4.1, z], rx: 0.042, rz: 0.042 }], 8, RAHMEN);
    n.rohr([[x - 0.55, 4.3, z], [x - 0.42, 4.05, z], [x, 4.02, z], [x + 0.42, 4.05, z], [x + 0.55, 4.3, z]], 0.03, 5, RAHMEN);
    for (const s of [-0.55, 0.55]) n.kugel([x + s, 4.5, z], 0.19, 12, farbe('#ffd9a0'), 4.2); n.kugel([x, 4.32, z], 0.19, 12, farbe('#ffd9a0'), 4.2);
  }
  // Haeuser rund um den Platz (a < 0: Fensterraster im Shader)
  for (let w = 0.95; w < TAU - 0.95; w += 0.2 + r() * 0.05) {
    const R = 47 + r() * 7, h = 11 + r() * 12, b = 9.6 + r() * 3; n.quader([Math.sin(w) * R, h / 2, -Math.cos(w) * R], [b, h, 9], V.mal(farbe('#7a3a3c'), 0.6 + r() * 0.5), -1, -w);
    const hx = Math.sin(w) * R, hz = -Math.cos(w) * R, c = Math.cos(w), s = Math.sin(w), first = 1.8 + r() * 2.6, ecke = (x, y, z) => [hx + x * c - z * s, y, hz + x * s + z * c], B = b / 2 + 0.3;
    if (r() < 0.72) { const e = r() < 0.5 ? B * 0.86 : B * 0.4; n.stueck([ecke(-B, h, 4.7), ecke(B, h, 4.7), ecke(B, h, -4.7), ecke(-B, h, -4.7), ecke(-e, h + first, 0), ecke(e, h + first, 0)], [0, 1, 5, 0, 5, 4, 2, 3, 4, 2, 4, 5, 1, 2, 5, 3, 0, 4], DACH, 0, true);
      if (r() < 0.6) n.quader(ecke((r() - 0.5) * b * 0.5, h + first + 0.2, 0.5), [0.7, 2.2, 0.7], DACH, 0, -w); }
    n.quader([hx, 3.7, hz], [b + 0.3, 0.3, 9.4], DACH, 0, -w); n.quader([hx, h - 0.1, hz], [b + 0.5, 0.35, 9.6], DACH, 0, -w);
  }
  return new Form(gl, n.v, NETZ_FELDER, n.i);
}

const acht = u => { const s = Math.sin(u), c = Math.cos(u), d = 1 + s * s; return [c / d, s * c / d, 0.3 * s]; };

export class Bahnhof {
  constructor(buehne, ton, melde, texte) {
    const gl = this.gl = buehne.gl; this.buehne = buehne; this.ton = ton; this.melde = melde; this.texte = texte;
    this.kamera = new Kamera(); this.zeiger = { x: 0, y: 0, da: false, unten: false }; this.t = 0; this.licht = { ...GLUT }; this.phase = 'suchen'; this.zeit = 0;
    this.platz = bauPlatz(gl); this.boden = new Form(gl, [-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1], [[0, 2]]);
    this.schatten = new Schatten(gl, 2048); this.schar = new Falter(gl, 96); this.f = new Fuehrer(); this.funken = new Funken(gl, 3200); this.funken.boden = 0;
    this.pM = menschProgramme(gl); this.formen = ARTEN.map(a => menschForm(gl, a.o)); this.puffer = ARTEN.map(a => new Float32Array(a.zahl * 12));
    this.er = menschForm(gl, PERSON); this.programme(gl); this.schild(gl); this.neu();
  }
  programme(gl) {
    const vs = `layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec4 aFarbe; uniform mat4 uVP; out vec3 vP,vN; out vec4 vF; void main(){ vP=aPos; vN=aNor; vF=aFarbe; gl_Position=uVP*vec4(aPos,1.); }`;
    this.pFest = new Programm(gl, 'fest', vs, LICHT + SCHATTEN + `in vec3 vP,vN; in vec4 vF; out vec4 o;
      void main(){ vec3 N=normalize(vN); vec3 a=vF.rgb*(.82+.3*rausch3(vP*vec3(1.1,3.,1.1))); vec3 c=beleuchte(a,N,vP,sichtbar(vP+N*.04));
        if(vF.a>0.) c+=vF.rgb*vF.a*(.85+.15*rausch3(vP*.7+uZeit*.05));
        else if(vF.a<0.&&abs(N.y)<.5){ float u=dot(vP.xz,vec2(-N.z,N.x)); vec2 q=vec2(u/1.45,(vP.y-3.9)/2.7),z=floor(q),f=fract(q); bool laden=vP.y<3.5; if(laden){ q=vec2(u/2.9,vP.y/3.5); z=floor(q)+40.; f=fract(q); } float an=step(laden?.35:.66,hash(z+floor(vP.xz*.02)));
          float w=smoothstep(.26,.29,f.x)*smoothstep(.74,.71,f.x)*smoothstep(.20,.23,f.y)*smoothstep(.80,.77,f.y); w*=1.-.85*smoothstep(.022,.012,abs(f.x-.5))*(laden?0.:1.); vec3 lf=mix(vec3(1.,.46,.17),vec3(1.,.70,.42),hash(z*2.3)); c=mix(c,mix(vec3(.05,.02,.035)+uMitte*.10,lf*(.35+.75*hash(z*1.7))*(.7+.5*f.y),an),w); }
        o=vec4(dunst(c,vP),1.); }`);
    this.pFestS = new Programm(gl, 'festschatten', vs, `in vec3 vP,vN; in vec4 vF; void main(){ if(vP.z<-29.||dot(vP.xz,vP.xz)>1400.) discard; }`);
    this.pBoden = new Programm(gl, 'boden', `layout(location=0) in vec2 a; uniform mat4 uVP; uniform vec3 uAuge; out vec3 vP; void main(){ vP=vec3(a.x*110.,0.,a.y*110.); gl_Position=uVP*vec4(vP,1.); }`,
      LICHT + SCHATTEN + `in vec3 vP; out vec4 o; uniform vec4 uLampen[8]; uniform float uWelle; uniform vec3 uWelleOrt;
      float fuge(float x,float w){ float f=abs(fract(x-.5)-.5), d=fwidth(x); return 1.-smoothstep(w,w+d*1.4,f)*1.; }
      void main(){
        vec3 r=vP-uAuge; float d=length(r); vec3 W=-r/d; vec2 p=vP.xz; vec2 q=p/vec2(1.15,.78); q.x+=.5*mod(floor(q.y),2.); vec2 z=floor(q);
        float nah=exp(-d*.045); float f=max(fuge(q.x,.012),fuge(q.y,.018))*nah;
        float t=hash(z), nr=wolke(p*1.4); vec3 a=mix(vec3(.17,.105,.09),vec3(.30,.185,.145),t*.55+nr*.5); a*=1.-f*.62;
        float s=sichtbar(vP); vec3 N=normalize(vec3((rausch(p*7.)-.5)*.05+(t-.5)*.012,1.,(rausch(p*7.+9.)-.5)*.05));
        vec3 c=a*(uMitte*.42+uOben*.4+uSonnenfarbe*max(uSonne.y,0.)*1.15*s);
        vec3 R=reflect(-W,N); float fr=.05+.85*pow(1.-max(dot(N,W),0.),4.), nass=smoothstep(.35,.72,wolke(p*.33+3.))*.8+.2;
        c+=(himmel(R,false)*.55+uSonnenfarbe*pow(max(dot(R,uSonne),0.),46.)*1.15*s)*fr*nass*(1.-f*.6);
        c+=uSonnenfarbe*pow(max(dot(R,uSonne),0.),9.)*.10*s*nass;
        for(int i=0;i<8;i++){ float l=length(p-uLampen[i].xy); c+=a*vec3(1.,.62,.30)*1.5/(1.+l*l*.38); }
        vec3 L=uFalter-vP; float d2=dot(L,L); c+=(a+.04)*uFalterfarbe*1.3/(.35+d2);
        if(uWelle>0.){ float l=length(p-uWelleOrt.xz)-uWelle; c+=vec3(.25,.85,1.2)*exp(-l*l*3.)*exp(-uWelle*.13)*1.6*(.5+f); }
        o=vec4(dunst(c,vP),1.);
      }`);
    this.pSchild = new Programm(gl, 'schild', `layout(location=0) in vec4 a; uniform mat4 uVP; out vec2 vU; void main(){ vU=a.zw; gl_Position=uVP*vec4(a.xy,-33.55,1.); }`,
      `in vec2 vU; out vec4 o; uniform sampler2D uText; uniform float uUhr;
      float hand(vec2 p,float w,float l,float b){ vec2 d=vec2(sin(w),cos(w)); float t=clamp(dot(p,d),-.08,l); return smoothstep(b,b*.4,length(p-d*t)); }
      void main(){ if(vU.x<0.){ vec2 p=vec2(-vU.x-1.,vU.y)*2.-1.; float r=length(p); if(r>1.) discard; vec3 c=vec3(1.,.80,.52)*1.5; float w=atan(p.x,p.y);
          float strich=step(.80,r)*step(r,.92)*smoothstep(.09,.05,abs(fract(w*12./6.28318+.5)-.5)); float s=max(max(strich,step(.955,r)),max(hand(p,uUhr/12.,.5,.075),hand(p,uUhr,.76,.055))); o=vec4(mix(c,vec3(.03,.01,.01),s),1.); return; }
        float t=texture(uText,vU).r; if(t<.35) discard; o=vec4(vec3(1.,.76,.46)*2.1*smoothstep(.35,.7,t),1.); }`);
  }
  schild(gl) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 96); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '600 74px Syne, sans-serif'; const b = g.measureText(this.texte.schild).width; g.font = `600 ${Math.min(74, 74 * 980 / b)}px Syne, sans-serif`; g.fillText(this.texte.schild, 512, 52);
    const t = this.text = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const e = (x0, y0, x1, y1, u0, v0, u1, v1) => [x0, y0, u0, v0, x1, y0, u1, v0, x1, y1, u1, v1, x0, y0, u0, v0, x1, y1, u1, v1, x0, y1, u0, v1];
    this.tafel = new Form(gl, [...e(-5.6, 13.62, 5.6, 14.67, 0, 0, 1, 1), ...e(-0.95, 15.35, 0.95, 17.25, -1, 0, -2, 1)], [[0, 4]]);
  }
  neu() {
    const r = Math.random, seite = r() < 0.5 ? -1 : 1, w = seite * misch(0.95, 1.35, r()), R = misch(7.6, 8.8, r());
    this.ihn = { x: Math.sin(w) * R, z: -Math.cos(w) * R, w, h: Math.atan2(Math.sin(w), -Math.cos(w)) + seite * 0.35, kopf: 0, winken: 0, weg: 0 };
    this.leute = [];
    ARTEN.forEach((a, typ) => { for (let i = 0; i < a.zahl; i++) { const p = { typ, ton: this.stoff(), mass: misch(typ % 2 ? 0.90 : 0.96, typ % 2 ? 1.0 : 1.07, r()), ph: r() * TAU, tempo: misch(0.95, 1.6, r()), weg: 0, wegZiel: 0, kopf: (r() - 0.5) * 0.5 }; this.starte(p, true); this.leute.push(p); } });
    this.gierSoll = 0.15; this.schwung = 0; this.kamera.gier = this.gierSoll; this.fehl = 0; this.hinweis = 0; this.gier0 = null;
  }
  stoff() { const f = ['#5a3b46', '#3b3f58', '#6b4a3a', '#34303c', '#7a3f3c', '#4b4a4f', '#8a6a52', '#2c3346', '#5e2f3b']; return V.mal(farbe(f[Math.random() * f.length | 0]), 0.8 + Math.random() * 0.6); }
  // Startpunkt und Ziel am Rand, quer ueber den Platz; manche kommen aus dem Eingang
  starte(p, mitten) {
    const r = Math.random; let a, b, n = 0;
    const rand = () => { if (r() < 0.34) return [misch(-6.5, 6.5, r()), -30]; const w = misch(0.75, TAU - 0.75, r()), R = 23; return [Math.sin(w) * R, -Math.cos(w) * R]; };
    do { a = rand(); b = rand(); } while (n++ < 20 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 22);
    const t = mitten ? r() * 0.92 : 0; p.x = misch(a[0], b[0], t); p.z = misch(a[1], b[1], t); p.ziel = b;
    if (mitten && Math.hypot(p.x, p.z) < 2.6) { p.x += 4; } p.h = Math.atan2(b[0] - p.x, b[1] - p.z); p.weg = mitten ? 0 : 1; p.wegZiel = 0; p.steht = 0;
  }
  gehe(p, dt) {
    const dx = p.ziel[0] - p.x, dz = p.ziel[1] - p.z; if (Math.hypot(dx, dz) < 1.2) return this.starte(p, false);
    let vx = dx / Math.hypot(dx, dz), vz = dz / Math.hypot(dx, dz);
    for (const [hx, hz, R, st] of [[this.kamera.auge[0], this.kamera.auge[2], 2.4, 2.6], [this.ihn.x, this.ihn.z, 1.7, 2.2], [DENKMAL[0], DENKMAL[1], 3.6, 2.4]]) {
      const ax = p.x - hx, az = p.z - hz, a = Math.hypot(ax, az) || 1; if (a < R * 1.7) { const k = weich(R * 1.7, R * 0.7, a) * st, q = Math.sign(vx * az - vz * ax) || 1; vx += ax / a * k * 0.7 - az / a * -q * k * 0.35; vz += az / a * k * 0.7 + ax / a * -q * k * 0.35; }
    }
    let d = Math.atan2(vx, vz) - p.h; d = Math.atan2(Math.sin(d), Math.cos(d)); p.h += d * (1 - Math.exp(-3.2 * dt));
    p.x += Math.sin(p.h) * p.tempo * dt; p.z += Math.cos(p.h) * p.tempo * dt; p.ph += TAU * p.tempo * dt / (1.52 * p.mass);
  }
  betreten() { this.t = 0; this.zeit = 0; this.phase = 'suchen'; this.f.p = [0, 2.2, -3]; this.f.hell = 1.4; this.melde('aufgabe', 'Person finden'); this.melde('satz', this.texte.alle, 3.4); setTimeout(() => this.phase === 'suchen' && this.melde('satz', this.texte.einer, 6), 3700); }

  /* ── Umsehen und Antippen ── */
  ziehe(dx) { if (this.phase !== 'suchen') return; const b = this.buehne, q = 2 * Math.atan(this.kamera.tan * b.asp); const w = -dx / b.w * Math.max(q, 0.55) * 1.75; this.gierSoll += w; this.schwung = w; this.gezogen = true; }
  druck() {}
  tippe(x, y) {
    if (this.phase !== 'suchen') return; const k = this.kamera, d = k.strahl(x, y), o = k.auge;
    const trifft = (px, pz, radius, hoch) => { const l = Math.hypot(d[0], d[2]), t = ((px - o[0]) * d[0] + (pz - o[2]) * d[2]) / (l * l); if (t < 0) return 0; const q = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t]; return Math.hypot(q[0] - px, q[2] - pz) < radius && q[1] > -0.35 && q[1] < hoch + 0.35 ? t : 0; };
    if (trifft(this.ihn.x, this.ihn.z, 0.62, 1.85)) return this.finde();
    let bester = null, t0 = 1e9; for (const p of this.leute) { if (p.wegZiel) continue; const a = Math.hypot(p.x, p.z), t = trifft(p.x, p.z, 0.26 + a * 0.012, 1.8); if (t && t < t0) { t0 = t; bester = p; } }
    if (bester) { this.melde('versuch', 'Falsche Person angetippt', false); bester.wegZiel = 1; this.staub(bester, 46); this.melde('satz', this.texte.falsch[this.fehl++ % this.texte.falsch.length], 2.4); this.ton.daneben(); }
  }
  staub(p, n) { for (let i = 0; i < n; i++) { const h = Math.random() * 1.75, w = Math.random() * TAU, r = 0.1 + Math.random() * 0.16; this.funken.neu([p.x + Math.cos(w) * r, h, p.z + Math.sin(w) * r], [(Math.random() - 0.5) * 0.7, 0.35 + Math.random() * 0.9, (Math.random() - 0.5) * 0.7], Math.random() < 0.5 ? [0.3, 0.9, 1.3] : [1.4, 0.5, 0.55], 1.1 + Math.random() * 1.7, 0.034, -0.12); } }
  finde() {
    this.melde('versuch', 'Richtige Person angetippt', true); this.phase = 'gefunden'; this.zeit = 0; this.melde('satz', '', 0); this.ton.gefunden(); ruettle([15, 50, 40]);
    this.gier0 = this.kamera.gier; this.nick0 = this.kamera.nick; const i = this.ihn, a = Math.hypot(i.x, i.z); this.h0 = i.h;
    // Die Kamera gleitet dorthin, wo er vor der Sonne steht; er dreht sich dorthin um
    const l = Math.hypot(SONNE[0], SONNE[2]); this.sicht = [SONNE[0] / l, SONNE[2] / l]; this.halt = 3.15; this.platzK = [i.x - this.sicht[0] * this.halt, i.z - this.sicht[1] * this.halt];
    this.zuGier = Math.atan2(this.sicht[0], -this.sicht[1]); this.h1 = Math.atan2(-this.sicht[0], -this.sicht[1]); let d = this.h1 - this.h0; d = Math.atan2(Math.sin(d), Math.cos(d)); this.h1 = this.h0 + d;
    this.schwarm = [];
  }
  geloest() { this.phase = 'geloest'; this.zeit = 0; this.ton.gefunden(); }

  update(dt) {
    this.t += dt; this.zeit += dt; const t = this.t, z = this.zeit, k = this.kamera, i = this.ihn, f = this.f, asp = this.buehne.asp;
    k.fov = asp < 0.8 ? 1.06 : asp < 1.3 ? 0.92 : 0.8;
    const suchen = this.phase === 'suchen';
    if (suchen) {
      if (!this.zeiger.unten) { this.schwung *= Math.exp(-4.5 * dt); this.gierSoll += this.schwung * dt * 34; }
      k.gier += (this.gierSoll - k.gier) * (1 - Math.exp(-13 * dt)); k.auge = [Math.sin(t * 0.21) * 0.06, 1.62 + Math.sin(t * 0.9) * 0.008, 0]; k.nick = misch(0.16, 0.035, weich(0, 3.2, t)); k.roll = 0;
      if (t > 15 && !this.hinweis) { this.hinweis = 1; this.melde('satz', this.texte.hinweis, 6); this.melde('hinweis', this.texte.hinweis); }
      // Er zeigt den Weg: erst vor ihr, dann hinueber, dann wartet er dort ein wenig
      const zy = t > 15 ? (t - 15) % 13 : -1, hin = zy < 0 ? 0 : weich(1.2, 4.6, zy) * (1 - weich(10.5, 12.6, zy));
      const vor = V.plus(k.auge, V.plus(V.mal(k.vorn ?? [0, 0, -1], 3.4), [Math.sin(t * 0.9) * 0.5, 0.62 + 0.22 * Math.sin(t * 1.4), 0])), da = [i.x + Math.cos(t * 1.6) * 0.55, 2.25 + 0.15 * Math.sin(t * 2.2), i.z + Math.sin(t * 1.6) * 0.55];
      f.fliege(V.misch(vor, da, hin), dt, 6, 3.4); f.haltung(k.auge, dt);
    }
    // Menschen: gehen, erstarren beim Finden, zerfallen dann von ihm weg nach aussen
    for (const p of this.leute) {
      if (suchen) { if (p.wegZiel) { p.steht += dt; if (p.weg >= 1 && p.steht > 5) this.starte(p, false); } else this.gehe(p, dt); }
      else if (!p.wegZiel && z > 1.0 + Math.hypot(p.x - i.x, p.z - i.z) * 0.085) { p.wegZiel = 1; this.staub(p, 22); if (this.schwarm.length < 80) this.schwarm.push({ p: [p.x, 1.1, p.z], v: [(Math.random() - 0.5) * 1.5, 1.2 + Math.random(), (Math.random() - 0.5) * 1.5], ph: Math.random() * 9, a: 0, gr: misch(0.13, 0.24, Math.random()), u: Math.random(), fw: [0, 1, 0] }); }
      p.weg = klemm(p.weg + (p.wegZiel ? 1 : -1) * dt / (p.wegZiel ? 1.25 : 1.1));
    }
    if (!suchen) {
      const dreh = this.phase === 'gefunden' ? weich(1.5, 3.1, z) : 1; i.h = misch(this.h0, this.h1, dreh); i.gehen = this.phase === 'gefunden' ? 0.30 * weich(1.4, 1.8, z) * (1 - weich(2.8, 3.2, z)) : 0; i.ph = z * 7;
      i.winken = this.phase === 'gefunden' ? weich(3.0, 3.6, z) * (1 - weich(5.0, 5.7, z)) : weich(0.5, 1.2, z) * (1 - weich(3.0, 3.8, z));
      const n = weich(0.25, 3.4, this.phase === 'gefunden' ? z : 9), hoch = asp < 0.8; const letzte = this.phase === 'geloest' ? weich(0, 3, z) : 0;
      const seit = [Math.cos(this.zuGier), 0, Math.sin(this.zuGier)], zurueck = letzte * 1.1;
      k.auge = [(this.platzK[0] - this.sicht[0] * zurueck) * n, misch(1.62, 1.40, n) + Math.sin(t * 0.8) * 0.01, (this.platzK[1] - this.sicht[1] * zurueck) * n];
      let d = Math.atan2(i.x - k.auge[0], -(i.z - k.auge[2])) - this.gier0; d = Math.atan2(Math.sin(d), Math.cos(d)); k.gier = this.gier0 + d * weich(0, 1.5, this.phase === 'gefunden' ? z : 9) + Math.sin(t * 0.3) * 0.012 + (hoch ? 0 : 0.17 * n * (1 - letzte));
      k.nick = misch(this.nick0, hoch ? misch(-0.245, 0.115, letzte) : misch(-0.10, 0.10, letzte), n);
      const s = i.h, sch = [i.x + Math.cos(s) * 0.17, 1.53, i.z - Math.sin(s) * 0.17], um = [i.x + seit[0] * Math.sin(t * 1.7) * 0.7 - Math.sin(this.zuGier) * 0.55, 1.75 + 0.2 * Math.sin(t * 2.3), i.z + seit[2] * Math.sin(t * 1.7) * 0.7 + Math.cos(this.zuGier) * 0.55];
      const sitzt = this.phase === 'geloest' && z > 1.2 && z < 60; f.fliege(sitzt ? sch : um, dt, sitzt ? 12 : 7, sitzt ? 5 : 3.2); f.haltung(k.auge, dt, sitzt && V.lang(V.minus(sch, f.p)) < 0.15 ? 1 : 0);
      if (this.phase === 'gefunden' && z > 4.6 && !this.gefragt) { this.gefragt = true; this.melde('frage'); }
      if (this.phase === 'geloest' && Math.random() < dt * 22) this.funken.neu([i.x + (Math.random() - 0.5) * 6, 4 + Math.random() * 1.5, i.z + (Math.random() - 0.5) * 6], [(Math.random() - 0.5) * 0.5, -0.5, (Math.random() - 0.5) * 0.4], [1.0, 0.2, 0.36], 5, 0.04, 0.05);
    }
    this.licht.uNebelD = suchen ? GLUT.uNebelD : misch(GLUT.uNebelD, 0.022, weich(1, 4, z)); this.uhr = suchen ? t * 0.9 : this.uhr; // die Uhr bleibt stehen, sobald sie ihn findet
    this.fuelle(t, dt);
  }
  fuelle(t, dt) {
    const n = ARTEN.map(() => 0), z = this.zeit, i = this.ihn;
    for (const p of this.leute) { if (p.weg >= 1) continue; this.puffer[p.typ].set([p.x, p.z, p.h, p.mass, p.ph, 1, p.weg, 0, ...p.ton, p.kopf], n[p.typ]++ * 12); }
    n.forEach((m, k) => this.formen[k].exemplare(this.puffer[k].subarray(0, m * 12), m));
    this.er.exemplare(new Float32Array([i.x, i.z, i.h, 1.03, i.ph || 0, i.gehen || 0, 0, i.winken, ...V.misch(farbe('#4a4152'), farbe('#e9dccd'), this.phase === 'suchen' ? 0 : weich(0.2, 2.6, this.phase === 'gefunden' ? z : 9)), this.phase === 'suchen' ? 0.22 * Math.sin(t * 0.6) : 0]), 1);
    const S = this.schar; S.leeren(); this.f.setze(S, this.phase === 'geloest' ? 0.13 : 0.185);
    if (this.schwarm) {
      // Aus den Menschen werden Schmetterlinge. Nach der Antwort bilden sie zwei Fuenftel der Acht.
      const k = this.kamera, da = this.phase === 'geloest' ? weich(0.3, 1.4, z) : 0, vorn = [Math.sin(this.zuGier), 0, -Math.cos(this.zuGier)], seit = [Math.cos(this.zuGier), 0, Math.sin(this.zuGier)], ab = 9, a = Math.min(ab * k.tan * this.buehne.asp * 0.84, 3.4);
      const m = V.plus([k.auge[0], 0, k.auge[2]], V.plus(V.mal(vorn, ab), [0, this.buehne.asp < 0.8 ? 5.3 : 4.5, 0]));
      this.schwarm.forEach((b, nr) => {
        b.a += dt; const u = TAU / 4 - (nr + 0.5) / this.schwarm.length * TAU * 0.4 + 0.02 * Math.sin(t + b.ph), q = acht(u), q2 = acht(u - 0.02), welt = q => V.plus(m, V.plus(V.mal(seit, q[0] * a), V.plus([0, q[1] * a, 0], V.mal(vorn, q[2] * a))));
        const ruhe = V.plus(welt(q), [Math.sin(t * 1.3 + b.ph) * 0.05, Math.cos(t * 1.6 + b.ph) * 0.05, 0]), w = b.ph + t * 0.35, frei = [i.x + Math.cos(w) * (3.2 + b.u * 4) , 2.4 + b.u * 3.6 + Math.sin(t * 0.8 + b.ph) * 0.5, i.z + Math.sin(w) * (3.2 + b.u * 4)];
        const ziel = V.misch(frei, ruhe, da), zug = misch(1.6, 5, da), br = misch(1.7, 4, da); for (let c = 0; c < 3; c++) { b.v[c] += (ziel[c] - b.p[c]) * zug * dt; b.v[c] *= Math.exp(-br * dt); b.p[c] += b.v[c] * dt; }
        const lauf = V.norm(V.misch(V.plus(b.v, [0, 0.01, 0]), V.minus(welt(q2), welt(q)), da)); b.fw = V.norm(V.misch(b.fw, lauf, 1 - Math.exp(-4 * dt)));
        S.setze(b.p, b.gr * klemm(b.a * 1.4), b.fw, V.norm(V.plus(V.norm(V.minus(k.auge, b.p)), [0.2 * Math.sin(b.ph), 0.4, 0])), 0.1 + 0.62 * (1 + Math.sin(t * 11 + b.ph * 3)), 1.15);
      });
    }
    S.fertig(); this.funken.update(dt || 0.001);
    this.schein = { uFalter: this.f.p, uFalterfarbe: V.mal(CYAN, this.phase === 'suchen' ? 0.55 : 0.8) };
  }
  vorher() {
    const gl = this.gl, k = this.kamera, m = V.plus([k.auge[0], 0, k.auge[2]], V.mal([k.vorn[0], 0, k.vorn[2]], 11)); this.schatten.beginne(SONNE, m, 21);
    const U = { uVP: this.schatten.vp, uZeit: this.t }; this.pFestS.an(U); this.platz.zeichne(); this.pM.schatten.an(U); this.formen.forEach(f => f.zeichne()); this.er.zeichne(); this.schatten.fertig();
  }
  zeichne(B, b) {
    const k = this.kamera, U = { ...this.licht, ...this.schein, uVP: b.vp, uAuge: k.auge, uZeit: this.t, uPunkt: b.punkt, uSchatten: this.schatten.bild, uSchattenVP: this.schatten.vp };
    B.himmel(k, U, false);
    const i = this.ihn, welle = this.phase === 'gefunden' ? this.zeit * 7 : 0;
    this.pBoden.an(U, { uLampen: LAMPEN.flatMap(l => [l[0], l[1], 0, 0]), uWelle: welle, uWelleOrt: [i.x, 0, i.z] }); this.boden.zeichne();
    this.pFest.an(U); this.platz.zeichne(); this.pSchild.an(U, { uText: this.text, uUhr: this.uhr || 0 }); this.tafel.zeichne();
    this.pM.licht.an(U, { uEigen: 0 }); this.formen.forEach(f => f.zeichne());
    this.pM.licht.an({ uEigen: this.phase === 'suchen' ? 0.10 : misch(0.10, 0.17, weich(0.2, 2.4, this.phase === 'gefunden' ? this.zeit : 9)), uKante: 1.7 }); this.er.zeichne();
    this.schar.zeichne(b); this.funken.zeichne(b);
  }
}
