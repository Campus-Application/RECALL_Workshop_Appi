const message = document.getElementById("message");
const errorBox = document.getElementById("error");
const scooter = document.getElementById("scooter");
const roads = document.getElementById("roads");
window.addEventListener("error", (event) => {
  errorBox.hidden = false;
  errorBox.textContent = "Ups! " + (event.message || "Die Übungsdatei konnte nicht geladen werden.");
}, true);
const roadColumns = [18, 39, 61, 82];
const roadRows = [24, 50, 76];
const destinations = {
  post: "18,24",
  haus1: "29,24",
  haus2: "18,38",
  haus3: "18,64",
  haus4: "50,24",
  haus5: "72,24",
  haus6: "39,38",
  haus7: "82,38",
  haus8: "39,64",
  haus9: "61,64"
};
const mailboxOffsets = {
  haus1: [0, -3], haus2: [-3, 0], haus3: [-3, 0],
  haus4: [0, -3], haus5: [0, -3], haus6: [-3, 0],
  haus7: [-3, 0], haus8: [-3, 0], haus9: [-3, 0]
};
const houses = Object.keys(destinations).filter((name) => name !== "post");
const graph = new Map();
const segments = [];

function connectRoads(from, to) {
  graph.get(from).push(to);
  graph.get(to).push(from);
  segments.push([from, to]);
}

for (const y of roadRows) {
  for (const x of roadColumns) {
    graph.set(`${x},${y}`, []);
  }
}
for (const house of houses) {
  const [x, y] = destinations[house].split(",").map(Number);
  if ((!roadColumns.includes(x) || y < roadRows[0] || y > roadRows[roadRows.length - 1]) &&
      (!roadRows.includes(y) || x < roadColumns[0] || x > roadColumns[roadColumns.length - 1])) {
    throw new Error("Der Haltepunkt von " + house + " liegt nicht auf einer Strasse.");
  }
  graph.set(destinations[house], []);
  const [dx, dy] = mailboxOffsets[house];
  const mailbox = document.createElement("div");
  mailbox.className = "mailbox";
  mailbox.dataset.house = house;
  mailbox.setAttribute("role", "img");
  mailbox.setAttribute("aria-label", "Briefkasten von " + house);
  mailbox.style.left = (x + dx) + "%";
  mailbox.style.top = (y + dy) + "%";
  document.querySelector(".city").appendChild(mailbox);
}
for (const y of roadRows) {
  const nodes = [...graph.keys()].filter((node) => Number(node.split(",")[1]) === y)
    .sort((a, b) => Number(a.split(",")[0]) - Number(b.split(",")[0]));
  for (let i = 1; i < nodes.length; i++) connectRoads(nodes[i - 1], nodes[i]);
}
for (const x of roadColumns) {
  const nodes = [...graph.keys()].filter((node) => Number(node.split(",")[0]) === x)
    .sort((a, b) => Number(a.split(",")[1]) - Number(b.split(",")[1]));
  for (let i = 1; i < nodes.length; i++) connectRoads(nodes[i - 1], nodes[i]);
}

for (const className of ["road-surface", "road-marking"]) {
  for (const [from, to] of segments) {
    const [x1, y1] = from.split(",");
    const [x2, y2] = to.split(",");
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    for (const [name, value] of Object.entries({ x1, y1, x2, y2 })) {
      line.setAttribute(name, value);
    }
    line.setAttribute("class", className);
    roads.appendChild(line);
  }
}

function findRoute(start, end) {
  if (!graph.has(start) || !graph.has(end)) {
    throw new Error("Start oder Ziel liegt nicht auf dem Strassennetz.");
  }
  const previous = new Map([[start, null]]);
  const pending = [start];
  for (let i = 0; i < pending.length && !previous.has(end); i++) {
    for (const neighbour of graph.get(pending[i])) {
      if (!previous.has(neighbour)) {
        previous.set(neighbour, pending[i]);
        pending.push(neighbour);
      }
    }
  }
  if (!previous.has(end)) {
    throw new Error("Für dieses Ziel gibt es keine Strassenverbindung.");
  }
  const route = [];
  for (let node = end; node !== start; node = previous.get(node)) {
    route.unshift(node);
  }
  return route;
}

let currentNode = destinations.post;
let actions = Promise.resolve();
const [startX, startY] = currentNode.split(",");
scooter.style.left = startX + "%";
scooter.style.top = startY + "%";

function enqueue(action) {
  actions = actions.then(action).catch((error) => zeigeFehler(error.message));
}

function zeigeNachricht(text) {
  message.textContent = String(text);
}

async function reiseZu(ziel) {
  for (const nextNode of findRoute(currentNode, destinations[ziel])) {
    const [x1, y1] = currentNode.split(",").map(Number);
    const [x2, y2] = nextNode.split(",").map(Number);
    const animation = scooter.animate(
      [{ left: x1 + "%", top: y1 + "%" }, { left: x2 + "%", top: y2 + "%" }],
      { duration: (Math.abs(x2 - x1) + Math.abs(y2 - y1)) * 30, easing: "linear", fill: "forwards" }
    );
    await animation.finished;
    scooter.style.left = x2 + "%";
    scooter.style.top = y2 + "%";
    animation.cancel();
    currentNode = nextNode;
  }
}

function fahreZu(ziel) {
  enqueue(() => reiseZu(ziel));
}

function liefere(ziel) {
  enqueue(async () => {
    await reiseZu(ziel);
    document.getElementById(ziel).classList.add("done");
    document.querySelector(`.mailbox[data-house="${ziel}"]`).classList.add("filled");
    zeigeNachricht("Post für " + ziel + " zugestellt!");
    await new Promise((resolve) => setTimeout(resolve, 300));
  });
}

function zeigeFehler(text) {
  errorBox.hidden = false;
  errorBox.textContent = "Ups! " + text;
}

const exercises = {
  "1": "01-begruessung.js",
  "2": "02-fahrt.js",
  "3": "03-bedingung.js",
  "4": "04-schleife.js",
  "5": "05-funktion.js",
  "6": "06-menge.js",
  "7": "07-auswahl.js",
  "8": "08-zaehlen.js",
  "9": "09-objekt.js",
  "10": "10-tour.js"
};
const exercise = new URLSearchParams(location.search).get("uebung");
if (Object.hasOwn(exercises, exercise)) {
  const scriptUrl = new URL("../uebungen/" + exercises[exercise], location.href).href;
  const workerSource = `
    let anzahlBefehle = 0;
    let fehlerGemeldet = false;
    function meldeFehler(text) {
      fehlerGemeldet = true;
      postMessage({ befehl: "fehler", wert: text });
      throw new Error(text);
    }
    function sendeBefehl(befehl, wert) {
      anzahlBefehle++;
      if (anzahlBefehle > 200) {
        meldeFehler("Zu viele Stadt-Befehle. Prüfe, ob deine Schleife endet.");
      }
      postMessage({ befehl, wert });
    }
    function zeigeNachricht(text) {
      sendeBefehl("nachricht", String(text));
    }
    function fahreZu(ziel) {
      const ziele = ${JSON.stringify(Object.keys(destinations))};
      if (!ziele.includes(ziel)) {
        meldeFehler("Unbekanntes Ziel: " + ziel + ". Erlaubt sind: " + ziele.join(", ") + ".");
      }
      sendeBefehl("fahrt", ziel);
    }
    function liefere(ziel) {
      const haeuser = ${JSON.stringify(houses)};
      if (!haeuser.includes(ziel)) {
        meldeFehler("Unbekanntes Haus: " + ziel + ". Erlaubt sind: " + haeuser.join(", ") + ".");
      }
      sendeBefehl("lieferung", ziel);
    }
    try {
      importScripts(${JSON.stringify(scriptUrl)});
      postMessage({ befehl: "fertig" });
    } catch (error) {
      if (!fehlerGemeldet) {
        postMessage({ befehl: "fehler", wert: "Die Übung konnte nicht ausgeführt werden. Prüfe den Code und die Browserkonsole." });
      }
    }
  `;
  const workerUrl = URL.createObjectURL(new Blob([workerSource], { type: "application/javascript" }));
  const worker = new Worker(workerUrl);
  URL.revokeObjectURL(workerUrl);
  const timeout = setTimeout(() => {
    worker.terminate();
    zeigeFehler("Die Übung hat zu lange gedauert. Prüfe, ob eine Schleife endet.");
  }, 5000);
  worker.addEventListener("message", (event) => {
    const { befehl, wert } = event.data;
    if (befehl === "nachricht") enqueue(() => zeigeNachricht(wert));
    if (befehl === "fahrt") fahreZu(wert);
    if (befehl === "lieferung") liefere(wert);
    if (befehl === "fehler") zeigeFehler(wert);
    if (befehl === "fertig" || befehl === "fehler") {
      clearTimeout(timeout);
      worker.terminate();
    }
  });
  worker.addEventListener("error", (event) => {
    clearTimeout(timeout);
    worker.terminate();
    zeigeFehler(event.message || "Die Übung konnte nicht ausgeführt werden.");
  });
} else {
  zeigeFehler("Diese Übung gibt es nicht.");
}
