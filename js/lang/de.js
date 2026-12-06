// Deutsche Texte (Standard)
const plural = (n, one, many) => (n === 1 ? one : many);

export default {
  'nav.overview': 'Übersicht', 'nav.compare': 'Vergleich', 'nav.backup': 'Sicherung', 'nav.settings': 'Einstellungen',
  'nav.instrument': 'Instrument',

  'inst.b-kl': 'B-Klarinette', 'inst.es-kl': 'Es-Klarinette', 'inst.a-kl': 'A-Klarinette', 'inst.bkl': 'Bassklarinette',
  'inst.ss': 'Sopransaxophon', 'inst.as': 'Altsaxophon', 'inst.ts': 'Tenorsaxophon', 'inst.bs': 'Baritonsaxophon',
  'instShort.b-kl': 'B', 'instShort.es-kl': 'Es', 'instShort.a-kl': 'A', 'instShort.bkl': 'BKl',
  'instShort.ss': 'SS', 'instShort.as': 'AS', 'instShort.ts': 'TS', 'instShort.bs': 'BS',

  'status.breakin': 'Einspielen', 'status.active': 'Im Einsatz', 'status.concert': 'Konzertblatt', 'status.retired': 'Aussortiert',
  q0: 'noch offen', q1: 'schlecht', q2: 'mäßig', q3: 'gut', q4: 'sehr gut',
  wid0: 'zu leicht', wid1: 'etwas leicht', wid2: 'passend', wid3: 'etwas schwer', wid4: 'zu schwer',

  'btn.save': 'Speichern', 'btn.cancel': 'Abbrechen', 'btn.close': 'Schließen', 'btn.delete': 'Löschen',
  'btn.edit': 'Bearbeiten', 'btn.undo': 'Rückgängig',

  'reed.nr': 'Nr.', 'reed.mon': 'Monat', 'reed.yr': 'Jahr', 'reed.brand': 'Marke', 'reed.type': 'Sorte',
  'reed.strength': 'Stärke', 'reed.note': 'Notiz (freiwillig)', 'reed.strengthShort': 'Stärke {s}', 'reed.noType': 'Sorte nicht angegeben',

  'ob.title': 'Willkommen beim Blattbuch',
  'ob.text': 'Welche Instrumente spielst du? Du kannst das später in den Einstellungen ändern und eigene Instrumente anlegen.',
  'ob.go': 'Los geht’s',
  'ob.hint': 'Alle Daten bleiben auf diesem Gerät. Keine Anmeldung, kein Tracking.',

  'ov.best': 'Beste Blätter', 'ov.all': 'Alle Blätter', 'ov.activeCount': p => `(${p.n} aktiv)`,
  'ov.emptyText': 'Noch keine Blätter erfasst. Lege dein erstes Blatt mit Nummer und Packung an, z. B. <b>1/1026</b> für Blatt 1 aus der Packung vom Oktober 2026.',
  'ov.firstReed': '+ Erstes Blatt anlegen', 'ov.newReed': '+ Neues Blatt',
  'ov.rankLater': 'Ein Blatt erscheint hier, sobald es mindestens {n}-mal bewertet ist.',
  'ov.allRetired': 'Alle Blätter sind aussortiert.', 'ov.retired': 'Aussortiert ({n})',
  'ov.scoreHint': 'Wertung = Mittelwert der letzten {n} Bewertungen (1 schlecht bis 4 sehr gut).',
  'ov.uses': p => `${p.n} ${plural(p.n, 'Einsatz', 'Einsätze')}`,
  'ov.days': p => `seit ${p.n} ${plural(p.n, 'Tag', 'Tagen')}`,
  'ov.notPlayed': 'noch nicht angespielt', 'ov.rate': 'Bewerten',

  'rate.title': 'Bewerten', 'rate.tone': 'Ton', 'rate.response': 'Ansprache', 'rate.resistance': 'Widerstand',
  'rate.resistanceHint': 'passend ist am besten', 'rate.total': 'Gesamt (automatisch)',
  'rate.note': 'Notiz', 'rate.notePh': 'z. B. Probe, Saal kalt', 'rate.addNote': '+ Notiz hinzufügen',
  'rate.saved': 'Gespeichert: {id} mit {v}',

  'detail.uses': 'Einsätze', 'detail.days': 'Tage gespielt', 'detail.first': 'erstes Anspielen',
  'detail.chart': 'Verlauf', 'detail.chartLater': 'Der Verlauf erscheint ab der zweiten Bewertung.',
  'detail.chartAria': 'Verlauf der Gesamtwertung', 'detail.legendSingle': 'einzelne Bewertung', 'detail.legendAvg': 'Wertung (letzte 5)',
  'detail.status': 'Status', 'detail.rateNow': 'Jetzt bewerten', 'detail.ratings': 'Bewertungen ({n})',
  'detail.noRatings': 'Noch keine Bewertung.', 'detail.delRating': 'Bewertung löschen',
  'detail.ratingDeleted': 'Bewertung gelöscht', 'detail.delReed': 'Blatt löschen',
  'detail.delConfirm': 'Blatt {id} endgültig löschen?',
  'detail.delConfirmHint': 'Alle Bewertungen gehen verloren. Zum Ausmustern besser den Status „Aussortiert“ wählen.',
  'detail.reedDeleted': 'Blatt {id} gelöscht',

  'new.title': 'Neues Blatt', 'new.editTitle': 'Blatt {id} bearbeiten', 'new.create': 'Anlegen',
  'new.label': 'Kennung:', 'new.suffixAdded': 'Buchstabe ergänzt, weil die Kennung schon vergeben ist',
  'new.invalid': 'Bitte Nummer, Monat (1–12) und Jahr (zweistellig) angeben.', 'new.created': 'Blatt {id} angelegt',

  'cmp.title': 'Sorten im Vergleich', 'cmp.groupBy': 'Gruppieren nach',
  'cmp.level1': 'Marke', 'cmp.level2': '+ Sorte', 'cmp.level3': '+ Stärke',
  'cmp.empty': 'Sobald du Blätter mit Marke, Sorte und Stärke erfasst und bewertet hast, siehst du hier, was bei dir im Schnitt am besten abschneidet.',
  'cmp.sort': 'Sorte', 'cmp.reeds': 'Blätter', 'cmp.avg': 'Schnitt', 'cmp.best': 'Bestes',
  'cmp.retired': '{n} aus.', 'cmp.rated': '{n} bewertet',
  'cmp.hint': 'Schnitt über die Wertungen aller bewerteten Blätter, aussortierte eingeschlossen.',

  'bk.title': 'Sicherung',
  'bk.count': p => `<b>${p.reeds}</b> ${plural(p.reeds, 'Blatt', 'Blätter')} und <b>${p.ratings}</b> ${plural(p.ratings, 'Bewertung', 'Bewertungen')} auf diesem Gerät.`,
  'bk.last': 'Letzte Sicherung: {d}', 'bk.never': 'Noch keine Sicherung erstellt.',
  'bk.why': 'Die Daten liegen nur auf diesem Gerät. Wird die App gelöscht oder das Handy getauscht, hilft nur eine Sicherungsdatei. Speichere sie z. B. in „Dateien“, in der Cloud oder schicke sie dir per Mail.',
  'bk.share': 'Sicherung teilen …', 'bk.download': 'Sicherung herunterladen',
  'bk.saved': 'Sicherung erstellt', 'bk.failed': 'Sicherung konnte nicht geteilt werden.',
  'bk.importTitle': 'Sicherung einlesen',
  'bk.importHint': 'Liest Sicherungen dieser App und der Vorgängerversion (Claude-Artefakt) ein. Blätter mit gleicher interner Kennung werden überschrieben, alle anderen bleiben erhalten.',
  'bk.choose': 'Datei auswählen …',
  'bk.found': 'Sicherung Version {v} mit {n} Blättern gefunden.',
  'bk.preview': '{added} neu, {overwrite} werden überschrieben.', 'bk.skipped': '{n} unvollständige Einträge werden übersprungen.',
  'bk.apply': 'Einlesen', 'bk.imported': '{n} Blätter eingelesen',
  'bk.invalid': 'Die Datei ist keine gültige Blattbuch-Sicherung.', 'bk.newer': 'Die Sicherung stammt aus einer neueren App-Version. Bitte App aktualisieren.',
  'bk.wipeTitle': 'Alle Daten löschen', 'bk.wipeHint': 'Löscht alle Blätter, Bewertungen und eigenen Instrumente auf diesem Gerät.',
  'bk.wipe': 'Alle Daten löschen …', 'bk.wipeConfirm': 'Wirklich alles löschen? Das lässt sich ohne Sicherungsdatei nicht rückgängig machen.',
  'bk.wipeYes': 'Endgültig löschen', 'bk.wiped': 'Alle Daten gelöscht',

  'set.lang': 'Sprache', 'set.instruments': 'Instrumente',
  'set.instHint': 'Häkchen = in der Übersicht sichtbar. Jedes Instrument hat eigene Blätter und eine eigene Statistik.',
  'set.pack': p => `${p.n}er-Packung`, 'set.reedCount': p => `${p.n} ${plural(p.n, 'Blatt', 'Blätter')}`,
  'set.up': 'Nach oben', 'set.down': 'Nach unten', 'set.add': '+ Eigenes Instrument',
  'set.name': 'Name', 'set.namePh': 'z. B. Bassetthorn', 'set.short': 'Kürzel', 'set.packSize': 'Blätter je Packung',
  'set.builtinHint': 'Feld leer lassen, um den Standardnamen zu verwenden.', 'set.nameMissing': 'Bitte einen Namen eingeben.',
  'set.install': 'App installieren', 'set.installBtn': 'Zum Startbildschirm hinzufügen',
  'set.about': 'Über das Blattbuch',
  'set.privacy': 'Alle Daten bleiben ausschließlich auf diesem Gerät. Es gibt keine Anmeldung, kein Tracking und keine Übertragung an Server. Sichere deine Daten regelmäßig unter „Sicherung“.',

  'ban.update': 'Eine neue Version ist bereit.', 'ban.reload': 'Neu laden',
  'ban.memoryOnly': 'Dieser Browser erlaubt keine dauerhafte Speicherung (z. B. privater Modus). Einträge gehen beim Schließen verloren.',
  'ban.iosInstall': 'Tipp: Erst über „Teilen“ → „Zum Home-Bildschirm“ installieren, dann Blätter erfassen. Safari und die installierte App speichern getrennt.',
  'ban.backup': 'Seit über {n} Tagen keine Sicherung.', 'ban.backupNever': 'Du hast noch keine Sicherung erstellt.', 'ban.backupBtn': 'Sichern',

  'err.notFound': 'Dieses Blatt gibt es nicht (mehr).',
};
