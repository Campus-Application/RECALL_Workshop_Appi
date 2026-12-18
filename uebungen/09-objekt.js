let sendung = {
  ziel: "haus6",
  bereit: true
};

if (sendung.bereit) {
  fahreZu(sendung.ziel);
  liefere(sendung.ziel);
} else {
  zeigeNachricht("Die Sendung ist noch nicht bereit.");
}
