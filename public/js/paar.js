// Raum 5: die beiden Figuren mit ihren Outfits. Haltung, Gehen, Sitzen, Frieren, die Jacke und der Arm um die Schulter.
import { TAU, klemm, misch, weich, naeher, V, farbe, Programm, Form, LICHT, SCHATTEN } from './kern.js';
import { mat, lage, punkt, dir, bogen, beuge } from './gelenk.js';
import { TREPPE, stufe, boden, bodenGlatt } from './teichufer.js';
import { TON, HAUT, STOFF, JEANS, STRICK, JACKE, bauKopf, bauHaarEr, bauHaarSie, bauTorsoEr, bauTorsoSie, bauSchuh, bauArmband, bauJacke } from './koerper.js';
const T = TREPPE.tief, P = V.plus, K = V.mal, mische = V.misch;
export const TEMPO = 1.5;

/* ───────────── Eine Figur ───────────── */
export class Mensch {
  constructor(er) {
    this.istEr = er; this.s = er ? 1 : 0.935; this.ton = er ? TON.er : TON.sie;
    this.mass = er ? { schulter: [0.186, 0.452], arm: [0.300, 0.275], hals: 0.560, bein: [0.445, 0.435] } : { schulter: [0.170, 0.430], arm: [0.288, 0.262], hals: 0.552, bein: [0.455, 0.440] };
  }
  stelle(x, z) { Object.assign(this, { x, z, h: 0, v: 0, ph: 0, sitz: 0, platz: null, ziel: null, kalt: 0, halt: 0, arm: 0, griff: 0, griffZiel: null, neig: 0, kg: 0, kn: 0, kr: 0, blick: null, lid: 0, mund: 0, zwinker: 1 + Math.random() * 3, rand: 0, gewaehlt: 0, wind: 0 }); }
  // Auf Stufe i an Stelle x setzen: erst davor stellen, dann hinsetzen
  setzeAuf(i, x) { this.platz = { i, x, z: -(i - 0.5) * T }; this.ziel = [x, this.platz.z]; }
  steheAuf() { this.platz = null; }
  get sitzt() { return !!this.platz && this.sitz > 0.97; }
  bewege(dt) {
    const aufstehen = this.sitz > 0 && !this.platz; if (aufstehen) { this.sitz = Math.max(0, this.sitz - dt * 1.7); if (this.sitz > 0.15) return; }
    let soll = 0, hs = 0; if (this.ziel) { const dx = this.ziel[0] - this.x, dz = this.ziel[1] - this.z, d = Math.hypot(dx, dz); if (d > 0.012) { soll = Math.min(this.tempo || TEMPO, d * 5 + 0.05); const s = Math.min(d, this.v * dt) / d; this.x += dx * s; this.z += dz * s; if (d > 0.10) hs = Math.atan2(-dx, dz); this.nah = false; } else this.nah = true; }
    this.v = naeher(this.v, soll, soll > this.v ? 7 : 12, dt); this.h += bogen(hs - this.h) * (1 - Math.exp(-(this.v > 0.2 ? 7 : 5) * dt)); this.ph += this.v * dt * Math.PI / 0.46; if (this.platz && this.nah && Math.abs(bogen(this.h)) < 0.35) this.sitz = Math.min(1, this.sitz + dt * 1.05);
  }
  // Alle Gelenke fuer diesen Moment ausrechnen. p: die andere Figur, G: Sammler fuer Haende und Hals
  haltung(t, dt, p, G) {
    const s = this.s, B = this.mass, u = this.sitz * this.sitz * (3 - 2 * this.sitz), q = p.x >= this.x ? 1 : -1, er = this.istEr, vk = klemm(this.v / 1.1), y0 = this.y0 = naeher(this.y0 ?? bodenGlatt(this.z), bodenGlatt(this.z), 14, dt), zit = this.kalt * (1 - 0.8 * this.halt), jit = k => zit * 0.0030 * Math.sin(t * 47 + k * 5) * (0.6 + 0.4 * Math.sin(t * 3.1 + k)), atem = Math.sin(t * (er ? 1.5 : 1.7));
    const vor = [-Math.sin(this.h), 0, Math.cos(this.h)], bob = 0.018 * Math.cos(this.ph * 2) * vk; let hu = [this.x, y0 + 0.935 * s + bob - 0.02 * vk, this.z]; const i = this.platz?.i ?? this.letzt?.i, sx = this.platz?.x ?? this.letzt?.x; if (this.platz) this.letzt = this.platz;
    if (u > 0) hu = [misch(hu[0], sx, u), misch(hu[1], stufe(i) + 0.112 * s, u ** 1.15), misch(hu[2], -(i + 0.42) * T, weich(0, 0.85, u))]; hu = P(hu, [jit(1), jit(2) * 0.6, 0]);
    const nick = misch(0.03 + 0.05 * vk, er ? 0.17 : 0.13, u) + 0.42 * Math.sin(u * Math.PI) + 0.10 * this.kalt * (1 - this.halt * 0.6) + 0.004 * atem, roll = -q * this.neig + 0.03 * Math.sin(this.ph) * vk, m = this.rumpfM = lage(hu, this.h, nick, roll, s), tp = (a, b, c) => punkt(m, [a, b, c]), td = (a, b, c) => V.norm(dir(m, [a, b, c]));
    // Kopf: schaut dahin, wo er hinschauen soll
    const hals = tp(0, B.hals, 0.004); let kg = 0, kn = misch(0.02, 0.02, u) + 0.20 * this.kalt * (1 - this.halt); if (this.blick) { const r = V.minus(this.blick, P(hals, [0, 0.14, 0])); kg = klemm(bogen(Math.atan2(-r[0], r[2]) - this.h), -1.15, 1.15); kn += klemm(-Math.atan2(r[1], Math.hypot(r[0], r[2])), -0.45, 0.5); }
    this.kg = naeher(this.kg, kg, 3.2, dt); this.kn = naeher(this.kn, kn, 3.2, dt); this.kr = naeher(this.kr, -q * this.neig * (er ? 1.1 : 2.0), 2.5, dt); const kr = this.kr + jit(3) * 5, kh = this.h + this.kg * 0.92, ks = s * 1.10, L = lage([0, 0, 0], kh, this.kn, kr, 1), kopf = P(hals, dir(L, [0, 0.138 * s, 0.022 * s])); this.kopfM = lage(kopf, kh, this.kn, kr, ks); this.kopfP = kopf; this.brust = tp(0, 0.28, 0.10);
    this.haarM = lage(P(hals, dir(m, [0, 0.138, 0.022 - 0.02 * this.kalt])), this.h + this.kg * 0.30, nick * 0.5, roll * 0.6, ks); // hier haengen die Haarspitzen
    this.zwinker -= dt; if (this.zwinker < -0.16) this.zwinker = 1.6 + Math.random() * 3.6; const z = this.zwinker < 0 ? 1 - Math.abs(this.zwinker + 0.08) / 0.08 : 0; this.lidJetzt = Math.max(misch(er ? 0.24 : 0.06, 0.34, this.kalt * 0.8), this.lid, z);
    G.glied(tp(0, B.hals - 0.10, -0.012), P(kopf, dir(L, [0, -0.070 * s, -0.022 * s])), (er ? 0.060 : 0.046) * s, (er ? 0.055 : 0.043) * s, V.mal(this.ton, 0.86), HAUT);
    // Beine
    this.beine = []; const knie = []; for (const w of [-1, 1]) {
      const a = this.ph + (w > 0 ? Math.PI : 0), f = -Math.cos(a) * 0.23 * vk, heb = Math.max(0, Math.sin(a)) * 0.12 * vk, qx = [Math.cos(this.h), 0, Math.sin(this.h)], fx = this.x + qx[0] * w * 0.105 * s + vor[0] * f, fz = this.z + qx[2] * w * 0.105 * s + vor[2] * f; let fuss = [fx, boden(fz) + heb, fz], dreh = this.h - w * 0.14; const fk = `fy${w}`; this[fk] = naeher(this[fk] ?? fuss[1], fuss[1], 22, dt); fuss[1] = Math.max(this[fk], boden(fz));
      if (u > 0) { const k = weich(w > 0 ? 0 : 0.18, w > 0 ? 0.62 : 0.80, this.sitz), breit = er ? 0.150 : 0.085, sf = [sx + w * breit + (er ? 0 : -q * 0.02), stufe(i - 2), -(i - 1) * T + 0.115 + (w === q ? 0.02 : -0.015)]; fuss = P(mische(fuss, sf, k), [0, 0.06 * Math.sin(k * Math.PI), 0]); }
      const kn = P(fuss, [0, 0.088 * s, 0]), hg = tp(w * 0.094, -0.035, 0.0), b = beuge(hg, kn, B.bein[0] * s, B.bein[1] * s, [vor[0] + w * qx[0] * 0.18 * (er ? 1 : 0.2), 0.35 + u * 0.5, vor[2]]); knie.push(b);
      this.beine.push({ A: hg, B: b, C: P(kn, [0, -0.050 * s, -0.012]), fuss: lage(kn, dreh, 0.7 * Math.max(0, Math.sin(a - 0.6)) * vk * 0.7, 0, s) }); }
    // Arme und Haende
    this.arme = []; const mitteKnie = mische(knie[0], knie[1], 0.5);
    for (const w of [-1, 1]) {
      const sch = tp(w * B.schulter[0], B.schulter[1], 0), sw = -Math.sin(this.ph + (w > 0 ? Math.PI : 0) + 1.57) * 0.20 * vk; let ziel = tp(w * 0.258, -0.075 + Math.abs(sw) * 0.25, 0.045 + sw), pol = td(w * 0.35, -0.2, -1), fd = td(w * -0.06, -1, 0.22 + sw), hn = td(-w, 0, 0.1);
      const zu = (k, z, p2, f2, n2) => { if (k <= 0) return; ziel = mische(ziel, z, k); pol = mische(pol, p2, k); fd = mische(fd, f2, k); hn = mische(hn, n2, k); }, kn = knie[w > 0 ? 1 : 0];
      zu(u, er ? P(mische(tp(w * 0.094, -0.035, 0), kn, 0.90), [-w * 0.012, 0.118, 0.0]) : P(mitteKnie, [w * 0.052, 0.100 + (w > 0 ? 0.018 : 0), -0.075]), td(w * 0.8, -0.25, -0.5), er ? [-w * 0.25, -0.50, 1] : [-w * 0.75, -0.20, 0.8], er ? [0, -1, -0.35] : [0, -1, 0]);
      const o = w > 0 ? 0 : 0.055; zu(this.kalt * (1 - this.halt), tp(-w * 0.105, 0.225 + o, 0.215 - o * 0.35), td(w * 0.55, -1, 0.05), td(-w, 0.25, -0.35), td(0, 0, -1)); if (w !== q) zu(this.halt, tp(w * 0.100, 0.285, 0.225), td(w * 0.55, -1, 0.0), td(-w * 0.80, 0.75, 0.05), td(0, 0.1, -1)); // eine Hand haelt die Jacke zu, die andere liegt im Schoss
      if (w === q && er) { if (this.griff > 0 && this.griffZiel) zu(this.griff, this.griffZiel, td(w * 0.3, -0.7, -0.6), V.norm(V.minus(this.griffZiel, sch)), td(0, -0.4, -1)); if (this.arm > 0) { const a = this.arm, pm = p.rumpfM || m, hoch = 0.12 * Math.sin(a * Math.PI); zu(a, P(punkt(pm, [q * 0.232, 0.548, -0.045]), [0, hoch, -hoch * 0.6]), [0, 0.25, -1], V.norm(dir(pm, [q * 0.55, -0.50, 0.66])), V.norm(dir(pm, [-q * 0.55, -0.85, -0.2]))); } }
      const l1 = B.arm[0] * s, l2 = B.arm[1] * s, weit = V.minus(ziel, sch), d = V.lang(weit); if (d > (l1 + l2) * 0.995) ziel = P(sch, K(weit, (l1 + l2) * 0.995 / d)); const e = beuge(sch, ziel, l1, l2, pol); fd = V.norm(fd); hn = V.norm(V.minus(hn, K(fd, V.punkt(hn, fd)))); const ua = V.norm(V.minus(ziel, e));
      this.arme.push({ A: tp(w * (B.schulter[0] - 0.052), B.schulter[1] + 0.006, -0.004), B: e, C: er ? P(ziel, K(ua, -0.006)) : mische(e, ziel, 0.80), hand: ziel, ua, hn }); if (!er) G.glied(mische(e, ziel, 0.5), ziel, 0.034 * s, 0.0245 * s, this.ton, HAUT); G.hand(ziel, fd, hn, w, er ? 0.93 : 0.82, this.ton, misch(misch(0.30, 0.42, u), 0.62, Math.max(w !== q ? 1.3 * this.halt : 0, 0.4 * this.kalt)) * (w === q ? 1 - 0.35 * this.arm : 1)); }
    const l = this.arme[0]; const y = l.ua, zz = V.norm(V.plus(K(l.hn, -1), [0, 0, 0.6])), x = V.norm(V.kreuz(y, zz)); this.bandM = mat(x, y, V.kreuz(x, y), P(l.hand, K(y, -0.018)), 0.94);
  }
}

/* ───────────── Zeichenprogramme ───────────── */
const AUS = `out vec3 vP,vN,vL,vF; out float vA; out vec2 vQ;`, FEST = `layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec4 aFarbe; layout(location=3) in vec2 aU; uniform mat4 uVP,uM,uM2; uniform float uWeit,uFlach,uWehe,uZeit; ${AUS}
  void main(){ vec3 p=aPos,n=aNor; p.x*=1.+uWeit*smoothstep(.50,.10,p.y); p.z*=uFlach; vL=aPos; vF=aFarbe.rgb; vA=aFarbe.a; vQ=vec2(atan(aPos.x,aPos.z)*.17,aPos.y);
    if(vA>6.5&&vA<8.5) p+=n*uWehe*.022*sin(uZeit*5.+p.y*17.+p.x*11.)*smoothstep(.45,-.1,p.y); vec3 q=(uM*vec4(p,1.)).xyz; vN=mat3(uM)*n; if(aU.y>0.){ vec3 r=(uM2*vec4(p,1.)).xyz; float w=aU.y*uWehe; r+=vec3(.052*sin(uZeit*3.1+p.y*9.+p.x*7.)+.030*sin(uZeit*7.3+p.y*21.+p.z*15.)-.050,.014*sin(uZeit*4.7+p.x*30.),-.030+.026*sin(uZeit*3.7+p.x*19.))*w; q=mix(q,r,aU.y); } vP=q; gl_Position=uVP*vec4(q,1.); }`;
// Ein weiches Rohr entlang dreier Gelenke, mit Falten an der Beuge und am Saum
const ROHR = `layout(location=0) in vec2 a; uniform mat4 uVP; uniform vec3 uA,uB,uC,uQuer; uniform float uR[8]; uniform float uFalte,uPlatt,uSaat,uMat,uSaum; uniform vec3 uTon,uTon2; ${AUS}
  float l1,l2; vec3 mitte(float t){ float s=t*(l1+l2),k=.36*min(l1,l2); vec3 d1=(uB-uA)/l1,d2=(uC-uB)/l2; if(s<l1-k) return uA+d1*s; if(s>l1+k) return uB+d2*(s-l1); float u=(s-l1+k)/(2.*k); return mix(mix(uB-d1*k,uB,u),mix(uB,uB+d2*k,u),u); }
  vec3 ort(float t, vec2 c){ vec3 m=mitte(t),T=normalize(mitte(min(t+.012,1.))-mitte(max(t-.012,0.))),u=normalize(uQuer-T*dot(uQuer,T)),v=cross(T,u); float x=t*7.; int i=int(min(x,6.)); float f=x-float(i); float r=mix(uR[i],uR[i+1],f*f*(3.-2.*f));
    float kn=l1/(l1+l2), g=exp(-pow((t-kn)/.13,2.)), e=smoothstep(.70,.90,t)*(1.-smoothstep(uSaum-.03,uSaum,t)), w=sin(t*62.+c.x*2.3+uSaat+sin(c.y*2.+uSaat))*.6+sin(t*37.-c.y*2.6+uSaat*2.7)*.4; r*=1.+uFalte*(.10*g+.10*e+.025)*w; r*=sqrt(clamp(t*22.+.12,0.,1.)); if(t>uSaum) r*=.93; return m+(u*c.x+v*c.y*uPlatt)*r; }
  void main(){ l1=distance(uA,uB); l2=distance(uB,uC); float t=a.x; vec2 c=vec2(cos(a.y),sin(a.y)); vec3 p=ort(t,c),h=ort(min(t+.006,1.),c),i=ort(max(t-.006,0.),c),s=ort(t,normalize(c+.12*vec2(-c.y,c.x))); vec3 n=normalize(cross(s-p,h-i)); if(dot(n,p-mitte(t))<0.) n=-n; vP=p; vN=n; vQ=vec2(a.y*.075,t*(l1+l2)); vL=vec3(vQ,uSaat*.1); bool b=t>uSaum; vF=b?uTon2:uTon; vA=b&&(uMat==5.||uMat==7.||uMat==2.)?(uMat==7.?8.:6.):uMat; gl_Position=uVP*vec4(p,1.); }`;
const GLIED = `layout(location=0) in vec4 a; layout(location=4) in vec4 iA; layout(location=5) in vec4 iB; layout(location=6) in vec4 iF; uniform mat4 uVP; ${AUS} void main(){ vec3 d=normalize(iB.xyz-iA.xyz),u=normalize(cross(abs(d.y)<.95?vec3(0.,1.,0.):vec3(1.,0.,0.),d)),w=cross(d,u),n=u*a.x+w*a.y+d*a.z; vP=mix(iA.xyz,iB.xyz,a.w)+n*mix(iA.w,iB.w,a.w); vN=n; vL=vP; vQ=vec2(0.); vF=iF.rgb; vA=iF.w; gl_Position=uVP*vec4(vP,1.); }`;
const FARBE = LICHT + SCHATTEN + `in vec3 vP,vN,vL,vF; in float vA; in vec2 vQ; out vec4 o; uniform float uUnter,uEigen,uGriff,uLid,uMund,uWer,uKalt; uniform vec2 uBlick; uniform vec3 uRand;
  vec3 beule(vec3 N,float h){ vec3 x=dFdx(vP),y=dFdy(vP); float hx=dFdx(h),hy=dFdy(h); vec3 r1=cross(y,N),r2=cross(N,x); float d=dot(x,r1); vec3 g=sign(d)*(hx*r1+hy*r2); return normalize(abs(d)*N-g+1e-12); }
  float strecke(vec2 p,vec2 a,vec2 b,float r0,float r1){ vec2 v=b-a; float t=clamp(dot(p-a,v)/dot(v,v),0.,1.); return length(p-a-v*t)-mix(r0,r1,t); }
  float zopf(vec2 u){ float x=u.x/.052, f=fract(x)-.5, w=u.y*3.14159/.040, a=.17*sin(w), k=.5+.5*cos(w); float h=max(smoothstep(.17,.0,abs(f-a))*(.72+.28*k),smoothstep(.17,.0,abs(f+a))*(1.-.28*k)); h=max(h,.75*smoothstep(.075,.0,abs(abs(f)-.41))); return h; }
  // Das Gesicht, gemalt in Millimetern um die Kopfmitte
  vec3 gesicht(out float nass){
    vec3 L=vL*1000.; vec2 p=L.xy,q=vec2(abs(p.x),p.y); float s=p.x<0.?-1.:1.,w=uWer,aa=clamp(length(fwidth(p))*.7,.2,4.),v=smoothstep(8.,34.,L.z); vec3 c=vF; nass=0.; vec2 r=(q-vec2(46.,-25.))/vec2(17.,12.); c=mix(c,c*vec3(1.12,.62,.54),exp(-dot(r,r))*v*(mix(.12,.42,w)+.4*uKalt)); r=vec2(p.x/11.,(p.y+37.)/10.); c=mix(c,c*vec3(1.1,.66,.60),exp(-dot(r,r))*v*(.10+.45*uKalt*w));
    r=(q-vec2(30.,4.))/vec2(22.,13.); c*=1.-.24*exp(-dot(r,r))*v; r=vec2(q.x/20.,(p.y+82.)/4.); c*=1.-.22*exp(-dot(r,r))*v;
    vec2 e=q-vec2(31.5,2.); e.y-=e.x*mix(.05,.13,w); float b=mix(16.,17.5,w),k=max(1.-e.x*e.x/(b*b),0.),kk=pow(k,.62),voll=mix(7.2,9.6,w),ob=mix(voll,-4.6,uLid)*kk,hu=-mix(5.,5.6,w)*pow(k,.9),inn=step(.0001,k)*v;
    float offen=smoothstep(-aa,aa,min(ob-e.y,e.y-hu))*inn; vec2 ir=vec2(q.x-31.5-uBlick.x*s-.8*(1.-abs(uBlick.x)*.1),q.y-2.6-uBlick.y); float R=mix(7.4,8.3,w),d=length(ir); vec3 au=vec3(.80,.79,.78)*mix(.45,1.,smoothstep(0.,6.5,ob-e.y)); au=mix(au,mix(vec3(.15,.062,.026),vec3(.022,.010,.007),smoothstep(3.5,R,d)),smoothstep(R+aa,R-aa,d)); au=mix(au,vec3(.004),smoothstep(3.6+aa,3.6-aa,d)); r=vec2(p.x-s*31.5-uBlick.x-2.6,q.y-5.4-uBlick.y); float hl=smoothstep(2.1+aa,2.1-aa,length(r)); au=mix(au,vec3(1.25),hl); c=mix(c,au,offen); nass=max(nass,offen);
    float th=mix(1.2,1.8,w)*(.65+.5*smoothstep(-b,b,e.x)); float li=smoothstep(th+aa,th-aa,abs(e.y-ob-th*.4))*inn; if(w>.5){ float zu=mix(1.,-.4,uLid); li=max(li,smoothstep(aa,-aa,strecke(e,vec2(b*.80,4.6*zu),vec2(b*1.42,9.2*zu),2.,.25))*v); li=max(li,smoothstep(aa,-aa,strecke(e,vec2(b*.62,7.*zu),vec2(b*1.06,13.*zu),1.3,.2))*v); } c=mix(c,vec3(.010,.006,.008),li);
    c=mix(c,c*.52,smoothstep(.8+aa,.6-aa*.5,abs(e.y-voll*kk*1.05-4.))*inn*smoothstep(0.,.4,k)*.8); c=mix(c,c*.6,smoothstep(.7+aa,.5-aa*.5,abs(e.y-hu))*inn*.6);
    float bt=clamp((q.x-mix(11.,14.,w))/40.,0.,1.),by=mix(19.5+6.*sin(bt*2.3),20.5+8.*sin(bt*2.35),w),bd=mix(mix(3.9,1.4,bt*bt),mix(2.5,.7,bt),w); c=mix(c,vec3(.014,.010,.012),smoothstep(bd+aa,bd-aa,length(vec2(q.x-(mix(11.,14.,w)+40.*bt),q.y-by)))*v*(.86+.14*rausch(p*vec2(1.6,.6))));
    r=(q-vec2(6.8,-46.))/vec2(3.4,1.9); c=mix(c,c*.25,exp(-dot(r,r))*.8*v); r=vec2((p.x-s*0.-9.)/3.,(p.y+26.)/16.);
    float bart=0.; if(w<.5){ float n=rausch(p*.8)*3.4-1.7, yb=mix(-54.,8.,smoothstep(26.,76.,q.x)); bart=smoothstep(2.6,-2.6,p.y-yb+n)*smoothstep(-26.,-12.,L.z)*(1.-smoothstep(40.,0.,L.z)*smoothstep(-92.,-106.,p.y)); float m=length(vec2(q.x/26.,(p.y+70.)/(p.y>-70.?10.:10.5))); bart*=smoothstep(.92,1.06,m); r=(q-vec2(15.5,-86.))/vec2(6.,4.); bart*=1.-.20*exp(-dot(r,r)); r=vec2(p.x/3.,(p.y+53.)/3.); bart*=1.-.35*exp(-dot(r,r));
      float bs=rausch(vec2(p.x*1.5+p.y*.3,p.y*.45)); c=mix(c,vec3(.018,.014,.016)*(.7+.9*bs),bart*(.90+.08*bs)); float hn=smoothstep(-28.,-66.,L.z),hs=smoothstep(mix(-12.,-58.,hn),mix(27.,0.,hn),p.y+rausch(p*.6+L.z*.4)*3.)*smoothstep(40.,24.,L.z-max(p.y-34.,0.)*.25); hs=max(hs,.86*smoothstep(33.,20.,L.z)*smoothstep(-16.,0.,L.z)*smoothstep(-30.,-6.,p.y)); float hw=atan(q.x/81.,L.z/(L.z>0.?90.:102.)),hl=mix(74.,38.,smoothstep(.52,1.18,hw))-24.*smoothstep(1.9,2.7,hw); hs=max(hs,smoothstep(hl-5.,hl-1.5,p.y+(rausch(p*1.1)-.5)*3.)); c=mix(c,vec3(.0095,.0080,.0100)*(.75+.6*bs),hs*.994); }
    float yl=mix(-69.,-66.,w)+uMund*(q.x*q.x*.0150-1.6),B=mix(21.5,22.5,w)+uMund*2.5,km=max(1.-q.x*q.x/(B*B),0.),lo=yl+mix(4.8,7.2,w)*pow(km,.85)*(1.-.24*exp(-q.x*q.x/12.)),lu=yl-mix(6.,9.2,w)*pow(km,.72); float lip=smoothstep(-aa,aa,min(lo-p.y,p.y-lu))*step(.0001,km)*v; c=mix(c,mix(vF*vec3(.72,.44,.42),vec3(.50,.135,.095),w*.9)*(p.y>yl?.80:1.08),lip*mix(.85,.95,w)); nass=max(nass,lip*w*.45); c=mix(c,vec3(.055,.015,.014),smoothstep(1.+aa,.8-aa*.5,abs(p.y-yl))*smoothstep(B+2.,B-1.,q.x)*v*.9); return c; }
  void main(){ if(vP.y<uUnter) discard; vec3 N=normalize(vN),W=normalize(uAuge-vP); if(dot(N,W)<0.) N=-N; int m=int(vA+.5); vec3 a=vF; float sp=0.,ho=20.,fl=0.; vec3 sf=vec3(1.); float fern=length(fwidth(vQ));
    if(m==0){ sp=.10; ho=18.; } else if(m==1){ float nass; a=gesicht(nass); sp=.09+.75*nass; ho=mix(18.,70.,nass); }
    else if(m==2){ a*=.82+.32*rausch(vL.xy*vec2(900.,900.)); a*=1.-.22*smoothstep(.45,.75,rausch3(vL*vec3(16.,9.,16.))); fl=.35; }
    else if(m==3){ float tw=.5+.5*sin((vQ.x+vQ.y)*2600.); a*=(.84+.22*tw*exp(-fern*900.))*(.80+.36*rausch3(vL*vec3(24.,11.,24.)+vP*2.)); fl=.18; }
    else if(m==5){ float k=exp(-fern*55.),h=zopf(vQ); N=normalize(mix(N,beule(N,h*.0042),k)); a*=mix(.92,mix(.50,1.08,smoothstep(.05,.75,h)),.35+.65*k); a*=.90+.14*rausch(vQ*vec2(700.,500.)); fl=.45; }
    else if(m==6||m==8){ float k=exp(-fern*150.),h=.5+.5*cos(vQ.x*620.); N=normalize(mix(N,beule(N,h*.0020),k)); a*=mix(.85,mix(.55,1.06,h),k); fl=.30; }
    else if(m==7){ float g1=rausch3(vL*vec3(9.,6.,9.)),g2=rausch3(vL*vec3(23.,13.,23.)+3.); N=normalize(beule(N,(g1*.022+g2*.009))); a*=.78+.36*g1; sp=.42; ho=20.; sf=vec3(.75,1.,.78); fl=.20; }
    else if(m==10){ sp=.16; ho=30.; } else if(m==11||m==12){ if(m==12&&uWer<.5) a=vec3(.0095,.0080,.0100)*1.05; float st=m==12?(uWer>.5?rausch(vec2(atan(vL.x,vL.y)*34.,vL.z*22.)):rausch3(vL*vec3(620.,260.,620.))):.5; a*=.7+.6*st; N=normalize(N+vec3(0.,(st-.5)*.7,0.)); sp=mix(m==12?.10:.26,.20,uWer); ho=16.; sf=mix(vec3(.55,.60,.75),vec3(1.,.74,.58),uWer); fl=.10; }
    float s=sichtbar(vP+N*.014), nw=max(dot(N,W),0.); vec3 R=reflect(-W,N),c; vec3 F=uFalter-vP; float fd=dot(F,F); F/=sqrt(fd);
    if(m==9){ vec3 h=himmel(normalize(vec3(R.x,abs(R.y)+.1,R.z)),false); c=a*(h*.9+.05)+a*uSonnenfarbe*pow(max(dot(R,uSonne),0.),24.)*.8+a*uFalterfarbe*(.10+1.6*pow(max(dot(R,F),0.),18.))/(.25+fd); }
    else { c=beleuchte(a,N,vP,s); c+=a*uEigen*(.45+.55*nw)*(uMitte*1.3+uUnten*.30); c+=sf*sp*(uSonnenfarbe*pow(max(dot(R,uSonne),0.),ho)*.40*s+uFalterfarbe*pow(max(dot(R,F),0.),ho)*.55/(.25+fd)+uMitte*pow(1.-nw,3.)*.35); c+=a*fl*pow(1.-nw,2.)*(uMitte*.9+uFalterfarbe*.25/(.25+fd)); }
    float ra=pow(1.-nw,3.)*(m==11?.45:1.); c+=uRand*ra*(.45+.55*max(N.y*.5+.5,0.)); c+=vec3(.35,1.05,1.25)*uGriff*(pow(1.-nw,2.6)*.8+.02); o=vec4(dunst(c,vP),1.); }`;

const R = { // Weitenverlauf von oben nach unten
  shirt: [0.066, 0.071, 0.069, 0.066, 0.063, 0.061, 0.059, 0.057], arm: [0.048, 0.052, 0.050, 0.043, 0.042, 0.041, 0.033, 0.026], strick: [0.074, 0.080, 0.074, 0.070, 0.070, 0.074, 0.070, 0.044], jacke: [0.080, 0.088, 0.080, 0.074, 0.073, 0.074, 0.069, 0.047], hose: [0.098, 0.106, 0.098, 0.086, 0.082, 0.084, 0.090, 0.095], rost: [0.096, 0.104, 0.094, 0.082, 0.080, 0.090, 0.099, 0.106] };
export class Paar {
  constructor(gl) {
    this.gl = gl; this.er = new Mensch(true); this.sie = new Mensch(false); this.er.kopf = bauKopf(gl, true); this.sie.kopf = bauKopf(gl, false); this.er.haar = bauHaarEr(gl); this.sie.haar = bauHaarSie(gl); this.er.rumpf = bauTorsoEr(gl); this.sie.rumpf = bauTorsoSie(gl); this.schuh = bauSchuh(gl); this.band = bauArmband(gl); this.jacke = bauJacke(gl);
    const seg = 16, N = 36, v = [], d = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= seg; j++) { v.push(i / N, j / seg * TAU); if (i && j) { const a = i * (seg + 1) + j; d.push(a - seg - 2, a - 1, a - seg - 1, a - seg - 1, a - 1, a); } } this.rohr = new Form(gl, v, [[0, 2]], d);
    const Q = [], e = [], sg = 12; for (const [t, von, bis] of [[0, 1, 0], [1, 0, 1]]) for (let i = 0; i <= 3; i++) { const w = misch(von, bis, i / 3) * TAU / 4; Q.push([(t ? 1 : -1) * Math.sin(w), Math.cos(w), t]); } const gv = Q.flatMap(([ab, r, t]) => Array.from({ length: sg }, (_, j) => { const w = j / sg * TAU; return [Math.cos(w) * r, Math.sin(w) * r, ab, t]; }).flat()); for (let i = 0; i < Q.length - 1; i++) for (let j = 0; j < sg; j++) { const a = i * sg + j, b = i * sg + (j + 1) % sg; e.push(a, a + sg, b, b, a + sg, b + sg); }
    this.glied = new Form(gl, gv, [[0, 4]], e, [[4, 4], [5, 4], [6, 4]]); this.daten = new Float32Array(90 * 12); this.n = 0;
    const L = `in vec3 vP; void main(){}`; this.pFest = new Programm(gl, 'figur', FEST, FARBE); this.pRohr = new Programm(gl, 'figurrohr', ROHR, FARBE); this.pGlied = new Programm(gl, 'figurglied', GLIED, FARBE); this.pFestS = new Programm(gl, 'figurS', FEST, L); this.pRohrS = new Programm(gl, 'figurrohrS', ROHR, L); this.pGliedS = new Programm(gl, 'figurgliedS', GLIED, L); this.neu();
  }
  neu() { this.er.stelle(-0.78, -2.75); this.sie.stelle(0.80, -2.70); this.j = { wo: 'er', von: 'er', k: 1, dauer: 1, P: [0, 2, 0], v: [0, 0, 0], ziel: [0, 2, 0] }; this.stuecke = {}; }
  /* Haende: Handteller, vier Finger, Daumen */
  gliedNeu(a, b, r0, r1, f, m) { this.daten.set([...a, r0, ...b, r1, ...f, m], this.n++ * 12); }
  hand(o, y, n, w, s, f, krumm) { // y: Fingerrichtung, n: Handflaeche, w: linke (+1) oder rechte Hand
    const x = K(V.kreuz(y, n), w), H = (a, b, c) => P(o, P(K(x, a * s), P(K(y, b * s), K(n, c * s)))), g = (a, b, r0, r1) => this.gliedNeu(a, b, r0 * s, r1 * s, f, HAUT); g(H(-0.012, 0.004, 0), H(-0.020, 0.072, 0), 0.021, 0.0165); g(H(0.012, 0.004, 0), H(0.019, 0.070, 0), 0.021, 0.0165); g(H(0, 0.02, 0), H(0, 0.066, 0), 0.020, 0.0165);
    for (let i = 0; i < 4; i++) { const a = -0.029 + i * 0.0192, l = [0.90, 1, 0.94, 0.74][i], k = krumm * (1 + 0.12 * i), c = Math.cos(k), t = Math.sin(k), c2 = Math.cos(k * 2.3), t2 = Math.sin(k * 2.3), A = [a, 0.080 - 0.004 * Math.abs(i - 1), 0], B = [a * 1.04, A[1] + 0.040 * l * c, 0.040 * l * t], C = [a * 1.02, B[1] + 0.036 * l * c2, B[2] + 0.036 * l * t2]; g(H(...A), H(...B), 0.0098, 0.0088); g(H(...B), H(...C), 0.0088, 0.0072); }
    g(H(-0.022, 0.018, 0.006), H(-0.046, 0.050, 0.016), 0.0125, 0.0105); g(H(-0.046, 0.050, 0.016), H(-0.047, 0.080, 0.022 + 0.012 * krumm), 0.0100, 0.0078);
  }
  /* Wo die Jacke gerade ist: an ihm, am Finger oder um ihre Schultern */
  wirf(wohin, dauer) { const j = this.j; j.von = j.k >= 1 ? j.wo : j.von === wohin ? j.wo : j.von; if (j.k < 1 && j.von !== wohin) j.von = j.wo; j.wo = wohin; j.k = 0; j.dauer = dauer; if (wohin === 'hand') { j.P = punkt(this.er.rumpfM, [0, 0.52, 0.05]); j.v = [0, 0, 0]; } }
  jackenlage(wo, t) {
    if (wo === 'er') { const m = this.er.rumpfM; return { m, weit: 0, flach: 1, platt: 1, arme: this.er.arme.map(a => [a.A, a.B, a.C]) }; }
    if (wo === 'sie') { const f = this.sie, m0 = f.rumpfM, y = [m0[4], m0[5], m0[6]], x = [m0[0], m0[1], m0[2]], z = [m0[8], m0[9], m0[10]], s = 1.05, m = mat(x, y, z, punkt(m0, [0, 0.022, 0.004]), s); return { m, weit: 0.20, flach: 1.10, platt: 0.66, arme: [-1, 1].map(w => { const eng = w === (this.er.x >= f.x ? 1 : -1) ? this.er.arm : 0; return [punkt(m, [w * 0.150, 0.446, 0.004]), punkt(m, [w * misch(0.292, 0.205, eng), 0.180, misch(0.050, 0.075, eng)]), punkt(m, [w * misch(0.298, 0.165, eng), -0.085 + 0.02 * eng, misch(0.120, 0.165, eng)])]; }) }; }
    const j = this.j, h = 0.10 * Math.sin(t * 1.3) - klemm(j.v[0] * 0.10, -0.5, 0.5), roll = klemm(j.v[0] * 0.16, -0.7, 0.7), m = lage(j.P, h, klemm(j.v[1] * 0.05, -0.3, 0.3), roll, 0.96), o = P(j.P, dir(m, [0, -0.52, 0])), m2 = new Float32Array(m); m2.set(o, 12); const sw = w => [klemm(-j.v[0] * 0.05, -0.12, 0.12) + 0.010 * Math.sin(t * 3 + w), 0, 0.012 * Math.sin(t * 2.3 + w * 2)];
    return { m: m2, weit: 0, flach: 0.62, platt: 0.72, arme: [-1, 1].map(w => { const A = punkt(m2, [w * 0.140, 0.450, 0]), B = P(P(A, dir(m2, [w * 0.125, -0.270, 0.01])), sw(w)); return [A, B, P(P(B, dir(m2, [w * 0.010, -0.255, 0.015])), K(sw(w), 1.8))]; }) };
  }
  jackeUpdate(dt, t) {
    const j = this.j; j.k = Math.min(1, j.k + dt / j.dauer); for (let k = 0; k < 3; k++) { j.v[k] += (j.ziel[k] - j.P[k]) * 95 * dt; j.v[k] *= Math.exp(-13 * dt); j.P[k] += j.v[k] * dt; }
    const b = this.jackenlage(j.wo, t); if (j.k >= 1) { this.J = b; return; } const a = this.jackenlage(j.von, t), u = weich(0, 1, j.k), auf = Math.sin(u * Math.PI) * (j.wo === 'hand' ? 0.10 : 0.26), ab = [0, auf, -auf * 0.55], ax = i => mische([a.m[i], a.m[i + 1], a.m[i + 2]], [b.m[i], b.m[i + 1], b.m[i + 2]], u);
    this.J = { m: mat(ax(0), ax(4), ax(8), P(mische([a.m[12], a.m[13], a.m[14]], [b.m[12], b.m[13], b.m[14]], u), ab)), weit: misch(a.weit, b.weit, u), flach: misch(a.flach, b.flach, u), platt: misch(a.platt, b.platt, u), arme: a.arme.map((l, i) => l.map((p, k) => P(mische(p, b.arme[i][k], u), ab))) };
  }
  update(dt, t) { this.n = 0; const G = { glied: (...a) => this.gliedNeu(...a), hand: (...a) => this.hand(...a) }; this.sie.bewege(dt); this.er.bewege(dt); this.sie.haltung(t, dt, this.er, G); this.er.haltung(t, dt, this.sie, G); this.glied.exemplare(this.daten.subarray(0, this.n * 12), this.n); this.jackeUpdate(dt, t); }
  // Alles zeichnen: einmal fuer den Schatten (nur Umriss), einmal in Farbe
  male(U, schatten, wehe = 0, sparsam = schatten) {
    const [F, O, L] = schatten ? [this.pFestS, this.pRohrS, this.pGliedS] : [this.pFest, this.pRohr, this.pGlied], quer = (a, b, c) => { const q = V.kreuz(V.minus(b, a), V.minus(c, a)); return V.lang(q) > 1e-6 ? V.norm(q) : [1, 0, 0]; }, rohr = ([a, b, c], r, falte, platt, saat, m, ton, saum, ton2, s = 1, q = quer(a, b, c)) => { O.an({ uA: a, uB: b, uC: c, uQuer: q, uR: r.map(x => x * s), uFalte: falte, uPlatt: platt, uSaat: saat, uMat: m, uTon: ton, uSaum: saum, uTon2: ton2 || ton }); this.rohr.zeichne(); };
    F.an(U, { uWeit: 0, uFlach: 1, uWehe: wehe });
    for (const f of [this.er, this.sie]) { const E = { uWer: f.istEr ? 0 : 1, uRand: f.istEr ? [0.10, 0.26, 0.40] : [0.40, 0.24, 0.11], uGriff: f.gewaehlt, uLid: f.lidJetzt, uMund: f.mund, uKalt: f.kalt, uBlick: [klemm(-f.kg * 3, -3, 3), -0.6], uWehe: wehe * (f.istEr ? 0 : 1) }; F.an(E, { uM: f.kopfM, uM2: f.haarM }); f.kopf.zeichne(); f.haar.zeichne(undefined, 0, sparsam ? Math.floor(f.haar.index * (f.istEr ? 0.13 : 0.18)) * 3 : undefined); F.an({ uM: f.rumpfM, uM2: f.rumpfM, uWehe: 0 }); f.rumpf.zeichne(); for (const b of f.beine) { F.an({ uM: b.fuss }); this.schuh.zeichne(); } if (!f.istEr) { F.an({ uM: f.bandM }); this.band.zeichne(); } }
    F.an({ uM: this.J.m, uWeit: this.J.weit, uFlach: this.J.flach, uWehe: wehe, uWer: 0, uRand: [0.12, 0.30, 0.30], uGriff: this.jGriff || 0 }); this.jacke.zeichne();
    O.an(U); for (const f of [this.er, this.sie]) { const er = f.istEr; O.an({ uRand: er ? [0.10, 0.26, 0.40] : [0.40, 0.24, 0.11], uGriff: f.gewaehlt, uWer: er ? 0 : 1 }); f.beine.forEach((b, i) => rohr([b.A, b.B, b.C], er ? R.hose : R.rost, 0.5, 1, i * 2.1 + (er ? 0 : 5), JEANS, er ? TON.hose : TON.rost, 2, null, f.s)); f.arme.forEach((a, i) => {
      if (!er) return rohr([a.A, a.B, a.C], R.strick, 0.8, 1, i * 3.3 + 7, STRICK, TON.strick, 0.90, null, f.s); const q = quer(a.A, a.B, a.C); // er: nackter Arm und kurzer Aermel
      rohr([a.A, a.B, a.C], R.arm, 0, 1, 0, HAUT, TON.er, 2, null, 1, q); rohr([a.A, mische(a.A, a.B, 0.36), mische(a.A, a.B, 0.72)], R.shirt, 0.06, 1, i * 3.3 + 1, STOFF, TON.shirt, 2, null, 1, q); }); }
    O.an({ uRand: [0.12, 0.30, 0.30], uGriff: this.jGriff || 0, uWer: 0 }); this.J.arme.forEach((a, i) => rohr(a, R.jacke, 0.8, this.J.platt, i * 4.1 + 2, JACKE, TON.jacke, 0.90, TON.bund)); L.an(U, { uRand: [0.16, 0.14, 0.14], uGriff: 0 }); this.glied.zeichne();
  }
}
