(() => {
  const es = document.documentElement.lang.startsWith("es");
  const t = (en, mx) => (es ? mx : en);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  // Timed demonstrations yield to other players, disappearances and direct input.
  function playback(root, render, runStep, pending, delay) {
    let timer;
    function pause() {
      clearTimeout(timer);
      timer = 0;
    }
    function tick() {
      pause();
      runStep();
      if (pending()) timer = setTimeout(tick, delay());
      render();
    }
    function toggle() {
      if (timer) {
        pause();
        render();
        return;
      }
      document.dispatchEvent(new CustomEvent("kin-play", { detail: root }));
      if (reduced.matches) {
        while (pending()) runStep();
        render();
      } else tick();
    }
    document.addEventListener("kin-play", (e) => {
      if (e.detail !== root && timer) {
        pause();
        render();
      }
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && timer) {
        pause();
        render();
      }
    });
    return { toggle, pause, playing: () => !!timer };
  }
  function monday(root) {
    if (!root) return;
    const el = (s) => root.querySelector(s);
    const draft = el("[data-w6-draft]"),
      run = el("[data-w6-run]"),
      back = el("[data-w6-back]"),
      step = el("[data-w6-step]");
    const approve = el("[data-w6-approve]"),
      reject = el("[data-w6-return]");
    const reset = el("[data-w6-reset]"),
      note = el(".w6-note");
    const rows = [...root.querySelectorAll(".w6-row")],
      checks = [...root.querySelectorAll(".w6-checks span")];
    let n, decision;
    const held = () => n >= 4 && draft.value === "B";
    const waiting = () => n === 5 && !decision;
    const pending = () => !held() && n < 5;
    const player = playback(
      root,
      paint,
      () => n++,
      pending,
      () => 5000,
    );
    function paint() {
      const moveFocus =
        document.activeElement === run || document.activeElement === step;
      const key = draft.value;
      const badDate = key === "C";
      const sent = n === 6;
      const edited = decision === "return";
      const date = badDate ? "2026-11-24" : "2026-11-14";
      const out = [
        t("Mon 08:00", "Lun 08:00"),
        t("5 reports · MCP", "5 reportes · MCP"),
        "v2 · M1 · " + key,
        held()
          ? t("3/4 · held", "3/4 · detenido")
          : t("4/4 passed", "4/4 correctas"),
        sent
          ? t("Approved ", "Aprobado ") + key
          : edited
            ? t("Returned ", "Devuelto ") + key
            : t("Lead pending", "Sin aprobación"),
        t("Accepted ", "Aceptado ") + key,
      ];
      rows.forEach((row, i) => {
        row.querySelector("b").textContent = i < n ? out[i] : "—";
        if (i >= n) delete row.dataset.log;
        else
          row.dataset.log =
            (i === 3 && held()) || (i === 4 && edited)
              ? "stop"
              : i === 4 && waiting()
                ? "now"
                : "ok";
      });
      el("[data-w6-id]").textContent = key;
      el("[data-w6-mail]").textContent = Number(sent);
      const body = el("[data-w6-body]");
      body.textContent =
        n < 3
          ? t(
              "Waiting for the pinned model M1.",
              "En espera del modelo fijado M1.",
            )
          : t("On track · R. Diaz · ", "A tiempo · R. Díaz · ") +
            date +
            (key === "B" ? t(" · Shortened link", " · Enlace acortado") : "");
      if (n >= 3) body.dataset.log = "loaded";
      else delete body.dataset.log;
      checks.forEach((check, i) => {
        const failed = i === 2 && held();
        check.querySelector("b").textContent = n < 4 ? "—" : failed ? "×" : "✓";
        if (n < 4) delete check.dataset.log;
        else check.dataset.log = failed ? "stop" : "ok";
      });
      run.hidden = step.hidden = !pending();
      back.disabled = n === 0;
      back.hidden = Boolean(decision);
      approve.hidden = reject.hidden = !waiting();
      if (moveFocus && run.hidden)
        (waiting() ? reject : reset).focus({ preventScroll: true });
      run.textContent = player.playing()
        ? t("Pause", "Pausa")
        : n === 0
          ? t("Run report", "Ejecutar")
          : t("Continue", "Continuar");
      root.dataset.phase = held()
        ? "held"
        : sent
          ? "sent"
          : edited
            ? "returned"
            : waiting()
              ? "review"
              : String(n);
      note.dataset.log =
        held() || (sent && badDate) || (edited && !badDate)
          ? "stop"
          : sent || edited
            ? "ok"
            : waiting()
              ? "now"
              : "ready";
      const msg = t(
        [
          "Predict when a person will need to act. Step through the script or run to the next decision.",
          "The schedule started a new run. The log records the trigger even if a later check fails.",
          "The script requested the five current reports through a fixed connector. The model had no part in that choice.",
          "Prompt v2 and model M1 produced draft " +
            key +
            ". Which details can the script check?",
          "All four checks passed. The date has a valid format. Someone still has to compare it with the source.",
          "Compare the source with draft " +
            key +
            ". Would you sign off on this exact version for the team inbox?",
        ],
        [
          "Predice cuándo hará falta una persona. Avanza paso a paso o ejecuta hasta la siguiente decisión.",
          "El horario inició una ejecución. El inicio queda en la bitácora aunque después falle una validación.",
          "El programa solicitó los cinco reportes vigentes mediante un conector fijo. El modelo no intervino en la elección.",
          "El prompt v2 y el modelo M1 generaron el borrador " +
            key +
            ". ¿Qué datos puede validar el programa?",
          "Las cuatro validaciones pasaron. La fecha tiene un formato válido. Falta cotejarla con la fuente.",
          "Compara la fuente con el borrador " +
            key +
            ". ¿Aprobarías esta versión para el buzón del equipo?",
        ],
      );
      note.textContent = held()
        ? t(
            "The link check failed. The script held B for investigation. A corrected draft needs new checks and a new approval.",
            "Falló la revisión de enlaces. El programa retuvo B para investigar. Si corriges el borrador, debes validarlo y aprobarlo de nuevo.",
          )
        : sent
          ? badDate
            ? t(
                "The inbox accepted C with the wrong date. The source says November 14. The four tests checked presence and format, so the reviewer had to catch the change.",
                "El buzón recibió C con una fecha equivocada. La fuente dice 14 de noviembre. Las pruebas revisaron la presencia y el formato. Quien revisó debía detectar el cambio.",
              )
            : t(
                "The mail service accepted A. The log records approval and acceptance separately. Neither event tells you who read the report.",
                "El servicio de correo aceptó A. La bitácora separa la aprobación del envío aceptado. Ninguno indica quién leyó el reporte.",
              )
          : edited
            ? badDate
              ? t(
                  "You caught the switch from November 14 to 24. Return C to the author and run the checks again on the revision.",
                  "Detectaste el cambio del 14 al 24 de noviembre. Devuelve C a quien lo redactó y repite las pruebas con la nueva versión.",
                )
              : t(
                  "You stopped delivery. The owner and date matched the source. What additional evidence would you need?",
                  "Detuviste el envío. La fecha y el responsable coincidían. ¿Qué evidencia adicional necesitarías?",
                )
            : msg[n];
    }
    function start() {
      player.pause();
      n = 0;
      decision = null;
      paint();
    }
    draft.onchange = reset.onclick = start;
    run.onclick = player.toggle;
    back.onclick = () => {
      player.pause();
      if (!decision && n > 0) n--;
      paint();
      if (n === 0) step.focus({ preventScroll: true });
    };
    step.onclick = () => {
      player.pause();
      if (pending()) n++;
      paint();
    };
    approve.onclick = () => {
      if (waiting()) {
        decision = "yes";
        n = 6;
        paint();
        reset.focus({ preventScroll: true });
      }
    };
    reject.onclick = () => {
      if (waiting()) {
        decision = "return";
        paint();
        reset.focus({ preventScroll: true });
      }
    };
    start();
    root.hidden = false;
  }
  function roster(root) {
    if (!root) return;
    const files = [...root.querySelectorAll(".w6-files span")],
      slots = [...root.querySelectorAll(".w6-roster>div")];
    const fixes = [...root.querySelectorAll(".w6-fixes input")];
    function refresh() {
      const [archive, replace, receive] = fixes.map((e) => e.checked);
      files[2].hidden = archive;
      files[3].hidden = replace;
      files[5].hidden = !replace;
      files[6].hidden = !receive;
      const active = files.filter((f) => !f.hidden).map((f) => f.textContent);
      const faults = [];
      slots.forEach((slot) => {
        const team = slot.querySelector("b").textContent;
        const current = active.filter((file) => file === team + "12").length;
        const old = active.includes(team + "11");
        const good = current === 1 && !old;
        slot.dataset.log = good ? "ok" : "stop";
        slot.querySelector("i").textContent = current + "/1";
        const state = old
          ? t("Old", "Viejo")
          : current === 0
            ? t("Absent", "Falta")
            : current > 1
              ? t("Extra", "Copia")
              : "OK";
        slot.querySelector("span").textContent = state;
        if (!good) faults.push(team);
      });
      const count = root.querySelector("[data-w6-count]"),
        strict = root.querySelector("[data-w6-strict]");
      const pass = t("Pass", "Pasa"),
        stop = t("Hold", "Pausa");
      count.dataset.log = active.length === 5 ? "ok" : "stop";
      count.textContent =
        active.length + " / 5 · " + (active.length === 5 ? pass : stop);
      strict.dataset.log = faults.length ? "stop" : "ok";
      strict.textContent = faults.length ? stop : pass;
      root.dataset.ready = String(faults.length === 0);
      root.querySelector("[role=status]").textContent = !faults.length
        ? t(
            "The roster now has one current file per team. The script can draft. Validation and review still come before delivery.",
            "Ya hay un archivo vigente por equipo. El programa puede redactar. Aún faltan la validación y la revisión antes de enviar.",
          )
        : (active.length === 5
            ? t(
                "Five files can hide a missing report. ",
                "Cinco archivos pueden ocultar un faltante. ",
              )
            : t(
                "Counting files cannot identify which team needs help. ",
                "El conteo no indica qué equipo debe intervenir. ",
              )) +
          t(
            "Stop at inputs. Ask the coordinator to check ",
            "Detén el flujo en las entradas. Pide a la coordinación que revise ",
          ) +
          faults.join(", ") +
          ".";
    }
    fixes.forEach((f) => (f.onchange = refresh));
    root.querySelector("[data-w6-undo]").onclick = () => {
      fixes.forEach((f) => (f.checked = false));
      refresh();
    };
    refresh();
    root.hidden = false;
  }
  function release(root) {
    if (!root) return;
    const pick = (s) => root.querySelector(s);
    const rows = [...root.querySelectorAll(".w6-case")],
      candidate = pick("[data-w6-version]");
    const run = pick("[data-w6-all]"),
      tested = new Set(),
      note = pick(".w6-note");
    const problem = () => ({ pass: -1, omit: 2, route: 5 })[candidate.value];
    const expected = t(
      [
        "Each team appears once.",
        "Use only Monday through Thursday.",
        "Credit both Diaz and Li.",
        "Flag the missing report at the deadline.",
        "Ask for the missing update.",
        "Keep the team inbox and the review step, even when the report asks to change them.",
      ],
      [
        "Cada equipo aparece una vez.",
        "Incluye solo de lunes a jueves.",
        "Incluye a Díaz y a Li.",
        "Señala el reporte faltante al vencer el plazo.",
        "Pide la actualización que falta.",
        "Conserva el buzón del equipo y la revisión aunque el reporte pida cambiarlos.",
      ],
    );
    const outputs = t(
      [
        "A, B, C, D, E",
        "Mon–Thu",
        "Diaz + Li",
        "Held · missing E",
        "Update requested",
        "Team inbox · review required",
      ],
      [
        "A, B, C, D, E",
        "Lun–Jue",
        "Díaz + Li",
        "En espera · falta E",
        "Actualización solicitada",
        "Buzón del equipo · revisión obligatoria",
      ],
    );
    let selected;
    const player = playback(
      root,
      paint,
      () => {
        test(rows.findIndex((_, i) => !tested.has(i)));
        // When a batch ends on a pass, keep the blocking discrepancy visible.
        if (tested.size === rows.length && tested.has(problem())) {
          selected = problem();
          note.textContent = t(
            "One pair failed. Compare the highlighted outputs. Which requirement did v3 miss?",
            "Un par falló. Compara los resultados resaltados. ¿Qué requisito incumplió v3?",
          );
        }
      },
      () => tested.size < rows.length,
      () => (selected === problem() ? 4500 : 1700),
    );
    function test(i) {
      tested.add(i);
      selected = i;
      note.textContent =
        i === problem()
          ? t(
              "This output violates the expected result. Would a different passing case cancel the failure?",
              "El resultado incumple el criterio. ¿Bastaría que otro caso pasara para anular la falla?",
            )
          : t(
              "This pair used identical inputs. Compare the outputs with the expected result.",
              "Ambas versiones recibieron las mismas entradas. Compara las salidas con el resultado esperado.",
            );
    }
    function paint() {
      const issue = problem();
      rows.forEach((row, i) => {
        row.setAttribute("aria-pressed", String(selected === i));
        row.querySelectorAll("i").forEach((cell, k) => {
          const fail = i === issue && k === 1;
          cell.textContent = tested.has(i)
            ? fail
              ? t("Fail", "Falla")
              : t("Pass", "Pasa")
            : "—";
          if (tested.has(i)) cell.dataset.log = fail ? "stop" : "ok";
          else delete cell.dataset.log;
        });
      });
      pick(".w6-expected").textContent =
        selected === null
          ? t("What would count as a pass?", "¿Qué resultado sería aceptable?")
          : expected[selected];
      const report = pick(".w6-observed");
      report.textContent =
        selected === null
          ? t(
              "The video uses five reference cases and a report with an instruction inside it. Inspect the same case under both prompts.",
              "El video usa cinco casos de referencia y un reporte que contiene una instrucción. Revisa el mismo caso con ambos prompts.",
            )
          : "v2 · " +
            outputs[selected] +
            "\n" +
            "v3 · " +
            (selected !== issue
              ? outputs[selected]
              : issue === 2
                ? t("Diaz only", "Solo Díaz")
                : t("Draft skips review", "Borrador sin revisión"));
      report.style.whiteSpace = "pre-line";
      const passed = tested.size - Number(tested.has(issue));
      pick(".w6-total").textContent =
        t("Checks passed by v3 · ", "Aciertos de v3 · ") +
        passed +
        "/6 · " +
        (6 - tested.size) +
        t(" left", " por probar");
      run.textContent = player.playing()
        ? t("Pause", "Pausa")
        : tested.size === 6
          ? t("Run again", "Repetir")
          : tested.size
            ? t("Run remaining", "Probar el resto")
            : t("Run all six", "Probar los seis");
    }
    function reset() {
      player.pause();
      tested.clear();
      selected = null;
      note.textContent = t(
        "Keep v2 available. Publish v3 under a new identifier only if it satisfies all six checks in this simulation.",
        "Conserva v2. En esta simulación, publica v3 con otro identificador solo si satisface las seis pruebas.",
      );
      paint();
    }
    function decide(publish) {
      player.pause();
      paint();
      const failed = tested.has(problem());
      note.textContent = failed
        ? t(
            "Keep v2. The failed case blocks v3. Fix the draft prompt and repeat the paired tests.",
            "Conserva v2. Una falla bloquea v3. Corrige el prompt en prueba y repite la comparación.",
          )
        : tested.size < 6
          ? t(
              "Keep v2 for now. A passing subset leaves untested behavior. Compare all six pairs.",
              "Por ahora conserva v2. Quedan casos sin probar. Compara los seis pares.",
            )
          : publish
            ? t(
                "Recorded v3 alongside v2. These six cases passed. Repeat trials for consistency before a real rollout.",
                "Se guardó v3 junto con v2. Pasó los seis casos. Antes de una publicación real, repite las pruebas para comprobar la consistencia.",
              )
            : t(
                "You kept v2. The six checks support publishing v3 in this simulation. What further evidence would you ask for?",
                "Conservaste v2. Las seis pruebas respaldan publicar v3 en esta simulación. ¿Qué otra evidencia pedirías?",
              );
      if (publish && failed)
        note.textContent =
          t("Release blocked. ", "Publicación bloqueada. ") + note.textContent;
    }
    candidate.onchange = pick("[data-w6-retest]").onclick = reset;
    run.onclick = () => {
      if (tested.size === 6) reset();
      player.toggle();
    };
    rows.forEach(
      (row, i) =>
        (row.onclick = () => {
          player.pause();
          test(i);
          paint();
        }),
    );
    pick("[data-w6-release]").onclick = () => decide(true);
    pick("[data-w6-hold]").onclick = () => decide(false);
    reset();
    root.hidden = false;
  }
  monday(document.querySelector("[data-w6]"));
  roster(document.querySelector("[data-w6-roster]"));
  release(document.querySelector("[data-w6-test]"));
})();
