(media, n, t) => {
  const scene = media.querySelector("[data-custom]");
  const line = scene.querySelector("[data-limit]");
  line.setAttribute("transform", "translate(0 " + (300 - n * 2.4) + ")");
  line.querySelector("text").textContent = n + "%";
  scene.querySelector("[data-band]").setAttribute("height", (100 - n) * 2.4);
  scene.querySelectorAll("[data-tick]").forEach(tick => {
    tick.style.display = Math.abs(n - Number(tick.dataset.tick)) < 10 ? "none" : "";
  });
  const blocked = [];
  const forecast = [];
  let matches = 0;
  // Coordinates, percentages and other rule counts all come from the six lab rows.
  scene.querySelectorAll("[data-finding]").forEach(point => {
    const {finding, epss, others} = point.dataset;
    const crosses = Number(epss) >= n;
    const count = Number(others) + Number(crosses);
    if (crosses) forecast.push(finding);
    if (count) blocked.push(finding);
    matches += count;
    point.querySelector("use").style.display = count ? "" : "none";
    point.querySelector("g").style.display = count ? "none" : "";
  });
  const ids = blocked.join(", ");
  scene.querySelector("[data-blocked]").textContent = t("Block release", "Detienen la publicación") + " · " + ids;
  return "EPSS ≥ " + n + "% → " + (forecast.join(", ") || t("none", "ninguno")) + ". "
    + matches + t(" rule matches, ", " coincidencias, ") + blocked.length + t(" blockers", " bloqueos")
    + " (" + ids + "). " + t("A and B always meet the fixable critical rule.", "A y B siempre son críticos con corrección disponible.");
}
