// The worked example stays in the HTML. Add controls only once the
// corresponding calculations and response handlers are ready.
function mountStudy(update) {
  const root = document.querySelector(".study .bench");
  if (!root) return;
  const t = (en, es) => document.documentElement.lang.startsWith("es") ? es : en;
  const find = s => root.querySelector(s);
  const all = s => [...root.querySelectorAll(s)];
  const field = name => find('[name="' + name + '"]');
  const set = (s, text, good) => {
    const el = find(s);
    if (el.textContent !== String(text)) el.textContent = text;
    if (typeof good === "boolean") el.dataset.good = good;
  };
  const refresh = update({root, t, find, all, field, set});
  if (refresh) {
    root.addEventListener("input", refresh);
    refresh();
  }
  for (const question of all(".ask")) {
    const answers = [...question.querySelectorAll("button")];
    const verdict = question.querySelector("[role=status]");
    for (const answer of answers) answer.onclick = () => {
      answers.forEach(b => b.setAttribute("aria-pressed", String(b === answer)));
      const right = answer.dataset.correct === "1";
      verdict.dataset.good = String(right);
      verdict.textContent = (right ? t("Correct. ", "Correcto. ") : t("Try again. ", "Inténtalo de nuevo. ")) + answer.dataset.why;
    };
  }
  root.hidden = false;
}
