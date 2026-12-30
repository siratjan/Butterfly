// Raum 5: die Treppe am Teich. Sie setzt die beiden hin, gibt die Jacke weiter und legt den Arm um die Schulter. Danach schliesst sich die Acht, und das Feuerwerk beginnt.
import { ruettle, TAU, klemm, misch, weich, naeher, V, farbe, Kamera, Form, Funken } from './kern.js';
import { Falter, Fuehrer, CYAN } from './falter.js';
import { mischLicht } from './see.js';
import { EINS, punkt, dir, bogen, acht } from './gelenk.js';
import { bauTeich, bauTeichlaub, TREPPE, OBEN, KANTE, LICHTER, bodenGlatt } from './teichufer.js';
import { Paar, TEMPO } from './paar.js';
import { Feuerwerk } from './feuerwerk.js';

const ABEND = { uOben: farbe('#3a5c9e'), uMitte: farbe('#a99bc0'), uWarm: farbe('#f0b796'), uUnten: farbe('#ffd9a6'), uNebel: farbe('#c9a7a4'), uSonnenfarbe: farbe('#ffb877', 2.0), uSonne: V.norm([-0.55, 0.46, 0.80]), uNebelD: 0.0040, uSterne: 0, uWolken: 1, uScheibe: 0, uKante: 0.9 };
const KALT = { uOben: farbe('#081231'), uMitte: farbe('#24407a'), uWarm: farbe('#3b5590'), uUnten: farbe('#5b74a8'), uNebel: farbe('#26396a'), uSonnenfarbe: farbe('#9fc0ff', 0.75), uSonne: V.norm([-0.50, 0.62, 0.72]), uNebelD: 0.0075, uSterne: 0.8, uWolken: 0.8, uScheibe: 0, uKante: 1.1 };
const WARM = { uOben: farbe('#0c1446'), uMitte: farbe('#4a4a94'), uWarm: farbe('#c4758c'), uUnten: farbe('#ffab74'), uNebel: farbe('#5a4a78'), uSonnenfarbe: farbe('#ff9d6c', 1.0), uSonne: V.norm([-0.42, 0.30, 0.86]), uNebelD: 0.0042, uSterne: 1, uWolken: 0.7, uScheibe: 0, uKante: 1.2 };
const T = TREPPE.tief, ABSTAND = 0.50;

export class Teich {
  constructor(buehne, ton, melde, texte, markt, see) {
    const gl = this.gl = buehne.gl; Object.assign(this, { buehne, ton, melde, texte, kamera: new Kamera(), zeiger: { x: 0, y: 0, da: false, unten: false }, mitSpiegel: true, t: 0, zeit: 0, phase: 'ankunft', licht: { ...ABEND }, schatten: markt.schatten, pStoff: markt.pStoff, pLaub: markt.pLaub, pWasser: see.pWasser, spur: new Float32Array(64) });
    this.kamera.nah = 0.05; this.wasser = new Form(gl, [-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1], [[0, 2]]); this.ort = bauTeich(gl); this.laub = bauTeichlaub(gl); this.paar = new Paar(gl); this.schar = new Falter(gl, 150); this.f = new Fuehrer(); this.funken = new Funken(gl, 1500); this.funken.boden = 0; this.feuer = new Feuerwerk(gl, ton); this.neu();
  }
  neu() { this.paar.neu(); this.feuer.neu(); Object.assign(this, { kalt: 0, warm: 0, nah: 0, dreh: 0, zug: null, wahl: null, fokus: null, leer: 0, tipp: 0, fehler: 0, gegriffen: false, schwarm: null, gemeldet: false, zuEnde: false, atem: 1, gesagt: null, plan: [] }); const { er, sie } = this.paar; er.mund = 0.30; sie.mund = 0.45; }
  betreten() { this.neu(); this.t = 0; this.f.p = [-1.2, 2, 4]; this.f.hell = 1.2; this.ton.stimmung('boot', 5, 1200); this.wechsle('ankunft'); this.rede([[0.9, this.texte.anfang, 3.4], [4.7, this.texte.aufgabe, 3.0], [8.1, this.texte.bedienung, 600, () => !this.gegriffen]]); }
  // Zum Testen: gleich ans Ende, beide sitzen schon, die Jacke liegt um ihre Schultern
  ansEnde() { const { er, sie, j } = this.paar; er.stelle(-0.25, -2.5 * T); sie.stelle(0.25, -2.5 * T); for (const f of [er, sie]) { f.setzeAuf(3, f.x); f.sitz = 1; f.nah = true; } j.wo = j.von = 'sie'; j.k = 1; this.nah = 1; this.warm = 1; this.legeArm(); er.arm = 1; this.zeit = 7.5; }
  // Uebersprungen: nach ansEnde im Dunkeln bis zur Endkarte vorspulen
  spule() { this.feuer.stumm = true; for (let i = 0; i < 600 && !this.zuEnde; i++) this.update(0.05); this.feuer.stumm = false; }
  wechsle(p) { const neu = { setzen: 'Auf die Treppe setzen', kalt: 'Jacke geben', arm: 'Arm um die Schulter' }[p]; if (neu) this.melde('aufgabe', neu); this.phase = p; this.zeit = 0; this.leer = 0; this.tipp = 0; this.zug = null; this.wahl = null; }
  sage(text, dauer) { if (this.gesagt === text) return; this.gesagt = text; this.melde('satz', text, dauer); }
  rede(l) { this.plan = l.map(([ab, text, dauer, wenn]) => ({ ab: this.t + ab, text, dauer, wenn })); }
  get rand() { return this.buehne.asp < 0.8 ? 1.12 : 1.72; } // so weit zur Seite sind die beiden noch im Bild
  anderer(f) { return f === this.paar.er ? this.paar.sie : this.paar.er; }

  /* ── Wen oder was trifft der Finger? ── */
  // Abstand zu einer Figur in Bildhoehen. Kopf und Huefte bilden eine Strecke
  fern(f, x, y) { const k = this.kamera, a = k.aufSchirm(f.kopfP), b = k.aufSchirm(punkt(f.rumpfM, [0, f.sitz > 0.5 ? -0.05 : -0.45, f.sitz > 0.5 ? 0.25 : 0])), px = x * k.asp, ax = a[0] * k.asp, bx = b[0] * k.asp, vx = bx - ax, vy = b[1] - a[1], u = klemm(((px - ax) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy + 1e-9)); return Math.hypot(px - ax - vx * u, y - a[1] - vy * u) - 0.22 / (a[2] * k.tan); }
  treffe(x, y, rand = 0.05) { const { er, sie } = this.paar, a = this.fern(er, x, y), b = this.fern(sie, x, y); return Math.min(a, b) > rand ? null : a < b ? er : sie; }
  // Punkt auf Treppe oder Weg unter einem Bildpunkt
  bodenpunkt(x, y) { const k = this.kamera, r = k.strahl(x, y); let p = k.auge; for (let i = 0; i < 260; i++) { p = V.plus(p, V.mal(r, 0.05)); if (p[1] < (p[2] > 0 ? 0 : bodenGlatt(p[2]))) break; } return [klemm(p[0], -this.rand, this.rand), klemm(p[2], KANTE - 2.1, -0.2)]; }
  vorPaar(x, y, vor = 0.34) { const k = this.kamera, { er, sie } = this.paar, m = V.plus(V.misch(er.brust, sie.brust, 0.5), [0, 0, vor]), r = k.strahl(x, y), d = V.punkt(V.minus(m, k.auge), k.vorn) / V.punkt(r, k.vorn); return V.plus(k.auge, V.mal(r, d)); }

  /* ── Greifen, ziehen, loslassen ── */
  druck(unten) {
    const z = this.zeiger; if (unten) { this.fokus = null; const f = this.spielbar ? this.treffe(z.x, z.y) : null; if (!f) return; const fuss = this.kamera.aufSchirm([f.x, bodenGlatt(f.z), f.z]); this.zug = { f, x0: z.x, y0: z.y, dx: fuss[0] - z.x, dy: fuss[1] - z.y, los: false }; ruettle(8); this.ton.nehmen(); return; }
    const g = this.zug; this.zug = null; if (!g || !g.los) return; const { er, sie } = this.paar;
    if (this.phase === 'setzen') this.geh(g.f, this.bodenpunkt(z.x + g.dx, z.y + g.dy));
    else if (g.f === er && this.amZiel(z.x, z.y)) this.phase === 'kalt' ? this.gibJacke() : this.legeArm();
    else { if (g.f === er && this.phase === 'kalt') { this.paar.wirf('er', 0.6); this.ton.stoff(0.6); } this.daneben(g.f === er ? (this.phase === 'kalt' ? 'Jacke woanders losgelassen' : 'Arm woanders losgelassen') : 'An ihr gezogen'); }
  }
  get spielbar() { return this.phase === 'setzen' || (this.phase === 'kalt' && this.zeit > 1.5) || (this.phase === 'arm' && this.zeit > 0.6) || (this.phase === 'ankunft' && this.zeit > 2.4); }
  amZiel(x, y) { const { er, sie } = this.paar, a = this.fern(sie, x, y); return a < 0.09 && a < this.fern(er, x, y) + 0.05; }
  ziehe(dx, dy, taste) { if (!taste) return; const l = [this.paar.er, this.paar.sie, 'treppe'], i = l.indexOf(this.fokus); this.fokus = l[(i + (dx < 0 ? 1 : -1) + 3 + (i < 0 ? (dx < 0 ? 0 : 1) : 0)) % 3]; this.gegriffen = true; }
  // Ohne Ziehen geht es auch: erst jemanden antippen, dann das Ziel
  tippe(x, y) {
    if (!this.spielbar) return; const { er, sie } = this.paar, t = this.fokus, f = t ? (t === 'treppe' ? null : t) : this.treffe(x, y); if (this.phase === 'ankunft') this.wechsle('setzen');
    if (this.phase === 'setzen') { if (f) { this.wahl = this.wahl === f ? null : f; this.griff(); } else if (this.wahl) { this.geh(this.wahl, t ? [this.wahl.x * 0.6, -3.4 * T] : this.bodenpunkt(x, y)); this.wahl = null; } return; }
    if (f === er) { this.wahl = this.wahl === er ? null : er; this.griff(); } else if (f === sie && this.wahl === er) { this.wahl = null; if (this.phase === 'kalt') { this.paar.wirf('hand', 0.3); this.paar.j.ziel = V.plus(V.misch(er.brust, sie.brust, 0.5), [0, 0.45, 0.35]); this.gibJacke(0.28); } else this.legeArm(); } else if (this.wahl) { this.wahl = null; this.daneben('Daneben getippt'); }
  }
  griff() { if (!this.gegriffen) { this.gegriffen = true; if (this.gesagt === this.texte.bedienung) this.sage('', 0); } }
  daneben(grund) { this.melde('versuch', grund, false); this.fehler++; this.leer += 5; this.ton.daneben(); ruettle([10, 40, 10]); const l = this.texte.falsch; this.sage(l[(this.fehler - 1) % l.length], 2.6); setTimeout(() => { this.gesagt = null; }, 2600); }
  geh(f, [x, z]) {
    const p = this.anderer(f); this.leer = Math.max(0, this.leer - 4); f.tempo = TEMPO * 1.25;
    if (z > KANTE - 0.12) { let i = klemm(Math.floor(-z / T), 3, TREPPE.stufen - 1); if (p.platz) { let q = x >= p.platz.x ? 1 : -1; if (Math.abs(p.platz.x + q * ABSTAND) > this.rand) q = -q; i = p.platz.i; x = p.platz.x + q * ABSTAND; } f.setzeAuf(i, x); this.ton.ablegen(); this.melde('versuch', `${f.istEr ? 'Ihn' : 'Sie'} auf die Treppe gesetzt`, null); }
    else { if (Math.abs(x - p.x) < 0.6 && Math.abs(z - p.z) < 0.5) x = p.x + (x >= p.x ? 0.62 : -0.62); f.steheAuf(); f.ziel = [x, Math.min(z, KANTE - 0.3)]; this.melde('versuch', `${f.istEr ? 'Ihn' : 'Sie'} oben abgestellt`, false); }
  }
  gibJacke(warte = 0) { this.melde('versuch', 'Ihr die Jacke gegeben', true); this.phase = 'warm'; this.zeit = -warte; this.wurf = false; this.zug = null; this.wahl = null; this.sage('', 0); this.plan = []; }
  legeArm() { const { er } = this.paar; if (this.phase === 'arm') this.melde('versuch', 'Arm um ihre Schulter gelegt', true); this.wechsle('finale'); this.armAn = true; this.sage('', 0); this.plan = []; this.ton.gefunden(); ruettle([15, 50, 30]); this.rede([[1.6, this.texte.finale, 4.5]]); }

  update(dt) {
    this.t += dt; this.zeit += dt; const t = this.t, z = this.zeit, k = this.kamera, asp = this.buehne.asp, hoch = asp < 0.8, { er, sie } = this.paar, Z = this.zeiger, g = this.zug;
    while (this.plan.length && this.plan[0].ab < t) { const p = this.plan.shift(); if (!p.wenn || p.wenn()) this.sage(p.text, p.dauer); }
    if (this.phase === 'ankunft' && z > 4.6) this.wechsle('setzen');
    /* Ziehen */
    if (g) {
      if (!g.los && Math.hypot((Z.x - g.x0) * asp, Z.y - g.y0) > 0.045) { g.los = true; this.wahl = null; this.griff(); if (this.phase === 'ankunft') { this.phase = 'setzen'; this.zeit = 0; this.melde('aufgabe', 'Auf die Treppe setzen'); } if (this.phase === 'kalt' && g.f === er) { this.paar.wirf('hand', 0.42); this.ton.stoff(1); } }
      if (g.los && this.phase === 'setzen') { const [x, y] = this.bodenpunkt(Z.x + g.dx, Z.y + g.dy); g.f.steheAuf(); g.f.tempo = TEMPO * 1.7; const p = this.anderer(g.f); g.f.ziel = [Math.abs(x - p.x) < 0.42 && Math.abs(y - p.z) < 0.4 ? p.x + (x >= p.x ? 0.42 : -0.42) : x, y]; if (Math.random() < dt * 26) { const w = Math.random() * TAU; this.funken.neu([x + Math.cos(w) * 0.22, bodenGlatt(y) + 0.12, y + Math.sin(w) * 0.12], [0, 0.20 + Math.random() * 0.25, 0], [0.35, 1.1, 1.35], 0.7, 0.014, 0); } }
      if (g.los && this.phase === 'kalt' && g.f === er) this.paar.j.ziel = V.plus(this.vorPaar(Z.x, Z.y), [0, 0.03, 0]);
      if (g.los && this.phase === 'arm' && g.f === er) er.griffZiel = this.vorPaar(Z.x, Z.y, 0.22);
    }
    er.griff = naeher(er.griff, g?.los && g.f === er && this.phase === 'arm' ? 1 : 0, this.armAn ? 3 : 7, dt);
    const puls = !this.gegriffen && this.phase === 'setzen' && z > 2.6 ? 0.22 + 0.22 * Math.sin(t * 2.6) : 0; for (const f of [er, sie]) f.gewaehlt = naeher(f.gewaehlt, g?.f === f ? (this.phase === 'setzen' ? 0.7 : g.los ? 0.12 : 0.4) : this.wahl === f ? 0.75 + 0.15 * Math.sin(t * 5) : this.fokus === f ? 0.5 : g?.los && f === sie && g.f === er && this.phase !== 'setzen' && this.amZiel(Z.x, Z.y) ? 0.5 : puls, 9, dt); this.paar.jGriff = naeher(this.paar.jGriff || 0, this.paar.j.wo === 'hand' ? 0.45 : this.paar.j.wo === 'er' ? er.gewaehlt : sie.gewaehlt, 9, dt);
    if (this.fokus === 'treppe' && Math.random() < dt * 30) this.funken.neu([(Math.random() - 0.5) * 1.6, 0.9, -1.2], [0, 0.3, 0], [0.35, 1.1, 1.35], 0.8, 0.014, 0);

    /* Ablauf */
    if (this.phase === 'setzen' && er.sitzt && sie.sitzt && !g) { this.melde('versuch', 'Beide sitzen', true); this.wechsle('ruhe'); this.sage('', 0); this.plan = []; this.ton.landen(); }
    if (this.phase === 'ruhe' && z > 2.6) { this.wechsle('kalt'); this.ton.stimmung('nacht', 5, 480); this.rede([[1.6, this.texte.kalt, 3.2], [5.4, this.texte.kaltFrage, 6]]); }
    if (this.phase === 'warm') { if (z > 0 && !this.wurf) { this.wurf = true; this.paar.wirf('sie', 0.95); this.ton.stoff(1); this.ton.landen(); ruettle([12, 40, 20]); } if (z > 3.4) { this.wechsle('arm'); this.rede([[0.3, this.texte.besser, 2.4], [3.3, this.texte.fehlt, 5]]); this.ton.stimmung('see', 5, 800); } }
    const tipps = this.texte.tipps[this.phase]; if (tipps && !g) { this.leer += dt; if (this.tipp < tipps.length && this.leer > 24 + this.tipp * 24) { this.melde('hinweis', tipps[this.tipp]); this.sage(tipps[this.tipp++], 6); } if (this.leer > 90) { this.leer = 40; this.tipp = tipps.length - 1; this.gesagt = null; } }
    const friert = this.phase === 'kalt' ? weich(0, 3.5, z) : this.phase === 'warm' ? 1 : this.phase === 'arm' || this.phase === 'finale' ? 0 : 0, gibt = this.phase === 'warm' ? weich(0.5, 2.2, z) : 0; this.kalt = naeher(this.kalt, this.phase === 'kalt' || this.phase === 'warm' ? friert * (1 - 0.45 * gibt) : 0, 1.3, dt); this.warm = naeher(this.warm, this.phase === 'warm' ? 0.35 * gibt : this.phase === 'arm' ? 0.5 : this.phase === 'finale' ? 1 : 0, 0.9, dt);
    sie.kalt = naeher(sie.kalt, friert * (1 - gibt), 2.6, dt); sie.halt = naeher(sie.halt, this.phase === 'warm' ? weich(0.7, 1.9, z) : this.phase === 'arm' || this.phase === 'finale' ? 1 : 0, 3, dt); if (this.armAn) er.arm = klemm(er.arm + dt / 1.5); const a = weich(0, 1, er.arm);
    if (this.phase === 'finale' && er.platz) { const q = sie.x >= er.x ? 1 : -1; er.platz.x = naeher(er.platz.x, sie.platz.x - q * 0.415, 1.4 * a, dt); er.x = er.platz.x; } er.neig = naeher(er.neig, 0.075 * a, 1.6, dt); sie.neig = naeher(sie.neig, 0.15 * a, 1.4, dt); sie.mund = naeher(sie.mund, sie.kalt > 0.3 ? -0.55 : this.phase === 'finale' ? 0.95 : this.phase === 'arm' || this.phase === 'warm' ? 0.7 : 0.45, 2, dt); er.mund = naeher(er.mund, this.phase === 'finale' ? 0.75 : this.phase === 'arm' ? 0.5 : this.phase === 'kalt' ? 0.05 : 0.30, 2, dt); sie.lid = this.phase === 'finale' && z > 2.4 && z < 5.2 ? 0.75 : 0;
    // Wohin die beiden schauen
    const vorn = f => [f.x + 0.4 * Math.sin(t * 0.31 + f.s * 9), 1.5, 7]; er.blick = sie.blick = null; if (g?.los) { const o = this.anderer(g.f); o.blick = this.phase === 'kalt' ? this.paar.j.P : g.f.kopfP; g.f.blick = this.phase === 'setzen' ? null : o.kopfP; } else if (this.phase === 'kalt') { er.blick = z > 3 && Math.sin(t * 0.5) > -0.5 ? sie.kopfP : vorn(er); sie.blick = [sie.x, 0.5, 2.6]; } else if (this.phase === 'warm') { er.blick = sie.kopfP; sie.blick = z > 1.4 ? er.kopfP : [sie.x, 0.5, 2.6]; } else if (this.phase === 'arm') { sie.blick = Math.sin(t * 0.6) > 0 ? er.kopfP : vorn(sie); er.blick = Math.sin(t * 0.43 + 2) > 0.2 ? sie.kopfP : vorn(er); } else if (this.phase === 'finale' && z > 2) er.blick = sie.blick = [this.feuer.schau, 9 + 14 * weich(8, 12, z), 60]; else { const o = f => { const p = this.anderer(f); return p.v > 0.3 || p.sitz > 0.5 && f.sitz < 0.5 || (this.phase === 'ruhe' && f === sie) ? p.kopfP : vorn(f); }; er.blick = o(er); sie.blick = o(sie); }
    this.paar.update(dt, t);
    // Atemwolken
    if (sie.kalt > 0.5 || er.sitz > 0.9 && this.kalt > 0.6) { this.atem -= dt; if (this.atem < 0) { this.atem = 1.9; this.hauch = [sie, er][(this.hauchNr = (this.hauchNr || 0) + 1) % 3 === 2 ? 1 : 0]; } if (this.atem > 1.35 && Math.random() < dt * 42 && this.hauch) { const L = this.hauch.kopfM, m = punkt(L, [0, -0.072, 0.105]), r = V.norm(dir(L, [0, -0.15, 1])); this.funken.neu(m, V.plus(V.mal(r, 0.34 + Math.random() * 0.16), [(Math.random() - 0.7) * 0.10, 0.03 + Math.random() * 0.05, 0]), [0.050, 0.060, 0.078], 1.2 + Math.random() * 0.6, 0.075, -0.05); } }

    /* Licht und Klang */
    const L = mischLicht(ABEND, KALT, weich(0, 1, Math.max(this.kalt, weich(0, 0.05, this.warm)))); this.licht = this.warm > 0.001 ? mischLicht(L, WARM, weich(0, 1, this.warm)) : L; this.nacht = Math.max(this.kalt, weich(0, 0.35, this.warm)); this.wehe = 0.22 + 0.95 * this.kalt + 0.10 * Math.sin(t * 0.7); this.ton.fahrt(0.04 + 0.42 * this.kalt);

    /* Kamera: vom Wasser auf die Treppe, dann nah heran, im Finale um die beiden herum */
    const sitzen = er.sitz > 0.5 && sie.sitz > 0.5, naheZiel = this.phase === 'ruhe' || this.phase === 'kalt' || this.phase === 'warm' || this.phase === 'arm' || this.phase === 'finale' ? 1 : 0; this.nah = naeher(this.nah, naheZiel, 1.1, dt); const n = weich(0, 1, this.nah), an = weich(0, 5, t), mitte = sitzen ? V.plus(V.misch(er.rumpfM.slice(12, 15), sie.rumpfM.slice(12, 15), 0.5), [0, 0.36, 0.05]) : [0, 1.2, -1.2]; this.mitte = V.misch(this.mitte || mitte, mitte, 1 - Math.exp(-2.5 * dt)); const c = this.mitte;
    let fov = hoch ? 1.0 : asp < 1.3 ? 0.9 : 0.78; const w = (1 - an) * 0.85 + 0.05 * Math.sin(t * 0.21), weg = misch(hoch ? 6.4 : 6.2, 9.5, 1 - an); let auge = [Math.sin(w) * weg, misch(2.35, 1.1, 1 - an), -1.9 + Math.cos(w) * weg], ziel = [0, hoch ? 1.62 : 1.86, -2.0]; const na = 0.16 * Math.sin(t * 0.17), nw = hoch ? 2.70 : 2.45; auge = V.misch(auge, V.plus(c, [Math.sin(na) * nw, 0.30, Math.cos(na) * nw]), n); ziel = V.misch(ziel, V.plus(c, [0, hoch ? 0.10 : 0.03, 0]), n);
    const blick = V.norm(V.minus(ziel, auge)); let pose = { auge, gier: Math.atan2(blick[0], -blick[2]), nick: Math.asin(blick[1]) };
    if (this.phase === 'finale') { const u = weich(3.2, 9.6, z), wi = misch(na, Math.PI, u), r = misch(nw, hoch ? 4.3 : 3.9, u), a2 = V.plus(c, [Math.sin(wi) * r, misch(0.30, 1.28, u) + 0.25 * Math.sin(u * Math.PI), Math.cos(wi) * r]), b2 = V.norm(V.minus(c, a2)); fov = misch(fov, hoch ? 1.15 : 1.0, u); const endNick = hoch ? 0.06 : 0.12; pose = { auge: a2, gier: Math.atan2(b2[0], -b2[2]), nick: misch(Math.asin(b2[1]), endNick, weich(0.45, 1, u)) }; this.ende = V.plus(c, [0, 1.28, -(hoch ? 4.3 : 3.9)]); this.endNick = endNick;
      if (z > 11 && !this.gemeldet) { this.gemeldet = true; this.melde('geloest', 5); this.ton.stimmung('tag', 6, 1300); } if (z > 18 && !this.zuEnde) { this.zuEnde = true; this.melde('teichfertig'); } }
    Object.assign(k, pose); k.fov = fov; k.roll = 0; k.rechne(asp); if (this.phase === 'finale' && z > 11.2 && this.texte.feuerwerk) { this.feuer.update(dt, k, { hoch: Math.tan(hoch ? 0.435 : 0.39), breit: Math.min(Math.tan(fov / 2) * asp * 0.86, (hoch ? 6 : 3.3) / 17) }, hoch); this.licht = this.feuer.beleuchte(this.licht); } this.falter(t, dt, z, Math.tan(fov / 2), asp, hoch, c);
    // Kerzenlicht der Leuchten auf den Wangen, dazu ein Schein vor den beiden, damit die Gesichter zu sehen sind
    const kl = V.misch(V.mal(CYAN, 0.7), [2.6, 1.35, 0.55], 0.25 + 0.75 * Math.max(1 - this.kalt, this.warm)), fl = 0.94 + 0.06 * Math.sin(t * 9) * Math.sin(t * 5.3); this.schein = { uFalter: V.misch([LICHTER[1][0] - 0.6, 2.2, 1.2], V.plus(c, [1.25, 0.75, 1.55]), n), uFalterfarbe: V.mal(kl, fl * misch(0.5, 1.15, this.nacht) * misch(2.2, 1.3, n)) };
  }

  falter(t, dt, z, tan, asp, hoch, c) {
    const f = this.f, S = this.schar, k = this.kamera; f.fliege(this.phase === 'finale' ? [c[0] + Math.sin(t * 0.8) * 1.0, c[1] + 1.0 + 0.2 * Math.sin(t * 1.7), c[2] + 0.8 + Math.cos(t * 0.8) * 0.8] : [c[0] + Math.sin(t * 0.55) * misch(1.5, 0.75, this.nah), c[1] + misch(0.9, 1.02, this.nah) + 0.22 * Math.sin(t * 1.3), c[2] + misch(2.6, 0.35, this.nah) + Math.cos(t * 0.55) * 0.7], dt, 5, 3); f.haltung(k.auge, dt, 0); S.leeren(); f.setze(S, misch(0.15, 0.10, this.nah));
    if (this.phase === 'finale') { // Aus dem Teich steigen Schmetterlinge und schliessen die ganze Acht
      this.schwarm ??= []; if (z > 3.4 && this.schwarm.length < 140 && Math.random() < dt * 30) { const w = Math.random() * TAU, r = 1.0 + Math.random() * 3; this.schwarm.push({ p: [c[0] + Math.cos(w) * r, 0.1, 0.8 + Math.random() * 4], v: [0, 0.5 + Math.random() * 0.4, 0], ph: Math.random() * 9, a: 0, gr: misch(0.20, 0.34, Math.random()), u: Math.random(), fw: [0, 1, 0] }); }
      const da = weich(8.2, 11.6, z), ab = 17, a = Math.min(ab * tan * asp * 0.86, hoch ? 6 : 3.3), m = V.plus(this.ende, [0, Math.tan(hoch ? 0.435 : 0.39) * ab, ab]);
      this.schwarm.forEach((b, nr) => { b.a += dt; const u = TAU / 4 - (nr + 0.5) / 140 * TAU + 0.05 * t, welt = q => V.plus(m, [-q[0] * a, q[1] * a, q[2] * a]), q = acht(u), q2 = acht(u - 0.02), w = b.ph + t * 0.6, reif = da * weich(0.4, 2.6, b.a), frei = [c[0] + Math.cos(w) * (1.3 + b.u * 1.6), c[1] + 0.3 + b.u * 1.5 + 0.3 * Math.sin(w * 1.7), c[2] + 1.6 + Math.sin(w) * (0.9 + b.u)], ziel = V.misch(frei, V.plus(welt(q), [Math.sin(t * 1.3 + b.ph) * 0.06, Math.cos(t * 1.6 + b.ph) * 0.06, 0]), reif), zug = misch(1.3, 4.2, reif), br = misch(1.9, 3.2, reif);
        for (let i = 0; i < 3; i++) { b.v[i] += (ziel[i] - b.p[i]) * zug * dt; b.v[i] *= Math.exp(-br * dt); b.p[i] += b.v[i] * dt; } b.p[1] = Math.max(0.1, b.p[1]); b.fw = V.norm(V.misch(b.fw, V.norm(V.misch(V.plus(b.v, [0, 0.01, 0]), V.minus(welt(q2), welt(q)), reif)), 1 - Math.exp(-4 * dt)));
        S.setze(b.p, b.gr * misch(0.32, 1, weich(0.35, 1, reif)), b.fw, V.norm(V.plus(V.norm(V.minus(k.auge, b.p)), [0.2 * Math.sin(b.ph), 0.4, 0])), 0.1 + 0.62 * (1 + Math.sin(t * 11 + b.ph * 3)), 1.15 * weich(0, 0.6, b.a), CYAN); });
    }
    S.fertig(); this.funken.update(dt || 0.001);
  }

  vorher() { const l = V.norm(V.plus(this.licht.uSonne, [0, 0.15, 0])); this.schatten.beginne(l, V.misch([0, 1.3, -2.0], this.mitte, this.nah), misch(2.9, 1.5, this.nah)); this.paar.male({ uVP: this.schatten.vp, uZeit: this.t }, true, this.wehe); this.schatten.fertig(); }
  zeichne(B, b) {
    const k = this.kamera, sp = b.spiegel, t = this.t, U = { ...this.licht, ...this.schein, uVP: b.vp, uAuge: k.auge, uZeit: t, uPunkt: b.punkt, uSchatten: this.schatten.bild, uSchattenVP: this.schatten.vp, uVersatz: 0.012, uFrei: 0, uGlut: misch(1.1, 2.4, this.nacht), uAbend: misch(0.45, 1, this.nacht), uFuell: 9999, uSommer: 1, uUnter: sp ? 0 : -9, uM: EINS, uDeckel: 0, uGelenk: [0, 0], uKR: k.rechts, uKO: k.oben, uKV: k.vorn, uEigen: 0.20 };
    B.himmel(k, U, sp); this.pStoff.an(U); this.ort.zeichne(); this.pLaub.an(U); this.laub.zeichne(); this.paar.male(U, false, this.wehe, sp); if (sp) { this.feuer.zeichne(b, [B.ziele.spiegel.b, B.ziele.spiegel.h]); this.schar.zeichne(b); return; }
    this.pWasser.an(U, { uSpiegel: B.ziele.spiegel.bild, uSchirm: [B.ziele.b, B.ziele.h], uSpur: this.spur }); this.wasser.zeichne(); this.schar.zeichne(b); this.feuer.zeichne(b, [B.ziele.b, B.ziele.h]); this.funken.zeichne(b);
  }
}
