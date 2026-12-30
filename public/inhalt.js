// ═══════════════════════════════════════════════════════════════════
//  ALLE TEXTE, FRAGEN UND ANTWORTEN.  Hier änderst du, was sie liest.
// ═══════════════════════════════════════════════════════════════════
export const INHALT = {
  titel: '#Timeless',

  // Erscheint erst, wenn sie einmal ganz durch war: oben in jedem Level
  abkuerzung: { schneller: '3× SCHNELLER', weiter: 'ÜBERSPRINGEN' },

  // Schreibt Versuche, Uhrzeiten und Dauer mit. an: false schaltet es aus.
  protokoll: { an: true, ziel: 'protokoll' },

  see: {
    einer: 'Einer ist noch da.',
    fang: 'Fang ihn.',
    fast: ['Fast.', 'Nicht so schnell.', 'Er lässt sich nicht jagen.'],
    tippFinger: 'Halt den Finger gedrückt. Dann kommt er zu dir.',
    tippMaus: 'Halt die Maustaste gedrückt. Dann kommt er zu dir.',
    kommt: 'Genau so. Nicht loslassen.',
    bleib: 'Noch nicht. Bleib still.',
    gefangen: 'Er kennt den Weg.',
    folgen: 'Halten, um ihm zu folgen.',
  },

  bahnhof: {
    schild: 'HAUPTBAHNHOF',
    alle: 'Alle gehen irgendwohin.',
    einer: 'Einer steht still. Finde ihn.',
    hinweis: 'Schau, wohin der Schmetterling fliegt.',
    falsch: ['Nicht er.', 'Der hat es eilig.', 'Auch nicht.', 'Such den, der stehen bleibt.'],
  },

  // art: 'text'    = sie tippt die Antwort. Groß/klein, Artikel und kleine Tippfehler sind egal.
  // art: 'datum'   = sie gibt ein Datum ein. 21.09.2024, 21.9.24 oder 21. September 2024 zählen alle.
  // art: 'auswahl' = sie tippt auf eine von mehreren Antworten (dann auch "auswahl" ausfüllen).
  // unter: steht von Anfang an unter der Frage.
  // hinweise: Nach jeder falschen Antwort kommt der nächste.
  // streng: true = nur die richtige Antwort öffnet den Weg, der letzte Hinweis bleibt dann stehen.
  //         false = nach dem letzten Hinweis geht es trotzdem weiter.
  fragen: {
    bahnhof: {
      platzhalter: false,
      art: 'datum',
      frage: 'Kannst du dich an den Tag erinnern? Wann war das?',
      unter: 'Gib das Datum ein.',
      antworten: ['21.09.2024'],
      hinweise: ['Noch nicht. Gib das Datum ein: Tag, Monat, Jahr.', 'Es war ein Samstag.', 'Es war ein Samstag im September.', 'Es war im September 2024.'],
      streng: true,
      richtig: 'Du weißt es noch.',
    },
    lied: {
      platzhalter: false,
      art: 'text',
      frage: 'Wie hieß das Lied, das wir gehört haben?',
      unter: 'Gib den Titel ein.',
      antworten: ['Drugs You Should Try It'], // nur der ganze Titel zählt
      tippfehler: 0, // so viele falsche Buchstaben sind erlaubt. Groß und klein ist immer egal.
      fast: 'Fast. Der Titel geht noch weiter.', // wenn sie erst den Anfang des Titels schreibt
      hinweise: ['Noch nicht.', 'Auch nicht. Jeder Punkt ist ein Buchstabe.', 'Der erste Buchstabe ist da.', 'Noch nicht. Es fängt mit D an.', 'Das erste Wort steht da.'],
      // Am Anfang sind Titel und Künstler auf dem Handy durchgestrichen. Hier steht, nach wie vielen Fehlversuchen was erscheint:
      // 'Punkte' = ein Punkt pro Buchstabe, sonst der Anfang des Titels. Der Künstler erscheint erst mit der richtigen Antwort.
      aufdecken: { 2: 'Punkte', 3: 'D', 5: 'Drugs' },
      streng: true,
      richtig: '',
    },
  },

  markt: {
    // Hier steht mit Absicht nicht, was gesucht wird. Sie soll selbst darauf kommen.
    aufgabe: 'Finde das Objekt, das du von diesem Markt mitnehmen würdest.',
    nureins: 'Es gibt nur ein richtiges.',
    bedienung: 'Wisch an den Ständen entlang. Tipp an, was du dir ansehen willst.',
    gefunden: 'Genau das.',
    // Was sie liest, wenn sie einen anderen Gegenstand in die Hand nimmt
    dinge: {
      taschenuhr: 'Eine Taschenuhr. Sie geht noch.',
      kamera: 'Eine alte Kamera. Der Film ist noch drin.',
      grammophon: 'Ein Grammophon. Die Platte liegt schon auf.',
      schreibmaschine: 'Eine Schreibmaschine. Das E klemmt.',
      telefon: 'Ein Telefon mit Wählscheibe. Niemand geht ran.',
      buecher: 'Alte Bücher. In einem liegt eine getrocknete Blume.',
      vase: 'Eine Vase. Nur ein kleiner Sprung.',
      teekanne: 'Eine Teekanne. Der Deckel wackelt.',
      kerzenstaender: 'Ein Kerzenständer aus Messing.',
      globus: 'Ein Globus. Manche Länder gibt es nicht mehr.',
      fernglas: 'Ein Fernglas. Damit sieht man bis zur Brücke.',
      sanduhr: 'Eine Sanduhr. Die Zeit läuft trotzdem weiter.',
      kompass: 'Ein Kompass. Er zeigt nicht nach Norden.',
      schluessel: 'Ein Schlüssel. Die Tür dazu fehlt.',
      flakon: 'Ein Parfümflakon. Fast leer.',
      schatulle: 'Eine Schatulle. Innen ist sie rot.',
      matroschka: 'Eine Matroschka. In ihr steckt noch eine.',
      radio: 'Ein Röhrenradio. Es rauscht leise.',
      rahmen: 'Ein Rahmen ohne Bild.',
      wecker: 'Ein Wecker. Er ist viel zu laut.',
      oellampe: 'Eine Öllampe. Kein Geist drin.',
      muenzen: 'Münzen von irgendwoher.',
      auto: 'Ein Blechauto. Man kann es aufziehen.',
      teddy: 'Ein Teddy. Er hat schon viel gesehen.',
      billig: 'Das gibt es an jeder Ecke.',
      etui: 'Ein silbernes Etui. Es ist leer.',
      schach: 'Eine Dame. Der König fehlt.',
      muehle: 'Eine Kaffeemühle. Sie riecht noch nach Kaffee.',
    },
  },

  boot: {
    los: 'Halt gedrückt, um zu treten.',
    lenken: 'Zieh nach links oder rechts, um zu lenken.',
    weiter: 'Halt gedrückt. Das Boot fährt nicht von allein.',
    // Was auf dem Handy steht. Titel und Künstler bleiben verdeckt, bis sie das Lied errät. Er muss zur Antwort bei fragen.lied passen.
    lied: { titel: 'Drugs You Should Try It', von: 'Travis Scott', dauer: '3:29', liste: '#Timeless' },
  },

  // Die Treppe am Teich. Auch hier verrät der Text nicht, was zu tun ist: hinsetzen, Jacke geben, Arm um die Schulter.
  teich: {
    anfang: 'Weißt du noch, was hier war?',
    aufgabe: 'Tu das Richtige.',
    bedienung: 'Halt jemanden fest und zieh.',
    kalt: 'Dann wurde es kalt.',
    kaltFrage: 'Was ist dann passiert?',
    besser: 'Besser.',
    fehlt: 'Da fehlt noch etwas.',
    finale: 'Genau so war es.',
    feuerwerk: true, // zum neuen Jahr über dem Teich, sobald die Acht geschlossen ist. false schaltet es aus
    falsch: ['So war es nicht.', 'Nicht ganz.', 'Das war anders.'],
    // Kommen erst, wenn sie lange nicht weiterweiß (nach etwa 24 und 48 Sekunden)
    tipps: {
      setzen: ['Hier oben seid ihr nicht geblieben.', 'Ihr wart näher am Wasser.'],
      kalt: ['Schau genau hin. Jemand friert.', 'Dir war kalt. Ihm nicht.'],
      arm: ['Ihr sitzt noch zu weit auseinander.', 'Er hat noch beide Hände frei.'],
    },
  },

  ende: { gross: '#Timeless', klein: 'Du hast dich an alles erinnert.', knopf: 'Video ansehen', knopfDanach: 'Nochmal ansehen' },

  // Das Video nach dem Finale. Die Datei liegt im Ordner video.
  video: { datei: 'video/timeless.mp4', laedt: 'Das Video lädt …', quer: 'Dreh dein Handy quer.', start: 'Abspielen', fehler: 'Das Video lässt sich gerade nicht laden.', nochmal: 'Nochmal versuchen' },
};
