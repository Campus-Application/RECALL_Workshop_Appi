const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const citySource = fs.readFileSync(path.join(__dirname, "..", "js", "stadt.js"), "utf8");

function createCity() {
  let workerSource;
  const element = () => ({
    style: {}, dataset: {}, classList: { add() {} },
    setAttribute() {}, appendChild() {}
  });
  const elements = new Map();
  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, element());
      return elements.get(id);
    },
    createElement: element,
    createElementNS: element,
    querySelector: element
  };
  class TestURL extends URL {
    static createObjectURL(blob) {
      workerSource = blob.parts[0];
      return "blob:test";
    }
    static revokeObjectURL() {}
  }
  class TestBlob {
    constructor(parts) { this.parts = parts; }
  }
  class TestWorker {
    addEventListener() {}
  }
  const city = vm.createContext({
    document, window: { addEventListener() {} },
    location: { search: "?uebung=1", href: "http://localhost/pages/stadt.html?uebung=1" },
    URL: TestURL, URLSearchParams, Blob: TestBlob, Worker: TestWorker,
    setTimeout() { return 1; }, clearTimeout() {}
  });
  vm.runInContext(citySource, city);
  return { city, workerSource };
}

function runExercise(source) {
  const { workerSource } = createCity();
  const messages = [];
  const worker = vm.createContext({
    postMessage(event) { messages.push([event.befehl, event.wert]); },
    importScripts() { vm.runInContext(source, worker); }
  });
  vm.runInContext(workerSource, worker);
  return messages;
}

test("Zustand folgt den Übungsbefehlen und bleibt je Briefkasten getrennt", () => {
  const messages = runExercise(`
    fahreZu("haus1");
    zeigeNachricht(istBriefGeliefert());
    liefere("haus1");
    zeigeNachricht(istBriefGeliefert());
    fahreZu("haus2");
    zeigeNachricht(istBriefGeliefert());
    fahreZu("haus1");
    zeigeNachricht(istBriefGeliefert());
  `);
  assert.deepEqual(messages.filter(([command]) => command === "nachricht").map(([, value]) => value),
    ["false", "true", "false", "true"]);
  assert.equal(messages.at(-1)[0], "fertig");
});

test("Eine Zustellung ändert den aktuellen Ort; eine neue Ausführung startet leer", () => {
  const first = runExercise('liefere("haus3"); zeigeNachricht(ortsTyp()); zeigeNachricht(istBriefGeliefert());');
  assert.deepEqual(first.filter(([command]) => command === "nachricht").map(([, value]) => value),
    ["wohnhaus", "true"]);
  const next = runExercise('fahreZu("haus3"); zeigeNachricht(istBriefGeliefert());');
  assert.deepEqual(next.filter(([command]) => command === "nachricht").map(([, value]) => value), ["false"]);
});

test("Alle Ortstypen und zustellbaren Gebäude sind nutzbar", () => {
  const messages = runExercise(`
    zeigeNachricht(ortsTyp());
    for (const ziel of ["haus1", "cafe", "dorfladen", "schule", "bahnhof", "post", "stadtpark", "obstgarten"]) {
      fahreZu(ziel);
      zeigeNachricht(ortsTyp());
      if (ortsTyp() !== "park") liefere(ziel);
    }
  `);
  assert.deepEqual(messages.filter(([command]) => command === "nachricht").map(([, value]) => value), [
    "poststelle", "wohnhaus", "oeffentlichesGebaeude", "oeffentlichesGebaeude",
    "oeffentlichesGebaeude", "oeffentlichesGebaeude", "poststelle", "park", "park"
  ]);
  assert.deepEqual(messages.filter(([command]) => command === "lieferung").map(([, value]) => value),
    ["haus1", "cafe", "dorfladen", "schule", "bahnhof", "post"]);
  assert.equal(messages.at(-1)[0], "fertig");
});

test("Parks und Orte ohne Briefkasten melden ungültige Aktionen", () => {
  for (const park of ["stadtpark", "obstgarten"]) {
    const messages = runExercise(`liefere("${park}");`);
    assert.match(messages[0][1], /Park/);
    assert.equal(messages[0][0], "fehler");
  }
  for (const place of ["post", "schule", "stadtpark"]) {
    const messages = runExercise(`fahreZu("${place}"); istBriefGeliefert();`);
    assert.match(messages.at(-1)[1], /keinen Briefkasten/);
    assert.equal(messages.at(-1)[0], "fehler");
  }
  const unknown = runExercise('fahreZu("unbekannt");');
  assert.match(unknown[0][1], /Unbekanntes Ziel/);
  assert.equal(unknown[0][0], "fehler");
});

test("Auch Abfragen unterliegen der Befehlsbegrenzung", () => {
  const allowed = runExercise("for (let i = 0; i < 200; i++) ortsTyp();");
  assert.equal(allowed.at(-1)[0], "fertig");
  const messages = runExercise("for (let i = 0; i < 201; i++) ortsTyp();");
  assert.equal(messages[0][0], "fehler");
  assert.match(messages[0][1], /Zu viele Stadt-Befehle/);
  const mailbox = runExercise('fahreZu("haus1"); for (let i = 0; i < 200; i++) istBriefGeliefert();');
  assert.equal(mailbox.at(-1)[0], "fehler");
  assert.match(mailbox.at(-1)[1], /Zu viele Stadt-Befehle/);
});

test("Alle Haltepunkte sind über das Strassennetz erreichbar", () => {
  const { city } = createCity();
  const reachable = vm.runInContext(`
    Object.values(destinations).every((point) => {
      const route = findRoute(destinations.post, point);
      return point === destinations.post || route[route.length - 1] === point;
    })
  `, city);
  assert.equal(reachable, true);
});

test("Die bestehenden Übungen bleiben ausführbar", () => {
  const directory = path.join(__dirname, "..", "uebungen");
  for (const file of fs.readdirSync(directory).filter((name) => name.endsWith(".js"))) {
    const messages = runExercise(fs.readFileSync(path.join(directory, file), "utf8"));
    assert.equal(messages.at(-1)[0], "fertig", file + ": " + JSON.stringify(messages));
  }
});
