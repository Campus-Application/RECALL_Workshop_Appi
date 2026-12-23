// Für Haus 4 müssen genügend Pakete bereit sein.
// Ändere die Anzahl so, dass die Bedingung für die Zustellung erfüllt ist.
let pakete = 1;

if (pakete >= 2) {
  fahreZu("haus4");
  liefere("haus4");
} else {
  zeigeNachricht("Es sind noch zu wenige Pakete bereit.");
}
