(() => {
  const root = document.querySelector("#finders");
  if (!root) return;
  const t = (en, es) => document.documentElement.lang.startsWith("es") ? es : en;
  const turn = root.querySelector(".finder-turn");
  const question = turn.querySelector(".finder-question");
  const [position, score] = turn.querySelectorAll(".finder-head span");
  const options = root.querySelector(".finder-options");
  const review = root.querySelector(".finder-review");
  const tasks = [...review.children];
  const feedback = root.querySelector(".finder-feedback");
  const actions = root.querySelector(".finder-actions");
  const next = actions.querySelector(".finder-next");
  const reset = actions.querySelector(".finder-reset");
  const initialNext = next.textContent;
  let current = 0;
  let firstTry = 0;
  let tried = false;
  const buttons = [...options.children].map((item, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.append(...item.childNodes);
    item.append(button);
    button.addEventListener("click", () => choose(index));
    return button;
  });

  function show(focus) {
    tried = false;
    const task = tasks[current];
    position.textContent = t("Task ", "Tarea ") + (current + 1) + " / " + tasks.length;
    score.textContent = t("Matched · ", "Aciertos · ") + current;
    question.textContent = task.querySelector("summary").textContent;
    for (const button of buttons) {
      delete button.dataset.result;
      button.removeAttribute("aria-disabled");
      button.tabIndex = 0;
    }
    turn.hidden = options.hidden = false;
    actions.hidden = review.hidden = true;
    feedback.replaceChildren();
    if (focus) {
      question.focus({preventScroll:true});
      turn.scrollIntoView({block:"start"});
    }
  }

  function choose(index) {
    if (!actions.hidden) return;
    const task = tasks[current];
    const match = index === Number(task.dataset.method);
    const title = document.createElement("strong");
    const button = buttons[index];
    const name = button.querySelector("strong").textContent;
    for (const other of buttons) delete other.dataset.result;
    button.dataset.result = feedback.dataset.result = match ? "match" : "retry";
    if (match) {
      if (!tried) firstTry++;
      title.textContent = "✓ " + name;
      score.textContent = t("Matched · ", "Aciertos · ") + (current + 1);
      for (const other of buttons) {
        other.setAttribute("aria-disabled", "true");
        other.tabIndex = -1;
      }
      feedback.replaceChildren(title, task.querySelector("p span").textContent);
      next.textContent = current + 1 === tasks.length ? t("Review all six", "Repasar las seis") : initialNext;
      actions.hidden = false;
      next.focus({preventScroll:true});
    } else {
      tried = true;
      title.textContent = name + " · " + t("Try another method", "Prueba otro método");
      feedback.replaceChildren(title, task.dataset.clue);
    }
    const end = match ? next : feedback;
    if (end.getBoundingClientRect().bottom > innerHeight) end.scrollIntoView({block:"end"});
  }

  next.onclick = () => {
    if (++current < tasks.length) return show(true);
    turn.hidden = options.hidden = next.hidden = true;
    reset.hidden = review.hidden = false;
    const title = document.createElement("strong");
    title.textContent = t("Six matches", "Seis aciertos") + " · " + firstTry + " / " + tasks.length +
      t(" on the first try", " al primer intento");
    feedback.replaceChildren(title, t("Open any task to review the evidence check.",
      "Abre una tarea para repasar qué evidencia debes verificar."));
    feedback.tabIndex = -1;
    feedback.focus();
  };
  reset.onclick = () => {
    current = firstTry = 0;
    for (const details of review.querySelectorAll("details")) details.open = false;
    reset.hidden = true;
    next.hidden = false;
    feedback.removeAttribute("tabindex");
    show(true);
  };
  show(false);
})();
