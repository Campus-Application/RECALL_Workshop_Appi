let sendungen = [
  { ziel: "haus7", bereit: true },
  { ziel: "haus8", bereit: false },
  { ziel: "haus9", bereit: true }
];

function bearbeite(sendung) {
  if (sendung.bereit) {
    fahreZu(sendung.ziel);
    liefere(sendung.ziel);
  }
  // Nur wenn die Sendung bereit ist: hinfahren und zustellen.
}

for (let sendung of sendungen) {
  bearbeite(sendung);
}
