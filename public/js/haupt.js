// Ablauf: Start, Raum 1 (See und Rosentunnel), Raum 2 (Bahnhof und Datumsfrage), Raum 3 (Flohmarkt), Raum 4 (Tretboot und Lied), Raum 5 (Treppe am Teich), Ende, Video
import { INHALT } from '../inhalt.js';
import { Buehne, misch, klemm } from './kern.js';
import { Ton } from './ton.js';
import { See } from './see.js';
import { Bahnhof } from './bahnhof.js';
import { Markt } from './markt.js';
import { Maschsee } from './maschsee.js';
import { Teich } from './teich.js';
import { stelle } from './frage.js';
import { Film } from './film.js';
import { Protokoll } from './protokoll.js';

const $ = s => document.querySelector(s), ton = new Ton(), satz = $('#satz'), leinwand = $('#welt');
const buch = new Protokoll(INHALT.protokoll);
const direkt = +new URLSearchParams(location.search).get('raum') || 1; // zum Testen: ?raum=2 springt zum Bahnhof, ?raum=3 zum Flohmarkt, ?raum=4 aufs Tretboot, ?raum=5 an den Teich, ?raum=6 ans Finale mit dem Video (zaehlt im Protokoll als Testlauf)
let buehne, raeume = {}, raum, zeit = 0, letzte = 0, satzUhr = 0, satzAuf = 0, blende = { von: 1, zu: 0, t: 0, dauer: 2 };
// tempo: 3 = Schnellgang. lauf: zaehlt die Raumwechsel, damit nach einem Sprung nichts Altes mehr nachkommt
let tempo = 1, lauf = 0, springt = false, uhren = [], fragen = null;
const warte = s => new Promise(r => uhren.push([zeit + s, r]));

function sage(text, dauer = 4.5) {
  clearTimeout(satzUhr); clearTimeout(satzAuf); satz.classList.remove('da'); if (!text) return;
  satzAuf = setTimeout(() => { satz.textContent = text; satz.classList.add('da'); }, satz.textContent && satz.textContent !== text ? 260 : 0);
  satzUhr = setTimeout(() => satz.classList.remove('da'), dauer * 1000 / tempo);
}
function geloest(n) { document.querySelectorAll('#acht .teil').forEach((p, i) => p.classList.toggle('an', i < n)); $('#acht').setAttribute('aria-label', `${n} von 5 Räumen gelöst`); }
const ueberblenden = (farbe, dauer) => new Promise(r => { buehne.blende.farbe = farbe; blende = { von: buehne.blende.menge, zu: 1, t: 0, dauer, fertig: r }; });
const oeffnen = dauer => { blende = { von: 1, zu: 0, t: 0, dauer }; };

// Jeder Raum bekommt seine eigene Leitung. Was ein verlassener Raum noch sagen will, faellt weg.
const leitung = name => (...a) => { if (!springt && raum === raeume[name]) melde(...a); };
async function melde(was, a, b) {
  const l = lauf, weiter = async (farbe, wohin) => { sage(''); await ueberblenden(farbe, 1.8); if (l === lauf) wohin(); };
  if (was === 'satz') sage(a, b);
  if (was === 'aufgabe') buch.aufgabe(a); if (was === 'versuch') buch.versuch(a, b); if (was === 'hinweis') buch.merke('Hinweis gezeigt', { hinweis: a });
  if (was === 'geloest') { geloest(a); ton.gefunden(); }
  if (was === 'fertig') { sage(''); ton.stimmung('glut', 3, 1100); await ueberblenden([2.6, 0.86, 0.36], 1.5); if (l === lauf) zumBahnhof(); }
  if (was === 'frage') {
    sage(''); fragen = new AbortController(); const f = INHALT.fragen[a || 'bahnhof']; buch.aufgabe(a === 'lied' ? 'Lied' : 'Datum');
    const antwort = stelle(f, $('#frage'), { abbruch: fragen.signal, beiVersuch(eingabe, richtig, hinweis) { buch.versuch(eingabe, richtig); if (hinweis) buch.merke('Hinweis gezeigt', { hinweis }); }, beiFehler(n) { const w = f.aufdecken?.[n]; if (w) { raum.verrate(w); buch.merke('Hinweis gezeigt', { hinweis: `Auf dem Handy erscheint: ${w}` }); } } }); if (a === 'lied') rahmen();
    const richtig = await antwort; if (l !== lauf) return; raum.geloest(); if (a === 'lied') return;
    geloest(2); sage(richtig ? f.richtig : f.trotzdem, 5); await warte(6.2); if (l === lauf) weiter([1.5, 1.12, 0.72], zumMarkt);
  }
  if (was === 'marktfertig') weiter([1.2, 1.25, 1.2], zumBoot);
  if (was === 'bootfertig') weiter([0.9, 0.55, 0.42], zumTeich);
  if (was === 'teichfertig') { sage(''); $('#ende').classList.add('da'); $('#ende').inert = false; buch.merke('Ende erreicht'); buch.geschafft = true; stelleTempo(1); zeigeAbkuerzung(false); }
}
// In den naechsten Raum
function hinein(n, name, klasse, dauer) {
  lauf++; springt = false; uhren = []; document.body.classList.remove('markt', 'boot', 'teich'); if (klasse) document.body.classList.add(klasse); raum = raeume[name]; raum.zeiger = { x: 0, y: 0, da: false, unten: false }; geloest(n - 1); buch.level(n); raum.betreten(); oeffnen(dauer);
}
function zumBahnhof() { ton.fahrt(0); hinein(2, 'bahnhof', '', 2.2); }
function zumMarkt() { hinein(3, 'markt', 'markt', 2.4); }
function zumBoot() { hinein(4, 'boot', 'boot', 2.4); }
function zumTeich() { hinein(5, 'teich', 'teich', 2.6); film.lade().catch(() => {}); }

// Abkuerzungen: gibt es erst, wenn sie einmal bis zum Ende gekommen ist
function zeigeAbkuerzung(da) { const k = $('#abkuerzung'); da &&= buch.geschafft; k.classList.toggle('da', da); k.inert = !da; }
function stelleTempo(t) { tempo = t; buch.schnell = t > 1; $('#schneller').setAttribute('aria-pressed', String(t > 1)); }
async function ueberspringe() {
  if (springt) return; springt = true; const l = ++lauf, n = raum === raeume.see ? 1 : raum === raeume.bahnhof ? 2 : raum === raeume.markt ? 3 : raum === raeume.boot ? 4 : 5;
  buch.merke('Level übersprungen'); fragen?.abort(); sage(''); uhren = []; raum.druck(false); if (n === 1) ton.stimmung('glut', 2, 1100); await ueberblenden([0.02, 0.012, 0.05], 0.45); if (l !== lauf) return;
  if (n < 5) return [zumBahnhof, zumMarkt, zumBoot, zumTeich][n - 1](); raum.ansEnde(); springt = false; raum.spule(); oeffnen(1.6);
}
$('#schneller').onclick = () => { stelleTempo(tempo > 1 ? 1 : 3); buch.merke(tempo > 1 ? 'Schnellgang an' : 'Schnellgang aus'); }; $('#weiter').onclick = ueberspringe; $('#weiter').textContent = INHALT.abkuerzung.weiter; $('#schneller').textContent = INHALT.abkuerzung.schneller; stelleTempo(1);

// Das Handy fuellt genau den Platz, den die Frage frei laesst (auch wenn die Bildschirmtastatur offen ist)
function rahmen() {
  if (raum !== raeume.boot) return; const h = innerHeight, b = innerWidth, quer = b > h * 1.2, text = $('#frage h2').getBoundingClientRect(), oben = $('#acht').getBoundingClientRect().bottom + 14;
  raum.rahmenSoll = quer ? [0.06, 14 / h, 0.46, 1 - 14 / h] : [0.05, Math.min(oben, text.top * 0.4) / h, 0.95, Math.max(0.2, (text.top - 18) / h)];
}

function bild(jetzt) {
  requestAnimationFrame(bild); if (window.timeless.halt || film.offen) { letzte = jetzt; return; }
  const ms = jetzt - letzte; letzte = jetzt; buehne.messe(ms); for (let i = 0; i < tempo; i++) schritt(klemm(ms / 1000, 0, 0.05)); buehne.male(raum, zeit);
}
function schritt(dt) {
  zeit += dt; raum.update(dt); blende.t += dt; const u = klemm(blende.t / blende.dauer); buehne.blende.menge = misch(blende.von, blende.zu, u * u * (3 - 2 * u));
  while (uhren.length && uhren[0][0] <= zeit) uhren.shift()[1]();
  if (u >= 1 && blende.fertig) { const f = blende.fertig; blende.fertig = null; f(); }
}

function eingaben() {
  let start = null;
  const ort = e => { const r = leinwand.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; };
  const setze = e => { const [x, y] = ort(e); Object.assign(raum.zeiger, { x, y, da: true }); };
  leinwand.addEventListener('pointerdown', e => { if (!e.isPrimary) return; leinwand.setPointerCapture(e.pointerId); setze(e); start = { raum, x: e.clientX, y: e.clientY, letztX: e.clientX, letztY: e.clientY, t: performance.now(), weg: 0 }; raum.zeiger.unten = true; raum.druck(true); });
  leinwand.addEventListener('pointermove', e => { if (!e.isPrimary) return; setze(e); if (!start) return; const dx = e.clientX - start.letztX, dy = e.clientY - start.letztY; start.weg = Math.max(start.weg, Math.hypot(e.clientX - start.x, e.clientY - start.y)); start.letztX = e.clientX; start.letztY = e.clientY; raum.ziehe?.(dx, dy); });
  const los = e => { if (!start) return; const kurz = start.weg < 12 && performance.now() - start.t < 600; raum.zeiger.unten = false; raum.druck(false); if (kurz && start.raum === raum && e.type === 'pointerup') raum.tippe?.(...ort(e)); if (e.pointerType !== 'mouse') raum.zeiger.da = false; start = null; };
  leinwand.addEventListener('pointerup', los); leinwand.addEventListener('pointercancel', los); leinwand.addEventListener('contextmenu', e => e.preventDefault());
  // Tastatur: Leertaste haelt, Pfeile schauen sich um, Eingabe tippt in die Mitte
  leinwand.addEventListener('keydown', e => {
    if (e.key === ' ' && !e.repeat) { e.preventDefault(); Object.assign(raum.zeiger, { x: 0, y: 0, unten: true }); raum.druck(true); }
    if (e.key === 'ArrowLeft') raum.ziehe?.(buehne.w * 0.09, 0, true); if (e.key === 'ArrowRight') raum.ziehe?.(-buehne.w * 0.09, 0, true); if (e.key === 'Enter') raum.tippe?.(0, 0);
  });
  leinwand.addEventListener('keyup', e => { if (e.key === ' ') { raum.zeiger.unten = false; raum.druck(false); } });
  addEventListener('resize', () => { buehne.groesse(); setTimeout(rahmen, 300); }); document.addEventListener('visibilitychange', () => { letzte = performance.now(); if (ton.ac) document.hidden || ton.still ? ton.ac.suspend() : ton.ac.resume(); });
  leinwand.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
  // Bildschirmtastatur: die Frage rutscht darueber
  const vv = window.visualViewport; vv?.addEventListener('resize', () => { const hoch = Math.max(0, innerHeight - vv.height - vv.offsetTop); document.documentElement.style.setProperty('--tastatur', `${hoch}px`); document.documentElement.classList.toggle('tasten', hoch > 120); setTimeout(rahmen, 300); });
}

async function los() {
  try {
    await Promise.race([Promise.all([document.fonts.load('600 100px Syne'), document.fonts.load('400 12px "JetBrains Mono"')]), new Promise(r => setTimeout(r, 2500))]);
    buehne = new Buehne(leinwand); window.timeless = { buehne, raeume, ton, film, buch, get tempo() { return tempo; }, get raum() { return raum; }, halt: false, schritt(s, dt = 1 / 60) { for (let i = 0; i < Math.round(s / dt); i++) schritt(dt); buehne.male(raum, zeit); } };
    const finger = matchMedia('(pointer: coarse)').matches; raum = raeume.see = new See(buehne, ton, leitung('see'), { ...INHALT.see, titel: INHALT.titel, tipp: finger ? INHALT.see.tippFinger : INHALT.see.tippMaus });
    eingaben(); letzte = performance.now(); requestAnimationFrame(bild);
    await new Promise(r => setTimeout(r, 60)); raeume.bahnhof = new Bahnhof(buehne, ton, leitung('bahnhof'), INHALT.bahnhof);
    await new Promise(r => setTimeout(r, 30)); raeume.markt = new Markt(buehne, ton, leitung('markt'), INHALT.markt, raeume.bahnhof);
    await new Promise(r => setTimeout(r, 30)); raeume.boot = new Maschsee(buehne, ton, leitung('boot'), INHALT.boot, raeume.markt);
    await new Promise(r => setTimeout(r, 30)); raeume.teich = new Teich(buehne, ton, leitung('teich'), INHALT.teich, raeume.markt, raeume.boot); $('#start').classList.add('bereit'); $('#eintreten').disabled = false;
  } catch (e) {
    console.error(e); $('#start').classList.add('bereit'); $('#eintreten').hidden = true;
    $('#start p').textContent = e.message === 'KEIN_WEBGL' ? 'Dieser Browser kann die 3D-Welt nicht zeigen. Bitte in Safari oder Chrome öffnen.' : 'Da ist etwas schiefgegangen. Bitte lade die Seite neu.';
  }
}
$('#eintreten').onclick = () => { ton.start(); buch.start(); zeigeAbkuerzung(true); $('#start').classList.add('weg'); $('#start').inert = true; $('#leiste').classList.add('da'); $('#leiste').inert = false; leinwand.focus({ preventScroll: true }); if (direkt === 2) { ton.stimmung('glut', 1, 1100); buehne.blende.menge = 1; zumBahnhof(); } else if (direkt === 3) { buehne.blende.menge = 1; zumMarkt(); } else if (direkt === 4) { buehne.blende.menge = 1; zumBoot(); } else if (direkt >= 5) { buehne.blende.menge = 1; zumTeich(); if (direkt === 6) raum.ansEnde(); } else { buch.level(1); raum.eintreten(); ton.auftakt(); } };
$('#ton').onclick = () => { ton.schalte(!ton.stumm); $('#ton').textContent = ton.stumm ? 'TON AUS' : 'TON AN'; $('#ton').setAttribute('aria-pressed', String(!ton.stumm)); };
document.querySelectorAll('.nochmal').forEach(b => { b.onclick = () => { buch.merke('Von vorn'); buch.sende(true); location.reload(); }; });
// Solange das Video laeuft, ist die Website stumm und die 3D-Welt steht still
const film = new Film($('#film'), { quelle: INHALT.video.datei, texte: INHALT.video, auf() { buch.merke('Video geöffnet'); ton.ruhe(true); $('#ende').inert = $('#leiste').inert = true; }, zu(gesehen, bis) { buch.merke(bis === null ? 'Video ganz gesehen' : 'Video geschlossen', bis === null ? {} : { eingabe: `bei ${Math.floor(bis / 60)}:${String(Math.floor(bis % 60)).padStart(2, '0')}` }); ton.ruhe(false); $('#ende').inert = $('#leiste').inert = false; if (gesehen) $('#ende .film').textContent = INHALT.ende.knopfDanach; $('#ende .film').focus({ preventScroll: true }); } });
$('#ende .film').textContent = INHALT.ende.knopf; $('#ende .film').onclick = () => film.zeige(); $('#film .quer').textContent = INHALT.video.quer;
$('#ende h2').textContent = INHALT.ende.gross; $('#ende p').textContent = INHALT.ende.klein;
los();
