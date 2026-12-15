(() => {
  const walk = document.querySelector(".walk");
  if (!walk) return;
  const panel = walk.querySelector(".walk-live");
  const text = walk.querySelector(".walk-text");
  const rows = [...text.children];
  const steps = [...panel.querySelectorAll(".walk-pick button")];
  const back = panel.querySelector("[data-back]");
  const forward = panel.querySelector("[data-forward]");
  const output = panel.querySelector(".walk-active");
  let current = 0;

  function select(index) {
    current = index;
    walk.dataset.frame = index;
    steps.forEach((b, n) => b.setAttribute("aria-pressed", String(index === n)));
    panel.querySelectorAll("[data-since]").forEach(node => {
      // Preserve allocated space as each segment or message appears.
      node.classList.toggle("upcoming", Number(node.dataset.since) > index);
      node.classList.toggle("arrived", Number(node.dataset.since) === index);
    });
    panel.querySelectorAll("[data-run]").forEach(node => {
      const active = node.dataset.run.split(" ").includes(String(index));
      if (node.closest(".walk-memo")) node.classList.toggle("upcoming", !active);
      else node.hidden = !active;
    });
    output.querySelector("strong").textContent = rows[index].querySelector("b").textContent;
    output.querySelector("span").textContent = rows[index].querySelector("span").textContent;
    panel.querySelector(".walk-actions span").textContent = (index+1) + " / " + rows.length;
    back.disabled = index === 0;
    forward.textContent = index === rows.length - 1 ? forward.dataset.restart : forward.dataset.nextLabel;
  }
  steps.forEach((b,n) => b.addEventListener("click", () => select(n)));
  back.addEventListener("click", () => select(Math.max(0, current - 1)));
  forward.addEventListener("click", () => select((current + 1) % rows.length));
  select(0);
  text.hidden = true;
  panel.hidden = false;
})();
