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
  const play = panel.querySelector("[data-walk-play]");
  const last = rows.length - 1;
  let current = 0;
  let timer;

  function stop() {
    clearTimeout(timer);
    timer = undefined;
    play.textContent = current === last ? "↻ " + play.dataset.repeat
      : "▶ " + (current ? play.dataset.resume : play.dataset.play);
    play.dataset.running = "false";
  }

  function advance() {
    if (current === last) return;
    play.textContent = "Ⅱ " + play.dataset.pause;
    play.dataset.running = "true";
    // Allow time for the explanation as well as the drawing.
    const words = output.innerText.trim().split(/\s+/).length;
    timer = setTimeout(() => {
      select(current + 1);
      advance();
    }, Math.max(3500, words * 330));
  }

  play.addEventListener("click", () => {
    if (timer !== undefined) return stop();
    document.dispatchEvent(new CustomEvent("kin-play", { detail: walk }));
    if (current === last) select(0);
    advance();
  });
  document.addEventListener("kin-play", e => {
    if (e.detail !== walk) stop();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });

  function select(index) {
    current = index;
    stop();
    panel.style.setProperty("--walk-extent", (100 * (index + 1) / rows.length) + "%");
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
