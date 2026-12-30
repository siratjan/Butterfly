"""Die Logik des Protokolls: Ereignisse pruefen, ordnen und als Tabellen, CSV, Excel und Daten fuer die Diagramme ausgeben.

Wird zweimal gebraucht: von website_server.py am PC und von der Funktion auf Vercel (vercel/api/timeless.py).
"""
import csv, io, json, re, time
from datetime import datetime
from zoneinfo import ZoneInfo

try:
    ZONE = ZoneInfo('Europe/Berlin')  # Vercel rechnet sonst in Weltzeit, eine oder zwei Stunden daneben
except KeyError:  # Windows ohne Zeitzonen-Daten: die Uhr des PCs stimmt ja
    ZONE = None


def uhrzeit(ms):
    return datetime.fromtimestamp(ms / 1000, ZONE).replace(tzinfo=None)


# Nur diese Felder werden angenommen: Name -> (Typ, laengster Text)
FELDER = {'id': (str, 40), 'lauf': (str, 30), 'nr': (int, 0), 'zeit': (int, 0), 'geraet': (str, 12), 'aufruf': (int, 0), 'art': (str, 12), 'test': (bool, 0), 'schnell': (bool, 0),
          'level': (int, 0), 'levelname': (str, 20), 'aufgabe': (str, 40), 'was': (str, 40), 'eingabe': (str, 120), 'richtig': (bool, 0), 'versuch': (int, 0), 'hinweis': (str, 200),
          'seit': (float, 0), 'aufgabeZeit': (float, 0), 'levelZeit': (float, 0), 'gesamt': (float, 0)}
PFLICHT = ('id', 'lauf', 'nr', 'zeit', 'geraet', 'aufruf', 'was')
LEVEL = {1: 'See', 2: 'Bahnhof', 3: 'Flohmarkt', 4: 'Tretboot', 5: 'Teich'}


def saeubere(e):
    """Ein Ereignis pruefen. Gibt None zurueck, wenn es nicht stimmt."""
    if not isinstance(e, dict):
        return None
    aus = {}
    for k, (typ, lang) in FELDER.items():
        w = e.get(k)
        if w is None:
            aus[k] = None
        elif typ is bool:
            aus[k] = w is True
        elif typ is str:
            aus[k] = re.sub(r'[\x00-\x1f\x7f]', ' ', str(w))[:lang]
        elif isinstance(w, (int, float)) and not isinstance(w, bool) and abs(w) < 1e14:
            aus[k] = typ(w)
        else:
            return None
    return aus if all(aus[k] is not None for k in PFLICHT) and 1.5e12 < aus['zeit'] < 5e12 else None


def ordne(ereignisse, mit_test, bis):
    """Ohne doppelte. Der neueste Aufruf steht oben, innerhalb eines Aufrufs der Reihe nach. bis: so weit ist alles schon gesehen."""
    alle = {}
    for e in ereignisse:
        da = alle.get(e['id'])
        if da is None or e.get('empfangen', e['zeit']) < da.get('empfangen', da['zeit']):  # doppelt geschickt: die erste Ankunft zaehlt
            alle[e['id']] = e
    liste = [dict(e) for e in alle.values() if mit_test or not e['test']]
    beginn = {}
    for e in liste:
        beginn[e['lauf']] = min(beginn.get(e['lauf'], e['zeit']), e['zeit'])
    liste.sort(key=lambda e: (beginn[e['lauf']], e['lauf'], e['nr']))
    nummer = {lauf: i + 1 for i, lauf in enumerate(dict.fromkeys(e['lauf'] for e in liste))}
    for e in liste:
        e['seite'] = nummer[e['lauf']]
        e['neu'] = e.get('empfangen', e['zeit']) > bis  # zaehlt ab Ankunft, auch wenn es verspaetet kommt
        e['wann'] = uhrzeit(e['zeit'])
    return sorted(liste, key=lambda e: -e['seite'])


class Dauer(float):
    """Sekunden, werden als m:ss gezeigt."""
    def __str__(self):
        s = round(self)
        return f'{s // 3600}:{s // 60 % 60:02d}:{s % 60:02d}' if s >= 3600 else f'{s // 60}:{s % 60:02d}'


def dauer(x):
    return None if x is None else Dauer(x)


def tabellen(liste):
    """Drei Blaetter: Aufrufe (eine Zeile je Seitenaufruf), Aufgaben (je Aufgabe), Alle Ereignisse. Spalte 1 sagt, was neu ist."""
    neu = lambda es: NEU if any(e['neu'] for e in es) else None
    laeufe = {}
    for e in liste:
        laeufe.setdefault(e['lauf'], []).append(e)
    aufrufe, aufgaben = [], []
    for es in laeufe.values():
        a, z = es[0], es[-1]
        level = {}
        for n in LEVEL:
            da = [e for e in es if e['level'] == n]
            fertig = next((e for e in da if e['was'] == 'Level gelöst'), None)
            level[n] = dauer(fertig['levelZeit']) if fertig else 'übersprungen' if any(e['was'] == 'Level übersprungen' for e in da) else 'offen' if da else None
        ende = next((e for e in es if e['was'] == 'Ende erreicht'), None)
        film = 'ganz' if any(e['was'] == 'Video ganz gesehen' for e in es) else next((e['eingabe'] for e in reversed(es) if e['was'] == 'Video geschlossen'), None) or ('geöffnet' if any(e['was'] == 'Video geöffnet' for e in es) else None)
        aufrufe.append([neu(es), a['seite'], a['wann'], z['wann'], a['geraet'], a['aufruf'], a['art'], dauer(max((e['gesamt'] or 0 for e in es), default=0)), *level.values(),
                        sum(e['was'] == 'Versuch' and e['richtig'] is False for e in es), ende and ende['wann'], ende and dauer(ende['gesamt']), film, 'ja' if any(e['schnell'] for e in es) else None, 'ja' if a['test'] else None])
        for name in dict.fromkeys(e['aufgabe'] for e in es if e['aufgabe']):
            da = [e for e in es if e['aufgabe'] == name]
            v = [e for e in da if e['was'] == 'Versuch']
            gut = next((e for e in v if e['richtig']), None)
            falsch = [e['eingabe'] or '' for e in v if e['richtig'] is False]
            aufgaben.append([neu(da), a['seite'], da[0]['level'], da[0]['levelname'], name, da[0]['wann'], gut and gut['wann'], gut and dauer(gut['aufgabeZeit']), len(v), len(falsch), ' | '.join(falsch) or None, gut and gut['eingabe'],
                             sum(e['was'] == 'Hinweis gezeigt' for e in da), 'gelöst' if gut else 'übersprungen' if any(e['was'] == 'Level übersprungen' for e in da) else 'offen'])
    alles = [[neu([e]), e['seite'], e['wann'], e['geraet'], e['level'], e['levelname'], e['aufgabe'], e['was'], e['versuch'], e['eingabe'], None if e['richtig'] is None else 'richtig' if e['richtig'] else 'falsch',
              dauer(e['seit']), dauer(e['aufgabeZeit']), dauer(e['levelZeit']), dauer(e['gesamt']), e['hinweis']] for e in liste]
    return [
        ('Aufrufe', ['Neu', 'Aufruf', 'Beginn', 'Letzte Aktion', 'Gerät', 'Aufruf auf diesem Gerät', 'Art', 'Dauer', *(f'Level {n} {t}' for n, t in LEVEL.items()), 'Falsche Versuche', 'Ende erreicht', 'Zeit bis zum Ende', 'Video', 'Schnellgang', 'Testlauf'], aufrufe),
        ('Aufgaben', ['Neu', 'Aufruf', 'Level', 'Ort', 'Aufgabe', 'Begonnen', 'Gelöst', 'Gebraucht', 'Versuche', 'Falsch', 'Falsche Antworten', 'Lösung', 'Hinweise', 'Stand'], aufgaben),
        ('Alle Ereignisse', ['Neu', 'Aufruf', 'Zeitpunkt', 'Gerät', 'Level', 'Ort', 'Aufgabe', 'Was', 'Versuch', 'Eingabe', 'Ergebnis', 'Seit dem letzten Versuch', 'Seit Beginn der Aufgabe', 'Seit Beginn des Levels', 'Seit dem Start', 'Hinweis'], alles),
    ]


NEU = 'NEU'


def text(w):
    return '' if w is None else w.strftime('%d.%m.%Y %H:%M:%S') if isinstance(w, datetime) else str(w)


def als_csv(blatt):
    # Eine Eingabe, die mit = + - @ anfaengt, darf in Excel keine Formel werden
    # Dauern stehen in Sekunden, sonst liest Excel 0:16 als Uhrzeit
    sicher = lambda w: f'{w:.1f}'.replace('.', ',') if isinstance(w, Dauer) else "'" + w if isinstance(w, str) and w[:1] in ('=', '+', '-', '@') else text(w)
    aus = io.StringIO()
    s = csv.writer(aus, delimiter=';', lineterminator='\r\n')
    s.writerow([k + ' (Sekunden)' if k.startswith('Seit ') else k for k in blatt[1]])
    s.writerows([sicher(w) for w in z] for z in blatt[2])
    return ('\ufeff' + aus.getvalue()).encode('utf-8')


def als_excel(blaetter):
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Font, PatternFill
    from openpyxl.utils import get_column_letter
    buch = Workbook()
    buch.remove(buch.active)
    for name, kopf, zeilen in blaetter:
        b = buch.create_sheet(name)
        b.append(kopf)
        for z in zeilen:
            b.append([w / 86400 if isinstance(w, Dauer) else w for w in z])
            for spalte, w in enumerate(z, 1):
                c = b.cell(b.max_row, spalte)
                if isinstance(w, Dauer):
                    c.number_format = '[m]:ss'
                elif isinstance(w, datetime):
                    c.number_format = 'dd.mm.yyyy hh:mm:ss'
                elif isinstance(w, str):
                    c.data_type = 's'  # nie eine Formel
                if z[0] == NEU:
                    c.fill = PatternFill('solid', fgColor='FFF0B8')
                    if spalte == 1:
                        c.font = Font(bold=True, color='8A4B00')
        for spalte, t in enumerate(kopf, 1):
            c = b.cell(1, spalte)
            c.font, c.fill, c.alignment = Font(bold=True, color='FFFFFF'), PatternFill('solid', fgColor='2B1D5C'), Alignment(vertical='top', wrap_text=True)
            breite = max([len(text(z[spalte - 1])) for z in zeilen] + [max(len(x) for x in t.split())], default=8)
            b.column_dimensions[get_column_letter(spalte)].width = min(60, max(9, breite + 3))
        b.freeze_panes = 'C2'
        b.auto_filter.ref = b.dimensions
    aus = io.BytesIO()
    buch.save(aus)
    return aus.getvalue()


def als_daten(ereignisse, mit_test, bis, jetzt, **mehr):
    """Alles, was auswertung.html fuer Diagramme und Tabellen braucht."""
    liste = ordne(ereignisse, mit_test, bis)
    versteckt = len({e['lauf'] for e in ereignisse} - {e['lauf'] for e in liste})
    felder = ('lauf', 'seite', 'nr', 'zeit', 'geraet', 'art', 'test', 'schnell', 'neu', 'level', 'aufgabe', 'was', 'eingabe', 'richtig', 'versuch', 'hinweis', 'seit', 'aufgabeZeit', 'levelZeit', 'gesamt')
    return json.dumps({'jetzt': jetzt, 'gesehen': bis, 'versteckt': versteckt, **mehr, 'ereignisse': [{k: e[k] for k in felder} for e in liste],
                       'blaetter': [{'name': n, 'kopf': k, 'zeilen': [[text(w) for w in z] for z in zeilen]} for n, k, zeilen in tabellen(liste)]}, ensure_ascii=False).encode('utf-8')


CSV, EXCEL, JSON = 'text/csv; charset=utf-8', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/json; charset=utf-8'
# Fuer die Auswertung: nur ihr eigenes Skript, keine Verbindung nach draussen
RICHTLINIE = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'"


def datei(endung, ereignisse, mit_test, bis):
    """Excel oder CSV zum Herunterladen: (Inhalt, Art, Dateiname)."""
    b, name = tabellen(ordne(ereignisse, mit_test, bis)), f'protokoll_{uhrzeit(time.time() * 1000):%Y-%m-%d_%H-%M}.{endung}'
    return (als_csv(b[2]), CSV, name) if endung == 'csv' else (als_excel(b), EXCEL, name)
