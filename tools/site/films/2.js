(media, n, t) => {
  // Weighted expected matches per 100 invoices, represented as tenths to
  // preserve the exact tie and avoid floating-point rounding in the verdict.
  const a = 900 - n, b = 950 - 3 * n;
  const marker = media.querySelector("[data-custom]");
  marker.setAttribute("transform", "translate(" + (96 + 4.08*n) + " 0)");
  for (const [i, score] of [a,b].entries()) {
    marker.querySelectorAll("circle")[i].setAttribute("cy", 614 - 0.48 * score);
  }
  marker.querySelector("text").textContent = n + "%";
  const score = "A " + a/10 + " · B " + b/10;
  const lead = a > b ? "A" : "B";
  const gap = Math.abs(a-b)/10;
  return score + " · " + (gap === 0 ?
    t("A tie at 87.5 expected matches per 100 invoices. Move one point in either direction.", "Empate con 87.5 aciertos previstos por cada 100 facturas. Mueve un punto en cualquier dirección.") :
    t(lead + " leads by " + gap + " per 100 invoices. Try to make the two projections tie.", lead + " lleva una ventaja de " + gap + " por cada 100 facturas. Busca el punto de empate."));
}
