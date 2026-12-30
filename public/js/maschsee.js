// Raum 4: im Tretboot ueber den See. Halten heisst treten. Der Tag vergeht dabei, am Ende leuchtet das Handy.
import { ruettle, TAU, klemm, misch, weich, naeher, V, M, farbe, Kamera, Programm, Form, LICHT, SCHATTEN, Funken } from './kern.js';
import { Falter, Fuehrer, CYAN } from './falter.js';
import { mischLicht } from './see.js';
import { bauSee, bauBaeume, bauTretboot, bauRad, bauSchwan, bauSegler, bauLaterne, bauRumpf, bauKopf, SITZ, KURBEL, RAD, START } from './maschufer.js';
import { Handy, HANDY } from './handy.js';
import { mat, EINS, lage, punkt, dir, bogen, beuge, acht } from './gelenk.js';

const TAG = { uOben: farbe('#2f7cc6'), uMitte: farbe('#86c3e4'), uWarm: farbe('#eadfc4'), uUnten: farbe('#ffeecb'), uNebel: farbe('#c3d8da'), uSonnenfarbe: farbe('#ffe0ac', 2.5), uSonne: V.norm([-0.75, 0.62, 0.50]), uNebelD: 0.0015, uSterne: 0, uWolken: 1, uScheibe: 5, uKante: 0.6 };
const GOLDEN = { uOben: farbe('#33549c'), uMitte: farbe('#d79a98'), uWarm: farbe('#ffb272'), uUnten: farbe('#ffcf86'), uNebel: farbe('#d9a08a'), uSonnenfarbe: farbe('#ffac5c', 2.6), uSonne: V.norm([-0.50, 0.115, -1]), uNebelD: 0.0036, uSterne: 0, uWolken: 1, uScheibe: 8, uKante: 1.2 };
const BLAU = { uOben: farbe('#0b1440'), uMitte: farbe('#2f4590'), uWarm: farbe('#8a64a4'), uUnten: farbe('#f0957a'), uNebel: farbe('#3a4378'), uSonnenfarbe: farbe('#ff8f6a', 0.9), uSonne: V.norm([-0.42, 0.015, -1]), uNebelD: 0.0036, uSterne: 0.9, uWolken: 0.7, uScheibe: 0, uKante: 1.3 };
const LATERNEN = [[-3, -10], [-8, -20], [-11.5, -31], [-9, -42], [-2, -51], [5, -60], [6.5, -71], [2, -82]], TEMPO = 2.7;
const HAUT = [farbe('#e3c3b4'), farbe('#e9dccd')], GRAU = farbe('#50565e');

export class Maschsee {
  constructor(buehne, ton, melde, texte, markt) {
    const gl = this.gl = buehne.gl; this.buehne = buehne; this.ton = ton; this.melde = melde; this.texte = texte; this.kamera = new Kamera(); this.kamera.nah = 0.05; this.zeiger = { x: 0, y: 0, da: false, unten: false }; this.mitSpiegel = true; this.t = 0; this.zeit = 0; this.phase = 'ankunft'; this.licht = { ...TAG };
    this.schatten = markt.schatten; this.pStoff = markt.pStoff; this.pStoffS = markt.pStoffS; this.pLaub = markt.pLaub; this.wasser = new Form(gl, [-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1], [[0, 2]]);
    this.see = bauSee(gl); this.baeume = bauBaeume(gl); this.boot = bauTretboot(gl); this.rad = bauRad(gl); this.schwan = bauSchwan(gl); this.segler = bauSegler(gl); this.laterne = bauLaterne(gl); this.rumpf = bauRumpf(gl); this.kopf = bauKopf(gl); this.handy = new Handy(gl, texte.lied);
    this.schar = new Falter(gl, 150); this.f = new Fuehrer(); this.funken = new Funken(gl, 1800); this.funken.boden = 0; this.spur = new Float32Array(64); this.glieder = new Float32Array(72 * 12); this.rahmen = [0.08, 0.07, 0.92, 0.60]; this.rahmenSoll = [...this.rahmen]; this.programme(gl); this.neu();
  }
  programme(gl) {
    // Ein Glied: Rohr mit runden Enden, im Grafikchip zwischen zwei Punkte gespannt
    const R = [], d = [], seg = 14; for (const [t, von, bis] of [[0, 1, 0], [1, 0, 1]]) for (let i = 0; i <= 3; i++) { const w = misch(von, bis, i / 3) * TAU / 4; R.push([(t ? 1 : -1) * Math.sin(w), Math.cos(w), t]); }
    const v = R.flatMap(([ab, r, t]) => Array.from({ length: seg }, (_, j) => { const w = j / seg * TAU; return [Math.cos(w) * r, Math.sin(w) * r, ab, t]; }).flat()); for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg; d.push(a, a + seg, b, b, a + seg, b + seg); }
    this.glied = new Form(gl, v, [[0, 4]], d, [[4, 4], [5, 4], [6, 4]]);
    const GV = `layout(location=0) in vec4 a; layout(location=4) in vec4 iA; layout(location=5) in vec4 iB; layout(location=6) in vec4 iF; uniform mat4 uVP,uM; out vec3 vP,vN,vF; void main(){ vec3 d=normalize(iB.xyz-iA.xyz), u=normalize(cross(abs(d.y)<.95?vec3(0.,1.,0.):vec3(1.,0.,0.),d)), w=cross(d,u), n=u*a.x+w*a.y+d*a.z; vec3 p=mix(iA.xyz,iB.xyz,a.w)+n*mix(iA.w,iB.w,a.w); vP=(uM*vec4(p,1.)).xyz; vN=mat3(uM)*n; vF=iF.rgb; gl_Position=uVP*vec4(vP,1.); }`;
    const KV = `layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; uniform mat4 uVP,uM; uniform vec3 uTon; out vec3 vP,vN,vF; void main(){ vP=(uM*vec4(aPos,1.)).xyz; vN=mat3(uM)*aNor; vF=uTon; gl_Position=uVP*vec4(vP,1.); }`;
    const HF = LICHT + SCHATTEN + `in vec3 vP,vN,vF; out vec4 o; uniform float uEigen,uUnter; void main(){ if(vP.y<uUnter) discard; vec3 N=normalize(vN),W=normalize(uAuge-vP); vec3 c=beleuchte(vF,N,vP,sichtbar(vP+N*.012)); c+=vF*uEigen*(.5+.5*max(dot(N,W),0.))*(uMitte*1.4+uUnten*.35); o=vec4(dunst(c,vP),1.); }`, SF = `in vec3 vP,vN,vF; void main(){}`;
    this.pGlied = new Programm(gl, 'glied', GV, HF); this.pGliedS = new Programm(gl, 'gliedschatten', GV, SF); this.pKoerper = new Programm(gl, 'koerper', KV, HF); this.pKoerperS = new Programm(gl, 'koerperschatten', KV, SF);
    this.pWasser = new Programm(gl, 'see4', `layout(location=0) in vec2 a; uniform mat4 uVP; uniform vec3 uAuge; out vec3 vP; void main(){ vP=vec3(a.x*400.+uAuge.x,0.,a.y*400.+uAuge.z); gl_Position=uVP*vec4(vP,1.); }`,
      LICHT + `in vec3 vP; out vec4 o; uniform sampler2D uSpiegel; uniform vec2 uSchirm; uniform vec4 uSpur[16]; vec2 gef(vec2 p){ float e=.06,a=rausch(p); return vec2(rausch(p+vec2(e,0))-a,rausch(p+vec2(0,e))-a)/e; }
      void main(){ vec3 r=vP-uAuge; float d=length(r), nah=1./(1.+d*.05); vec2 p=vP.xz; vec2 g=gef(p*vec2(.7,1.5)+vec2(uZeit*.25,uZeit*.32))*.034+gef(p*vec2(2.3,4.4)-vec2(uZeit*.45,-uZeit*.5))*.022*nah+gef(p*vec2(6.,9.)+vec2(uZeit*.9,uZeit*.4))*.010*nah*nah; float sch=0.;
        for(int i=0;i<16;i++){ vec4 q=uSpur[i]; if(q.w<=0.) continue; vec2 w=p-q.xy; float l=length(w)+1e-3, x=l-q.z*.62-.2; g+=w/l*cos(x*10.)*exp(-x*x*5.)*exp(-q.z*.5)*q.w*.17; sch+=q.w*exp(-l*l/(.06+.17*q.z))*exp(-q.z*.75); }
        vec3 N=normalize(vec3(-g.x,1.,-g.y)),W=-r/d; vec2 s=gl_FragCoord.xy/uSchirm+N.xz*vec2(.30,.50)*(.25+.75*nah); vec3 sp=texture(uSpiegel,clamp(s,vec2(.002),vec2(.998))).rgb; float fr=mix(.10,1.,pow(1.-max(dot(N,W),0.),3.2));
        vec3 c=mix(vec3(.018,.105,.105)*(uMitte*1.1+uUnten*.25),sp*.94,fr); vec3 R=reflect(-W,normalize(vec3(-g.x*2.4,1.,-g.y*2.4))); c+=uSonnenfarbe*(pow(max(dot(R,uSonne),0.),240.)*1.6+pow(max(dot(R,uSonne),0.),1400.)*6.)*smoothstep(-.02,.05,uSonne.y);
        vec3 L=uFalter-vP; float d2=dot(L,L); c+=uFalterfarbe*(.04+.5*pow(max(dot(R,normalize(L)),0.),80.))/(.4+d2); float n=rausch(p*7.+uZeit*.3)*.6+rausch(p*19.-uZeit*.5)*.4; c=mix(c,uMitte*.42+uUnten*.34+uSonnenfarbe*.10,smoothstep(.42,.95,sch*(.35+n))*.8);
        c=mix(c,himmel(-W*vec3(1.,-1.,1.),false)*.8,1.-exp(-d*uNebelD*.4)); o=vec4(c,1.); }`);
  }
  neu() {
    this.p = [...START]; this.h = 0; this.kh = 0; this.v = 0; this.kurbel = 0; this.kurbelV = 0; this.lenk = 0; this.lampe = 0; this.an = LATERNEN.map(() => 0); this.lichter = LATERNEN.map(l => [...l]); this.tag = 0; this.spurZeit = 0; this.spurNr = 0; this.spur.fill(0); this.schwarm = null; this.halb = 0;
    this.schwaene = [[-7, -4, 0.6, 1], [-8.1, -2.8, 0.75, 0.94], [9, -27, -1.8, 1], [8.0, -28.4, -1.7, 0.9], [-19, -58, 1.2, 1]].map(([x, z, h, s]) => ({ x, z, h, s, ph: x })); this.boote = [[-30, -52, 0.8, 1], [26, -66, -1.0, 0.95], [38, -30, -0.6, 1.05], [-42, -88, 1.3, 1], [20, -108, 0.4, 0.9]].map(([x, z, h, s]) => ({ x, z, h, s, ph: z }));
  }
  betreten() { this.neu(); this.t = 0; this.zeit = 0; this.phase = 'ankunft'; this.losgefahren = false; this.f.p = [1.5, 1.8, 2]; this.f.hell = 1.2; this.ton.stimmung('boot', 5, 1400); this.melde('aufgabe', 'Boot fahren'); this.melde('satz', ''); this.gesagt = null; }
  sage(text, dauer) { if (this.gesagt === text) return; this.gesagt = text; this.melde('satz', text, dauer); }

  /* ── Halten = treten, dabei nach links oder rechts ziehen = lenken ── */
  druck(unten) { this.x0 = this.zeiger.x; if (unten) ruettle(6); }
  ziehe(dx, dy, taste) { if (taste) this.taste = klemm((this.taste || 0) - Math.sign(dx) * 0.5, -1, 1); }
  tippe() { if (this.phase === 'fahren' || this.phase === 'ankunft') { this.v = Math.min(TEMPO, this.v + 0.25); this.kurbelV = Math.max(this.kurbelV, 2.6); } }
  // Nach mehreren Fehlversuchen stehen Punkte und dann der Anfang des Titels auf dem Handy, dazu steigen Funken auf
  verrate(anfang) { this.handy.verrate(anfang); this.ton.laterne(anfang === 'Punkte' ? 1 : anfang.length + 2); ruettle(12); for (let i = 0; i < 14; i++) this.funken.neu(punkt(this.handyM, [-0.024 + Math.random() * 0.012, -0.016, 0.006]), V.plus(V.mal(this.hand.N, 0.03), [(Math.random() - 0.5) * 0.05, 0.02 + Math.random() * 0.05, 0]), [0.4, 1.3, 1.6], 0.6 + Math.random() * 0.6, 0.0012, 0.02); }
  geloest() { this.phase = 'geloest'; this.zeit = 0; this.schwarm = []; this.ton.gefunden(); ruettle([15, 50, 40]); }

  update(dt) {
    this.t += dt; this.zeit += dt; const t = this.t, z = this.zeit, k = this.kamera, asp = this.buehne.asp, hoch = asp < 0.8; k.fov = hoch ? 1.02 : asp < 1.3 ? 0.92 : 0.80; const tan = Math.tan(k.fov / 2), faehrt = this.phase === 'fahren' || (this.phase === 'ankunft' && z > 2.4), tritt = faehrt && this.zeiger.unten;
    if (this.phase === 'ankunft') { if (z > 2.4) this.sage(this.texte.los, 600); if (tritt || this.v > 0.2) { this.melde('versuch', 'Losgefahren', null); this.phase = 'fahren'; this.zeit = 0; } }
    // Fahren
    this.kurbelV = naeher(this.kurbelV, tritt ? 5.6 : this.v * 0.35, tritt ? 2.6 : 1.6, dt); this.kurbel += this.kurbelV * dt; this.v = naeher(this.v, tritt ? TEMPO : 0, tritt ? 0.75 : this.phase === 'fahren' ? 0.42 : 0.9, dt); this.taste = naeher(this.taste || 0, 0, 1.2, dt);
    const wunsch = tritt ? klemm((this.zeiger.x - (this.x0 ?? 0)) * (hoch ? 1.5 : 2.4) + this.taste, -1, 1) : this.taste; this.lenk = naeher(this.lenk, wunsch, 4, dt); const Z = LATERNEN[Math.min(this.lampe, LATERNEN.length - 1)], fertig = this.lampe >= LATERNEN.length;
    const soll = fertig ? 0 : Math.atan2(Z[0] - this.p[0], this.p[2] - Z[1]), ab = bogen(soll - this.h), weit = Math.abs(this.p[0] + 3) > 34 || this.p[2] > 12 || this.p[2] < -96, rate = weit ? ab * 0.7 : this.lenk * 0.46 + ab * misch(0.55, 0.14, Math.abs(this.lenk)); this.h += klemm(rate, -0.55, 0.55) * dt * (fertig ? 0.8 : klemm(this.v / TEMPO)); const vorn = [Math.sin(this.h), 0, -Math.cos(this.h)]; this.p = V.plus(this.p, V.mal(vorn, this.v * dt));
    if (this.phase === 'fahren') {
      if (z > 2.2 && !this.lenkSatz) { this.lenkSatz = true; this.sage(this.texte.lenken, 5); } else if (!this.lenkSatz && tritt && this.gesagt === this.texte.los) this.sage('', 0); if (tritt) { this.ruhe = 0; if (this.gesagt === this.texte.weiter) this.sage('', 0); } else { this.ruhe = (this.ruhe || 0) + dt; if (this.ruhe > 3 && this.v < 1.2) this.sage(this.texte.weiter, 600); }
      if (!fertig && (Math.hypot(Z[0] - this.p[0], Z[1] - this.p[2]) < 3.3 || this.p[2] < Z[1] - 2)) { this.ton.laterne(this.lampe); ruettle(10); for (let i = 0; i < 40; i++) this.funken.neu([Z[0], 0.35, Z[1]], [(Math.random() - 0.5) * 1.2, 0.5 + Math.random() * 1.3, (Math.random() - 0.5) * 1.2], [1.6, 0.85, 0.3], 0.8 + Math.random() * 0.9, 0.022, 0.5); this.lampe++; if (this.lampe >= LATERNEN.length) { this.melde('versuch', 'Alle Laternen erreicht', true); this.phase = 'lied'; this.zeit = 0; this.sage('', 0); this.ton.stimmung('see', 5, 900); } }
    }
    // Laternen schwimmen vor dem Boot zur Seite, die letzte treibt zum Schluss voraus
    if (fertig) { const l = this.lichter.at(-1), q = [this.p[0] + vorn[0] * 8 - vorn[2] * -2.2, this.p[2] + vorn[2] * 8 + vorn[0] * -2.2], d = Math.hypot(q[0] - l[0], q[1] - l[1]), s = Math.min(d, 0.9 * dt) / (d || 1); l[0] += (q[0] - l[0]) * s; l[1] += (q[1] - l[1]) * s; }
    for (const l of this.lichter) { const x = l[0] - this.p[0], y = l[1] - this.p[2], d = Math.hypot(x, y) || 1; if (d < 2.4) { const s = (2.4 - d) * Math.min(1, 5 * dt) / d; l[0] += x * s; l[1] += y * s; } }
    this.an = this.an.map((a, i) => naeher(a, i < this.lampe ? 1 : 0, 2.2, dt)); this.tag = naeher(this.tag, klemm((START[2] - this.p[2]) / (START[2] - LATERNEN.at(-1)[1])), 0.8, dt);
    // Schaufelrad: Klang, Gischt und Wellenspur
    const nr = Math.floor(this.kurbel / Math.PI); if (nr !== this.halb) { this.halb = nr; if (this.kurbelV > 1.2) this.ton.platsch(klemm(this.kurbelV / 5.6)); }
    this.nickB = 0.010 * Math.sin(t * 1.3) + 0.012 * klemm(this.v / TEMPO); this.rollB = 0.014 * Math.sin(t * 0.9 + 1) - this.lenk * 0.030 * klemm(this.v / TEMPO) + 0.006 * Math.sin(this.kurbel); this.m = lage([this.p[0], 0.012 * Math.sin(t * 1.1), this.p[2]], this.h, this.nickB, this.rollB); const heck = punkt(this.m, [0, 0.05, 1.45]);
    if (this.v > 0.6 && Math.random() < dt * 26 * this.v) this.funken.neu([heck[0] + (Math.random() - 0.5) * 0.4, 0.08, heck[2]], [-vorn[0] * 0.9 + (Math.random() - 0.5) * 0.7, 0.5 + Math.random() * 0.9, -vorn[2] * 0.9 + (Math.random() - 0.5) * 0.7], V.mal(V.misch([0.5, 0.6, 0.65], [0.35, 0.3, 0.5], this.tag), 0.55), 0.5 + Math.random() * 0.3, 0.018, 3.2);
    for (let i = 0; i < 16; i++) this.spur[i * 4 + 2] += dt; this.spurZeit += dt * klemm(this.v / 1.6, 0, 1); if (this.spurZeit > 0.36) { this.spurZeit = 0; const s = (this.spurNr++ % 16) * 4; this.spur.set([heck[0], heck[2], 0, klemm(this.v / TEMPO)], s); }
    for (const s of this.schwaene) { s.h += Math.sin(t * 0.13 + s.ph) * 0.10 * dt; const w = [Math.sin(s.h), -Math.cos(s.h)]; s.x += w[0] * 0.16 * dt; s.z += w[1] * 0.16 * dt; } for (const s of this.boote) { s.x += Math.sin(s.h) * 0.35 * dt; s.z -= Math.cos(s.h) * 0.35 * dt; }

    /* Handy: liegt erst auf dem Bein, wird dann gehoben */
    const hebt = this.phase === 'lied' ? weich(0.7, 2.6, z) : this.phase === 'frage' ? 1 : this.phase === 'geloest' ? 1 - 0.55 * weich(4.5, 7.5, z) : 0; this.hebt = hebt; this.koerperteile(t, hebt);
    this.schirmHell = this.phase === 'lied' ? weich(1.5, 2.4, z) : this.phase === 'frage' || this.phase === 'geloest' ? 1 : 0; this.handy.update(dt, this.phase === 'geloest' ? weich(0.35, 1.5, z) : 0); this.blitz = this.phase === 'geloest' ? Math.exp(-Math.abs(z - 1.3) * 2.6) * 1.2 : 0;

    /* Kamera: hinter dem Boot, zur Frage nah ans Handy, danach hinaus ueber den See */
    this.kh += bogen(this.h - this.kh) * (1 - Math.exp(-1.5 * dt)); const hinten = [-Math.sin(this.kh), 0, Math.cos(this.kh)], rechts = [Math.cos(this.kh), 0, Math.sin(this.kh)], blick = (auge, ziel) => { const r = V.norm(V.minus(ziel, auge)); return { auge, gier: Math.atan2(r[0], -r[2]), nick: Math.asin(r[1]) }; };
    const u = weich(0, 5.6, t), w = misch(2.35, 0, u), weg = misch(hoch ? 4.4 : 4.0, hoch ? 5.0 : 5.4, u), auge = V.plus(this.p, V.plus(V.mal(V.plus(V.mal(hinten, Math.cos(w)), V.mal(rechts, Math.sin(w))), weg), [0, misch(1.05, 2.35, u) + 0.015 * Math.sin(t * 0.8), 0])); let pose = blick(auge, V.plus(this.p, V.plus(V.mal(hinten, -6 * weich(0.6, 1, u)), [0, misch(0.85, hoch ? 0.75 : 0.55, u), 0])));
    const nah = this.phase === 'lied' ? weich(1.3, 4.3, z) : this.phase === 'frage' ? 1 : this.phase === 'geloest' ? 1 - weich(2.1, 6.2, z) : 0; for (let i = 0; i < 4; i++) this.rahmen[i] = naeher(this.rahmen[i], this.rahmenSoll[i], 5, dt);
    if (nah > 0 || this.phase === 'geloest') {
      if (this.phase === 'geloest') { const a = V.plus(this.p, V.plus(V.mal(hinten, 6.6), [0, 2.7, 0])); pose = { auge: a, gier: this.kh, nick: hoch ? 0.13 : 0.10 }; this.ende = a; }
      const [x0, y0, x1, y1] = this.rahmen, H = this.hand, f = V.mal(H.N, -1), r = V.norm(V.kreuz(f, [0, 1, 0])), o = V.kreuz(r, f), hf = Math.max(0.24, Math.min(y1 - y0, (x1 - x0) * asp * HANDY.h / HANDY.b)), T = Math.max(tan, HANDY.h / (2 * 0.31 * hf)), d = HANDY.h / (2 * T * hf), /* nie weiter weg als 31 cm, sonst sitzt die Kamera in der Figur */ cx = x0 + x1 - 1, cy = 1 - y0 - y1, a = V.plus(H.P, V.plus(V.mal(H.N, d), V.plus(V.mal(r, -cx * T * asp * d), V.mal(o, -cy * T * d)))); k.fov = misch(k.fov, 2 * Math.atan(T), nah);
      pose = { auge: V.plus(V.misch(pose.auge, a, nah), [0, 0.35 * Math.sin(nah * Math.PI), 0]), gier: pose.gier + bogen(Math.atan2(f[0], -f[2]) - pose.gier) * nah, nick: misch(pose.nick, Math.asin(f[1]), nah) };
    }
    Object.assign(k, pose); k.roll = 0; if (this.phase === 'lied' && z > 4.4) { this.phase = 'frage'; this.melde('frage', 'lied'); }
    if (this.phase === 'geloest') { if (z > 6.2 && !this.gemeldet) { this.gemeldet = true; this.melde('geloest', 4); } if (z > 13 && !this.zuEnde) { this.zuEnde = true; this.melde('bootfertig'); } }
    const s = this.tag; this.licht = s < 0.5 ? mischLicht(TAG, GOLDEN, weich(0.08, 0.5, s)) : mischLicht(GOLDEN, BLAU, weich(0.52, 1, s)); this.abend = weich(0.35, 0.95, s); this.ton.fahrt(klemm(this.v / TEMPO) * 0.10); k.rechne(asp); this.falter(t, dt, z, tan, asp, hoch);
  }

  /* ── Beine treten, Arme lenken und halten: alles im Bootskoordinatensystem ── */
  koerperteile(t, hebt) {
    const G = this.glieder; let n = 0; const glied = (a, b, r0, r1, f) => { G.set([...a, r0, ...b, r1, ...f, 1], n++ * 12); }, L = this.lenk; this.koerper = [];
    // Das Handy in der rechten Hand der rechten Figur
    const P = V.plus(V.misch([SITZ + 0.10, 0.80, 0.02], [0.27, 1.12, -0.10], hebt), [0, 0.004 * Math.sin(t * 1.1) + 0.05 * Math.sin(hebt * Math.PI), 0]), N = V.norm(V.plus(V.misch([0, 1, 0.45], [-0.05, 0.20, 1], hebt), [0.02 * Math.sin(t * 0.7), 0, 0])), hin = V.misch([0, 0.2, -1], [0, 1, 0], hebt), y = V.norm(V.minus(hin, V.mal(N, V.punkt(hin, N)))), x = V.kreuz(y, N), H = (a, b, c) => V.plus(P, V.plus(V.mal(x, a), V.plus(V.mal(y, b), V.mal(N, c)))); this.handyM = M.mal(this.m, mat(x, y, N, P)); this.hand = { P: punkt(this.m, P), N: V.norm(dir(this.m, N)) };
    glied([-0.56, ...KURBEL], [0.56, ...KURBEL], 0.013, 0.013, GRAU); const knauf = [L * 0.10, 0.80, -0.03]; glied([0, 0.50, -0.05], knauf, 0.013, 0.012, GRAU); glied(knauf, V.plus(knauf, [0, 0.02, 0]), 0.026, 0.026, farbe('#1b1e22'));
    for (const s of [-1, 1]) {
      const haut = HAUT[s > 0 ? 1 : 0], wiege = 0.022 * Math.sin(this.kurbel + (s > 0 ? 0.5 : 0)) * klemm(this.kurbelV / 4), lehn = 0.13 - (s > 0 ? 0.05 * hebt : 0), huefte = [s * SITZ, 0.605, 0.33], oy = V.norm([wiege, Math.cos(lehn), Math.sin(lehn)]), ox = V.norm(V.kreuz(oy, [0, 0, 1])), oz = V.kreuz(ox, oy), am = (a, b, c) => V.plus(huefte, V.plus(V.mal(ox, a), V.plus(V.mal(oy, b), V.mal(oz, c))));
      const zu = s > 0 ? misch(0.12 * Math.sin(t * 0.5), -0.30, hebt) : misch(0.14 * Math.sin(t * 0.37 + 2), 0.62, hebt), nick = misch(0.02, s > 0 ? -0.34 : -0.28, hebt), kx = [Math.cos(zu), 0, Math.sin(zu)], kz0 = [-Math.sin(zu), 0, Math.cos(zu)], ky = V.plus(V.mal([0, 1, 0], Math.cos(nick)), V.mal(kz0, Math.sin(nick))), kz = V.minus(V.mal(kz0, Math.cos(nick)), V.mal([0, 1, 0], Math.sin(nick))); this.koerper.push([this.rumpf, M.mal(this.m, mat(ox, oy, oz, huefte)), haut], [this.kopf, M.mal(this.m, mat(kx, ky, kz, am(0, 0.70, -0.005))), haut]);
      const knie = []; for (const q of [-1, 1]) { const w = -this.kurbel + (q > 0 ? Math.PI : 0) + (s > 0 ? 0.5 : 0), px = s * SITZ + q * 0.105, pedal = [px, KURBEL[0] + 0.105 * Math.sin(w), KURBEL[1] + 0.105 * Math.cos(w)], kn = V.plus(pedal, [0, 0.085, 0.055]), hg = am(q * 0.088, 0.0, -0.02), b = beuge(hg, kn, 0.43, 0.425, [q * 0.10, 1, -0.25]); knie.push([hg, b]); glied(hg, b, 0.082, 0.058, haut); glied(b, kn, 0.055, 0.038, haut); glied(V.plus(kn, [0, -0.028, 0.030]), V.plus(kn, [0, -0.045, -0.135]), 0.040, 0.032, haut); glied([px, ...KURBEL], pedal, 0.011, 0.011, GRAU); glied(V.plus(pedal, [-0.045, 0, 0]), V.plus(pedal, [0.045, 0, 0]), 0.016, 0.016, farbe('#1b1e22')); }
      for (const q of [-1, 1]) { const sch = am(q * 0.182, 0.50, 0.0); let hand, finger, pol = [q * 0.5, -1, 0.35]; if (s > 0 && q > 0) { hand = H(0.047, -0.118, -0.014); pol = [0.75, -1, 0.25]; } else if (s < 0 && q > 0) { hand = V.plus(knauf, [-0.035, 0.030, 0.055]); finger = V.plus(knauf, [0.012, 0.018, -0.012]); } else { const [a, b] = knie[q > 0 ? 1 : 0]; hand = V.plus(V.misch(a, b, 0.62), [0, 0.100, 0]); finger = V.plus(V.misch(a, b, 0.84), [0, 0.088, 0]); }
        const e = beuge(sch, hand, 0.285, 0.265, pol); glied(sch, e, 0.054, 0.041, haut); glied(e, hand, 0.040, 0.029, haut); if (finger) glied(hand, finger, 0.031, 0.021, haut);
        else { glied(H(0.036, -0.092, -0.020), H(0.014, -0.038, -0.023), 0.021, 0.018, haut); glied(H(0.044, -0.084, -0.016), H(0.034, -0.030, -0.018), 0.017, 0.013, haut); glied(H(0.050, -0.082, -0.010), H(0.0475, -0.046, 0.001), 0.0125, 0.0105, haut); glied(H(0.0475, -0.046, 0.001), H(0.0385, -0.014, 0.0085), 0.0100, 0.0085, haut); for (let i = 0; i < 4; i++) { const fy = -0.058 + i * 0.0185, l = [0.86, 0.96, 1, 0.94][i]; glied(H(0.018, fy, -0.022), H(-0.024 * l, fy + 0.004, -0.0195), 0.0098, 0.0088, haut); glied(H(-0.024 * l, fy + 0.004, -0.0195), H(-0.0425, fy + 0.007, -0.004 + 0.007 * (l - 0.86)), 0.0086, 0.0076, haut); } } }
    }
    this.glied.exemplare(G.subarray(0, n * 12), n);
  }

  falter(t, dt, z, tan, asp, hoch) {
    const f = this.f, S = this.schar, k = this.kamera, ecke = punkt(this.handyM, [-0.029, HANDY.h / 2 + 0.006, 0]); let gross = 0.15, sitzt = 0; if (this.phase === 'ankunft') f.fliege(V.plus(this.p, [Math.cos(t * 0.9) * 1.7, 1.5 + 0.25 * Math.sin(t * 1.9), Math.sin(t * 0.9) * 1.7 - 0.5]), dt, 6, 3);
    else if (this.phase === 'fahren') { const Z = LATERNEN[Math.min(this.lampe, LATERNEN.length - 1)], r = V.minus([Z[0], 0, Z[1]], this.p), l = V.lang(r), a = Math.min(l, 6.5); f.fliege(V.plus(this.p, V.plus(V.mal(r, a / (l || 1)), [Math.sin(t * 1.3) * 0.5, 1.45 + 0.3 * Math.sin(t * 1.8), 0])), dt, 7, 3.2); }
    else if (this.phase === 'geloest') f.fliege(V.plus(this.p, [Math.cos(t * 0.8) * 2.0, 2.2 + 0.3 * Math.sin(t * 1.6), Math.sin(t * 0.8) * 2.0]), dt, 5, 3); else { const n = weich(1.6, 4.0, this.phase === 'frage' ? 9 : z); f.fliege(V.plus(ecke, [0, 0.4 * (1 - n), 0]), dt, 6 + 16 * n, 4 + 3 * n); gross = misch(0.15, 0.019, n); if (this.phase === 'frage' && V.lang(V.minus(f.p, ecke)) < 0.03) { f.p = ecke; sitzt = 1; } }
    if (this.phase === 'geloest') gross = misch(0.019, 0.15, weich(0.5, 5, z)); f.haltung(k.auge, dt, sitzt); S.leeren(); f.setze(S, gross);
    if (this.schwarm) { // Aus dem Handy steigen Schmetterlinge und bilden vier Fuenftel der Acht ueber dem See
      const ort = punkt(this.handyM, [0, 0.02, 0.02]); if (z > 1.1 && this.schwarm.length < 140 && Math.random() < dt * 34) this.schwarm.push({ p: ort, v: V.plus(V.mal(this.hand.N, 0.25), [(Math.random() - 0.5) * 0.4, 0.45 + Math.random() * 0.3, (Math.random() - 0.5) * 0.4]), ph: Math.random() * 9, a: 0, gr: misch(0.20, 0.34, Math.random()), u: Math.random(), fw: [0, 1, 0] });
      const da = weich(4.2, 7.2, z), g = this.kh, vorn = [Math.sin(g), 0, -Math.cos(g)], seit = [Math.cos(g), 0, Math.sin(g)], ab = 17, a = Math.min(ab * tan * asp * 0.86, 6), m = V.plus(this.ende, V.plus(V.mal(vorn, ab), [0, Math.tan((hoch ? 0.13 : 0.10) + Math.atan((hoch ? 0.42 : 0.44) * tan)) * ab, 0]));
      this.schwarm.forEach((b, nr) => { b.a += dt; const u = TAU / 4 - (nr + 0.5) / 140 * TAU * 0.8 + 0.02 * Math.sin(t + b.ph), welt = q => V.plus(m, V.plus(V.mal(seit, q[0] * a), V.plus([0, q[1] * a, 0], V.mal(vorn, q[2] * a)))), q = acht(u), q2 = acht(u - 0.02), w = b.ph + t * 0.5, reif = da * weich(0.4, 2.6, b.a);
        const frei = V.plus(k.auge, V.plus(V.mal(k.vorn, 2.4 + b.u * 2.4), V.plus(V.mal(k.rechts, Math.cos(w) * (0.4 + b.u * 0.8)), [0, 0.1 + Math.sin(w * 1.3) * 0.5 + b.u * 0.5, 0]))), ziel = V.misch(frei, V.plus(welt(q), [Math.sin(t * 1.3 + b.ph) * 0.07, Math.cos(t * 1.6 + b.ph) * 0.07, 0]), reif), zug = misch(1.3, 4.2, reif), br = misch(1.9, 3.2, reif);
        for (let c = 0; c < 3; c++) { b.v[c] += (ziel[c] - b.p[c]) * zug * dt; b.v[c] *= Math.exp(-br * dt); b.p[c] += b.v[c] * dt; } b.p[1] = Math.max(0.15, b.p[1]); b.fw = V.norm(V.misch(b.fw, V.norm(V.misch(V.plus(b.v, [0, 0.01, 0]), V.minus(welt(q2), welt(q)), reif)), 1 - Math.exp(-4 * dt)));
        S.setze(b.p, b.gr * misch(0.06, 1, weich(0.2, 4.5, b.a)), b.fw, V.norm(V.plus(V.norm(V.minus(k.auge, b.p)), [0.2 * Math.sin(b.ph), 0.4, 0])), 0.1 + 0.62 * (1 + Math.sin(t * 11 + b.ph * 3)), 1.15, CYAN); });
    }
    S.fertig(); this.funken.update(dt || 0.001); const hell = this.schirmHell * this.hebt; this.schein = hell > 0.01 ? { uFalter: V.plus(this.hand.P, V.mal(this.hand.N, 0.10)), uFalterfarbe: V.mal([0.75, 0.70, 1.0], 0.075 * hell) } : { uFalter: f.p, uFalterfarbe: V.mal(CYAN, 0.10 + 0.25 * this.abend) };
  }

  vorher() {
    this.schatten.beginne(V.norm(V.plus(this.licht.uSonne, [0, 0.10, 0])), V.plus(this.p, [0, 0.6, 0]), 2.5); const U = { uVP: this.schatten.vp, uM: this.m, uDeckel: 0 }; this.pStoffS.an(U); this.boot.zeichne(); this.pStoffS.an({ uM: this.radM() }); this.rad.zeichne(); this.pStoffS.an({ uM: this.handyM }); this.handy.koerper.zeichne(); this.pGliedS.an(U); this.glied.zeichne(); this.pKoerperS.an(U); for (const [f, m] of this.koerper) { this.pKoerperS.an({ uM: m }); f.zeichne(); } this.schatten.fertig();
  }
  radM() { const w = -this.kurbel * 1.1, c = Math.cos(w), s = Math.sin(w); return M.mal(this.m, mat([1, 0, 0], [0, c, s], [0, -s, c], RAD)); }
  zeichne(B, b) {
    const k = this.kamera, sp = b.spiegel, t = this.t, U = { ...this.licht, ...this.schein, uVP: b.vp, uAuge: k.auge, uZeit: t, uPunkt: b.punkt, uSchatten: this.schatten.bild, uSchattenVP: this.schatten.vp, uVersatz: 0.012, uFrei: 0, uGlut: misch(0.18, 2.3, this.abend), uAbend: this.abend, uFuell: 9999, uSommer: 1, uUnter: sp ? 0 : -9, uM: EINS, uDeckel: 0, uGelenk: [0, 0], uKR: k.rechts, uKO: k.oben, uKV: k.vorn };
    B.himmel(k, U, sp); this.pStoff.an(U); this.see.zeichne(); for (const s of this.boote) { this.pStoff.an({ uM: lage([s.x, 0, s.z], s.h, 0.01 * Math.sin(t + s.ph), 0.05 + 0.02 * Math.sin(t * 0.7 + s.ph), s.s) }); this.segler.zeichne(); } for (const s of this.schwaene) { this.pStoff.an({ uM: lage([s.x, 0.02 * Math.sin(t * 1.4 + s.ph), s.z], s.h, 0.02 * Math.sin(t * 1.2 + s.ph), 0, s.s) }); this.schwan.zeichne(); }
    this.lichter.forEach(([x, z], i) => { if (Math.abs(z - k.auge[2]) > 60) return; this.pStoff.an({ uM: lage([x, 0.02 * Math.sin(t * 1.3 + i * 2), z], i, 0.03 * Math.sin(t + i), 0.03 * Math.cos(t * 0.8 + i), 1.25), uGlut: misch(0.34, 2.5, this.an[i]) }); this.laterne.zeichne(); });
    this.pStoff.an({ uM: this.m }); this.boot.zeichne(); this.pStoff.an({ uM: this.radM() }); this.rad.zeichne(); this.pStoff.an({ uM: this.handyM }); this.handy.koerper.zeichne(); this.pLaub.an(U); this.baeume.zeichne();
    this.pGlied.an(U, { uM: this.m, uEigen: 0.16 }); this.glied.zeichne(); this.pKoerper.an(U, { uEigen: 0.16 }); for (const [f, m, ton] of this.koerper) { this.pKoerper.an({ uM: m, uTon: ton }); f.zeichne(); } if (this.schirmHell > 0) { this.handy.prog.an({ uVP: b.vp, uM: this.handyM, uBild: this.handy.bild, uHell: 1.25 * this.schirmHell, uBlitz: this.blitz }); this.handy.flaeche.zeichne(); }
    if (sp) { this.schar.zeichne(b); return; }
    this.pWasser.an(U, { uSpiegel: B.ziele.spiegel.bild, uSchirm: [B.ziele.b, B.ziele.h], uSpur: this.spur }); this.wasser.zeichne(); this.schar.zeichne(b); this.funken.zeichne(b);
  }
}
