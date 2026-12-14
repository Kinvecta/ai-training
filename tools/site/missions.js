(() => {
  const host = document.querySelector(".missions");
  if (!host) return;
  const t = (en, es) => document.documentElement.lang.startsWith("es") ? es : en;
  const buttons = [...host.querySelectorAll(".mission-tabs button")];
  const tasks = [...host.querySelectorAll(".mission")];
  const done = new Set();
  const outcome = host.querySelector("output");
  const end = host.querySelector(".mission-end");
  function show(i) {
    tasks.forEach((task,j) => {
      task.hidden = i !== j;
      buttons[j].setAttribute("aria-pressed", String(i === j));
      buttons[j].querySelector(".tick").textContent = done.has(j) ? " ✓" : "";
    });
    outcome.textContent = done.size + " / " + tasks.length + t(" reviewed"," revisadas");
    end.hidden = done.size !== tasks.length;
  }
  tasks.forEach((task,i) => {
    buttons[i].onclick = () => show(i);
    const answer = task.querySelector(".solution");
    const actions = task.querySelector(".reflection");
    const input = task.querySelector("textarea");
    actions.hidden = false;
    actions.firstElementChild.onclick = () => {
      answer.open = false;
      done.delete(i);
      show(i);
      input.focus();
    };
    input.oninput = () => { if (done.delete(i)) show(i); };
    actions.lastElementChild.onclick = () => {
      done.add(i);
      const next = tasks.findIndex((_,j) => !done.has(j));
      show(next < 0 ? i : next);
      (next < 0 ? end.querySelector("a") : buttons[next]).focus();
    };
  });
  host.querySelector(".mission-tabs").hidden = false;
  show(0);
})();
