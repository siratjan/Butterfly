// Feuerwerk zum neuen Jahr: steigt am Ende hinter dem Rathaus auf und spiegelt sich im Teich.
// Jeder Stern ist ein duennes Leuchtband. Seine Bahn rechnet die Grafikkarte aus der Zeit aus, der Prozessor merkt sich nur die Schuesse.
import { TAU, klemm, weich, naeher, V, Form, Programm } from './kern.js';

const STERNE = 150, STUECKE = 11, RAKETE = 4, BREMSE = 1.7;
const GOLD = [2.9, 1.30, 0.24], ROSE = [3.0, 0.34, 0.95], LILA = [1.35, 0.42, 3.1], BLAU = [0.12, 1.30, 3.0], WEISS = [2.4, 2.1, 1.7], ROT = [3.1, 0.28, 0.16];
const PAARE = [[GOLD, WEISS], [ROSE, GOLD], [LILA, ROSE], [BLAU, WEISS], [ROT, GOLD], [WEISS, LILA], [GOLD, ROSE], [BLAU, LILA]];
// Die ersten Schuesse in Sekunden, Art: k = Kugel, r = Ring, w = Goldregen. Danach geht es ruhiger weiter, solange sie auf der Seite ist.
const AUFTAKT = [[0, 'w'], [1.9, 'k'], [3.1, 'k'], [4.3, 'r'], [5.2, 'k'], [6.4, 'w'], [7.3, 'k'], [8.0, 'r'], [8.5, 'k'], [9.0, 'k'], [9.4, 'w'], [9.9, 'k'], [10.3, 'w']];
const mal = (a, b) => a + Math.random() * (b - a);

export class Feuerwerk {
  constructor(gl, ton) {
    this.gl = gl; this.ton = ton; this.ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const v = [], d = []; // gleichmaessig auf der Kugel verteilt, dazu etwas Zufall
    for (let i = 0; i < STERNE; i++) {
      const y = 1 - 2 * (i + 0.5) / STERNE, r = Math.sqrt(1 - y * y), w = i * 2.39996, q = V.norm([Math.cos(w) * r + mal(-0.09, 0.09), y + mal(-0.09, 0.09), Math.sin(w) * r + mal(-0.09, 0.09)]), z1 = Math.random(), z2 = Math.random(), a = v.length / 7;
      for (let j = 0; j < STUECKE; j++) for (const s of [-1, 1]) v.push(...q, z1, j / (STUECKE - 1), s, z2);
      for (let j = 0; j < STUECKE - 1; j++) { const e = a + j * 2; d.push(e, e + 1, e + 2, e + 1, e + 3, e + 2); }
    }
    this.proStern = (STUECKE - 1) * 6; this.form = new Form(gl, v, [[0, 4], [1, 3]], d);
    this.prog = new Programm(gl, 'feuerwerk', `layout(location=0) in vec4 aStern; layout(location=1) in vec3 aOrt;
      uniform mat4 uVP; uniform vec3 uVon,uOrt,uAchse,uF1,uF2; uniform vec2 uSchirm; uniform float uPunkt,uT,uDauer,uWeite,uSchweif,uFall,uBreite,uGlitzer,uWinkel,uHelle; uniform int uArt; out vec3 vF; out float vS;
      vec3 weg(float t){
        if(uArt==2){ float q=clamp(t/uDauer,0.,1.); return mix(uVon,uOrt,1.-(1.-q)*(1.-q))+aStern.xyz*.22; }
        vec3 d=aStern.xyz; d=d*cos(uWinkel)+cross(uAchse,d)*sin(uWinkel)+uAchse*dot(uAchse,d)*(1.-cos(uWinkel)); d*=mix(.80,1.05,aOrt.z);
        if(uArt==1){ if(aOrt.z<.62){ vec3 A=normalize(cross(uAchse,vec3(.1,1.,.2))), B=cross(uAchse,A); float w=aStern.w*${TAU}; d=A*cos(w)+B*sin(w); } else d*=.42; }
        float e=1.-exp(-${BREMSE}*t); return uOrt+d*uWeite*e-vec3(0.,uFall*(t-e/${BREMSE})/${BREMSE},0.);
      }
      void main(){
        float s=aOrt.x, z=fract(aStern.w*7.31), L=uArt==2?uDauer:uDauer*mix(.70,1.,z), t=max(0.,uT-s*uSchweif), u=uT/L;
        vec4 a=uVP*vec4(weg(t),1.), b=uVP*vec4(weg(t+.03),1.); vec2 r=(b.xy/b.w-a.xy/a.w)*uSchirm; float l=length(r); r=l>1e-5?r/l:vec2(0.,1.);
        float px=uBreite*uPunkt/a.w*mix(1.,.40,s), br=max(px,1.15); a.xy+=vec2(-r.y,r.x)*aOrt.y*br*2./uSchirm*a.w; gl_Position=a; vS=aOrt.y;
        vec3 f=mix(uF1,uF2,smoothstep(.30,.75,u)); f=mix(f,vec3(3.4,3.1,2.7),.60*exp(-uT*7.)*float(uArt!=2));
        float g=.5+.5*sin(uT*(26.+22.*z)+z*91.); g=mix(1.,g*g*2.2,uGlitzer*smoothstep(.30,.62,u));
        vF=f*uHelle*(uArt==2?1.:mix(.16,1.,smoothstep(.02,.5,uT)))*pow(1.-s,1.5)*g*(1.-smoothstep(.45,1.,u))*min(1.,px/br+.25);
      }`, `in vec3 vF; in float vS; out vec4 o; void main(){ o=vec4(vF*exp(-vS*vS*3.2)*(1.-vS*vS),1.); }`);
    this.neu();
  }
  neu() { Object.assign(this, { t: 0, schuesse: [], plan: AUFTAKT.map(p => [...p]), ab: AUFTAKT.at(-1)[0] + 2.6, salve: 0, seite: 1, farbe: 0, blitz: [0, 0, 0], schau: 0, stumm: false }); }

  // Ein Platz am Himmel, abwechselnd links und rechts, moeglichst nicht mitten in der Acht. Gerechnet als Steigung vom Auge aus
  platz(k, acht, weite) {
    const b = Math.min(k.tan * k.asp * 0.88, 1.05), oben = Math.tan(k.nick + k.fov / 2), unten = 0.29, weg = mal(128, 150), r = weite / weg; this.seite *= -1; let x = 0, y = 0;
    for (let n = 0; n < 14; n++) { x = this.seite * mal(0.04, 1) * Math.max(0.05, b - r * 0.45); y = unten + 0.10 * Math.abs(x); y += (Math.max(y + 0.05, oben - r * 0.9) - y) * Math.random() ** 2; if (Math.hypot(x / (acht.breit + r * 0.7), (y - acht.hoch) / (acht.breit * 0.42 + r * 0.7)) > 1) break; }
    return [k.auge[0] - x * weg, k.auge[1] + y * weg, k.auge[2] + weg]; // Blick nach +z, darum liegt rechts bei -x
  }
  schiesse(art, k, acht, hochkant) {
    const regen = art === 'w', weite = (regen ? mal(24, 29) : art === 'r' ? mal(20, 24) : mal(19, 29)) * (hochkant ? 0.66 : 1), ort = this.platz(k, acht, weite), dauer = mal(1.15, 1.5), [f1, f2] = regen ? [GOLD, [2.4, 0.95, 0.20]] : PAARE[this.farbe++ % PAARE.length];
    this.schuesse.push({ rakete: true, von: [ort[0] + mal(-5, 5), 1, ort[2]], ort, t: 0, dauer, f1: [2.2, 1.35, 0.6], f2: [2.2, 1.0, 0.35], dann: { art: art === 'r' ? 1 : 0, regen, weite, f1, f2, dauer: regen ? mal(4.0, 4.8) : mal(2.3, 3.0), schweif: regen ? 0.95 : mal(0.26, 0.42), fall: regen ? 5.2 : 3.6, glitzer: regen ? 0.7 : Math.random() < 0.45 ? 1 : 0.15, achse: V.norm([mal(-1, 1), mal(-0.5, 0.5), mal(0.4, 1)]), winkel: mal(0, TAU) } });
    if (!this.stumm) this.ton.rakete(this.laut * 0.6, this.pan(ort, k));
  }
  pan(ort, k) { return klemm(-(ort[0] - k.auge[0]) / 90, -0.8, 0.8); }
  get laut() { return 1 - 0.5 * weich(14, 30, this.t); } // erst kraeftig, dann im Hintergrund

  update(dt, k, acht, hochkant) {
    this.t += dt; const t = this.t;
    while (this.plan.length && this.plan[0][0] <= t) this.schiesse(this.plan.shift()[1], k, acht, hochkant);
    if (t > this.ab) { // danach einzelne Schuesse, alle paar Runden eine kleine Salve
      const art = () => 'kkkrw'[Math.random() * 5 | 0]; if (++this.salve % 9 === 0) { for (let i = 0; i < 4; i++) this.plan.push([t + i * mal(0.32, 0.45), art()]); this.ab = t + 4.2; } else { this.schiesse(art(), k, acht, hochkant); this.ab = t + mal(1.3, 2.6); }
    }
    let ziel = [0, 0, 0];
    for (const s of [...this.schuesse]) {
      s.t += dt; if (s.t < s.dauer) { if (!s.rakete) ziel = V.plus(ziel, V.mal(s.f1, 0.33 * weich(0, 0.10, s.t) * Math.exp(-s.t * 2.0) * (s.weite / 20))); continue; }
      if (s.rakete) { const b = { ...s.dann, ort: s.ort, von: s.ort, t: s.t - s.dauer }; this.schuesse.push(b); this.letzter = b; if (!this.stumm) this.ton.knall(this.laut * (0.7 + b.weite / 70), this.pan(s.ort, k), b.glitzer > 0.5); }
      this.schuesse.splice(this.schuesse.indexOf(s), 1);
    }
    // Schein auf Himmel und Figuren: weich und begrenzt, damit nichts flackert
    const grenze = this.ruhig ? 0.12 : 0.75, m = Math.max(...ziel, 1e-6); if (m > grenze) ziel = V.mal(ziel, grenze / m); this.blitz = this.blitz.map((w, i) => naeher(w, ziel[i], 9, dt));
    if (this.letzter) this.schau = naeher(this.schau, klemm((this.letzter.ort[0] - k.auge[0]) * 0.34, -17, 17), 1.6, dt);
  }
  // Dazu wird der Himmel etwas dunkler, damit die Farben leuchten
  beleuchte(L) { const b = this.blitz, d = 1 - 0.30 * weich(0, 6, this.t), p = (n, a) => V.plus(V.mal(L[n], n === 'uSonnenfarbe' ? 1 : d), V.mal(b, a)); return { ...L, uOben: p('uOben', 0.030), uMitte: p('uMitte', 0.045), uWarm: p('uWarm', 0.045), uUnten: p('uUnten', 0.03), uNebel: p('uNebel', 0.04), uSonnenfarbe: p('uSonnenfarbe', 0.95) }; }
  // Einmal fuer das Spiegelbild im Teich, einmal fuer das Bild selbst
  zeichne(b, schirm) {
    const im = b.spiegel ? 2.6 : 1, dick = b.spiegel ? 1.7 : 1; // im Wasser staerker, sonst verschlucken es die Wellen
    if (!this.schuesse.length) return; const gl = this.gl; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
    for (const s of this.schuesse) { this.prog.an({ uVP: b.vp, uSchirm: schirm, uPunkt: b.punkt, uVon: s.von, uOrt: s.ort, uT: s.t, uDauer: s.dauer, uF1: s.f1, uF2: s.f2, uArt: s.rakete ? 2 : s.art, uAchse: s.achse || [0, 1, 0], uWinkel: s.winkel || 0, uWeite: s.weite || 0, uSchweif: s.schweif || 0.42, uFall: s.fall || 0, uGlitzer: s.glitzer || 0, uBreite: (s.rakete ? 0.26 : s.regen ? 0.30 : 0.36) * dick, uHelle: (s.rakete ? 0.5 : s.regen ? 1.0 : 1.35) * im }); this.form.zeichne(gl.TRIANGLES, 0, (s.rakete ? RAKETE : STERNE) * this.proStern); }
    gl.disable(gl.BLEND); gl.depthMask(true);
  }
}
