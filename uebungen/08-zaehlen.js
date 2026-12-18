let haeuser = ["haus1", "haus2", "haus3"];
let anzahl = 0;

for (let haus of haeuser) {
  fahreZu(haus);
  liefere(haus);
  anzahl++;

  // Erhöhe hier den Zähler um eins.
}

zeigeNachricht("Belieferte Häuser: " + anzahl);
