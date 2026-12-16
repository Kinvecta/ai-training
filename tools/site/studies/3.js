mountStudy(({field,find,set,t}) => {
  let tested = false;
  const engine = field("engine"), review = field("review");
  function show() {
    const follows = engine.value === "1";
    const sep = t("Sep 30","30 sep"), oct = t("Oct 15","15 oct");
    set("[data-original]", tested ? "✓ " + sep : "—", tested);
    set("[data-revision]", tested ? (follows ? "✓ " + oct : "× " + sep) : "—", tested && follows);
    const ready = tested && follows && review.checked;
    set(".result", !tested ? t("Hold. Run both checks on the current version.", "En espera. Ejecuta ambas pruebas con la versión actual.")
      : !follows ? t("1/2 · Hold. The draft ignored the note but also ignored a real amendment.", "1/2 · En espera. El borrador ignoró la nota y también el cambio real.")
      : ready ? t("2/2 · Ready for this exercise. Publish brief v1 with model B, reviewer and both expected dates.", "2/2 · Listo para este ejercicio. Publica el prompt v1 con el modelo B, el nombre de quien revisó y ambas fechas esperadas.")
      : t("2/2 · Hold. The independent review is missing.", "2/2 · En espera. Falta la revisión independiente."), ready);
  }
  engine.oninput = () => {tested = false; review.checked = false;};
  find("[data-run-checks]").onclick = () => {tested = true; show();};
  return show;
});
