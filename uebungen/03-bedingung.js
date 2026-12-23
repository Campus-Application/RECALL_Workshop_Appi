// Der Brief soll an Haus 1 zugestellt werden.
// Ändere den Zustand des Briefs und beobachte, wie die Bedingung entscheidet.
let briefBereit = false;

if (briefBereit) {
  fahreZu("haus1");
  liefere("haus1");
} else {
  zeigeNachricht("Der Brief ist noch nicht bereit.");
}
