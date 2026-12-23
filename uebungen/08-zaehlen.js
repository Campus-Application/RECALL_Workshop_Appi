// Zähle in der Schleife, wie viele Häuser beliefert werden.
// Ergänze den Zähler nach jeder Zustellung. Der Tourenbericht soll drei Häuser anzeigen.
let haeuser = ["haus1", "haus2", "haus3"];
let anzahl = 0;

for (let haus of haeuser) {
  fahreZu(haus);
  liefere(haus);
}

zeigeNachricht("Belieferte Häuser: " + anzahl);
