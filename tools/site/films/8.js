(media, n, t) => {
  const scene = media.querySelector("[data-custom]");
  const one = selector => scene.querySelector(selector);
  const other = 40 - n;
  const before = 12 * n + 7 * other;
  const after = 9 * n + 8 * other;
  const saved = before - after;
  const angle = Math.max(-8, Math.min(8, -saved * 0.4));
  const drop = -160 * Math.sin(angle * Math.PI / 180);
  const colors = ["#58ebc1", "#ff9b86"];
  const weights = scene.querySelectorAll("[data-weight]");

  one("[data-beam]").setAttribute("transform", "rotate(" + angle + " 300 272)");
  scene.querySelectorAll("[data-pan]").forEach((pan, i) => {
    pan.setAttribute("transform", "translate(0 " + (i ? -drop : drop) + ")");
    const count = i ? other : n;
    const minutes = i ? 1 : 3;
    weights[i].textContent = count + " × " + minutes + " = " + count * minutes + " min";
  });
  scene.querySelectorAll("use").forEach((letter, i) => {
    const left = i < n;
    const index = left ? i : i - n;
    const row = Math.floor(index / 7);
    const width = Math.min(7, (left ? n : other) - 7 * row);
    letter.setAttribute("color", colors[left ? 0 : 1]);
    letter.setAttribute("x", (left ? 140 : 460) + (index % 7 - (width - 1) / 2) * 29);
    letter.setAttribute("y", 245 - row * 18 + (left ? drop : -drop));
  });

  const outcome = saved === 0 ? t("Break-even", "Sin cambio")
    : saved > 0 ? saved + t(" minutes saved", " minutos ahorrados")
    : -saved + t(" minutes lost", " minutos perdidos");
  const balance = one("[data-balance]");
  balance.setAttribute("fill", saved === 0 ? "#ffcf41" : colors[saved > 0 ? 0 : 1]);
  balance.textContent = outcome;
  return t("Before, " + before + " min. With the skill and review, " + after + " min. ",
    "Antes, " + before + " min. Con la habilidad y la revisión, " + after + " min. ") + outcome + ".";
}
