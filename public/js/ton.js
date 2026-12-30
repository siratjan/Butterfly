// Alle Klaenge entstehen hier, es werden keine Tondateien geladen.
const AKKORDE = { see: [110, 164.8, 246.9, 277.2, 329.6], nacht: [92.5, 138.6, 185, 277.2, 415.3], glut: [82.4, 123.5, 207.7, 246.9, 311.1], tag: [146.8, 220, 293.7, 370, 440], boot: [130.8, 196, 246.9, 329.6, 392] };
export class Ton {
  constructor() { this.stumm = false; }
  start() {
    if (this.ac) { this.ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const ac = this.ac = new AC(); this.laut = ac.createGain(); this.laut.gain.value = this.stumm ? 0 : 0.9; this.laut.connect(ac.destination);
    const dl = ac.createDelay(1), fb = ac.createGain(), lp = ac.createBiquadFilter(); dl.delayTime.value = 0.34; fb.gain.value = 0.44; lp.type = 'lowpass'; lp.frequency.value = 2600;
    dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(this.laut); this.bus = ac.createGain(); this.bus.connect(this.laut); this.bus.connect(dl);
    this.teppich = ac.createGain(); this.teppich.gain.value = 0; this.teppich.gain.linearRampToValueAtTime(0.05, ac.currentTime + 4);
    this.filter = ac.createBiquadFilter(); this.filter.type = 'lowpass'; this.filter.frequency.value = 900;
    const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 260; lfo.connect(lg); lg.connect(this.filter.frequency); lfo.start();
    this.stimmen = AKKORDE.see.map((f, i) => [-4, 4].map(d => { const o = ac.createOscillator(); o.type = i < 2 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = d; o.connect(this.filter); o.start(); return o; }));
    this.filter.connect(this.teppich); this.teppich.connect(this.bus);
    const n = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), q = n.getChannelData(0); let l = 0; for (let i = 0; i < q.length; i++) { l = l * 0.96 + (Math.random() * 2 - 1) * 0.04; q[i] = l * 4; } this.geraeusch = n;
    const w = ac.createBufferSource(); w.buffer = n; w.loop = true; this.windF = ac.createBiquadFilter(); this.windF.type = 'bandpass'; this.windF.frequency.value = 300; this.windF.Q.value = 0.6; this.wind = ac.createGain(); this.wind.gain.value = 0; w.connect(this.windF); this.windF.connect(this.wind); this.wind.connect(this.laut); w.start();
  }
  toene(liste) { if (!this.ac) return; const n = this.ac.currentTime + 0.03; for (const [f, ab, dauer, laut, zu] of liste) {
    const o = this.ac.createOscillator(), g = this.ac.createGain(), s = n + ab; o.frequency.setValueAtTime(f, s); if (zu) o.frequency.exponentialRampToValueAtTime(zu, s + dauer * 0.8);
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(laut, s + Math.min(0.04, dauer * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, s + dauer); o.connect(g); g.connect(this.bus); o.start(s); o.stop(s + dauer + 0.05); } }
  stimmung(name, dauer = 4, filter = 900) { if (!this.ac) return; const t = this.ac.currentTime; AKKORDE[name].forEach((f, i) => this.stimmen[i].forEach(o => o.frequency.setTargetAtTime(f, t, dauer / 3))); this.filter.frequency.setTargetAtTime(filter, t, dauer / 3); }
  auftakt() {
    const N = [880, 987.8, 1108.7, 1318.5, 1480, 1760, 2217.5], l = [[330, 0, 1.6, 0.05, 990], [660, 0.1, 1.5, 0.02, 1980]];
    for (let i = 0; i < 20; i++) l.push([N[(i * 3 + i % 2) % N.length], 1.5 + i * 0.08 + Math.random() * 0.04, 0.9, 0.028]);
    [220, 277.2, 329.6, 440].forEach((f, i) => l.push([f, 4.1 + i * 0.06, 3.2, 0.035])); this.toene(l);
  }
  verloeschen() { this.stimmung('nacht', 6, 380); const N = [1760, 1480, 1318.5, 1108.7, 987.8, 880, 740, 659.3, 554.4, 440, 370, 277.2]; this.toene(N.map((f, i) => [f, 0.2 + i * 0.34, 1.6, 0.022 * (1 - i * 0.04)])); }
  tropfen() { const f = 900 + Math.random() * 700; this.toene([[f, 0, 0.35, 0.018, f * 1.6]]); }
  flattern() { this.toene([[1480, 0, 0.3, 0.02, 1975], [1760, 0.07, 0.3, 0.016, 2350]]); }
  landen() { this.toene([[554.4, 0, 1.6, 0.03], [830.6, 0.12, 1.8, 0.024]]); }
  gefunden() { this.toene([[440, 0, 2.4, 0.04], [554.4, 0.09, 2.4, 0.036], [659.3, 0.18, 2.6, 0.034], [830.6, 0.3, 2.8, 0.028], [1108.7, 0.45, 3.2, 0.024]]); }
  nehmen() { this.toene([[523, 0, 0.16, 0.022, 784], [1046, 0.05, 0.3, 0.012]]); }
  ablegen() { this.toene([[392, 0, 0.14, 0.018, 262]]); }
  // Der Deckel springt auf: heller, langer Klang
  kling() { this.toene([[2349, 0, 1.6, 0.034], [3520, 0, 1.3, 0.024], [5274, 0.002, 0.9, 0.018], [7040, 0.004, 0.6, 0.010], [1175, 0, 0.1, 0.03]]); }
  zuenden() { if (!this.ac) return; const t = this.ac.currentTime, q = this.ac.createBufferSource(), f = this.ac.createBiquadFilter(), g = this.ac.createGain(); q.buffer = this.geraeusch; f.type = 'highpass'; f.frequency.value = 1800; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.02); g.gain.exponentialRampToValueAtTime(0.05, t + 0.16); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); q.connect(f); f.connect(g); g.connect(this.bus); q.start(t, Math.random()); q.stop(t + 1); }
  // Stoff raschelt: die Jacke wird ausgezogen oder umgelegt
  stoff(k = 1) { if (!this.ac) return; const t = this.ac.currentTime, q = this.ac.createBufferSource(), f = this.ac.createBiquadFilter(), g = this.ac.createGain(); q.buffer = this.geraeusch; f.type = 'bandpass'; f.Q.value = 0.5; f.frequency.setValueAtTime(1500, t); f.frequency.linearRampToValueAtTime(900, t + 0.5); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.35 * k, t + 0.08); g.gain.linearRampToValueAtTime(0.12 * k, t + 0.22); g.gain.linearRampToValueAtTime(0.28 * k, t + 0.34); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7); q.connect(f); f.connect(g); g.connect(this.laut); q.start(t, Math.random()); q.stop(t + 0.8); }
  // Ein Tritt ins Pedal: das Schaufelrad schiebt Wasser
  platsch(k = 1) { if (!this.ac) return; const t = this.ac.currentTime, q = this.ac.createBufferSource(), f = this.ac.createBiquadFilter(), g = this.ac.createGain(); q.buffer = this.geraeusch; f.type = 'bandpass'; f.Q.value = 0.7; f.frequency.setValueAtTime(520 + Math.random() * 260, t); f.frequency.exponentialRampToValueAtTime(240, t + 0.4); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16 * k, t + 0.07); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5); q.connect(f); f.connect(g); g.connect(this.laut); q.start(t, Math.random()); q.stop(t + 0.6); }
  // Feuerwerk ueber dem Teich: weit weg, darum kommt der Knall spaeter als das Licht
  feuer(quelle, art, von, bis, dauer, ab, seite, guete = 0.7) {
    const ac = this.ac, t = ac.currentTime + ab, q = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); q.buffer = quelle; f.type = art; f.Q.value = guete; f.frequency.setValueAtTime(von, t); f.frequency.exponentialRampToValueAtTime(bis, t + dauer * 0.7); q.connect(f); f.connect(g);
    if (!this.feuerbus) { const c = this.feuerbus = ac.createDynamicsCompressor(); c.threshold.value = -20; c.ratio.value = 6; c.attack.value = 0.004; c.release.value = 0.3; const leiser = ac.createGain(); leiser.gain.value = 0.5; c.connect(leiser); leiser.connect(this.bus); }
    if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = seite; g.connect(p); p.connect(this.feuerbus); } else g.connect(this.feuerbus);
    q.start(t, Math.random() * 0.6); q.stop(t + dauer + 0.05); return [g.gain, t];
  }
  rakete(k, seite) { if (!this.ac) return; const [g, t] = this.feuer(this.geraeusch, 'bandpass', 500, 1700, 1.2, 0.1, seite, 2.5); g.setValueAtTime(0.0001, t); g.linearRampToValueAtTime(0.10 * k, t + 0.35); g.exponentialRampToValueAtTime(0.0001, t + 1.2); }
  knall(k, seite, knistert) {
    if (!this.ac) return; const ab = 0.32 + Math.random() * 0.08; let [g, t] = this.feuer(this.geraeusch, 'lowpass', 1500, 90, 1.5, ab, seite); g.setValueAtTime(0.0001, t); g.exponentialRampToValueAtTime(0.85 * k, t + 0.012); g.exponentialRampToValueAtTime(0.16 * k, t + 0.22); g.exponentialRampToValueAtTime(0.0001, t + 1.5);
    const o = this.ac.createOscillator(), h = this.ac.createGain(); o.frequency.setValueAtTime(105, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.35); h.gain.setValueAtTime(0.0001, t); h.gain.exponentialRampToValueAtTime(0.30 * k, t + 0.015); h.gain.exponentialRampToValueAtTime(0.0001, t + 0.6); o.connect(h); h.connect(this.feuerbus); o.start(t); o.stop(t + 0.65);
    if (!knistert) return; if (!this.prasseln) { const ac = this.ac, n = this.prasseln = ac.createBuffer(1, ac.sampleRate * 2.4, ac.sampleRate), q = n.getChannelData(0); let l = 0; for (let i = 0; i < q.length; i++) { if (Math.random() < 42 / ac.sampleRate) l = 0.3 + Math.random() * 0.7; l *= 0.994; q[i] = l * (Math.random() * 2 - 1); } }
    [g, t] = this.feuer(this.prasseln, 'highpass', 2600, 3400, 1.7, ab + 0.75, seite); g.setValueAtTime(0.0001, t); g.linearRampToValueAtTime(0.10 * k, t + 0.25); g.exponentialRampToValueAtTime(0.0001, t + 1.7);
  }
  laterne(i) { const N = [392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5]; this.toene([[N[i % N.length], 0, 2.2, 0.034], [N[i % N.length] * 2, 0.03, 1.6, 0.014], [N[i % N.length] * 1.5, 0.12, 1.8, 0.010]]); }
  vogel() { const f = 2300 + Math.random() * 1400, n = 2 + (Math.random() * 4 | 0); this.toene(Array.from({ length: n }, (_, i) => [f * (1 + 0.12 * Math.sin(i * 2)), i * 0.13, 0.11, 0.006, f * (1.15 + Math.random() * 0.2)])); }
  daneben() { this.toene([[233, 0, 0.7, 0.03, 185]]); }
  fahrt(v) { if (!this.ac) return; const t = this.ac.currentTime; this.wind.gain.setTargetAtTime(v * 0.10, t, 0.3); this.windF.frequency.setTargetAtTime(260 + v * 520, t, 0.4); }
  schalte(stumm) { this.stumm = stumm; if (this.ac) this.laut.gain.setTargetAtTime(stumm || this.still ? 0 : 0.9, this.ac.currentTime, 0.1); }
  // Ganz still, solange das Video laeuft. Danach gilt wieder, was am Tonknopf eingestellt ist.
  ruhe(an) {
    this.still = an; clearTimeout(this.ruheUhr); if (!this.ac) return; const g = this.laut.gain, t = this.ac.currentTime; g.cancelScheduledValues(t);
    if (an) { g.setTargetAtTime(0, t, 0.05); this.ruheUhr = setTimeout(() => { if (this.still) this.ac.suspend(); }, 350); } else { this.ac.resume(); g.setTargetAtTime(this.stumm ? 0 : 0.9, t, 0.6); }
  }
}
