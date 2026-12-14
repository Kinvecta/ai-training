// Redraw from the selected step, including when the learner scrubs backwards.
for (const host of document.querySelectorAll("[data-replay]")) {
  const t = (en, mx) =>
    document.documentElement.lang.startsWith("es") ? mx : en;
  const id = host.dataset.replay;
  const tokens = id === "4",
    scores = id === "2";
  const count = tokens ? 8 : 10;
  const colors = ["#93c1ff", "#46e4b0", "#c9a3ff", "#ff8472", "#ffce24"];
  const names = tokens
    ? [
        t("Notes", "Notas"),
        t("Short", "Breve"),
        t("Guide", "Guía"),
        t("Extra", "Anexos"),
      ]
    : scores
      ? ["A", "B", "C", "D"]
      : [t("Before", "Antes"), "3 + 4", "7 + 4", "7 + 6"];
  names.push(t("You", "Tú"));
  const fixed = tokens ? [100, 200, 350, 500] : [12, 7, 11, 13];
  const misses = [[2, 9], [7], [1, 4, 8], [], [3, 6]];
  const heading = tokens
    ? t("When does the request stop fitting?", "¿Cuándo se rebasa el límite?")
    : scores
      ? t(
          "Can a better score hide an urgent miss?",
          "¿Un mejor promedio puede ocultar una falla en un caso urgente?",
        )
      : t(
          "How much time does review cost?",
          "¿Cuánto tiempo toma la revisión?",
        );
  const caption = tokens
    ? t(
        "For this example, reserve 1,000 tokens for the reply and 600 for instructions and the ticket. Add eight equal chunks of reference text. How large can each be before you exceed 4,000?",
        "En este ejemplo, reserva 1,000 tokens para la respuesta y 600 para instrucciones y el ticket. Agrega ocho fragmentos iguales. ¿Cuánto puede medir cada uno sin superar los 4,000?",
      )
    : scores
      ? t(
          "Test ten fictional tickets. Ticket 7 is urgent. A model must get at least eight right and handle ticket 7 correctly. Mark the tickets your model misses.",
          "Prueba diez tickets ficticios. El 7 es urgente. El modelo debe acertar en al menos ocho y resolver bien el 7. Marca los errores de tu modelo.",
        )
      : t(
          "In this fictional team, a reply used to take 12 minutes. Set your review time on top of 3 minutes of drafting. Compare ten replies at equal quality, excluding setup.",
          "En este equipo ficticio, cada respuesta tomaba 12 minutos. Suma el tiempo de revisión a 3 minutos de redacción. Compara diez respuestas de igual calidad sin incluir la preparación.",
        );
  const unit = tokens ? "tokens" : scores ? t("correct", "aciertos") : "min";
  const takeaway = tokens
    ? t(
        "At eight chunks, (4,000 − 1,600) ÷ 8 leaves 300 tokens per chunk. Try 310 to see the overflow.",
        "Para ocho fragmentos, (4,000 − 1,600) ÷ 8 deja 300 tokens por fragmento. Prueba con 310 para ver el exceso.",
      )
    : scores
      ? t(
          "Model B scores 9/10 but misses the urgent ticket. A scores 8/10 and passes both checks. These are invented outcomes, not model benchmarks.",
          "B logra 9 de 10, pero falla en el ticket urgente. A logra 8 y pasa ambas pruebas. Son resultados ficticios.",
        )
      : t(
          "With a 3-minute draft, 9 minutes of review ties the previous 12-minute process. Shorter review saves time only if quality holds.",
          "Con 3 minutos de redacción y 9 de revisión igualas los 12 minutos anteriores. Reducir la revisión solo ayuda si mantienes la calidad.",
        );
  const stepLabel = tokens
    ? t("Chunk", "Fragmento")
    : scores
      ? "Ticket"
      : t("Reply", "Respuesta");
  const fmt = (n) => n.toLocaleString(t("en-US", "es-MX"));
  const limit = tokens ? 4000 : scores ? 8 : 120;
  const sliderLabel = tokens
    ? t("Tokens per chunk", "Tokens por fragmento")
    : t("Review minutes per reply", "Minutos de revisión por respuesta");
  const trial = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  host.innerHTML =
    "<h2>" +
    heading +
    "</h2><p>" +
    caption +
    "</p>" +
    '<div class="scope"><div class="dials"></div><div class="tracks"></div>' +
    '<div class="transport"><button data-action="step">' +
    t("Step", "Paso") +
    "</button>" +
    '<button class="play" data-action="play"></button><button data-action="end">' +
    t("Skip to end", "Ir al final") +
    '</button><button data-action="reset">' +
    t("Reset", "Reiniciar") +
    "</button><b></b></div>" +
    '<div class="plot" aria-hidden="true"></div><label class="timeline">' +
    t("Move through the run", "Avanzar o retroceder") +
    '<input type="range" min="0" max="' +
    count +
    '"></label><p class="equation" aria-live="polite"></p><p class="takeaway" hidden></p>' +
    "<details><summary>" +
    t("All steps as a table", "Ver la tabla de pasos") +
    '</summary><div class="table-wrap" tabindex="0"></div></details></div>';
  const find = (s) => host.querySelector(s);
  find(".dials").innerHTML = scores
    ? "<fieldset><legend>" +
      t("Your missed tickets", "Tus errores") +
      "</legend>" +
      trial
        .map(
          (n) =>
            '<label><input type="checkbox" value="' +
            n +
            '" ' +
            (misses[4].includes(n) ? "checked" : "") +
            ">" +
            n +
            (n === 7 ? " ★" : "") +
            "</label>",
        )
        .join("") +
      "</fieldset>"
    : "<label>" +
      sliderLabel +
      ' <b></b><input type="range" min="' +
      (tokens ? 50 : 0) +
      '" max="' +
      (tokens ? 600 : 15) +
      '" step="' +
      (tokens ? 10 : 1) +
      '" value="' +
      (tokens ? 300 : 6) +
      '"></label>';
  find(".takeaway").textContent = takeaway;
  if (tokens) {
    const legend = document.createElement("div");
    legend.className = "budget-key";
    legend.innerHTML =
      "<span>" +
      t("Ticket + instructions", "Ticket e instrucciones") +
      "</span><span>" +
      t("Reference", "Referencia") +
      "</span><span>" +
      t("Reply reserve", "Reserva para responder") +
      "</span><span>" +
      t("4,000 limit", "Límite de 4,000") +
      "</span>";
    find(".tracks").after(legend);
  }
  const slider = find(".dials input[type=range]");
  const timeline = find(".timeline input");
  const play = find(".play");
  const first = tokens ? 5 : 7;
  let step = first,
    timer = 0;
  const val = (i, n) => {
    if (scores) return n - misses[i].filter((v) => v <= n).length;
    const rate = i === 4 ? Number(slider.value) + (tokens ? 0 : 3) : fixed[i];
    return (tokens ? 1600 : 0) + rate * n;
  };
  const label = (i, n) => {
    const total = val(i, n);
    if (tokens)
      return (
        fmt(Math.abs(total - limit)) +
        (total > limit ? t(" over", " de más") : t(" left", " libres"))
      );
    if (scores)
      return n >= 7 && misses[i].includes(7)
        ? t("Missed #7", "Falló el 7")
        : n === 10
          ? total >= 8
            ? t("Pass", "Aprobado")
            : t("Hold", "Detener")
          : t("In progress", "En curso");
    return total === 12 * n
      ? t("Baseline", "Referencia")
      : fmt(Math.abs(total - 12 * n)) +
          (total > 12 * n ? t(" extra", " extra") : t(" saved", " menos"));
  };
  function chart(width, height, series, mini) {
    const left = mini ? 4 : 44,
      right = width - (mini ? 6 : 18),
      top = mini ? 6 : 25,
      bottom = height - (mini ? 7 : 30);
    const max = tokens ? 6500 : scores ? 10 : 180;
    const x = (n) => left + ((right - left) * n) / count;
    const y = (v) => bottom - ((bottom - top) * v) / max;
    const line = (a, b, c, d, col, dash = "") =>
      '<line x1="' +
      a +
      '" y1="' +
      b +
      '" x2="' +
      c +
      '" y2="' +
      d +
      '" stroke="' +
      col +
      '" stroke-dasharray="' +
      dash +
      '"/>';
    const txt = (a, b, s, anchor = "middle", color = "#c3d2e7") =>
      '<text x="' +
      a +
      '" y="' +
      b +
      '" text-anchor="' +
      anchor +
      '" fill="' +
      color +
      '">' +
      s +
      "</text>";
    let svg =
      '<svg viewBox="0 0 ' +
      width +
      " " +
      height +
      '" width="100%" xmlns="http://www.w3.org/2000/svg">';
    if (mini && tokens) {
      const i = series[0];
      const layers = [
        [600, "#93c1ff"],
        [val(i, step) - 1600, colors[i]],
        [1000, "#eef4ff"],
      ];
      let start = 0;
      for (const [size, color] of layers) {
        const stop = start + size;
        svg +=
          '<rect x="29" y="' +
          y(stop) +
          '" width="47" height="' +
          Math.max(0, y(start) - y(stop) - 1) +
          '" fill="' +
          color +
          '" fill-opacity="' +
          (start === 0 ? 0.55 : 0.9) +
          '"/>';
        start = stop;
      }
      svg += line(2, y(4000), 103, y(4000), "#ff7060", "4 2");
      svg +=
        '<rect x="26" y="' +
        y(4000) +
        '" width="53" height="' +
        (bottom - y(4000)) +
        '" fill="none" stroke="#ff7060"/>';
      return svg + "</svg>";
    }
    if (!mini) {
      svg += txt(left, 14, unit, "start");
      const grid = tokens
        ? [0, 2000, 4000, 6000]
        : scores
          ? [0, 2, 4, 6, 8, 10]
          : [0, 30, 60, 90, 120, 150, 180];
      for (const tick of grid) {
        svg +=
          line(left, y(tick), right, y(tick), "#334661") +
          txt(left - 7, y(tick) + 4, fmt(tick), "end");
      }
      for (let n = 0; n <= count; n++)
        if (width >= 440 || n % 2 === 0) svg += txt(x(n), bottom + 20, n);
      if (scores)
        svg +=
          line(x(7), top, x(7), bottom, "#ff8472", "3 4") +
          txt(x(7), 14, t("Urgent", "Urgente"), "middle", "#ff9988");
    }
    if (tokens || scores)
      svg += line(
        left,
        y(limit),
        right,
        y(limit),
        tokens ? "#ff8472" : "#46e4b0",
        "5 4",
      );
    for (const i of series) {
      const points = Array.from(
        { length: step + 1 },
        (_, n) => x(n) + "," + y(val(i, n)),
      ).join(" ");
      const c = colors[i],
        r = mini ? 3 : 4;
      svg +=
        '<polyline fill="none" stroke="' +
        c +
        '" stroke-width="' +
        (mini ? 2 : i === 4 ? 3.5 : 2.3) +
        '" stroke-linejoin="round" points="' +
        points +
        '"/>';
      if (scores && !mini)
        for (const n of misses[i].filter((n) => n <= step))
          svg +=
            '<rect x="' +
            (x(n) - 3) +
            '" y="' +
            (y(val(i, n)) - 3) +
            '" width="6" height="6" fill="' +
            c +
            '"/>';
      svg +=
        '<circle cx="' +
        x(step) +
        '" cy="' +
        y(val(i, step)) +
        '" r="' +
        r +
        '" fill="' +
        c +
        '" stroke="#05101f"/>';
    }
    if (!mini) svg += line(x(step), top, x(step), bottom, colors[4], "2 4");
    return svg + "</svg>";
  }
  function draw() {
    const n = step;
    timeline.value = n;
    find(".takeaway").hidden = n !== count;
    const rate = Number(slider?.value);
    if (slider) find(".dials b").textContent = rate;
    play.textContent = timer
      ? t("Ⅱ Pause", "Ⅱ Pausa")
      : n === count
        ? t("↻ Replay", "↻ Repetir")
        : t("▶ Play", "▶ Iniciar");
    for (const b of host.querySelectorAll(
      '[data-action="step"],[data-action="end"]',
    ))
      b.disabled = n === count;
    find(".transport b").textContent = stepLabel + " " + n + " / " + count;
    find(".tracks").innerHTML = names
      .map(
        (name, i) =>
          '<div style="--track:' +
          colors[i] +
          '"><strong>' +
          name +
          "</strong>" +
          "<small>" +
          (scores
            ? t("Misses ", "Errores ") + misses[i].filter((k) => k <= n).length
            : tokens
              ? (i === 4 ? rate : fixed[i]) + " / " + t("chunk", "parte")
              : (i === 4 ? rate + 3 : fixed[i]) + " min") +
          "</small>" +
          '<div aria-hidden="true">' +
          chart(105, tokens ? 94 : 56, [i], true) +
          "</div><b>" +
          fmt(val(i, n)) +
          " " +
          unit +
          "</b><small>" +
          label(i, n) +
          "</small></div>",
      )
      .join("");
    drawPlot();
    const total = val(4, n);
    const note = tokens
      ? "600 + 1,000 + " +
        n +
        " × " +
        rate +
        " = " +
        fmt(total) +
        " " +
        unit +
        " · " +
        label(4, n) +
        "."
      : scores
        ? n +
          " − " +
          (n - total) +
          " = " +
          total +
          " " +
          unit +
          " · " +
          label(4, n) +
          "."
        : "(3 + " +
          rate +
          ") × " +
          n +
          " = " +
          total +
          " min · " +
          label(4, n) +
          ".";
    find(".equation").textContent = names[4] + " · " + note;
    find(".table-wrap").innerHTML =
      "<table><thead><tr>" +
      [stepLabel, ...names]
        .map((v) => '<th scope="col">' + v + "</th>")
        .join("") +
      "</tr></thead><tbody>" +
      [0, ...trial.slice(0, count)]
        .map(
          (k) =>
            '<tr><th scope="row">' +
            k +
            "</th>" +
            names.map((_, i) => "<td>" + fmt(val(i, k)) + "</td>").join("") +
            "</tr>",
        )
        .join("") +
      "</tbody></table>";
  }
  function pause() {
    clearInterval(timer);
    timer = 0;
  }
  function move(n) {
    step = Math.max(0, Math.min(n, count));
    if (step === count) pause();
    draw();
  }
  host.addEventListener("input", (event) => {
    pause();
    if (scores)
      misses[4] = Array.from(
        host.querySelectorAll(".dials input:checked"),
        (el) => Number(el.value),
      );
    move(event.target === timeline ? Number(timeline.value) : step);
  });
  host.addEventListener("click", (event) => {
    const action = event.target.dataset.action;
    if (!action) return;
    const playing = !!timer;
    pause();
    if (action === "step") move(step + 1);
    if (action === "end") move(count);
    if (action === "reset") {
      if (slider) slider.value = slider.defaultValue;
      else {
        misses[4] = [3, 6];
        host.querySelectorAll(".dials input").forEach((el) => {
          el.checked = el.defaultChecked;
        });
      }
      move(0);
    }
    if (action === "play") {
      if (!playing) {
        if (step === count) step = 0;
        timer = setInterval(() => move(step + 1), 850);
      }
      draw();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pause();
      draw();
    }
  });
  // The SVG changes the plot height. A synchronous full redraw from a
  // resize callback can schedule another observation in the same frame.
  const plot = find(".plot");
  let drawnWidth = 0;
  let pendingResize = 0;
  function drawPlot() {
    drawnWidth = Math.max(265, plot.clientWidth);
    plot.innerHTML = chart(drawnWidth, drawnWidth < 420 ? 205 : 256, [0, 1, 2, 3, 4], false);
  }
  new ResizeObserver(() => {
    if (pendingResize || Math.max(265, plot.clientWidth) === drawnWidth) return;
    pendingResize = requestAnimationFrame(() => {
      pendingResize = 0;
      if (Math.max(265, plot.clientWidth) !== drawnWidth) drawPlot();
    });
  }).observe(plot);
  host.hidden = false;
  draw();
}
