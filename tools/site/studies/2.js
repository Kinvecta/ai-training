mountStudy(({all,field,t,set}) => () => {
  const mode = +field("requested").value;
  all(".alias-days .screen").forEach((day,i) => {
    const b = mode === 2 || (mode === 0 && i === 1);
    day.querySelector(".value").textContent = b ? "B · 2026-09" : "A · 2026-05";
    day.querySelector(".reply").textContent = b ? "75 USD" : t("Missing currency", "Falta moneda");
  });
  set(".result", mode ? t("The pin keeps both runs on the same version. It also reproduces that version’s failure. Keep the manual review.", "La versión fija repite el mismo error en ambas ejecuciones. Conserva la revisión manual.") : t("Same file and same score, different error. Friday’s response silently adds a currency. Hold the release and compare the returned fields.", "Mismo archivo y puntaje, distinto error. El viernes aparece una moneda sin respaldo. Detén el cambio y compara los campos devueltos."));
});
