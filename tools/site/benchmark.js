(() => {
  const box = document.querySelector(".benchmark");
  const input = box.querySelector("input");
  const result = box.querySelector("output");
  const t = (en, es) => document.documentElement.lang.startsWith("es") ? es : en;
  const initial = result.textContent;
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
    result.textContent = !passed[1] ? initial : !passed[0]
      ? t("A meets the score threshold but missed the urgent ticket. Only B passes.",
          "A alcanza el mínimo, pero falló en el ticket urgente. Solo B cumple los requisitos.")
      : t("Both pass. B got one more right in this small sample. Check more urgent cases before switching.",
          "Ambos cumplen. B tuvo un acierto más en esta muestra pequeña. Prueba más casos urgentes antes de cambiar.");
  }
  input.oninput = compare;
  input.parentElement.hidden = false;
  compare();
})();
