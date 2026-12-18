// Für Haus 4 sind mindestens zwei Pakete nötig.
let pakete = 2;

if (pakete >= 2) {
  fahreZu("haus4");
  liefere("haus4");
} else {
  zeigeNachricht("Es sind noch zu wenige Pakete bereit.");
}
