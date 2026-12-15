(() => {
  const form = document.querySelector(".s1-tasks");
  if (!form) return;
  const rows = [...form.querySelectorAll(".task-row")];
  const reasons = form.querySelectorAll("ol li span");
  const score = form.querySelector("[data-score]");
  score.parentElement.hidden = false;
  rows.forEach((row, index) => {
    row.addEventListener("change", (event) => {
      const match = event.target.value === row.dataset.answer;
      row.dataset.match = match;
      const result = match ? form.dataset.correct : form.dataset.retry;
      row.querySelector(".task-feedback").textContent =
        result + " " + reasons[index].textContent;
      score.textContent = rows.filter(
        (item) => item.dataset.match === "true",
      ).length;
    });
  });
  form.addEventListener("reset", () => {
    for (const row of rows) {
      delete row.dataset.match;
      row.querySelector(".task-feedback").textContent = "";
    }
    form.querySelector("details").open = false;
    score.textContent = "0";
  });
})();
