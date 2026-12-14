// Redraw from the selected step, including when the learner scrubs backwards.
for (const host of document.querySelectorAll("[data-replay]")) {
  const t = (en, mx) =>
    document.documentElement.lang.startsWith("es") ? mx : en;
  const id = host.dataset.replay;
  const tokens = id === "4",
    scores = id === "2";
  const count = tokens ? 8 : 10;
  const params = new URL(location.href).searchParams;
  const fromHome = Number(params.get("urgent"));
  const urgent =
    scores && Number.isInteger(fromHome) && fromHome >= 1 && fromHome <= count
      ? fromHome
      : 7;
  if (scores && urgent !== 7) {
    for (const link of document.querySelectorAll(".topbar a[hreflang]")) {
      const url = new URL(link.href);
      url.searchParams.set("urgent", urgent);
      link.href = url.href;
    }
  }
  const colors = ["#92beff", "#47dfbc", "#c5a2ff", "#77ddfc", "#ffcf35"];
  const names = tokens
    ? ["100", "200", "350", "500"]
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
          `Ticket ${urgent} is urgent. To pass this fictional test, a model needs at least eight correct answers, including ticket ${urgent}. Select the tickets your model misses.`,
          `El ticket ${urgent} es urgente. Para pasar esta prueba ficticia, el modelo debe acertar al menos ocho veces, incluido el ticket ${urgent}. Marca los errores de tu modelo.`,
        )
      : t(
          "In this fictional team, a reply used to take 12 minutes. Set your review time on top of 3 minutes of drafting. Compare ten replies at equal quality, excluding setup.",
          "En este equipo ficticio, cada respuesta tomaba 12 minutos. Suma el tiempo de revisión a 3 minutos de redacción. Compara diez respuestas de igual calidad sin incluir la preparación.",
        );
  const unit = tokens ? "tokens" : scores ? t("correct", "aciertos") : "min";
  const measure = v => fmt(v) + " " + (scores && v === 1 ? t("correct","acierto") : unit);
  function takeaway() {
    if (tokens) {
      const delta = Number(slider.value) - 300;
      if (!delta)
        return t(
          "All eight fit exactly. (4,000 − 1,600) ÷ 8 gives a ceiling of 300 per chunk.",
          "Los ocho caben justo. (4,000 − 1,600) ÷ 8 da un máximo de 300 por fragmento.",
        );
      if (delta > 0)
        return t(
          `Each chunk is ${delta} above the 300-token budget. Eight add ${fmt(8 * delta)} too many. Keep at most ${Math.floor(2400 / Number(slider.value))} whole chunks of this size or shorten them.`,
          `Cada fragmento supera por ${delta} el máximo de 300 tokens. En total sobran ${fmt(8 * delta)}. Conserva como máximo ${Math.floor(2400 / Number(slider.value))} fragmentos completos de este tamaño o acórtalos.`,
        );
      return t(
        `You have ${fmt(-8 * delta)} tokens left. Adding ${-delta} to each chunk would use the full budget without shrinking the reply.`,
        `Te quedan ${fmt(-8 * delta)} tokens. Agrega ${-delta} por fragmento para usar todo el espacio sin reducir la respuesta.`,
      );
    }
    if (scores) {
      const verdict = misses[1].includes(urgent)
        ? t(
            "B scored 9/10 but missed the urgent ticket. A passed with 8/10.",
            "B logró 9 de 10 pero falló en el ticket urgente. A pasó con 8 de 10.",
          )
        : misses[0].includes(urgent)
          ? t(
              "A reached 8/10 but missed the urgent ticket. B passed with 9/10.",
              "A logró 8 de 10 pero falló en el ticket urgente. B pasó con 9 de 10.",
            )
          : t(
              "A and B both passed. The choice would change if ticket 7 were urgent.",
              "A y B pasaron. La decisión cambiaría si el ticket 7 fuera urgente.",
            );
      return (
        verdict +
        " " +
        (misses[4].includes(urgent)
          ? t(
              "Your model missed the required ticket, so the score alone cannot qualify it.",
              "Tu modelo falló en el ticket obligatorio. El puntaje por sí solo no basta.",
            )
          : t(
              "Test more urgent cases before switching.",
              "Prueba más casos urgentes antes del cambio.",
            ))
      );
    }
    const cost = Number(slider.value) + 3;
    if (cost === 12)
      return t(
        "Three minutes to draft plus nine to review equals the old 12 minutes. That erases the 30 minutes saved at six minutes of review.",
        "Tres minutos para redactar y nueve para revisar igualan los 12 anteriores. Se pierden los 30 minutos ahorrados al revisar en seis.",
      );
    const delta = Math.abs(cost - 12);
    return t(
      `Each reply takes ${delta} min ${cost > 12 ? "longer" : "less"}. That’s ${delta * 10} min ${cost > 12 ? "lost" : "saved"} across ten replies. The comparison assumes equal quality.`,
      `Cada respuesta toma ${delta} min ${cost > 12 ? "más" : "menos"}. En diez respuestas ${cost > 12 ? "pierdes" : "ahorras"} ${delta * 10} min. La comparación supone la misma calidad.`,
    );
  }
  const stepLabel = tokens
    ? t("Chunk", "Fragmento")
    : scores
      ? "Ticket"
      : t("Reply", "Respuesta");
  const fmt = (n) => n.toLocaleString(t("en-US", "es-MX"));
  const limit = 4000;
  const sliderLabel = tokens
    ? t("Tokens per chunk", "Tokens por fragmento")
    : t("Review minutes per reply", "Minutos de revisión por respuesta");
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
      return n >= urgent && misses[i].includes(urgent)
        ? t("Missed #", "Falló el ") + urgent
        : n === 10
          ? total >= 8
            ? t("Pass", "Aprobado")
            : t("Hold", "En espera")
          : t("In progress", "En curso");
    return total === 12 * n
      ? i === 0
        ? t("Baseline", "Referencia")
        : t("Tie", "Empate")
      : fmt(Math.abs(total - 12 * n)) +
          (total > 12 * n ? t(" extra", " extra") : t(" saved", " menos"));
  };
  const steps = Array.from({ length: count }, (_, i) => i + 1);
  const scale = tokens ? 6400 : 180;
  const percent = (v) => (100 * v) / scale + "%";
  const key = tokens
    ? [
        t("600 ticket + instructions", "600 ticket e instrucciones"),
        t("1,000 reply", "1,000 respuesta"),
        t("Chunks", "Fragmentos"),
        t("Over limit", "Exceso"),
      ]
    : scores
      ? [
          t("✓ Correct", "✓ Acierto"),
          t("× Miss", "× Error"),
          t("★ Urgent", "★ Urgente"),
        ]
      : [
          t("Draft", "Redacción"),
          t("Review", "Revisión"),
          t("Old process", "Proceso anterior"),
        ];
  const prompt = tokens
    ? t("Test 310 per chunk", "Prueba con 310")
    : scores
      ? t("Miss only #", "Falla solo el ") + urgent
      : t("Try 9 min of review", "Prueba con 9 min");
  const button = (action, text, title = text) =>
    `<button data-action="${action}" title="${title}" aria-label="${title}">${text}</button>`;
  const dials = scores
    ? `<fieldset><legend>${t("Mark your model’s misses", "Marca los errores de tu modelo")}</legend>${steps.map((n) => `<label><input type="checkbox" value="${n}" ${misses[4].includes(n) ? "checked" : ""}>${n}${n === urgent ? "★" : ""}</label>`).join("")}</fieldset>`
    : `<label>${sliderLabel} <b></b><input type="range" aria-label="${sliderLabel}" ${tokens ? 'min="50" max="600" step="10" value="300"' : 'min="0" max="15" value="6"'}></label>`;
  host.innerHTML = `<h2>${heading}</h2><p>${caption}</p>
  <div class="scope">
    <div class="dials">${dials}</div>
    <div class="transport">
      <label class="timeline"><b></b><input type="range" aria-label="${t("Move through the run", "Avanzar o retroceder")}" min="0" max="${count}"></label>
      <div class="replay-buttons">
        ${button("back", "←", t("Back one step", "Retroceder un paso"))}
        <button class="play" data-action="play"></button>
        ${button("step", "→", t("Forward one step", "Avanzar un paso"))}
        ${button("end", "▶│", t("Skip to end", "Ir al final"))}
        ${button("reset", "↺", t("Reset settings", "Reiniciar ajustes"))}
        <select aria-label="${t("Playback speed", "Velocidad de reproducción")}"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select>
      </div>
    </div>
    <div class="budget-key">${key.map((k) => `<span>${k}</span>`).join("")}</div>
    <div class="plot">
      <svg aria-hidden="true" height="24" width="100%"></svg>
      <div class="tracks">${names
        .map(
          (name, i) => `<div style="--track:${colors[i]}">
        <div class="reading"><strong>${name}</strong><b></b><span></span></div>
        <div class="lane" aria-hidden="true">${
          scores
            ? steps
                .map((k) => `<i class="${k === urgent ? "urgent" : ""}"></i>`)
                .join("")
            : `<div class="fill"><div class="segments"></div></div><div class="needle"></div>`
        }
        </div></div>`,
        )
        .join("")}</div>
    </div>
    <p class="equation" role="status"></p>
    <div class="takeaway" hidden><p></p>${button("challenge", prompt)}</div>
    <details><summary>${t("All steps as a table", "Ver la tabla de pasos")}</summary><div class="table-wrap" tabindex="0"></div></details>
  </div>`;
  const find = (s) => host.querySelector(s);
  const slider = find(".dials input[type=range]");
  const timeline = find(".timeline input");
  const play = find(".play");
  const speed = find("select");
  const plot = find(".plot");
  const rows = Array.from(host.querySelectorAll(".tracks > div"));
  let step = 0,
    timer = 0;

  // The scale stays fixed while learners compare different settings.
  function ruler() {
    const svg = plot.querySelector("svg");
    const w = Math.max(265, plot.clientWidth);
    svg.setAttribute("viewBox", "0 0 " + w + " 24");
    const marks = scores
      ? steps.map((n) => [(n - 0.5) / 10, n === urgent ? n + "★" : n])
      : tokens
        ? [
            [0, 0],
            [0.625, t("4,000 limit", "Límite 4,000")],
            [1, "6,400"],
          ]
        : [
            [0, 0],
            [1 / 3, 60],
            [2 / 3, 120],
            [1, "180 min"],
          ];
    svg.innerHTML = marks
      .map(
        ([fraction, title]) =>
          `<text x="${w * fraction}" y="16" text-anchor="${fraction === 0 ? "start" : fraction === 1 ? "end" : "middle"}" fill="${fraction === 0.625 ? "#ffab9b" : scores && fraction === (urgent - 0.5) / 10 ? "#ffcf35" : "#bfd1ec"}">${title}</text>`,
      )
      .join("");
  }
  function setup() {
    if (slider) find(".dials b").textContent = slider.value;
    rows.forEach((row, i) => {
      if (scores) return;
      row.style.setProperty("--forecast", percent(val(i, count)));
      const rate = val(i, 1) - val(i, 0);
      const piece = (value, color) =>
        `<i style="width:${percent(value)};background:${color}"></i>`;
      const segment = tokens
        ? piece(rate, "var(--track)")
        : i === 0
          ? piece(12, "var(--track)")
          : piece(i === 4 || i === 1 ? 3 : 7, "#7095c8") +
            piece(rate - (i === 4 || i === 1 ? 3 : 7), "var(--track)");
      row.querySelector(".segments").innerHTML =
        (tokens ? piece(600, "#7095c8") + piece(1000, "#dbeaff") : "") +
        segment.repeat(count);
    });
    const order = [4, 0, 1, 2, 3];
    find(".table-wrap").innerHTML =
      `<table><caption>${unit}</caption><thead><tr>${[stepLabel, ...order.map((i) => names[i])].map((v) => `<th scope="col">${v}</th>`).join("")}</tr></thead><tbody>${[0, ...steps].map((n) => `<tr><th scope="row">${n}</th>${order.map((i) => `<td>${fmt(val(i, n))}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  }
  function draw() {
    const n = step;
    timeline.value = n;
    timeline.setAttribute(
      "aria-valuetext",
      stepLabel + " " + n + " / " + count,
    );
    find(".timeline b").textContent = timeline.getAttribute("aria-valuetext");
    play.textContent = timer
      ? t("Ⅱ Pause", "Ⅱ Pausa")
      : n === count
        ? t("↻ Replay", "↻ Repetir")
        : t("▶ Play", "▶ Iniciar");
    find('[data-action="step"]').disabled = find(
      '[data-action="end"]',
    ).disabled = n === count;
    find('[data-action="back"]').disabled = n === 0;
    plot.classList.toggle("ready", n === 0);
    rows.forEach((row, i) => {
      const v = val(i, n);
      row.querySelector("b").textContent = measure(v);
      const status = row.querySelector("span");
      status.textContent = label(i, n);
      status.classList.toggle(
        "failed",
        tokens
          ? v > limit
          : scores
            ? (n >= urgent && misses[i].includes(urgent)) || n - v > 2
            : v > 12 * n,
      );
      if (scores) {
        row.querySelectorAll("i").forEach((cell, j) => {
          const seen = j < n;
          const hit = !misses[i].includes(j + 1);
          cell.textContent = seen ? (hit ? "✓" : "×") : "";
          cell.dataset.state = seen ? (hit ? "hit" : "miss") : "";
        });
      } else {
        row.style.setProperty("--pos", percent(v));
        row.style.setProperty("--boundary", percent(tokens ? limit : 12 * n));
        if (tokens && i === 4)
          row.querySelector("strong").textContent =
            names[i] + " · " + slider.value;
      }
    });
    const v = val(4, n);
    const expression = tokens
      ? `1,600 + ${n} × ${slider.value}`
      : scores
        ? `${n} − ${n - v}`
        : `(3 + ${slider.value}) × ${n}`;
    const message =
      n === 0
        ? tokens
          ? t(
              "Start with 1,600 reserved. Watch the dashed line at 4,000.",
              "Empieza con 1,600 reservados. Observa la línea de 4,000.",
            )
          : scores
            ? t(
                `Compare A and B when ticket ${urgent} arrives.`,
                `Compara A y B cuando llegue el ticket ${urgent}.`,
              )
            : t(
                "The dashed line follows the old 12-minute pace.",
                "La línea punteada sigue el ritmo anterior de 12 minutos.",
              )
        : `${expression} = ${measure(v)} · ${label(4, n)}.`;
    find(".equation").textContent = message;
    find(".takeaway").hidden = n !== count;
    if (n === count) find(".takeaway p").textContent = takeaway();
    find('[data-action="challenge"]').hidden = scores
      ? misses[4].length === 1 && misses[4][0] === urgent
      : +slider.value === (tokens ? 310 : 9);
  }
  function pause() {
    clearInterval(timer);
    timer = 0;
  }
  function schedule() {
    pause();
    timer = setInterval(() => move(step + 1), 1500 / Number(speed.value));
  }
  function move(n) {
    step = Math.min(count, Math.max(0, n));
    if (step === count) pause();
    draw();
  }
  function readSettings() {
    if (scores)
      misses[4] = Array.from(
        host.querySelectorAll(".dials input:checked"),
        (el) => +el.value,
      );
    setup();
  }
  host.addEventListener("input", (e) => {
    if (e.target === speed) {
      if (timer) schedule();
      return;
    }
    pause();
    if (e.target === timeline) move(+timeline.value);
    else {
      readSettings();
      draw();
    }
  });
  host.addEventListener("click", (e) => {
    const action = e.target.dataset.action;
    if (!action) return;
    const playing = !!timer;
    pause();
    if (action === "play" && !playing) {
      document.dispatchEvent(new CustomEvent("kin-play", { detail: host }));
      if (step === count) {
        plot.classList.add("rewind");
        move(0);
        // Settle at zero before animating the first step of a new run.
        void plot.offsetWidth;
        plot.classList.remove("rewind");
      }
      schedule();
      move(step + 1);
      const buttons = find(".transport");
      if (find(".equation").getBoundingClientRect().bottom > innerHeight)
        buttons.scrollIntoView({ block: "start", behavior: "instant" });
    } else if (action === "reset" || action === "challenge") {
      const reset = action === "reset";
      if (slider) slider.value = reset ? slider.defaultValue : tokens ? 310 : 9;
      else
        host
          .querySelectorAll(".dials input")
          .forEach(
            (el) =>
              (el.checked = reset ? el.defaultChecked : +el.value === urgent),
          );
      if (reset) speed.value = "1";
      readSettings();
      move(reset ? 0 : count);
      if (!reset) play.focus({ preventScroll: true });
    } else
      move(
        action === "end"
          ? count
          : step + (action === "step" ? 1 : action === "back" ? -1 : 0),
      );
    if (e.target.disabled) play.focus({ preventScroll: true });
  });
  function stop() {
    if (timer) {
      pause();
      draw();
    }
  }
  document.addEventListener("kin-play", (e) => {
    if (e.detail !== host) stop();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  const table = find(".table-wrap");
  const cue = document.createElement("p");
  cue.className = "scroll-cue";
  cue.textContent = t(
    "Scroll sideways to compare all five →",
    "Desliza para comparar los cinco →",
  );
  table.before(cue);
  new ResizeObserver(() => {
    cue.hidden = table.scrollWidth <= table.clientWidth + 1;
  }).observe(table);
  host.hidden = false;
  setup();
  ruler();
  draw();
  let pending = 0;
  new ResizeObserver(() => {
    if (pending) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      if (
        find(".plot svg").viewBox.baseVal.width !==
        Math.max(265, plot.clientWidth)
      )
        ruler();
    });
  }).observe(plot);
}
