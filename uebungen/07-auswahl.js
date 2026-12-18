let haeuser = ["haus1", "haus2", "haus3"];

for (let haus of haeuser) {
  // Welches Haus soll keine Post erhalten?
  if (haus !== "haus2") {
    fahreZu(haus);
    liefere(haus);
  }
}
