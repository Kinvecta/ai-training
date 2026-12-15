(() => {
  const root = document.querySelector("[data-decode]");
  if (!root) return;
  const es = document.documentElement.lang.startsWith("es");
  const t = (en, mx) => (es ? mx : en);
  const num = (n) => n.toLocaleString(es ? "es-MX" : "en-US");
  const one = (s) => root.querySelector(s);
  const many = (s) => [...root.querySelectorAll(s)];
  const rows = JSON.parse(root.dataset.rows);
  const other = t("Others", "Resto");
  for (const row of rows)
    row.push([other, 100 - row.reduce((s, [, n]) => s + n, 0)]);
  const first = rows[0][0][0];
  const [p, q] = rows.map((row) => row[0][1] / 100);
  const words = many(".dc-context b"),
    bars = many(".dc-row");
  const pick = one("[data-pick]"),
    play = one("[data-auto]"),
    status = one(".dc-status");
  const step = one(".dc-count"),
    strip = one(".dc-strip");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let mode = "greedy",
    index = 0,
    done = false,
    pendingDraw = null,
    timer = 0;

  function stop() {
    clearTimeout(timer);
    timer = 0;
    play.textContent = done ? t("Replay", "Repetir") : t("Play", "Reproducir");
  }
  function distribution() {
    step.textContent = t("Step ", "Paso ") + (index + 1) + " / 2";
    root.dataset.step = index;
    root.dataset.rule = mode;
    rows[index].forEach(([word, prob], i) => {
      const row = bars[i];
      row.querySelector("span").textContent = word;
      row.querySelector("b").textContent = prob + "%";
      row.querySelector("i").style.width = strip.children[i].style.width =
        prob + "%";
      row.classList.toggle("chosen", i === 0 && mode === "greedy");
    });
    pick.textContent =
      mode === "sample"
        ? t("Draw a token", "Sortear token")
        : t("Append ", "Agregar ") + rows[index][0][0];
  }
  // Whole-number percentages allow the learner to test the exact cutoffs.
  const manual = one("[data-draw]"),
    marker = strip.querySelector("b");
  function selection(draw) {
    let edge = 0;
    return rows[index].findIndex(([, prob]) => draw < (edge += prob));
  }
  function interval(selected) {
    const row = rows[index];
    const start = 1 + row.slice(0, selected).reduce((sum, [, n]) => sum + n, 0);
    return start + "–" + (start + row[selected][1] - 1);
  }
  function showDraw(draw, selected) {
    marker.style.left = draw + 0.5 + "%";
    marker.hidden = mode === "greedy";
    drawLabel.textContent =
      t("Draw ", "Sorteo ") +
      (draw + 1) +
      " / 100 → " +
      rows[index][selected][0] +
      " (" +
      interval(selected) +
      ")";
    bars.forEach((r, i) => r.classList.toggle("chosen", selected === i));
  }
  manual.oninput = () => {
    const draw = Number(manual.value) - 1;
    showDraw(draw, selection(draw));
    manual.setAttribute("aria-valuetext", drawLabel.textContent);
    pick.textContent = t("Use ", "Usar ") + manual.value;
  };
  function prepareDraw() {
    manual.value = rows[index][0][1];
    manual.oninput();
  }
  function restart() {
    done = false;
    pendingDraw = null;
    index = 0;
    stop();
    drawLabel.textContent = "";
    one(".dc-history").hidden = true;
    words.forEach((w) => (w.hidden = true));
    strip.querySelector("b").hidden = true;
    one(".dc-sample").hidden = mode === "greedy";
    play.hidden = mode === "manual";
    manual.hidden = mode !== "manual";
    distribution();
    if (mode === "manual") {
      prepareDraw();
      status.textContent = t(
        "Move from 62 to 63. Does the selected token change? Try 62 to continue through Friday.",
        "Pasa de 62 a 63. ¿Cambia el token elegido? Usa 62 para continuar por la ruta de viernes.",
      );
      return;
    }
    status.textContent =
      mode === "greedy"
        ? t(
            "Take the highest bar. Append that token and score the new context.",
            "Elige la barra más alta. Agrega ese token y vuelve a evaluar el contexto.",
          )
        : t(
            "Each segment covers its share of 100 equally likely draws. The marker selects a segment.",
            "Cada segmento cubre su parte de 100 números equiprobables. La marca indica cuál salió.",
          );
  }
  const drawLabel = one(".dc-sample span");
  function advance() {
    const sampling = mode !== "greedy";
    const draw =
      mode === "manual"
        ? Number(manual.value) - 1
        : sampling
          ? (pendingDraw ?? Math.floor(Math.random() * 100))
          : 0;
    pendingDraw = null;
    const selected = selection(draw);
    const value = rows[index][selected][0];
    showDraw(draw, selected);
    const start = bars[selected].querySelector("span").getBoundingClientRect();
    if (selected !== 3) {
      const word = words[index];
      word.textContent = value;
      word.hidden = false;
      if (!reduced.matches) {
        const end = word.getBoundingClientRect();
        word.animate(
          [
            {
              transform:
                "translate(" +
                (start.left - end.left) +
                "px," +
                (start.top - end.top) +
                "px)",
              opacity: 0.5,
            },
            { transform: "translateY(-3px)", offset: 0.84, opacity: 1 },
            { transform: "none" },
          ],
          { duration: 540, easing: "cubic-bezier(.22,.61,.36,1)" },
        );
      }
    }
    if (index === 0 && selected === 0) {
      index = 1;
      distribution();
      if (sampling) {
        marker.hidden = true;
        const history = one(".dc-history");
        history.hidden = false;
        history.textContent =
          t("First draw", "Primer sorteo") +
          " · " +
          (draw + 1) +
          " / 100 → " +
          first +
          " (1–" +
          rows[0][0][1] +
          ")";
        drawLabel.textContent = t("Next draw", "Siguiente sorteo");
      }
      if (mode === "manual") {
        prepareDraw();
        status.textContent = t(
          "Friday changed the scores. Move from 44 to 45 and compare which word comes next.",
          "Viernes cambió las probabilidades. Pasa de 44 a 45 y compara qué palabra sigue.",
        );
        return;
      }
      status.textContent = t(
        "Friday joined the input. The bars now show what follows Friday, with morning at 44%.",
        "Viernes ya forma parte de la entrada. Las barras muestran lo que sigue después de viernes. Temprano tiene 44 %.",
      );
      return;
    }
    done = true;
    manual.hidden = true;
    if (selected === 3)
      status.textContent = t(
        "The draw landed on one of the unlisted tokens. Its identity is unknown. This run ends here.",
        "Salió uno de los tokens omitidos. No conocemos su identidad. Aquí termina la prueba.",
      );
    else if (!index)
      status.textContent = t(
        "This draw took a different path. The recording supplies no next-token scores for this prefix.",
        "Este sorteo tomó otra ruta. El video no da probabilidades para el siguiente token con este inicio.",
      );
    else if (!sampling)
      status.textContent = t(
        "Both tokens won their own step. Greedy selection repeats this pair for these scores. The deadline still needs a source.",
        "Cada token ganó su paso. Con estos valores la selección voraz repite el par. Falta verificar el plazo con una fuente.",
      );
    else {
      const conditional = rows[1][selected][1];
      status.textContent =
        t("Chance of sampling “", "Probabilidad de obtener «") +
        first +
        " " +
        value +
        t("” from this prompt", "» con esta entrada") +
        " · " +
        100 * p +
        "% × " +
        conditional +
        "% = " +
        (p * conditional).toFixed(2) +
        "%.";
    }
    step.textContent = t("Run complete", "Fin de la prueba");
    pick.textContent = t("New run", "Otra prueba");
    stop();
  }
  many("[data-rule]").forEach(
    (button) =>
      (button.onclick = () => {
        mode = button.dataset.rule;
        many("[data-rule]").forEach((b) =>
          b.setAttribute("aria-pressed", b === button),
        );
        restart();
      }),
  );
  pick.onclick = () => {
    stop();
    if (done) restart();
    else advance();
  };
  one("[data-clear]").onclick = restart;
  play.onclick = () => {
    if (timer) return stop();
    if (done) restart();
    document.dispatchEvent(new CustomEvent("kin-play", { detail: root }));
    const tick = () => {
      // Show the sampled interval on the original bars before rescoring.
      // If paused, resume with the same draw even when the learner steps manually.
      if (mode === "sample" && pendingDraw === null) {
        pendingDraw = Math.floor(Math.random() * 100);
        showDraw(pendingDraw, selection(pendingDraw));
        pick.textContent = t("Use ", "Usar ") + (pendingDraw + 1);
        status.textContent = drawLabel.textContent;
        timer = setTimeout(tick, 1900);
        return;
      }
      advance();
      if (!done) timer = setTimeout(tick, 2400);
    };
    timer = setTimeout(tick, 1100);
    play.textContent = t("Pause", "Pausa");
  };
  restart();
  many(".dc-tools,.dc-buttons,.dc-options").forEach(
    (el) => (el.hidden = false),
  );
  const feedback = [
    t(
      "A deadline comes from a schedule. The model has only seen the sentence.",
      "Un calendario establece el plazo. El modelo solo recibió la oración.",
    ),
    t(
      "Yes. With these scores, a random draw picks Friday 62% of the time in the long run.",
      "Correcto. Con estos valores, a largo plazo el sorteo elige viernes el 62 % de las veces.",
    ),
    t(
      "Greedy always takes Friday here because it ranks first. What would change across repeated runs?",
      "La selección voraz siempre toma viernes aquí porque ocupa el primer lugar. ¿Qué cambiaría entre intentos?",
    ),
  ];
  many(".dc-options button").forEach(
    (button, i) =>
      (button.onclick = () => {
        many(".dc-options button").forEach((b) =>
          b.setAttribute("aria-pressed", b === button),
        );
        const result = one(".dc-answer");
        result.dataset.correct = i === 1;
        result.textContent = feedback[i];
      }),
  );

  const trials = document.querySelector(".lab-sample");
  const field = (s) => trials.querySelector(s);
  const total = 2500,
    guess = field("input"),
    run = field("[data-sim]"),
    next = field("[data-step]");
  const result = field(".trial-feedback");
  const counts = [0, 0, 0];
  let batch = 0;
  function pause() {
    clearInterval(batch);
    batch = 0;
    run.textContent =
      counts[0] === total
        ? t("Run again", "Repetir")
        : counts[0]
          ? t("Continue", "Continuar")
          : t("Sample 2,500", "Simular 2,500");
  }
  function display() {
    field("output").textContent = num(+guess.value);
    field(".trial-bars > div:last-child b").style.left =
      (guess.value / total) * 100 + "%";
    trials.querySelectorAll(".trial-bars > div").forEach((row, i) => {
      row.querySelector("strong").textContent = num(counts[i]);
      row.querySelector("i").style.width = (100 * counts[i]) / total + "%";
    });
    const finished = counts[0] === total;
    next.disabled = finished;
    guess.disabled = counts[0] !== 0;
    field(".trial-legend span:last-child").hidden = !finished;
    trials.toggleAttribute("data-finished", finished);
    if (finished) {
      pause();
      const exp = Math.round(total * p * q);
      const delta = counts[2] - exp;
      result.textContent =
        t("You predicted ", "Estimaste ") +
        num(+guess.value) +
        t(". Observed ", ". El resultado fue ") +
        num(counts[2]) +
        " (" +
        (delta > 0 ? "+" : "") +
        delta +
        t(
          " versus expectation). A new set of draws can differ.",
          " respecto al valor esperado). El resultado puede variar en otra prueba.",
        );
      field("details").open = true;
    }
  }
  function clear() {
    counts.fill(0);
    pause();
    field("details").open = false;
    result.textContent = "";
    display();
  }
  function more() {
    for (let i = 0; i < 100 && counts[0] < total; i++) {
      counts[0]++;
      if (Math.random() < p) {
        counts[1]++;
        if (Math.random() < q) counts[2]++;
      }
    }
    display();
  }
  guess.oninput = display;
  field("[data-reset]").onclick = clear;
  next.onclick = () => {
    pause();
    more();
    if (counts[0] < total) pause();
  };
  run.onclick = () => {
    if (batch) return pause();
    if (counts[0] === total) clear();
    document.dispatchEvent(new CustomEvent("kin-play", { detail: trials }));
    run.textContent = t("Pause", "Pausa");
    if (reduced.matches) {
      while (counts[0] < total) more();
      return;
    }
    batch = setInterval(more, 145);
    more();
  };
  field(".trial-live").hidden = false;
  trials.style.setProperty("--joint", p * q * 100 + "%");
  display();
  document.addEventListener("kin-play", (e) => {
    if (e.detail !== root) stop();
    if (e.detail !== trials) pause();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stop();
      pause();
    }
  });
})();
