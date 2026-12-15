mountStudy(({field, all, t, set}) => () => {
  const n = 1 + Number(field("schedule").checked) + Number(field("review").checked);
  const m = Number(field("minutes").value);
  const total = 8 + m + 5;
  set(".value", m + " min");
  set("[data-live]", n + " / 3");
  set("[data-run]", total + " min", total <= 45);
  set("[data-breakdown]", t("8 prep + " + m + " review + 5 corrections", "8 de preparación + " + m + " de revisión + 5 de corrección"));
  all(".meter:last-of-type i").forEach((bar,i) => { bar.style.width = [8,m,5][i] / 55 * 100 + "%"; });
  const change = total === 45 ? t("No time saved.", "No hay ahorro de tiempo.") :
    total < 45 ? t((45-total) + " minutes saved.", "Ahorro de " + (45-total) + " min.") :
      t((total-45) + " extra minutes.", "Se requieren " + (total-45) + " min adicionales.");
  set(".result", t("In production", "En producción") + " " + n + "/3 · " + t("Monday", "Lunes") + "   45 − " + total + " = " + (45-total) + " min. " + change);
});
