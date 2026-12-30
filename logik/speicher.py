"""Der Speicher auf Vercel (Blob, privat). Jedes Paeckchen Ereignisse wird eine eigene Datei, ueberschrieben wird nie.

Warum so: Vercel darf beim Lesen einer ueberschriebenen Datei bis zu 60 Sekunden lang die alte Fassung liefern.
Wer dann liest, ergaenzt und zurueckschreibt, verliert Eintraege. Neue Dateien haben dieses Problem nicht.

Kostenlos sind im Monat 2000 Vorgaenge (Ablegen, Auflisten). Darum schickt die Website gebuendelt, und die Liste wird
hoechstens alle HALTBAR Sekunden geholt. Loeschen kostet nichts.
"""
import json, secrets, sys, threading, time

EREIGNISSE, GESEHEN = 'protokoll/ereignisse/', 'protokoll/gesehen/'
HALTBAR = 20      # so lange gilt die Liste, bevor sie neu geholt wird
ZU_VIELE = 25     # ab so vielen Dateien wird zusammengefasst, sonst dauert das Lesen zu lange


class Speicher:
    def __init__(self, blob):
        self.blob, self.inhalt, self.bis, self.geholt, self.schloss = blob, {}, 0, 0, threading.Lock()

    def _schreibe(self, name, daten):
        self.blob.put_blob(name, json.dumps(daten, ensure_ascii=False).encode('utf-8'), access='private', content_type='application/json')

    def lege_ab(self, ereignisse):
        jetzt = int(time.time() * 1000)
        self._schreibe(f'{EREIGNISSE}{jetzt}-{secrets.token_hex(6)}.json', [e | {'empfangen': jetzt} for e in ereignisse])
        self.geholt = 0

    def lies(self):
        """Alle Ereignisse und bis wann schon alles gesehen ist."""
        with self.schloss:
            if time.time() - self.geholt > HALTBAR:
                namen = [b.pathname for b in self.blob.query_blobs(prefix='protokoll/')]
                self.bis = max([self.bis] + [int(z) for n in namen if n.startswith(GESEHEN) and (z := n[len(GESEHEN):]).isdigit()])
                neu = {}
                for n in sorted(n for n in namen if n.startswith(EREIGNISSE)):
                    try:
                        neu[n] = self.inhalt[n] if n in self.inhalt else json.loads(self.blob.get_blob(n, access='private').body)
                    except FileNotFoundError:  # BlobNotFoundError ist einer
                        pass  # von einer anderen Funktion gerade eben zusammengefasst und geloescht
                self.inhalt, self.geholt = neu, time.time()
                if len(neu) > ZU_VIELE:
                    try:
                        self._fasse_zusammen()
                    except Exception as f:  # nur Aufraeumen: die Auswertung geht trotzdem, beim naechsten Mal noch einmal
                        print('Zusammenfassen:', type(f).__name__, f, file=sys.stderr, flush=True)
            return [e for paeckchen in self.inhalt.values() for e in paeckchen], self.bis

    def _fasse_zusammen(self):
        """Erst das Ganze ablegen, dann die Einzelteile loeschen. Geht dazwischen etwas schief, ist hoechstens etwas doppelt, und Doppeltes faellt beim Ordnen weg."""
        alle, alte = {}, list(self.inhalt)
        for paeckchen in self.inhalt.values():
            for e in paeckchen:
                alle.setdefault(e['id'], e)  # nach Ankunft sortiert, die erste zaehlt
        name = f'{alte[-1].removesuffix(".json")[:len(EREIGNISSE) + 13]}-{secrets.token_hex(6)}.json'
        self._schreibe(name, list(alle.values()))
        self.inhalt = {name: list(alle.values())}
        self.blob.delete_blob(alte)

    def merke_gesehen(self, bis):
        with self.schloss:
            if bis <= self.bis:
                return
            self.blob.put_blob(f'{GESEHEN}{bis}', b'1', access='private', content_type='text/plain')
            self.bis = bis
