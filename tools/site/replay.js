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
  const measure = (v) =>
    fmt(v) + " " + (scores && v === 1 ? t("correct", "acierto") : unit);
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
      return total === limit
        ? t("Exact fit", "Justo")
        : fmt(Math.abs(total - limit)) +
            (total > limit ? t(" over", " de más") : t(" left", " libres"));
    if (scores)
      return n >= urgent && misses[i].includes(urgent)
        ? t("Missed #", "Falló el ") + urgent
        : n - total > 2
          ? t("Below 8", "Menos de 8")
          : n === count
            ? t("Pass", "Aprobado")
            : t("In progress", "En curso");
    if (!n) return t("Ready", "Listo");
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
        ${button("step", t("Step →", "Paso →"), t("Forward one step", "Avanzar un paso"))}
        ${button("end", t("End", "Fin"), t("Skip to end", "Fin · Ir al final"))}
        ${button("reset", "↺", t("Reset settings", "Reiniciar ajustes"))}
        <select aria-label="${t("Playback speed", "Velocidad de reproducción")}"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select>
      </div>
    </div>
    <div class="focus-step">
      ${button("inspect", "")}
      <div><p class="insight"></p><p class="equation" role="status"></p></div>
    </div>
    <div class="budget-key">${key.map((k) => `<span>${k}</span>`).join("")}</div>
    <div class="plot">
      <svg aria-hidden="true" height="24" width="100%"></svg>
      <div class="tracks">${names
        .map(
          (name, i) => `<div style="--track:${colors[i]}">
        <div class="metric"><strong>${name}</strong><b></b><span></span></div>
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
  const inspect = find('[data-action="inspect"]');
  const insight = find(".insight");
  const speedMs = () => 1500 / Number(speed.value);
  const milestone = () => {
    if (scores) return urgent;
    if (tokens)
      return Math.min(count, Math.floor(2400 / Number(slider.value)) + 1);
    return 1;
  };

  // Explain each moving comparison at its own scale, including the initial state.
  function explain(n) {
    const tick = milestone();
    inspect.textContent = scores
      ? n === urgent
        ? t("Before the ticket", "Antes del ticket")
        : t("Inspect #", "Revisar el ") + urgent
      : tokens
        ? n === tick
          ? Number(slider.value) === 300
            ? t("Try 310", "Probar 310")
            : t("Fit exactly", "Ajustar al límite")
          : t("Inspect chunk ", "Ver fragmento ") + tick
        : Number(slider.value) === 9
          ? t("Try 6 min", "Probar 6 min")
          : t("Try 9 min", "Probar 9 min");
    if (!scores && n === count && n === tick)
      inspect.textContent = t("Before the last chunk", "Antes del último");
    if (!scores && !tokens && n === count)
      inspect.textContent = t("One reply", "Una respuesta");
    inspect.setAttribute("aria-label", inspect.textContent);
    inspect.title = inspect.textContent;
    if (scores) {
      if (n < urgent)
        return t(
          "Watch A and B on the starred ticket. Just one urgent miss rules a model out.",
          "Compara A y B en el ticket con estrella. Un solo error urgente descarta al modelo.",
        );
      if (n === urgent)
        return misses[1].includes(urgent)
          ? t(
              "B missed the urgent ticket. Even a perfect finish cannot make B eligible.",
              "B falló en el ticket urgente. Aunque acierte en el resto, B queda descartado.",
            )
          : misses[0].includes(urgent)
            ? t(
                "A missed the urgent ticket. Check B’s total against the threshold of eight.",
                "A falló en el ticket urgente. Compara los aciertos de B con la meta de ocho.",
              )
            : t(
                "A and B both got the urgent ticket right. Now check their totals.",
                "A y B acertaron en el ticket urgente. Revisa sus totales.",
              );
      const needed = Math.max(0, 8 - val(4, n));
      if (misses[4].includes(urgent))
        return t(
          "Your model missed the urgent ticket. The overall score cannot reverse that result.",
          "Tu modelo falló en el ticket urgente. El puntaje total no cambia esa decisión.",
        );
      if (needed > count - n)
        return t(
          "Your model cleared the urgent ticket but can no longer reach eight correct.",
          "Tu modelo acertó en el urgente pero ya no puede alcanzar ocho aciertos.",
        );
      return needed
        ? t(
            `Your model needs ${needed} more. Tickets left · ${count - n}.`,
            `Aciertos necesarios · ${needed}. Tickets restantes · ${count - n}.`,
          )
        : t(
            "Your model met both requirements on this test set.",
            "Tu modelo cumplió los dos requisitos en esta prueba.",
          );
    }
    if (tokens) {
      const delta = limit - val(4, n);
      const rate = Number(slider.value);
      if (!n)
        return t(
          `After the reply and instructions, 2,400 tokens remain. Eight chunks need ${fmt(count * rate)}.`,
          `Tras reservar respuesta e instrucciones quedan 2,400 tokens. Ocho fragmentos requieren ${fmt(count * rate)}.`,
        );
      if (delta < 0)
        return t(
          `Chunk ${tick} is the first that crosses the limit. The striped part exceeds the window.`,
          `El fragmento ${tick} es el primero que rebasa el límite. Las franjas indican el exceso.`,
        );
      if (n < count && delta < rate)
        return t(
          `Another ${rate} tokens would put you ${fmt(rate - delta)} over the limit.`,
          `Otros ${rate} tokens rebasarían el límite por ${fmt(rate - delta)}.`,
        );
      if (n === count)
        return delta === 0
          ? t(
              "Eight chunks fill the window with the reply still reserved.",
              "Los ocho fragmentos llenan la ventana y conservan la reserva para la respuesta.",
            )
          : t(
              "All eight fit. You can increase the chunk size and run again.",
              "Los ocho caben. Prueba con fragmentos más grandes.",
            );
      return t(
        `${fmt(delta)} tokens remain. The next chunk needs ${rate}.`,
        `Quedan ${fmt(delta)} tokens. El siguiente fragmento necesita ${rate}.`,
      );
    }
    const cost = Number(slider.value) + 3;
    if (!n)
      return t(
        `Start with one reply at ${cost} min. The pale tracks show the ten-reply totals.`,
        `Empieza con una respuesta de ${cost} min. Las franjas tenues proyectan los totales de diez respuestas.`,
      );
    if (cost !== 12)
      return t(
        `The dashed line marks ${12 * n} min at the old pace. You ${cost < 12 ? "save" : "lose"} ${Math.abs(12 - cost)} min per reply.`,
        `La línea punteada marca ${12 * n} min al ritmo anterior. ${cost < 12 ? "Ahorras" : "Pierdes"} ${Math.abs(12 - cost)} min por respuesta.`,
      );
    return t(
      "Three minutes to draft and nine to review match the old pace.",
      "Tres minutos para redactar y nueve para revisar igualan el ritmo anterior.",
    );
  }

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
      const rate = val(i, 1) - val(i, 0);
      row.style.setProperty("--forecast", percent(val(i, count)));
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
    timeline.style.setProperty("--complete", (100 * n) / count + "%");
    timeline.style.setProperty("--stride", 100 / count + "%");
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
    find(".scope").style.setProperty(
      "--motion-time",
      (timer ? Math.min(speedMs() * 0.53, 840) : 260) + "ms",
    );
    find(".scope").classList.toggle("running", !!timer);
    const rowSet = host.querySelectorAll("tbody tr");
    rowSet.forEach((tr, i) => tr.classList.toggle("current-step", n === i));
    insight.textContent = explain(n);
    inspect.classList.toggle(
      "at-limit",
      scores
        ? n === urgent
        : tokens
          ? n === milestone()
          : Number(slider.value) === 9,
    );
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
          cell.classList.toggle("just-read", j + 1 === n);
        });
      } else {
        row.style.setProperty("--pos", percent(v));
        row.style.setProperty("--boundary", percent(tokens ? limit : 12 * n));
        if (i === 4)
          row.querySelector("strong").textContent =
            names[i] + " · " + (tokens ? slider.value : "3 + " + slider.value);
        row.classList.toggle("crossed", tokens && v > limit);
        if (!tokens) {
          row.style.setProperty("--gap-from", percent(Math.min(v, 12 * n)));
          row.style.setProperty("--gap-size", percent(Math.abs(v - 12 * n)));
          row.style.setProperty(
            "--gap-color",
            v > 12 * n ? "#ff9589" : "#51e2bf",
          );
        }
      }
    });
    const v = val(4, n);
    const expression = tokens
      ? `1,600 + ${n} × ${slider.value}`
      : scores
        ? `${n} − ${n - v}`
        : `(3 + ${slider.value}) × ${n}`;
    find(".equation").textContent =
      n === 0 && scores
        ? t(
            `Misses selected · ${misses[4].length}   Target · 8/10`,
            `Errores marcados · ${misses[4].length}   Meta · 8/10`,
          )
        : `${names[4]} · ${expression} = ${measure(v)} · ${label(4, n)}.`;
    find(".takeaway").hidden = n !== count;
    if (n === count) find(".takeaway p").textContent = takeaway();
    find('[data-action="challenge"]').hidden = scores
      ? misses[4].length === 1 && misses[4][0] === urgent
      : +slider.value === (tokens ? 310 : 9);
  }
  function pause() {
    clearTimeout(timer);
    timer = 0;
  }
  function schedule(position = step) {
    pause();
    timer = setTimeout(
      () => {
        const next = step + 1;
        // Allow an extra beat to read the decision point without slowing every step.
        if (next < count) schedule(next);
        move(next);
      },
      speedMs() * (position === milestone() && (tokens || scores) ? 1.55 : 1),
    );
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
      draw();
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
      schedule(step + 1);
      move(step + 1);
      // Keep the pause control under the pointer throughout playback.
      const transport = find(".transport").getBoundingClientRect();
      if (transport.top < 0 || transport.bottom > innerHeight)
        find(".transport").scrollIntoView({
          block: "nearest",
          behavior: "instant",
        });
    } else if (action === "inspect") {
      if (scores) move(step === urgent ? urgent - 1 : urgent);
      else if (tokens && step === count && step === milestone()) move(step - 1);
      else if (!tokens && step === count) move(1);
      else if (tokens && step !== milestone()) move(milestone());
      else {
        slider.value = tokens ? 300 : Number(slider.value) === 9 ? 6 : 9;
        readSettings();
        move(tokens ? count : Math.max(1, step));
      }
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
