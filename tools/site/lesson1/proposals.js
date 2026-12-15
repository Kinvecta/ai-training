(() => {
  const figure = document.querySelector(".s1-proposals");
  if (!figure) return;
  const find = (selector) => figure.querySelector(selector);
  const button = find("button");
  const status = find('[role="status"]');
  const reading = find("[data-reading]");
  const original = reading.textContent;
  const verified = find("figcaption b").textContent;
  const previous = Number(find("[data-prior]").textContent);
  const prompt = status.textContent;
  const action = button.textContent;
  button.addEventListener("click", () => {
    const corrected = figure.toggleAttribute("data-corrected");
    const score = corrected ? verified : original;
    const difference = Number(score) - previous;
    reading.textContent = original;
    if (corrected) {
      const error = document.createElement("del");
      error.textContent = original;
      reading.replaceChildren(error, " → ", verified);
    }
    find("[data-current]").textContent = score;
    find("[data-change]").textContent =
      (difference < 0 ? "−" : "+") + Math.abs(difference).toFixed(1);
    // The plot spans −1.5 to +1.5 points, with zero at its midpoint.
    figure.style.setProperty("--change", (difference / 1.5).toFixed(2));
    status.textContent = corrected ? status.dataset.correct : prompt;
    button.textContent = corrected ? button.dataset.undo : action;
  });
  find("[data-solution]").hidden = true;
  button.hidden = false;
})();
