// Each figure is a set of reproducible observations. The HTML includes a
// complete first example. Only expose controls once all listeners are ready.
(() => {
  for (const figure of document.querySelectorAll("[data-lab-view]")) {
    const controls = figure.querySelector(".lab-options");
    const buttons = controls.querySelectorAll("button");
    const explanations = figure.querySelectorAll(".lab-findings p");
    const labels = Array.from(figure.querySelectorAll("[data-values]"),
      node => [node, node.dataset.values.split("|")]);
    buttons.forEach((button, index) => {
      button.addEventListener("click", () => {
        if (button.getAttribute("aria-pressed") === "true") return;
        figure.dataset.labView = String(index);
        buttons.forEach((other, i) => other.setAttribute("aria-pressed", String(i === index)));
        for (const [node, values] of labels) node.textContent = values[index];
        explanations.forEach((row, i) => row.hidden = i !== index);
      });
    });
    controls.hidden = false;
  }
})();
