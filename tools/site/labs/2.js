(() => {
  const t = (a, b) => (document.documentElement.lang.startsWith("es") ? b : a);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function reveal(el, i = 0) {
    if (reduced.matches) return;
    el.getAnimations().forEach((a) => a.cancel());
    el.animate(
      [
        { opacity: 0.2, transform: "translateY(-5px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 270, delay: i * 170, fill: "backwards" },
    );
  }
  const root = document.querySelector(".sw-bench");
  if (!root) return;
  const parts = [...root.querySelectorAll(".sw-route span")];
  const models = [...root.querySelectorAll("button")];
  const more = root.querySelector("input"),
    normal = parts[3].textContent;
  const result = root.querySelector(".sw-result");
  let chosen = 0;
  function run(which, animate = true) {
    chosen = which;
    const extra = more.checked;
    models.forEach((b, i) => b.setAttribute("aria-pressed", i === which));
    const row = root.querySelector(".sw-config div:nth-of-type(2) strong");
    row.textContent = which ? "model-b-2026-09" : "model-a-2026-05";
    parts[0].textContent = "150 MXN · 80 EUR" + (extra ? " · 75" : "");
    parts[1].textContent = "approved-gateway → " + (which ? "B" : "A");
    parts[2].textContent = extra
      ? which
        ? "75 USD"
        : t("Currency missing", "Falta moneda")
      : "{summary, fields}";
    parts[3].textContent = extra
      ? t("2/3 rows · Hold", "2/3 filas · Detener")
      : normal;
    parts[3].classList.toggle("sw-bad", extra);
    result.textContent = extra
      ? which
        ? t(
            "B preserved 75 but invented USD. This is a release blocker even though A and B have the same total. Require 75 and a missing-currency flag.",
            "B conservó 75 pero inventó USD. Eso impide el cambio aunque A y B empaten. Exige el 75 y una marca de moneda faltante.",
          )
        : t(
            "A flagged the missing currency but lost the amount. Switch to B. Does the same score mean the same error?",
            "A indicó que faltaba la moneda pero perdió el monto. Prueba B. ¿Un empate implica el mismo error?",
          )
      : which
        ? t(
            "Both passed the recorded checks with the same prompt and schema. Add the unseen row to test the limits of that result.",
            "Ambos pasaron las pruebas del video con el mismo prompt y esquema. Agrega la nueva fila para determinar el alcance del resultado.",
          )
        : t(
            "A passes the stored checks. Change only the model and see whether the same fields come back.",
            "A pasa las pruebas guardadas. Cambia solo el modelo y observa si se conservan los campos.",
          );
    if (animate) {
      reveal(row);
      parts.forEach((p, i) => reveal(p, i + 1));
      reveal(result, 5);
    }
  }
  root.querySelector(".sw-menu").hidden = false;
  models.forEach((b, i) => (b.onclick = () => run(i)));
  more.onchange = () => run(chosen);
  run(0, false);
  const port = document.querySelector(".sw-port");
  if (!port) return;
  const selector = port.querySelector("select");
  const hosts = [...port.querySelectorAll(".sw-hosts b")];
  const status = port.querySelector(".sw-result");
  const revised = () => selector.selectedIndex === 1;
  port.querySelector(".sw-menu").hidden = false;
  function pending() {
    port.querySelector(".sw-code b").textContent = revised() ? "v1.4" : "v1.3";
    hosts.forEach((b) => {
      b.textContent = t("Untested", "Sin probar");
      b.classList.remove("sw-bad");
    });
    status.textContent = revised()
      ? t(
          "Reviewed revision v1.4 starts from the package root. Run all three again.",
          "La revisión v1.4 parte de la raíz del paquete. Vuelve a probar las tres.",
        )
      : t(
          "Version 1.3 looks in /skills/report-writer/templates/. Compare the installation paths.",
          "La versión 1.3 busca en /skills/report-writer/templates/. Compara las rutas de instalación.",
        );
  }
  selector.onchange = pending;
  pending();
  port.querySelector("button").onclick = () => {
    hosts.forEach((b, i) => {
      const fail = i === 2 && !revised();
      b.textContent = fail
        ? t("File missing", "Falta el archivo")
        : t("Template found", "Plantilla localizada");
      b.classList.toggle("sw-bad", fail);
      reveal(b, i);
    });
    status.textContent = revised()
      ? t(
          "All three can now load the file. Next, check the reports against the same expected output.",
          "Las tres cargan el archivo. Ahora compara los informes con el mismo resultado esperado.",
        )
      : t(
          "C installed the package in /tools/. A fixed path still points to /skills/. Try the relative reference and retest.",
          "C instaló el paquete en /tools/. La ruta fija aún apunta a /skills/. Prueba la referencia relativa.",
        );
    reveal(status, 3);
  };
  const drift = document.querySelector(".sw-drift"),
    find = (s) => drift.querySelector(s);
  const scores = [
    0.86, 0.85, 0.87, 0.86, 0.84, 0.86, 0.48, 0.46, 0.48, 0.47, 0.49, 0.84,
    0.87, 0.85, 0.86, 0.87, 0.86, 0.84, 0.73, 0.63, 0.6, 0.6, 0.6, 0.62, 0.85,
    0.88,
  ];
  const xy = scores.map((s, i) => [20 * i, 62 - 250 * (s - 0.7)]);
  const range = find("input"),
    report = find(".sw-report");
  const move = (week) => {
    range.value = week;
    report.hidden = true;
    const score = scores[week - 1],
      [x, y] = xy[week - 1];
    const phase =
      week <= 6 ? 0 : week <= 11 ? 1 : week < 18 ? 2 : week < 25 ? 3 : 4;
    find("output").textContent = week;
    find("polyline").setAttribute("points", xy.join(" "));
    find("polyline+polyline").setAttribute(
      "points",
      xy.slice(0, week).join(" "),
    );
    for (const a of ["x1", "x2"]) find("line").setAttribute(a, x);
    find("circle").setAttribute("cx", x);
    find("circle").setAttribute("cy", y);
    find(".sw-result").textContent =
      score.toFixed(2) +
      (score < 0.7 ? " < " : " ≥ ") +
      "0.70 · " +
      t(
        [
          "Baseline. Keep a copy of these cases.",
          "A new model arrived. Did the work change too?",
          "The team restored the pinned version. The score recovered.",
          "More users submit scans. Would changing versions fix this?",
          "The team revised the instructions and retested.",
        ],
        [
          "Referencia inicial. Guarda estos casos.",
          "Llegó otro modelo. ¿También cambió el trabajo?",
          "El equipo restauró la versión fijada y se recuperó el puntaje.",
          "Llegan más documentos escaneados. ¿Serviría cambiar la versión?",
          "El equipo revisó las instrucciones y repitió las pruebas.",
        ],
      )[phase];
    find("[data-replay-pair]").disabled = phase !== 1 && phase !== 3;
  };
  drift
    .querySelectorAll(".sw-menu, .sw-chart, .sw-axis")
    .forEach((m) => (m.hidden = false));
  range.oninput = () => move(+range.value);
  find("[data-early]").onclick = () => move(7);
  find("[data-late]").onclick = () => move(21);
  find("[data-replay-pair]").onclick = () => {
    report.hidden = false;
    const early = +range.value < 12;
    const cells = report.querySelectorAll(".sw-cross span");
    (early ? [0.86, 0.48, 0.85, 0.47] : [0.86, 0.85, 0.6, 0.61]).forEach(
      (v, i) => {
        const cell = cells[[4, 5, 7, 8][i]];
        cell.textContent = v.toFixed(2);
        cell.classList.toggle("sw-bad", v < 0.7);
        reveal(cell, i % 2);
      },
    );
    find(".sw-report [role=status]").textContent = early
      ? t(
          "Read across. On each sample the candidate loses 0.38. Keep the pinned version and investigate the candidate.",
          "Lee cada fila. En ambas muestras el candidato pierde 0.38. Conserva la versión fijada e investiga el candidato.",
        )
      : t(
          "Read down. Both versions struggle on recent inputs. Compare scans with originals before revising the skill. A rollback alone looks unlikely to help.",
          "Lee cada columna. Ambas versiones fallan con las entradas recientes. Compara escaneos y originales antes de modificar la skill. Volver a la versión anterior parece insuficiente.",
        );
  };
  move(7);
  const audit = document.querySelector(".sw-audit");
  const owners = [...audit.querySelectorAll("select")];
  const restore = audit.querySelector("button");
  owners.forEach((el) => (el.hidden = false));
  restore.hidden = false;
  function assess() {
    const list = (kind) =>
      owners
        .filter((el) => el.value === kind)
        .map((el) => el.parentElement.querySelector("b").textContent)
        .join(", ");
    const gaps = list("missing");
    const vendor = list("vendor");
    const advice = [];
    if (gaps)
      advice.push(
        t("Missing · ", "Falta · ") +
          gaps +
          ". " +
          (owners[6].value === "missing"
            ? t(
                "Save labeled reports before switching. Include the row with 75 and no currency.",
                "Guarda informes etiquetados antes del cambio. Incluye la fila de 75 sin moneda.",
              )
            : t(
                "Assign a person to recover the missing capability and test it before Friday.",
                "Asigna a alguien para recuperar lo que falta y probarlo antes del viernes.",
              )),
      );
    if (vendor)
      advice.push(
        t("Vendor · ", "Proveedor · ") +
          vendor +
          ". " +
          t(
            "Confirm continued access or test a replacement before the old app shuts down.",
            "Confirma el acceso o prueba una alternativa antes del cierre de la app.",
          ),
      );
    if (!gaps && !vendor)
      advice.push(
        t(
          "Your team owns all seven. Test the new model on the saved cases, obtain approval and rehearse a manual report in case it fails.",
          "Tu equipo controla los siete componentes. Prueba el modelo con los casos guardados, solicita aprobación y ensaya un informe manual por si falla.",
        ),
      );
    audit.querySelector("p").textContent = advice.join(" ");
  }
  audit.onchange = assess;
  restore.onclick = () => {
    owners.forEach((el) => {
      el.value = [...el.options].find((option) => option.defaultSelected).value;
    });
    assess();
  };
  assess();
})();
