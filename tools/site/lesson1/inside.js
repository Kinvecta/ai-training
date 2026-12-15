(() => {
  const es = document.documentElement.lang.startsWith("es");
  const t = (en, mx) => (es ? mx : en);
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const memory = document.querySelector(".memory-model");
  const field = (s) => memory.querySelector(s);
  const save = field("[data-save]"),
    include = field("[data-add]");
  function refresh() {
    const supplied = save.checked && include.checked;
    const note = field("[data-context]"),
      result = field("[data-response]");
    note.textContent = supplied
      ? t("Use metric units", "Usa el sistema métrico")
      : t("No extra instruction", "Sin instrucción adicional");
    note.classList.toggle("mm-none", !supplied);
    result.textContent = supplied ? "3.048 m" : t("10 ft", "10 pies");
    field("[role=status]").textContent = !save.checked
      ? t(
          "The app has no preference to send. The new request contains just the question.",
          "La aplicación no tiene una preferencia guardada. Solo envía la pregunta.",
        )
      : include.checked
        ? t(
            "The app added a saved instruction to the request. That explains the change of units with the same model.",
            "La aplicación agregó una instrucción guardada. Eso explica el cambio de unidades con el mismo modelo.",
          )
        : t(
            "The preference is stored, but the app left it out of this request. The model cannot use it here.",
            "La preferencia sigue guardada. La aplicación la omitió en esta solicitud y el modelo no puede usarla aquí.",
          );
  }
  memory.onchange = () => {
    refresh();
    if (!reduced.matches) {
      [field("[data-context]"), field("[data-response]")].forEach((e, i) => {
        e.getAnimations().forEach((animation) => animation.cancel());
        e.animate(
          [
            { opacity: 0.48, transform: "translateY(3px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 300, delay: 170 * i, fill: "backwards" },
        );
      });
    }
  };
  refresh();
  field(".mm-controls").hidden = false;

  const fig = document.querySelector(".harness-map");
  const steps = [...fig.querySelectorAll("li")];
  const outcomes = [...fig.querySelectorAll("p")];
  const allow = fig.querySelector("input");
  const go = fig.querySelector("button");
  const log = fig.querySelector("output");
  let step = 0;
  function update(n) {
    step = n;
    const end = allow.checked ? 4 : 3;
    const finished = step === end;
    const actions = t(
      [
        "Request page 6",
        "Check permissions",
        allow.checked ? "Call the lookup" : "Inspect denial",
        "Return the page",
      ],
      [
        "Solicitar página 6",
        "Verificar permisos",
        allow.checked ? "Consultar la página" : "Revisar rechazo",
        "Devolver la página",
      ],
    );
    go.textContent = finished ? t("Restart", "Reiniciar") : actions[n];
    steps.forEach((el, i) => {
      el.dataset.state =
        i === 3 && finished && !allow.checked
          ? "blocked"
          : i === n
            ? "current"
            : i < n
              ? "past"
              : "pending";
      if (el.dataset.state === "current")
        el.setAttribute("aria-current", "step");
      else el.removeAttribute("aria-current");
    });
    steps[3]
      .querySelectorAll("span")
      .forEach(
        (el, i) => (el.hidden = i !== Number(finished && !allow.checked)),
      );
    outcomes.forEach(
      (o, i) => (o.hidden = !finished || i !== Number(!allow.checked)),
    );
    log.textContent =
      t("Tool calls", "Llamadas a la herramienta") +
      "  " +
      (n >= 3 && allow.checked ? "1" : "0");
  }
  go.onclick = () => update(step === (allow.checked ? 4 : 3) ? 0 : step + 1);
  allow.onchange = () => update(0);
  fig.querySelector(".hm-controls").hidden = false;
  update(0);
})();
