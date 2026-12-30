"""Die eine Funktion auf Vercel: nimmt das Protokoll an und zeigt die Auswertung hinter einem Passwort.

Adressen (siehe vercel.json): /protokoll, /auswertung, /auswertung.json/.csv/.xlsx, /gesehen, /anmelden, /abmelden
Braucht: einen verbundenen privaten Blob-Speicher und die Umgebungsvariable AUSWERTUNG_PASSWORT.
"""
import functools, gzip, hashlib, hmac, json, os, re, sys, threading, time
from http.server import BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

LOGIK = Path(__file__).resolve().parent.parent / 'logik'
sys.path.insert(0, str(LOGIK))
import protokoll  # noqa: E402
from speicher import Speicher  # noqa: E402

ADRESSEN = {'GET': {'auswertung', 'auswertung.json', 'auswertung.csv', 'auswertung.xlsx'}, 'POST': {'protokoll', 'gesehen', 'anmelden', 'abmelden'}}
KEKS, TAGE = '__Host-auswertung', 30
KURZ = 10  # kuerzere Passwoerter nimmt die Seite nicht an, sie steht ja offen im Internet
SCHLOSS = threading.Lock()


@functools.cache
def _speicher():
    from vercel.blob import sync as blob
    return Speicher(blob)


def speicher(kopf):
    """Den Zugang zum Speicher schickt Vercel bei jeder Anfrage in einer Kopfzeile mit. Die Bibliothek findet ihn nur, wenn man ihr die Kopfzeilen gibt."""
    from vercel.headers import set_headers
    set_headers(dict(kopf.items()))
    return _speicher()


class Bremse:
    """Hoechstens so viele in so vielen Sekunden. Gilt je laufender Funktion, ist also nur ein grober Schutz."""
    def __init__(self, viele, sekunden):
        self.viele, self.sekunden, self.zeiten = viele, sekunden, []

    def frei(self):
        with SCHLOSS:
            jetzt = time.time()
            self.zeiten = [z for z in self.zeiten if jetzt - z < self.sekunden]
            if len(self.zeiten) >= self.viele:
                return False
            self.zeiten.append(jetzt)
            return True


ANNAHME, ANMELDUNG = Bremse(40, 60), Bremse(10, 300)


# --- Anmeldung: der Keks traegt nur ein Ablaufdatum und eine Unterschrift. Ein neues Passwort macht alle alten Kekse ungueltig.
def passwort():
    p = os.environ.get('AUSWERTUNG_PASSWORT', '').strip()
    return p if len(p) >= KURZ else None


@functools.lru_cache(maxsize=2)
def schluessel(p):
    return hashlib.scrypt(p.encode(), salt=b'timeless-auswertung', n=2 ** 14, r=8, p=1)


def unterschrift(p, bis):
    return hmac.new(schluessel(p), str(bis).encode(), hashlib.sha256).hexdigest()


ANMELDEN = """<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Anmelden</title><style>
:root { color-scheme: light dark; } * { box-sizing: border-box; } body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 20px; background: light-dark(#f6f4fb, #0e0a20); color: light-dark(#1b1633, #ece8fb); font: 16px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif; }
main { width: min(360px, 100%); padding: 26px 24px; border: 1px solid light-dark(#dfdaee, #2f2857); border-radius: 14px; background: light-dark(#fff, #171230); } h1 { margin: 0 0 14px; font-size: 22px; } p { margin: 0; } label { display: block; margin-bottom: 6px; font-weight: 600; } .fehler { margin-bottom: 14px; color: light-dark(#a3302c, #ff9d92); font-weight: 600; }
input { width: 100%; padding: 11px 12px; border: 1px solid light-dark(#8f86b3, #6d62a8); border-radius: 9px; background: light-dark(#fff, #0e0a20); color: inherit; font: inherit; } button { width: 100%; margin-top: 14px; padding: 11px; border: 0; border-radius: 9px; background: #5a3fd0; color: #fff; font: inherit; font-weight: 650; cursor: pointer; } :focus-visible { outline: 2px solid light-dark(#6a4ce2, #9887ef); outline-offset: 2px; }
</style></head><body><main><h1>Auswertung</h1>INHALT</main></body></html>"""
FORMULAR = '<form method="post" action="/anmelden"><label for="p">Passwort</label><input id="p" name="passwort" type="password" autocomplete="current-password" required autofocus><button>Öffnen</button></form>'
FEHLT = '<p>Das Passwort ist hier noch nicht angekommen. Prüfe bei Vercel unter Settings, Environment Variables, ob dort genau <b>AUSWERTUNG_PASSWORT</b> steht und für diese Umgebung (%s) gilt. Danach muss die Seite neu gebaut werden.</p>'
ZU_KURZ = f'<p>Das Passwort ist angekommen, hat aber weniger als {KURZ} Zeichen. Nimm bei Vercel ein längeres und lass die Seite danach neu bauen.</p>'


class handler(BaseHTTPRequestHandler):
    def antworte(self, status, inhalt=b'', art='text/plain; charset=utf-8', **kopf):
        if len(inhalt) > 2000 and 'gzip' in self.headers.get('Accept-Encoding', '') and art != protokoll.EXCEL:  # Antworten duerfen hoechstens 4,5 MB haben
            inhalt, kopf = gzip.compress(inhalt, 6), kopf | {'Content_Encoding': 'gzip', 'Vary': 'Accept-Encoding'}
        self.send_response(status)
        for k, w in {'Content_Type': art, 'Content_Length': str(len(inhalt)), 'Cache_Control': 'no-store', **kopf}.items():
            self.send_header(k.replace('_', '-'), w)
        self.end_headers()
        self.wfile.write(inhalt)

    def formular(self, status, meldung=''):
        inhalt = (f'<p class="fehler" role="alert">{meldung}</p>' if meldung else '') + FORMULAR if passwort() else ZU_KURZ if os.environ.get('AUSWERTUNG_PASSWORT', '').strip() else FEHLT % {'production': 'Production', 'preview': 'Preview'}.get(os.environ.get('VERCEL_ENV'), 'Production und Preview')
        self.antworte(status, ANMELDEN.replace('INHALT', inhalt).encode(), 'text/html; charset=utf-8', Content_Security_Policy="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'")

    def wohin(self):
        u = urlsplit(self.path)
        q = parse_qs(u.query)
        name = (q.get('weg') or [u.path.strip('/')])[0]
        return (name if name in ADRESSEN[self.command] else None), q

    def angemeldet(self):
        p, m = passwort(), re.search(re.escape(KEKS) + r'=(\d{10})\.([0-9a-f]{64})(?:;|$)', self.headers.get('Cookie', ''))
        return bool(p and m and int(m[1]) > time.time() and hmac.compare_digest(m[2], unterschrift(p, m[1])))

    def von_hier(self):
        """Nur die eigene Website darf etwas schicken."""
        von = self.headers.get('Sec-Fetch-Site')  # setzt der Browser selbst, eine fremde Seite kann es nicht faelschen
        if von:
            return von == 'same-origin'
        herkunft = self.headers.get('Origin')  # aeltere Browser. Auf Origin allein ist kein Verlass: bei Formularen steht dort manchmal nur "null"
        return bool(herkunft) and urlsplit(herkunft).netloc in (self.headers.get('Host'), self.headers.get('X-Forwarded-Host'))

    def koerper(self, hoechstens):
        lang = self.headers.get('Content-Length', '')
        return self.rfile.read(int(lang)) if lang.isdigit() and int(lang) <= hoechstens else None

    def do_GET(self):
        name, q = self.wohin()
        if not name:
            return self.antworte(404)
        if not self.angemeldet():
            return self.formular(401) if name == 'auswertung' else self.antworte(401)
        if name == 'auswertung':
            return self.antworte(200, (LOGIK / 'auswertung.html').read_bytes(), 'text/html; charset=utf-8', Content_Security_Policy=protokoll.RICHTLINIE)
        jetzt, mit_test, endung = int(time.time() * 1000), 'test' in q, name.rsplit('.', 1)[1]
        try:
            alle, bis = speicher(self.headers).lies()
        except Exception as f:
            return self.speicher_fehlt(f)
        if endung == 'json':
            return self.antworte(200, protokoll.als_daten(alle, mit_test, bis, jetzt, takt=60, online=True), protokoll.JSON)
        inhalt, art, dateiname = protokoll.datei(endung, alle, mit_test, bis)
        self.antworte(200, inhalt, art, Content_Disposition=f'attachment; filename="{dateiname}"')

    def do_POST(self):
        name, _ = self.wohin()
        if not name or not self.von_hier():
            return self.antworte(404)
        roh = self.koerper(200_000 if name == 'protokoll' else 2000)
        if roh is None:
            return self.antworte(413)
        getattr(self, 'post_' + name)(roh)

    def post_protokoll(self, roh):
        try:
            gut = [e for e in map(protokoll.saeubere, json.loads(roh)['ereignisse'][:200]) if e]
        except (ValueError, KeyError, TypeError):
            return self.antworte(400)
        if not ANNAHME.frei():
            return self.antworte(429)  # die Website behaelt die Ereignisse und versucht es spaeter noch einmal
        try:
            if gut:
                speicher(self.headers).lege_ab(gut)
        except Exception as f:
            return self.speicher_fehlt(f)
        self.antworte(204)

    def post_anmelden(self, roh):
        p = passwort()
        if not p:
            return self.formular(503)
        if not ANMELDUNG.frei():
            return self.formular(429, 'Zu viele Versuche. Warte ein paar Minuten.')
        eingabe = parse_qs(roh.decode('utf-8', 'replace')).get('passwort', [''])[0].strip()
        if not hmac.compare_digest(hashlib.sha256(eingabe.encode()).digest(), hashlib.sha256(p.encode()).digest()):
            time.sleep(0.8)
            return self.formular(401, 'Das Passwort stimmt nicht.')
        bis = int(time.time()) + TAGE * 86400
        self.antworte(303, Location='/auswertung', Set_Cookie=f'{KEKS}={bis}.{unterschrift(p, bis)}; Path=/; Max-Age={TAGE * 86400}; Secure; HttpOnly; SameSite=Lax')

    def post_abmelden(self, roh):
        self.antworte(204, Set_Cookie=f'{KEKS}=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax')

    def post_gesehen(self, roh):
        if not self.angemeldet():
            return self.antworte(401)
        bis = parse_qs(roh.decode('ascii', 'replace')).get('bis', [''])[0]
        if not re.fullmatch(r'\d{13}', bis):
            return self.antworte(400)
        try:
            speicher(self.headers).merke_gesehen(min(int(bis), int(time.time() * 1000)))
        except Exception as f:
            return self.speicher_fehlt(f)
        self.antworte(204)

    def speicher_fehlt(self, f):
        """Der Grund steht im Protokoll von Vercel. Nach draussen geht er nur an Angemeldete."""
        art = type(f).__name__
        print('Speicher:', art, f, file=sys.stderr, flush=True)
        text = {'BlobStoreSuspendedError': 'Der Speicher ist bei Vercel gesperrt, wahrscheinlich ist die kostenlose Menge für diesen Monat aufgebraucht.', 'BlobServiceRateLimited': 'Der Speicher ist gerade überlastet. Gleich noch einmal.', 'BlobServiceNotAvailable': 'Der Speicher von Vercel ist gerade nicht erreichbar.'}.get(art, 'Der Speicher ist nicht verbunden. Prüfe bei Vercel unter Storage, ob ein privater Blob-Speicher mit diesem Projekt verbunden ist.')
        self.antworte(503, json.dumps({'fehler': f'{text} ({art})'}, ensure_ascii=False).encode() if self.angemeldet() else b'', protokoll.JSON)

    def log_message(self, format, *args):
        pass
