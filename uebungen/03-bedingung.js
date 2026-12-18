// Ändere false zu true, damit der Brief zugestellt wird.
let briefBereit = true;

if (briefBereit) {
  fahreZu("haus1");
  liefere("haus1");
} else {
  zeigeNachricht("Der Brief ist noch nicht bereit.");
}
