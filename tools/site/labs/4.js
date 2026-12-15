(() => {
  const t = (a, b) => (document.documentElement.lang.startsWith("es") ? b : a);
  const box = document.querySelector(".tx-page");
  if (!box) return;
  const find = (s) => box.querySelector(s),
    all = (s) => [...box.querySelectorAll(s)];
  const motion = matchMedia("(prefers-reduced-motion:no-preference)");
  function appear(el, delay = 0) {
    if (!motion.matches) return;
    el.getAnimations().forEach((a) => a.cancel());
    el.animate(
      [
        { opacity: 0.2, transform: "translateX(-8px)" },
        { opacity: 1, transform: "none" },
      ],
      { delay, duration: 220, fill: "backwards" },
    );
  }
  all(".tx-rail").forEach((n) => (n.hidden = false));
  const ribbons = all(".tx-ribbon"),
    slider = find(".tx-split input"),
    play = find("[data-token-play]");
  let timer;
  function stop() {
    clearInterval(timer);
    timer = 0;
    play.textContent =
      +slider.value === 14 ? t("Replay", "Repetir") : t("Play", "Reproducir");
  }
  function split(n) {
    slider.value = n;
    find(".tx-split output").textContent = n;
    const complete = ribbons.map((el, j) => {
      const limit = el.children.length,
        used = Math.min(limit, n);
      all(".tx-caption strong")[j].textContent = used + " / " + limit;
      [...el.children].forEach((chip, i) => {
        chip.classList.toggle("tx-out", i >= n);
        chip.classList.toggle("tx-current", i === n - 1);
        if (i === n - 1) appear(chip);
      });
      return [...el.children]
        .slice(0, used)
        .map((i) => i.textContent)
        .join("")
        .replaceAll("·", " ");
    });
    find(".tx-split .tx-answer").textContent =
      n === 14
        ? t(
            "The shorter text of the purchase order takes six more tokens per line. For 500 identical lines the gap is 500 × 6 = 3,000 tokens, before separators.",
            "La orden ocupa seis tokens más que la oración, aunque tiene menos caracteres. En 500 líneas la diferencia es de 500 × 6 = 3,000 tokens, sin contar separadores.",
          )
        : (n < 8
            ? t("Neither line is complete. ", "Ninguna línea está completa. ")
            : t("The sentence fits. ", "La oración cabe. ")) +
          t("Order so far", "Parte de la orden") +
          " → " +
          complete[1] +
          "…";
    find("[data-token-step]").textContent =
      n === 14 ? t("Restart", "Reiniciar") : t("Step", "Avanzar");
    if (n === 14) stop();
  }
  slider.oninput = () => {
    stop();
    split(+slider.value);
    stop();
  };
  find("[data-token-step]").onclick = () => {
    stop();
    split((+slider.value % 14) + 1);
    stop();
  };
  play.onclick = () => {
    if (timer) return stop();
    document.dispatchEvent(new CustomEvent("kin-play", { detail: box }));
    if (+slider.value === 14) split(1);
    play.textContent = t("Pause", "Pausa");
    timer = setInterval(() => split(+slider.value + 1), 540);
  };
  document.addEventListener("kin-play", (e) => {
    if (e.detail !== box) stop();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  split(8);
  if (!find(".tx-pack")) return;
  all(".tx-checks input").forEach((el) => (el.disabled = false));
  function pack() {
    const [cap, rule, old] = all(".tx-checks input").map((el) =>
      el.checked ? Number(el.value) : 0,
    );
    const parts = [600, cap, rule, old, 300],
      total = parts.reduce((a, b) => a + b);
    all(".tx-limit i").forEach(
      (el, i) => (el.style.width = parts[i] / 20 + "%"),
    );
    find(".tx-pack .tx-legend b").textContent =
      total.toLocaleString("en-US") + " / 2,000";
    find(".tx-pack").classList.toggle("tx-over", total > 2000);
    find(".tx-pack .tx-answer").textContent =
      total > 2000
        ? t(
            "250 tokens over. Remove the expired policy before shortening either current section.",
            "Sobran 250 tokens. Quita la política vencida antes de reducir las secciones vigentes.",
          )
        : !cap
          ? t(
              "The current cap is missing. The old $80 limit cannot settle this request.",
              "Falta el tope vigente. El límite anterior de $80 no resuelve esta solicitud.",
            )
          : !rule
            ? t(
                "The fare is below $100. Section 2 depends on section 5, which the model has yet to see.",
                "La tarifa es menor de $100. La sección 2 depende de la 5, que el modelo aún no ha recibido.",
              )
            : t(
                "50 tokens left. The $95 fare is within the cap. Check that written approval predates the booking.",
                "Quedan 50 tokens. Los $95 cumplen el tope. Antes de decidir, pide la autorización escrita con fecha previa a la reserva.",
              );
  }
  find(".tx-pack").onchange = pack;
  pack();
  const turns = all(".tx-turns button"),
    discount = find(".tx-turns input");
  find(".tx-total").hidden = find(".tx-counts").hidden = false;
  let current = 0;
  function bill(index) {
    current = index;
    const input = [1200, 2600, 4100],
      out = 300 * (index + 1);
    let total = 0,
      cache = 0;
    turns.forEach((b, i) => b.setAttribute("aria-pressed", i === index));
    all(".tx-call").forEach((row, i) => {
      row.classList.toggle("tx-future", i > index);
      const reused = discount.checked && i > 0 ? input[i - 1] : 0;
      const bars = row.querySelectorAll("i");
      bars[0].style.width = reused / 60 + "%";
      bars[1].style.width = (input[i] - reused) / 60 + "%";
      if (i <= index) {
        total += input[i];
        cache += reused;
      }
      if (i === index) appear(row.querySelector("span"));
    });
    // Costs per 1,000 conversations at the stated rates per million.
    const price = (tokens, cached, output) =>
      "$" +
      (((tokens - cached) * 2 + cached * 0.5 + output * 8) / 1000).toFixed(2);
    const reused = discount.checked && index ? input[index - 1] : 0;
    find("[data-turn-price]").textContent = price(input[index], reused, 300);
    find(".tx-counts").textContent =
      t("Per conversation · ", "Por conversación · ") +
      (total - cache).toLocaleString("en-US") +
      t(" regular + ", " normales + ") +
      cache.toLocaleString("en-US") +
      t(" cached + ", " en caché + ") +
      out +
      t(" output", " de salida");
    find(".tx-total strong").textContent = price(total, cache, out);
    find(".tx-turns .tx-answer").textContent =
      t("Latest call", "Última llamada") +
      " · " +
      (input[index] + 300).toLocaleString("en-US") +
      " / 6,000. " +
      (discount.checked && index
        ? t(
            "Cached tokens still occupy space. Only their price changed.",
            "Los tokens en caché siguen ocupando espacio. Solo cambió su precio.",
          )
        : index === 2
          ? t(
              "Compare 4,400 on this call with 8,800 across all three. Pricing only the last call misses half of the tokens.",
              "Compara los 4,400 de esta llamada con los 8,800 de las tres. Cobrar solo la última omite la mitad de los tokens.",
            )
          : t(
              "The reply joins the next input in this app. Add another turn.",
              "Esta app incluye la respuesta en la siguiente entrada. Agrega otro turno.",
            ));
  }
  turns.forEach((b, i) => (b.onclick = () => bill(i)));
  discount.onchange = () => bill(current);
  bill(0);
  const lanes = all(".tx-lanes>div"),
    fourth = find(".tx-rank select"),
    launch = find(".tx-rank .lab-go");
  const active = new Set();
  function search() {
    lanes.forEach((row, i) => {
      const pending = !active.has(i);
      row.querySelector("button").setAttribute("aria-pressed", !pending);
      row.querySelector("div").classList.toggle("tx-pending", pending);
    });
    launch.textContent =
      active.size === 4
        ? t("Clear results", "Borrar resultados")
        : t("Run all four", "Activar las cuatro");
    fourth.disabled = !active.has(2);
    const d = fourth.selectedIndex;
    find(".tx-rank .tx-answer").textContent = !active.has(2)
      ? t(
          "Find comparable numbers first. A mention of an incident cannot establish a ranking.",
          "Busca primero cifras comparables. Una mención de un incidente no establece posiciones.",
        )
      : t(
          [
            "C is lowest among three returned rows. Test whether a possible value for D changes the conclusion.",
            "Under that assumption D ranks lowest at 1.9. The original three rows could not rule it out.",
            "At 2.1 D ties C. A claim that C alone ranks last would fail.",
            "C ranks last in this scenario. Verify D’s actual score, period and scale before reporting it.",
          ],
          [
            "C ocupa el último lugar entre tres filas. Prueba si otro valor para D cambia la conclusión.",
            "Con ese supuesto, D ocupa el último lugar con 1.9. Las tres filas iniciales no descartaban ese resultado.",
            "Con 2.1, D empata con C. Sería incorrecto afirmar que C ocupa el último lugar en solitario.",
            "En este escenario C queda al final. Verifica el puntaje real de D, el periodo y la escala antes de informarlo.",
          ],
        )[d];
  }
  lanes.forEach((row, i) => {
    const button = row.querySelector("button");
    button.disabled = false;
    button.onclick = () => {
      if (active.has(i)) active.delete(i);
      else active.add(i);
      search();
    };
  });
  launch.onclick = () => {
    if (active.size === 4) {
      active.clear();
      fourth.selectedIndex = 0;
    } else lanes.forEach((_, i) => active.add(i));
    search();
  };
  fourth.onchange = search;
  search();
})();
