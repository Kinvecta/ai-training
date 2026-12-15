(() => {
  const figure = document.querySelector(".prediction");
  const words = figure.querySelectorAll(".prefix b");
  const steps = figure.querySelectorAll("[role=status] span");
  const button = figure.querySelector("button");
  const labels = JSON.parse(button.dataset.steps);
  let count = 0;
  function display(n) {
    count = n;
    figure.dataset.step = n;
    words.forEach((word, i) => (word.hidden = i >= n));
    steps.forEach((step, i) => (step.hidden = i !== n));
    button.textContent = labels[n];
  }
  button.onclick = () => display((count + 1) % labels.length);
  display(0);
  button.parentElement.hidden = false;
})();
