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
`uebungen` öffnen und den Auftrag in den Kommentaren bearbeiten. In der ersten
Mission den eigenen Namen eintragen; nach dem Speichern und Neuladen erscheint
er im Header und in der Begrüssung. Mit **Neu laden** wird nur die zugehörige
Stadtvorschau neu gestartet. Die Anleitung auf der Website erklärt die
verfügbaren Befehle. Auf schmalen Bildschirmen lässt sich die Stadtvorschau
horizontal scrollen.

Für weitere Missionen in `index.html` je einen Navigationsknopf und ein Panel
mit derselben Missionsnummer ergänzen und in `js/stadt.js` die Nummer mit der
Übungsdatei im Objekt `exercises` verknüpfen. Die Missionsauswahl scrollt bei
vielen Einträgen; der angezeigte Nummernbereich passt sich automatisch an.

```text
index.html       Hauptseite
pages/           Stadtvorschau und Anleitung
css/             Gestaltung
js/              Steuerung und Stadt-Befehle
uebungen/        Eine JavaScript-Datei pro Mission
images/          Gebäudegrafiken für die Stadtansicht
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
hinzu. `locations` enthält für jeden Ort seinen Haltepunkt auf einer Strasse
und seinen Typ; bei Wohnhäusern gibt `mailbox` den Abstand des Briefkastens
zum Haltepunkt an. Zustellbare Orte brauchen ausserdem ein passendes Element
mit derselben ID und einer `delivered`-Markierung in `pages/stadt.html`.
Die Grafik und die Haltepunkte müssen bei einer Änderung des Rasters
entsprechend angepasst werden.

`fahreZu` hält am Briefkasten des jeweiligen Wohnhauses beziehungsweise am
Haltepunkt des Orts. `liefere` fährt bei Bedarf zuerst dorthin und markiert
die Zustellung; Parks sind nicht zustellbar. Die synchronen Abfragen
`ortsTyp()` und `istBriefGeliefert()` berücksichtigen bereits ausgeführte
Übungsbefehle in ihrer Reihenfolge, auch während die Animation noch läuft.
`istBriefGeliefert()` setzt einen Ort mit Briefkasten voraus. Beim Neuladen
werden Standort und Zustellungen zurückgesetzt.

Die Zustands- und Routentests können mit `node --test tests\stadt.test.js`
ausgeführt werden.
