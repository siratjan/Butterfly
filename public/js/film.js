// Das Video nach dem Finale: laden, gross zeigen, abspielen und danach wieder zurueck in die 3D-Welt
export class Film {
  // auf/zu: was die Seite tut, wenn das Video kommt und geht (Ton aus, 3D anhalten)
  constructor(kiste, { quelle, texte, auf, zu }) {
    Object.assign(this, { kiste, quelle, texte, auf, zu, offen: false, gesehen: false, anteil: 0 }); const $ = s => kiste.querySelector(s);
    this.v = $('video'); this.stand = $('.stand'); this.los = $('.los'); this.weg = $('.weg');
    this.los.onclick = () => this.spiele(); this.weg.onclick = () => this.schliesse();
    this.v.addEventListener('ended', () => { this.gesehen = true; this.schliesse(true); });
    this.v.addEventListener('playing', () => { this.sage(''); this.los.hidden = true; this.kiste.classList.add('laeuft'); this.regt(); });
    this.v.addEventListener('pause', () => this.kiste.classList.remove('laeuft'));
    this.v.addEventListener('error', () => { if (this.v.getAttribute('src')) this.kaputt(); });
    for (const e of ['pointermove', 'pointerdown', 'keydown']) kiste.addEventListener(e, () => this.regt());
    addEventListener('keydown', e => { if (e.key === 'Escape' && this.offen) this.schliesse(); });
    addEventListener('popstate', () => { if (this.offen) this.schliesse(); }); // Zurueck-Taste am Handy schliesst nur das Video
  }
  // Schon vorher aufrufen, dann ist es da, wenn sie auf den Knopf drueckt
  lade() { return this.ladung ??= this.hole().catch(e => { this.ladung = null; throw e; }); }
  async hole() {
    const a = await fetch(this.quelle, { headers: { Range: 'bytes=0-1' } }); if (!a.ok) throw new Error(`Video: ${a.status}`);
    if (a.status === 206) { a.body?.cancel(); this.v.preload = 'auto'; this.v.src = this.quelle; return; }
    // Der einfache Server am PC liefert nur ganze Dateien. iPhones spielen so nichts ab, deshalb erst ganz laden und dann aus dem Speicher zeigen.
    const n = +a.headers.get('content-length') || 0, leser = a.body.getReader(), teile = []; let da = 0;
    for (;;) { const { done, value } = await leser.read(); if (done) break; teile.push(value); da += value.length; this.anteil = n ? Math.min(1, da / n) : 0; if (this.wartet) this.sage(this.ladetext()); }
    this.v.src = URL.createObjectURL(new Blob(teile, { type: 'video/mp4' }));
  }
  ladetext() { return this.texte.laedt + (this.anteil ? ` ${Math.floor(this.anteil * 100)} %` : ''); }
  sage(t) { this.stand.textContent = t; }
  regt() { this.kiste.classList.add('wach'); clearTimeout(this.uhr); this.uhr = setTimeout(() => this.kiste.classList.remove('wach'), 2600); }
  kaputt() { this.wartet = false; this.ladung = null; this.v.removeAttribute('src'); if (!this.offen) return; this.sage(this.texte.fehler); this.los.textContent = this.texte.nochmal; this.los.hidden = false; }

  zeige() {
    if (this.offen) return; this.offen = true; this.auf(); this.kiste.inert = false; this.kiste.classList.add('da'); this.regt(); history.pushState({ film: true }, ''); this.spiele();
    // Am Handy, wo es geht: Vollbild und quer
    if (matchMedia('(pointer: coarse)').matches) this.kiste.requestFullscreen?.({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
    this.v.focus({ preventScroll: true });
  }
  async spiele() {
    this.los.hidden = true;
    try {
      if (!this.v.getAttribute('src')) { this.wartet = true; this.sage(this.ladetext()); await this.lade(); this.wartet = false; }
      if (!this.offen) return; this.sage(''); await this.v.play();
    } catch (e) {
      this.wartet = false; if (!this.offen || e.name === 'AbortError') return;
      if (e.name === 'NotAllowedError') { this.sage(''); this.los.textContent = this.texte.start; this.los.hidden = false; } else this.kaputt();
    }
  }
  schliesse(ganz) {
    if (!this.offen) return; this.offen = false; const bis = ganz === true ? null : this.v.currentTime; this.wartet = false; this.v.pause(); try { this.v.currentTime = 0; } catch { /* noch nichts geladen */ }
    this.kiste.classList.remove('da', 'laeuft'); this.kiste.inert = true; this.sage(''); this.los.hidden = true;
    if (document.fullscreenElement) { screen.orientation?.unlock?.(); document.exitFullscreen().catch(() => {}); } if (history.state?.film) history.back();
    this.zu(this.gesehen, bis);
  }
}
