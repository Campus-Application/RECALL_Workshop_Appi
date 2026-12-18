const buttons = document.querySelectorAll(".mission-button");
const panels = document.querySelectorAll(".mission-panel");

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
