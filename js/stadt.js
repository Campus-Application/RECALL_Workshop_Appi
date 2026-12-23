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
const locations = {
  post: { position: "18,24", type: "poststelle" },
  haus1: { position: "23,24", type: "wohnhaus", mailbox: [0, -5] },
  haus2: { position: "18,38", type: "wohnhaus", mailbox: [-3, 0] },
  haus3: { position: "18,64", type: "wohnhaus", mailbox: [-3, 0] },
  haus4: { position: "44,24", type: "wohnhaus", mailbox: [0, -5] },
  haus5: { position: "66,24", type: "wohnhaus", mailbox: [0, -5] },
  haus6: { position: "39,38", type: "wohnhaus", mailbox: [-3, 0] },
  haus7: { position: "82,38", type: "wohnhaus", mailbox: [-3, 0] },
  haus8: { position: "39,64", type: "wohnhaus", mailbox: [-3, 0] },
  haus9: { position: "61,64", type: "wohnhaus", mailbox: [-3, 0] },
  cafe: { position: "82,24", type: "oeffentlichesGebaeude" },
  dorfladen: { position: "50,50", type: "oeffentlichesGebaeude" },
  schule: { position: "82,41", type: "oeffentlichesGebaeude" },
  bahnhof: { position: "82,64", type: "oeffentlichesGebaeude" },
  stadtpark: { position: "82,60", type: "park" },
  obstgarten: { position: "50,76", type: "park" }
};
const destinations = Object.fromEntries(Object.entries(locations).map(([name, location]) => [name, location.position]));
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
for (const [name, location] of Object.entries(locations)) {
  const [x, y] = location.position.split(",").map(Number);
  if ((!roadColumns.includes(x) || y < roadRows[0] || y > roadRows[roadRows.length - 1]) &&
      (!roadRows.includes(y) || x < roadColumns[0] || x > roadColumns[roadColumns.length - 1])) {
    throw new Error("Der Haltepunkt von " + name + " liegt nicht auf einer Strasse.");
  }
  if (!graph.has(location.position)) graph.set(location.position, []);
  if (!location.mailbox) continue;
  const [dx, dy] = location.mailbox;
  const mailbox = document.createElement("div");
  mailbox.className = "mailbox";
  if (y === roadRows[0]) mailbox.classList.add("mailbox-top-row");
  mailbox.dataset.house = name;
  mailbox.setAttribute("role", "img");
  mailbox.setAttribute("aria-label", "Briefkasten von " + name);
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

function startAmbientAnimations() {
  const city = document.querySelector(".city");
  const car = document.querySelector(".ambient-car");
  const bird = document.querySelector(".flying-bird");
  const checker = document.querySelector(".mailbox-checker");
  if (!city || typeof car.animate !== "function") return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const activeAnimations = new Set();
  const wait = (duration) => new Promise((resolve) => setTimeout(resolve, duration));
  const randomBetween = (minimum, maximum) => minimum + Math.random() * (maximum - minimum);
  const pick = (items) => items[Math.floor(Math.random() * items.length)];
  const points = [...graph.keys()];
  const carImages = {
    left: "../images/car_left.png",
    right: "../images/car_right.png"
  };

  async function animate(element, keyframes, options) {
    const animation = element.animate(keyframes, options);
    activeAnimations.add(animation);
    await animation.finished.catch(() => {});
    activeAnimations.delete(animation);
    return animation;
  }

  reducedMotion.addEventListener("change", (event) => {
    if (!event.matches) return;
    for (const animation of activeAnimations) animation.cancel();
    car.style.opacity = "0";
    bird.style.opacity = "0";
    checker.style.opacity = "0";
    checker.classList.remove("checking");
  });

  async function driveCar() {
    let current = pick(points);
    let direction = "right";
    const [initialX, initialY] = current.split(",");
    car.src = carImages[direction];
    car.style.left = initialX + "%";
    car.style.top = initialY + "%";
    car.style.opacity = reducedMotion.matches ? "0" : "1";

    while (true) {
      if (reducedMotion.matches) {
        await wait(1000);
        continue;
      }

      car.style.opacity = "1";
      let destination = pick(points);
      while (destination === current) destination = pick(points);
      const route = [current, ...findRoute(current, destination)];
      const size = city.getBoundingClientRect();
      for (const nextNode of route.slice(1)) {
        if (reducedMotion.matches) break;
        const [x1, y1] = current.split(",").map(Number);
        const [x2, y2] = nextNode.split(",").map(Number);
        const nextDirection = x2 < x1 ? "left" : x2 > x1 ? "right" : direction;
        if (nextDirection !== direction) {
          direction = nextDirection;
          car.src = carImages[direction];
        }
        const distance = Math.hypot((x2 - x1) * size.width / 100, (y2 - y1) * size.height / 100);
        const animation = await animate(car, [
          { left: x1 + "%", top: y1 + "%" },
          { left: x2 + "%", top: y2 + "%" }
        ], { duration: distance * 17, easing: "linear", fill: "forwards" });
        car.style.left = x2 + "%";
        car.style.top = y2 + "%";
        animation.cancel();
        current = nextNode;
      }
      if (reducedMotion.matches) continue;
      await wait(randomBetween(700, 2400));
    }
  }

  async function flyBird() {
    while (true) {
      if (reducedMotion.matches) {
        await wait(1000);
        continue;
      }

      const direction = Math.random() < 0.5 ? 1 : -1;
      const start = direction === 1 ? -5 : 105;
      const end = direction === 1 ? 105 : -5;
      const height = randomBetween(6, 68);
      const middleHeight = Math.max(3, Math.min(72, height + randomBetween(-4, 4)));
      const firstX = start + (end - start) * 0.3;
      const secondX = start + (end - start) * 0.7;
      const scale = direction === 1 ? 1 : -1;
      const flight = await animate(bird, [
        { left: start + "%", top: height + "%", opacity: 0, transform: `scaleX(${scale})`, offset: 0 },
        { left: firstX + "%", top: middleHeight + "%", opacity: 1, transform: `scaleX(${scale})`, offset: 0.3 },
        { left: secondX + "%", top: height + "%", opacity: 1, transform: `scaleX(${scale})`, offset: 0.7 },
        { left: end + "%", top: middleHeight + "%", opacity: 0, transform: `scaleX(${scale})`, offset: 1 }
      ], { duration: randomBetween(9000, 16000), easing: "linear", fill: "forwards" });
      bird.style.left = end + "%";
      bird.style.top = middleHeight + "%";
      bird.style.opacity = "0";
      bird.style.transform = `scaleX(${scale})`;
      flight.cancel();
      await wait(randomBetween(2000, 6000));
    }
  }

  async function visitMailbox() {
    const mailboxes = Object.entries(locations).filter(([, place]) => place.mailbox);
    while (true) {
      if (reducedMotion.matches) {
        await wait(1000);
        continue;
      }

      const [, place] = pick(mailboxes);
      const [x, y] = place.position.split(",").map(Number);
      const [dx, dy] = place.mailbox;
      checker.style.left = (x + dx - 2) + "%";
      checker.style.top = (y + dy - 1) + "%";
      const arrival = await animate(checker, [
        { opacity: 0, transform: "translate(-8px, 2px)" },
        { opacity: 1, transform: "translate(0, 0)" }
      ], { duration: 500, fill: "forwards" });
      checker.style.opacity = reducedMotion.matches ? "0" : "1";
      checker.style.transform = "translate(0, 0)";
      arrival.cancel();
      if (reducedMotion.matches) continue;
      await wait(randomBetween(500, 1400));
      checker.classList.add("checking");
      await wait(randomBetween(900, 1700));
      checker.classList.remove("checking");
      if (reducedMotion.matches) continue;
      const departure = await animate(checker, [
        { opacity: 1, transform: "translate(0, 0)" },
        { opacity: 0, transform: "translate(-8px, 2px)" }
      ], { duration: 500, fill: "forwards" });
      checker.style.opacity = "0";
      checker.style.transform = "translate(-8px, 2px)";
      departure.cancel();
      await wait(randomBetween(1800, 5000));
    }
  }

  void driveCar();
  void flyBird();
  void visitMailbox();
}

let currentNode = destinations.post;
let actions = Promise.resolve();
const [startX, startY] = currentNode.split(",");
scooter.style.left = startX + "%";
scooter.style.top = startY + "%";
startAmbientAnimations();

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
    if (locations[ziel].mailbox) {
      document.querySelector(`.mailbox[data-house="${ziel}"]`).classList.add("filled");
    }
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
    const __poststadtOrte = ${JSON.stringify(locations)};
    let __poststadtAktuellerOrt = "post";
    const __poststadtBriefkaesten = new Set();
    function meldeFehler(text) {
      fehlerGemeldet = true;
      postMessage({ befehl: "fehler", wert: text });
      throw new Error(text);
    }
    function __poststadtZaehleBefehl() {
      anzahlBefehle++;
      if (anzahlBefehle > 200) {
        meldeFehler("Zu viele Stadt-Befehle. Prüfe, ob deine Schleife endet.");
      }
    }
    function sendeBefehl(befehl, wert) {
      __poststadtZaehleBefehl();
      postMessage({ befehl, wert });
    }
    function zeigeNachricht(text) {
      sendeBefehl("nachricht", String(text));
    }
    function setzeName(name) {
      sendeBefehl("name", String(name));
    }
    function __poststadtPruefeOrt(ziel) {
      if (!Object.hasOwn(__poststadtOrte, ziel)) {
        meldeFehler("Unbekanntes Ziel: " + ziel + ". Erlaubt sind: " + Object.keys(__poststadtOrte).join(", ") + ".");
      }
    }
    function fahreZu(ziel) {
      __poststadtPruefeOrt(ziel);
      sendeBefehl("fahrt", ziel);
      __poststadtAktuellerOrt = ziel;
    }
    function liefere(ziel) {
      __poststadtPruefeOrt(ziel);
      if (__poststadtOrte[ziel].type === "park") {
        meldeFehler("Im Park kann keine Post zugestellt werden: " + ziel + ".");
      }
      sendeBefehl("lieferung", ziel);
      __poststadtAktuellerOrt = ziel;
      if (__poststadtOrte[ziel].mailbox) __poststadtBriefkaesten.add(ziel);
    }
    function istBriefGeliefert() {
      __poststadtZaehleBefehl();
      if (!__poststadtOrte[__poststadtAktuellerOrt].mailbox) {
        meldeFehler("Bei " + __poststadtAktuellerOrt + " gibt es keinen Briefkasten.");
      }
      return __poststadtBriefkaesten.has(__poststadtAktuellerOrt);
    }
    function ortsTyp() {
      __poststadtZaehleBefehl();
      return __poststadtOrte[__poststadtAktuellerOrt].type;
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
    if (befehl === "name" && exercise === "1") {
      window.parent.postMessage({ typ: "poststadt-name", name: wert }, "*");
    }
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
