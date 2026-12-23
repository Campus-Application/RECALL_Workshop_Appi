// Die Sendung soll bereit sein und an Haus 6 zugestellt werden.
// Ändere die passenden Eigenschaften des Objekts.
let sendung = {
  ziel: "haus5",
  bereit: false
};

if (sendung.bereit) {
  fahreZu(sendung.ziel);
  liefere(sendung.ziel);
} else {
  zeigeNachricht("Die Sendung ist noch nicht bereit.");
}
