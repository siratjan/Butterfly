// Fragen stellen und pruefen. Bei streng: true oeffnet nur die richtige Antwort, sonst geht es nach dem letzten Hinweis weiter.
const klar = s => s.toLowerCase().normalize('NFC').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9 ]/g, ' ').replace(/\b(ein|eine|einen|einem|einer|der|die|das|den|dem|dein|deine|deinen|mein|meine|meinen|im|in|am|an|auf|war|es|du|hattest)\b/g, ' ').replace(/\s+/g, ' ').trim();
function abstand(a, b) {
  let v = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(n[j - 1] + 1, v[j] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); v = n; }
  return v[b.length];
}
// Datum lesen: 21.09.2024, 21.9.24, 21/9/2024, 21092024, 21. September 2024
const MONATE = ['jan', 'feb', 'mar', 'apr', 'mai', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dez'];
export function datum(s) {
  const t = klar(s.replace(/(\d)([a-z])/gi, '$1 $2')), m = MONATE.findIndex(n => new RegExp(`\\b${n === 'mar' ? 'mae?r' : n}`).test(t)), z = t.match(/\d+/g) || []; let a;
  if (m >= 0) a = [z[0], m + 1, z[1]];
  else if (z.length === 1 && (z[0].length === 8 || z[0].length === 6)) a = [z[0].slice(0, 2), z[0].slice(2, 4), z[0].slice(4)];
  else if (z.length === 3 && z[0].length === 4) a = [z[2], z[1], z[0]];
  else a = z;
  if (a.length !== 3 || a.some(x => x === undefined)) return null;
  const [tag, monat, jahr] = a.map(Number); if (!(tag > 0 && tag < 32 && monat > 0 && monat < 13)) return null;
  return `${tag}.${monat}.${jahr < 100 ? 2000 + jahr : jahr}`;
}
export function stimmt(eingabe, antworten, art, erlaubt) {
  if (art === 'datum') { const d = datum(eingabe); return !!d && antworten.some(a => datum(a) === d); }
  const e = klar(eingabe); if (!e) return false;
  return antworten.some(a => { const k = klar(a) || a.toLowerCase().trim(), d = erlaubt ?? (k.length > 7 ? 2 : k.length > 4 ? 1 : 0); return abstand(e, k) <= d || abstand(e.replace(/ /g, ''), k.replace(/ /g, '')) <= Math.min(d, 1) || (k.includes(' ') && ` ${e} `.includes(` ${k} `)) || (k.length > 3 && e.split(' ').some(w => abstand(w, k) <= d)); });
}
// Beim Tippen von Ziffern setzen sich die Punkte von selbst
function punkte(feld, e) {
  if (e.inputType?.startsWith('delete') || /[^\d.]/.test(feld.value)) return;
  feld.value = feld.value.replace(/\.{2,}/g, '.');
  if (/^\d{2}$/.test(feld.value) || /^\d{1,2}\.\d{2}$/.test(feld.value)) feld.value += '.';
  const z = feld.value.match(/^(\d{2})(\d{2})(\d{1,4})$/); if (z) feld.value = `${z[1]}.${z[2]}.${z[3]}`;
}
// Hat sie schon den Anfang der Antwort, mindestens das erste Wort?
const anfang = (eingabe, antworten) => { const e = klar(eingabe); return !!e && antworten.some(a => klar(a).startsWith(e + ' ')); };
// beiVersuch(eingabe, richtig, hinweis) erfaehrt jede Antwort. abbruch: AbortSignal, schliesst die Frage ohne Ergebnis (Level uebersprungen)
export function stelle(f, wurzel, { beiFehler, beiVersuch, abbruch } = {}) {
  return new Promise(fertig => {
    const q = s => wurzel.querySelector(s), form = q('form'), feld = q('input'), wahl = q('.wahl'), hinweis = q('.hinweis'), unter = q('.unter'), datumsfeld = f.art === 'datum'; let fehler = 0;
    unter.textContent = f.unter || ''; unter.hidden = !f.unter; feld.placeholder = datumsfeld ? 'TT.MM.JJJJ' : 'Deine Antwort'; feld.inputMode = datumsfeld ? 'numeric' : 'text'; feld.maxLength = datumsfeld ? 24 : 60; feld.oninput = datumsfeld ? e => punkte(feld, e) : null;
    q('.marke').hidden = !f.platzhalter; q('h2').textContent = f.frage; hinweis.textContent = ''; feld.value = ''; wahl.replaceChildren();
    const text = f.art !== 'auswahl'; form.hidden = !text; wahl.hidden = text;
    const zu = () => { wurzel.classList.remove('da'); feld.blur(); wurzel.inert = true; form.onsubmit = null; }, ende = richtig => { zu(); fertig(richtig); }; abbruch?.addEventListener('abort', zu, { once: true });
    const pruefe = (richtig, knopf) => {
      const eingabe = knopf ? knopf.textContent : feld.value.trim(); if (richtig) { beiVersuch?.(eingabe, true); return ende(true); }
      if (fehler >= f.hinweise.length && !f.streng) { beiVersuch?.(eingabe, false); return ende(false); }
      hinweis.textContent = f.fast && anfang(feld.value, f.antworten) ? f.fast : f.hinweise[Math.min(fehler, f.hinweise.length - 1)]; fehler++; hinweis.classList.remove('neu'); void hinweis.offsetWidth; hinweis.classList.add('neu'); beiVersuch?.(eingabe, false, hinweis.textContent); beiFehler?.(fehler); if (knopf) knopf.disabled = true; else feld.select();
    };
    form.onsubmit = e => { e.preventDefault(); if (feld.value.trim()) pruefe(stimmt(feld.value, f.antworten, f.art, f.tippfehler)); };
    if (!text) for (const a of f.auswahl) { const b = document.createElement('button'); b.type = 'button'; b.textContent = a; b.onclick = () => pruefe(stimmt(a, f.antworten), b); wahl.append(b); }
    wurzel.inert = false; wurzel.classList.add('da'); if (text && matchMedia('(hover: hover)').matches) setTimeout(() => feld.focus(), 700);
  });
}
