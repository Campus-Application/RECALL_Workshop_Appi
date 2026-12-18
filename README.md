# Poststadt

Eine kleine JavaScript-Lernumgebung für Schnuppertage. Die zehn Missionen
führen langsam von Variablen über Funktionen bis zu Listen mit Objekten. Jede Mission zeigt
eine eigene Stadt und wird in einem separaten, sandboxed iframe ausgeführt.
Die Übungen bauen inhaltlich aufeinander auf, teilen aber keinen Spielzustand.

## Starten

Den Ordner in einem Code-Editor öffnen und einen lokalen Webserver im
Projektordner starten, zum Beispiel mit Python:

```powershell
python -m http.server 8000
```

Danach im Browser `http://localhost:8000` öffnen. Alternativ kann eine
Live-Server-Erweiterung des Editors verwendet werden. Der Server ist nicht
Bestandteil der Website und wird mit `Strg+C` wieder beendet.

## Übungen bearbeiten

Auf der Hauptseite eine Mission auswählen, die angegebene Datei im Ordner
`uebungen` bearbeiten und speichern. Mit **Neu laden** wird nur die zugehörige
Stadtvorschau neu gestartet. Die Anleitung auf der Website erklärt die
verfügbaren Befehle.

```text
index.html       Hauptseite
pages/           Stadtvorschau und Anleitung
css/             Gestaltung
js/              Steuerung und Stadt-Befehle
uebungen/        Eine JavaScript-Datei pro Mission
images/          Platz für eigene Bilder
```

Jede iframe-Vorschau führt ihre Übung in einem eigenen Web Worker aus.
JavaScript-Fehler werden in der jeweiligen Vorschau angezeigt; eine zu lange
Ausführung wird nach fünf Sekunden abgebrochen. Die Übungen können die
dokumentierten Stadt-Befehle nutzen, aber nicht direkt auf das HTML zugreifen.
Pro Ausführung sind höchstens 200 Stadt-Befehle erlaubt.
Asynchrone Übungsskripte, etwa mit `setTimeout`, werden nicht unterstützt.
Die Isolation ist keine Sicherheitsgarantie für fremden Code: Nur
vertrauenswürdigen Übungscode lokal ausführen.

## Strassennetz erweitern

In `js/stadt.js` bestimmen `roadColumns` und `roadRows` die Lage der Strassen
in Prozent. Aus diesen Werten entstehen sowohl die sichtbaren Strassen als
auch die Kreuzungen und Verbindungen für die Routenberechnung. Zusätzliche
Werte in aufsteigender Reihenfolge fügen dem verbundenen Raster Strassen
hinzu. Ziele in `destinations` liegen auf einer Strasse; für Häuser gibt
`mailboxOffsets` den Abstand des Briefkastens zum Haltepunkt an. Neue Häuser
brauchen ausserdem ein passendes Element mit derselben ID in
`pages/stadt.html`. Die Grafik und die Zustelladressen müssen bei einer
Änderung des Rasters entsprechend angepasst werden.

`fahreZu` hält am Briefkasten des jeweiligen Hauses. `liefere` fährt bei
Bedarf zuerst dorthin und markiert dann die Zustellung. Auch Nachrichten
werden in der Reihenfolge der Stadt-Befehle angezeigt.
