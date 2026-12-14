(() => {
  const box = document.querySelector(".benchmark");
  const input = box.querySelector("input");
  const result = box.querySelector("output");
  const t = (en, es) => document.documentElement.lang.startsWith("es") ? es : en;
  const cost = box.querySelector("select");
  box.querySelector(".bench-cost").hidden = false;
  function compare() {
    const ticket = +input.value;
    const experiment = box.querySelector("a");
    const destination = new URL(experiment.href);
    destination.searchParams.set("urgent", ticket);
    experiment.href = destination.href;
    box.querySelector("[data-ticket]").textContent = String(ticket).padStart(2, "0");
    for (const row of box.querySelectorAll(".bench-grid > :not(.bench-model)")) {
      Array.from(row.children).forEach((mark, i) => {
        mark.classList.toggle("urgent", i + 1 === ticket);
      });
    }
    const passed = [...box.querySelectorAll(".bench-strip")].map((row) => {
      const pass = row.children[ticket - 1].dataset.right === "1";
      const status = row.previousElementSibling.querySelector("em");
      status.classList.toggle("miss", !pass);
      status.textContent = pass ? t("Pass", "Aprobado") : t("Hold", "Pausar");
      return pass;
    });
    const minutes = passed.map((pass,i) => (2-i)*10 + (pass ? 0 : Number(cost.value)-10));
    const [a,b] = minutes;
    const outcome = !passed[1]
      ? t("Only A passes. B misrouted payroll.", "Solo A cumple. B envió el caso de nómina al equipo equivocado.")
      : !passed[0]
        ? t("Only B passes. A misrouted payroll.", "Solo B cumple. A envió el caso de nómina al equipo equivocado.")
        : t("Both pass. Try making ticket 7 urgent.", "Ambos cumplen. Prueba con el ticket 7 como urgente.");
    const insight = !passed[1] && b<=a ? t("The payroll rule still applies even when B needs no more repair time than A.",
      "La regla de nómina sigue vigente aunque B no requiera más tiempo de corrección que A.") : "";
    result.textContent = t(`Rework · A ${a} min / B ${b} min. `, `Correcciones · A ${a} min / B ${b} min. `) + outcome + " " + insight;
  }
  cost.onchange = compare;
  input.oninput = compare;
  input.parentElement.hidden = false;
  compare();
})();
