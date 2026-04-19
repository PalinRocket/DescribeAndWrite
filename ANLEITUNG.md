# 🃏 Tabu Online – Einrichtungsanleitung (Render.com)

## Dateistruktur

```
tabu-online/
├── server.js
├── package.json
├── render.yaml
└── public/
    ├── host.html        ← Macbook/Host-Ansicht
    └── controller.html  ← iPhone-Ansicht
```

---

## Schritt 1: GitHub Account erstellen

GitHub ist eine kostenlose Plattform zum Speichern von Code – Render.com liest deinen Code von dort.

1. Gehe zu **https://github.com**
2. Klicke auf **„Sign up"**
3. E-Mail, Passwort und Benutzername eingeben
4. E-Mail bestätigen – fertig ✅

---

## Schritt 2: Neues Repository auf GitHub erstellen

Ein Repository ist wie ein Ordner für dein Projekt auf GitHub.

1. Nach dem Login: Klicke oben rechts auf **„+"** → **„New repository"**
2. Name eingeben: z.B. `tabu-spiel`
3. **„Private"** auswählen (niemand kann deinen Code sehen)
4. Klicke auf **„Create repository"**
5. Du siehst jetzt eine leere Seite mit einer URL wie `https://github.com/deinname/tabu-spiel`

---

## Schritt 3: Dateien hochladen

1. Auf der Repository-Seite: Klicke auf **„uploading an existing file"** (Link in der Mitte der Seite)
2. Ziehe alle Dateien aus deinem `tabu-online` Ordner per Drag & Drop in das Fenster:
   - `server.js`
   - `package.json`
   - `render.yaml`
3. Klicke dann auf **„Create new file"**, Name: `public/host.html`
   - Öffne `host.html` auf deinem Computer mit einem Texteditor (Rechtsklick → Öffnen mit → TextEdit/Editor)
   - Alles kopieren (Cmd+A, Cmd+C) und in das GitHub-Textfeld einfügen
   - Klicke unten auf **„Commit new file"**
4. Wiederhole das für `public/controller.html`

**Alternativ einfacher mit GitHub Desktop:**
- Lade **GitHub Desktop** herunter: https://desktop.github.com
- Nach der Installation: File → Add Local Repository → deinen Ordner auswählen
- Dann „Publish repository" klicken

---

## Schritt 4: Render.com Account erstellen

1. Gehe zu **https://render.com**
2. Klicke auf **„Get Started for Free"**
3. Wähle **„Continue with GitHub"** – so verbindest du Render direkt mit GitHub
4. GitHub fragt nach Erlaubnis → **„Authorize Render"** klicken ✅

---

## Schritt 5: Web Service auf Render erstellen

1. Im Render Dashboard: Klicke auf **„New +"** → **„Web Service"**
2. Wähle **„Build and deploy from a Git repository"** → **„Next"**
3. Du siehst deine GitHub Repositories – wähle **„tabu-spiel"** aus
4. Einstellungen:
   - **Name:** `tabu-spiel` (oder was du möchtest)
   - **Region:** Frankfurt (EU Central) – am schnellsten für Deutschland
   - **Branch:** `main`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** **Free** auswählen
5. Klicke auf **„Create Web Service"**

Render baut jetzt deinen Server. Das dauert 2–3 Minuten. Du siehst einen grünen **„Live"** Status wenn es fertig ist ✅

---

## Schritt 6: Deine URL herausfinden

Nach dem Deployment siehst du oben auf der Seite eine URL wie:

```
https://tabu-spiel.onrender.com
```

Das ist deine permanente Spieladresse! 🎉

---

## Schritt 7: Spielen!

### Host (Macbook):
1. Öffne: `https://tabu-spiel.onrender.com/` (oder `/host`)
2. Du siehst das gewohnte Menü
3. Karten laden, Einstellungen setzen
4. **Sitzungscode** steht unten rechts im Menü (z.B. `ABC123`)
5. „Spiel starten" drücken → Spielfeld erscheint

### Spieler (iPhone):
1. Öffne: `https://tabu-spiel.onrender.com/controller`
2. Sitzungscode eingeben den der Host anzeigt
3. **„Beitreten"** tippen
4. Bereit! Karten erscheinen sobald die Runde startet

---

## Wichtiger Hinweis: Kostenloser Render-Plan

Beim kostenlosen Plan **schläft der Server nach 15 Minuten Inaktivität ein**.
Beim ersten Aufruf nach einer Pause dauert es **30–60 Sekunden** bis er aufwacht.

**Lösung:** Einfach die Seite öffnen und kurz warten – danach läuft alles normal.

Wenn du das vermeiden möchtest, gibt es bei Render einen **„Starter"-Plan für $7/Monat** der immer aktiv bleibt – für gelegentliches Spielen ist das kostenlose Modell aber völlig ausreichend.

---

## Aktualisierungen einspielen

Wenn du Änderungen an den Dateien machst und auf GitHub hochlädst, **baut Render automatisch neu** – du musst nichts weiter tun.

---

## Häufige Probleme

**„Build failed" auf Render:**
- Prüfe ob `package.json` korrekt hochgeladen wurde
- Im Render-Log (Tab „Logs") steht die genaue Fehlermeldung

**Controller sagt „Session nicht gefunden":**
- Prüfe ob Host und Controller die gleiche URL verwenden
- Sitzungscode genau so eingeben wie angezeigt (Groß-/Kleinschreibung egal)

**Seite lädt sehr langsam:**
- Normales Verhalten beim kostenlosen Plan nach Inaktivität – einfach warten

**Karten erscheinen nicht auf dem iPhone:**
- Sicherstellen dass auf dem Host „Karten hinzufügen" gedrückt wurde (Zähler muss > 0 sein)
- Erst dann „Spiel starten" und Runde starten
