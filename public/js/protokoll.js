// Das Protokoll: schreibt mit, was sie wann versucht und wie lange sie braucht, und schickt es an den Server.
// Gemessen wird nur die Zeit, in der die Seite zu sehen ist. Kein Standort, keine IP, kein Name.
const LEVEL = { 1: 'See', 2: 'Bahnhof', 3: 'Flohmarkt', 4: 'Tretboot', 5: 'Teich' };
// Mit diesen Aufgaben ist das Level geschafft
const LETZTE = new Set(['Schmetterling fangen', 'Datum', 'Gegenstand finden', 'Lied', 'Arm um die Schulter']);
const lies = k => { try { return localStorage.getItem(k); } catch { return null; } }, schreib = (k, w) => { try { localStorage.setItem(k, w); } catch { /* privates Fenster */ } };
// Am PC gleich nach jedem Ereignis schicken. Im Internet buendeln, denn dort zaehlt jedes Paeckchen zur kostenlosen Menge.
const AM_PC = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname), TAKT = AM_PC ? 1200 : 25000;
const zufall = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');

export class Protokoll {
  constructor({ an, ziel }) {
    const q = new URLSearchParams(location.search); if (q.has('ich')) schreib('timeless.ich', q.get('ich') === '0' ? '' : '1'); // ?ich=1 merkt sich: das ist mein eigenes Geraet
    this.an = an; this.ziel = ziel; this.offen = []; this.fehler = 0; this.nr = 0; this.stufe = 0; this.schnell = false;
    this.geraet = lies('timeless.geraet') || zufall(4); schreib('timeless.geraet', this.geraet); this.aufruf = (+lies('timeless.aufrufe') || 0) + 1; schreib('timeless.aufrufe', this.aufruf);
    this.lauf = `${this.geraet}-${this.aufruf}-${zufall(4)}`; this.art = matchMedia('(pointer: coarse)').matches ? 'Handy' : 'Computer';
    this.test = q.has('raum') || ['localhost', '127.0.0.1'].includes(location.hostname) || lies('timeless.ich') === '1';
    try { this.offen = JSON.parse(lies('timeless.protokoll') || '[]'); } catch { /* kaputter Rest, faengt leer an */ }
    this.pausiert = 0; this.weg = document.hidden ? performance.now() : null;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { this.merke('Seite verlassen'); this.weg = performance.now(); this.sende(true); } else { if (this.weg !== null) this.pausiert += performance.now() - this.weg; this.weg = null; this.merke('Zurück auf der Seite'); }
    });
    addEventListener('pagehide', () => this.sende(true)); addEventListener('online', () => this.sende()); this.merke('Seite geöffnet');
  }
  get geschafft() { return lies('timeless.geschafft') === '1'; } set geschafft(w) { schreib('timeless.geschafft', w ? '1' : ''); }
  uhr() { return ((this.weg ?? performance.now()) - this.pausiert) / 1000; }

  start() { this.ab = this.uhr(); this.merke('Gestartet'); }
  level(n) { this.stufe = n; this.levelAb = this.uhr(); this.aufgabeName = null; this.merke('Level begonnen'); }
  aufgabe(name) { if (this.aufgabeName === name) return; this.aufgabeName = name; this.aufgabeAb = this.zuletzt = this.uhr(); this.versuche = 0; this.merke('Aufgabe begonnen'); }
  // richtig: true oder false. null = ein Zwischenschritt, zaehlt nicht als Versuch
  versuch(eingabe, richtig) {
    if (richtig !== null) this.versuche++; this.merke(richtig === null ? 'Schritt' : 'Versuch', { eingabe, richtig, versuch: richtig === null ? null : this.versuche, seit: this.uhr() - this.zuletzt }); this.zuletzt = this.uhr();
    if (richtig && LETZTE.has(this.aufgabeName)) this.merke('Level gelöst');
  }
  merke(was, mehr = {}) {
    if (!this.an) return; const j = this.uhr(), sek = x => x === undefined || x === null ? null : Math.round(x * 10) / 10, inAufgabe = this.stufe && this.aufgabeName;
    this.offen.push({ id: `${this.lauf}-${++this.nr}`, lauf: this.lauf, nr: this.nr, zeit: Date.now(), geraet: this.geraet, aufruf: this.aufruf, art: this.art, test: this.test, schnell: this.schnell, level: this.stufe || null, levelname: LEVEL[this.stufe] || null, aufgabe: inAufgabe || null, was,
      eingabe: mehr.eingabe ?? null, richtig: mehr.richtig ?? null, versuch: mehr.versuch ?? null, hinweis: mehr.hinweis ?? null, seit: sek(mehr.seit), aufgabeZeit: inAufgabe ? sek(j - this.aufgabeAb) : null, levelZeit: this.stufe ? sek(j - this.levelAb) : null, gesamt: this.ab === undefined ? null : sek(j - this.ab) });
    if (this.offen.length > 3000) this.offen.splice(0, this.offen.length - 3000); this.sichere(); if (AM_PC || !this.bald) this.plane(TAKT);
  }
  plane(ms) { clearTimeout(this.bald); this.bald = setTimeout(() => { this.bald = null; this.sende(); }, ms); }
  sichere() { schreib('timeless.protokoll', JSON.stringify(this.offen)); }
  // Was nicht ankommt, bleibt auf dem Geraet und geht beim naechsten Mal mit. Doppelte erkennt der Server an der id.
  async sende(eilig) {
    if (!this.an || !this.offen.length) return; const teil = this.offen.slice(0, 80), text = JSON.stringify({ ereignisse: teil });
    if (eilig) { const letztes = teil.at(-1).id; if (letztes === this.eiliges) return; this.eiliges = letztes; navigator.sendBeacon?.(this.ziel, new Blob([text], { type: 'application/json' })); return; }
    if (this.unterwegs) return; this.unterwegs = true; let gut = false;
    try { gut = (await fetch(this.ziel, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: text })).ok; } catch { /* kein Netz */ }
    this.unterwegs = false;
    if (gut) { this.fehler = 0; const weg = new Set(teil.map(e => e.id)); this.offen = this.offen.filter(e => !weg.has(e.id)); this.sichere(); if (this.offen.length) this.plane(teil.length === 80 ? 100 : TAKT); } else { this.fehler++; this.plane(Math.min(120, 5 * 2 ** this.fehler) * 1000); }
  }
}
