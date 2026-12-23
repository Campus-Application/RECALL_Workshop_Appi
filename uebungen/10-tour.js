// Ergänze den if-Block: Fahre nur mit bereiten Sendungen zum jeweiligen Ziel
// und stelle sie dort zu. Haus 7 und 9 sollen Post erhalten, Haus 8 nicht.
let sendungen = [
  { ziel: "haus7", bereit: true },
  { ziel: "haus8", bereit: false },
  { ziel: "haus9", bereit: true }
];

function bearbeite(sendung) {
  if (sendung.bereit) {

  }
}

for (let sendung of sendungen) {
  bearbeite(sendung);
}
