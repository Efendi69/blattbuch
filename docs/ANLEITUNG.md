# Blattbuch 2.0 – Anleitung

## A. Veröffentlichen auf GitHub Pages (einmalig, ca. 15 Minuten)

GitHub Pages ist für **öffentliche** Repositories kostenlos. Der Code ist dann für jeden sichtbar; persönliche Daten enthält er nicht, denn die Blätter jedes Nutzers bleiben auf dessen Gerät.

1. Auf <https://github.com> anmelden.
2. Oben rechts **+** → **New repository**.
   - Repository name: `blattbuch`
   - **Public** auswählen
   - Häkchen bei „Add a README file“ **nicht** setzen
   - **Create repository**
3. Auf der leeren Repository-Seite den Link **uploading an existing file** anklicken.
4. Den **Inhalt** des Ordners `blattbuch` (also `index.html`, `manifest.webmanifest`, `sw.js` und die Ordner `css`, `js`, `icons`, `docs`, `tests`) per Ziehen und Ablegen in das Browserfenster ziehen. Wichtig: nicht den Ordner `blattbuch` selbst, sondern seinen Inhalt, damit `index.html` ganz oben liegt.
5. Unten **Commit changes** klicken.
6. Im Repository **Settings** → links **Pages**.
   - Unter „Build and deployment“ → Source: **Deploy from a branch**
   - Branch: **main**, Ordner: **/ (root)** → **Save**
7. Nach 1–2 Minuten erscheint oben auf derselben Seite die Adresse, z. B.
   `https://efendi69.github.io/blattbuch/`
   Diesen Link kannst du an deine Mitmusiker schicken.

### Neue Version hochladen
1. Geänderte Dateien wie in Schritt 3–5 hochladen (gleiche Namen überschreiben die alten).
2. **Wichtig:** In `sw.js` die Zeile `const VERSION = 'blattbuch-2.0.0';` hochzählen (z. B. `2.0.1`). Sonst bleiben Handys bei der alten Fassung. Die App zeigt dann „Eine neue Version ist bereit – Neu laden“.

## B. Installation auf dem iPhone

1. Den Link in **Safari** öffnen (nicht in WhatsApp oder Mail direkt, sondern dort „In Safari öffnen“).
2. Auf **Teilen** tippen (Quadrat mit Pfeil; bei neueren iOS-Versionen zuerst auf **•••**).
3. **Zum Home-Bildschirm** → **Hinzufügen**.
4. Die App ab jetzt **nur über das neue Symbol** starten.

Warum? Safari und die installierte App speichern ihre Daten getrennt. Nur in der installierten App sind die Daten vor der automatischen Löschung durch Safari nach 7 Tagen ohne Nutzung geschützt (Quelle: WebKit-Blog, <https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/>).

## C. Installation auf Android

1. Den Link in **Chrome** öffnen.
2. Entweder erscheint unten „App installieren“, oder: Menü **⋮** → **App installieren** bzw. **Zum Startbildschirm hinzufügen**.
3. Alternativ in der App unter **Einstellungen → App installieren**.

## D. Daten aus Version 1 (Claude-Artefakt) übernehmen

1. Die alte Blattbuch-App über den Claude-Link öffnen → **Sicherung** → **Sicherung speichern**. Es entsteht eine Datei `Blattbuch_Sicherung_….json`.
2. Die Datei aufs Handy bringen (z. B. per Mail an dich selbst oder über iCloud Drive / Google Drive).
3. In der neuen App **Sicherung → Datei auswählen …** → Datei wählen → **Einlesen**.

B-Klarinette, Es-Klarinette und Altsaxophon werden automatisch zugeordnet, alle Bewertungen und Status bleiben erhalten.

## E. Sichern nicht vergessen

Die Daten liegen nur auf dem Gerät. Die App erinnert nach 30 Tagen ohne Sicherung. **Sicherung teilen** speichert die Datei z. B. in „Dateien“ oder schickt sie per Mail.

## F. Lokal ausprobieren (optional, am Computer)

Die App nutzt JavaScript-Module und muss daher über einen kleinen Webserver laufen, ein Doppelklick auf `index.html` reicht nicht:

```
cd blattbuch
python3 -m http.server 8000
```
Dann im Browser `http://localhost:8000` öffnen. Die Tests liegen unter `http://localhost:8000/tests/model.test.html`.
