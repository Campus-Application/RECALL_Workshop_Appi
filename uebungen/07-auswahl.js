// Haus 1 und Haus 3 sollen Post erhalten, Haus 2 aber nicht.
// Ändere die Bedingung in der Schleife entsprechend.
let haeuser = ["haus1", "haus2", "haus3"];

for (let haus of haeuser) {
  if (haus !== "haus1") {
    fahreZu(haus);
    liefere(haus);
  }
}
