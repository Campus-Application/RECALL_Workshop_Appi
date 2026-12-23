const buttons = document.querySelectorAll(".mission-button");
const panels = document.querySelectorAll(".mission-panel");
const firstFrame = document.querySelector('[data-panel="1"] iframe');
const missionNumbers = Array.from(buttons, (button) => Number(button.dataset.mission));
document.getElementById("mission-range").textContent =
  String(Math.min(...missionNumbers)).padStart(2, "0") + " — " +
  String(Math.max(...missionNumbers)).padStart(2, "0");

window.addEventListener("message", (event) => {
  if (event.source !== firstFrame.contentWindow || event.data?.typ !== "poststadt-name" ||
      typeof event.data.name !== "string") return;

  const name = event.data.name.trim();
  document.getElementById("participant-name").textContent = name || "Dein Name";
  const greeting = name ? "Hallo " + name : "Hallo, Poststadt!";
  document.getElementById("greeting-nav").textContent = greeting;
  document.getElementById("title-1").textContent = greeting;
});

firstFrame.src = firstFrame.dataset.src;
delete firstFrame.dataset.src;

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const mission = button.dataset.mission;
    buttons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      if (active) {
        item.setAttribute("aria-current", "step");
      } else {
        item.removeAttribute("aria-current");
      }
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.panel !== mission;
      const frame = panel.querySelector("iframe");
      if (!panel.hidden && frame.dataset.src) {
        frame.src = frame.dataset.src;
        delete frame.dataset.src;
      }
    });
  });
});

document.querySelectorAll(".reload").forEach((button) => {
  button.addEventListener("click", () => {
    const frame = button.closest(".preview").querySelector("iframe");
    frame.src = frame.src;
  });
});
