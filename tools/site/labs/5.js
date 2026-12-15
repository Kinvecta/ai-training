(() => {
  const es = document.documentElement.lang.startsWith("es");
  const t = (en, mx) => (es ? mx : en);
  const motion = matchMedia("(prefers-reduced-motion:no-preference)");
  const animate = (el, frames, duration, delay = 0) => {
    el.getAnimations().forEach((a) => a.cancel());
    if (motion.matches)
      el.animate(frames, {
        duration,
        delay,
        easing: "ease-in-out",
        fill: "backwards",
      });
  };
  (() => {
    const box = document.querySelector(".s5-route");
    if (!box) return;
    const routes = [...box.querySelectorAll(".s5-doors button")];
    const wires = [...box.querySelectorAll("svg g path")];
    const input = box.querySelector("select");
    let route = 1;
    function draw(index) {
      route = index;
      const memo = input.value === "memo";
      const approved = route === 2 || (!memo && route === 1);
      routes.forEach((r, i) => r.setAttribute("aria-pressed", i === route));
      const value = box.querySelector(".s5-setting b");
      value.textContent = routes[route].dataset.address;
      animate(value, [{ opacity: 0.2 }, { opacity: 1 }], 280);
      box.dataset.allowed = String(approved);
      wires.forEach((path, i) => {
        path.style.display = i === route ? "" : "none";
        if (i === route) {
          const length = approved ? 100 : 46;
          path.style.strokeDasharray = length + " 100";
          animate(
            path,
            [{ strokeDashoffset: length }, { strokeDashoffset: 0 }],
            approved ? 680 : 390,
          );
        }
      });
      const status = box.querySelector(".s5-service strong");
      status.textContent = approved
        ? t("Draft returned", "Borrador recibido")
        : t("No call", "Sin llamada");
      animate(
        status,
        [{ opacity: 0.25 }, { opacity: 1 }],
        230,
        approved ? 600 : 310,
      );
      box.querySelector(".s5-status").textContent = [
        t(
          "Approval for the vendor’s chat app covers neither this API nor its service account. Check the terms for this particular route.",
          "La autorización del chat no cubre esta API ni su cuenta de servicio. Confirma los términos de esta ruta.",
        ),
        memo
          ? t(
              "The cloud deployment can run the test document. That result cannot authorize the internal memo. Change the input, then compare the gateway.",
              "El servicio en la nube admite el documento de prueba. Ese resultado no autoriza el memorando interno. Cambia la entrada y compara el gateway.",
            )
          : t(
              "The cloud test succeeded. Switch back to the internal memo to see which permission is missing.",
              "La prueba en la nube funcionó. Vuelve al memorando interno para averiguar qué permiso falta.",
            ),
        t(
          "This route covers both inputs. The app still has to log the call and tie the reviewer’s decision to the exact draft.",
          "Esta ruta admite ambas entradas. Aún hay que registrar la llamada y vincular la decisión de quien revisa con la versión exacta del borrador.",
        ),
      ][route];
    }
    input.onchange = () => draw(route);
    routes.forEach((b, i) => (b.onclick = () => draw(i)));
    box.hidden = false;
    draw(route);
  })();

  (() => {
    const box = document.querySelector(".s5-container");
    if (!box) return;
    const [file, filter, dest] = box.querySelectorAll("select");
    const cells = [...box.querySelectorAll(".s5-cell")];
    const rowNames = [...box.querySelectorAll(".s5-field b")];
    const columns = [...box.querySelectorAll(".s5-key")].slice(1);
    function trace() {
      const readable = file.value !== "none";
      const full = file.value === "all";
      const visible = full && filter.value === "everything";
      const permitted = dest.value === "approved";
      cells.forEach((cell, i) => {
        const row = Math.floor(i / 3),
          col = i % 3;
        const read = readable && (row !== 3 || full);
        const inRequest = read && (row !== 3 || visible);
        const reaches = inRequest && permitted;
        const included = [read, inRequest, reaches][col];
        const stopped = inRequest && col === 2 && !permitted;
        cell.dataset.state = included
          ? row === 3
            ? "private"
            : "ok"
          : stopped
            ? "blocked"
            : "absent";
        const dot = cell.querySelector("span");
        dot.textContent = included ? "✓" : stopped ? "×" : "–";
        cell.setAttribute("role", "img");
        cell.setAttribute(
          "aria-label",
          [
            rowNames[row].textContent,
            columns[col].textContent,
            included
              ? t("Included", "Incluido")
              : stopped
                ? t("Blocked", "Bloqueado")
                : t("Absent", "Ausente"),
          ].join(" · "),
        );
        animate(
          dot,
          [
            {
              opacity: 0,
              transform: included ? "translateX(-60%)" : "scale(.8)",
            },
            { opacity: 1, transform: "none" },
          ],
          250,
          col * 195 + row * 48,
        );
      });
      box.dataset.result = !readable
        ? "empty"
        : !permitted
          ? "blocked"
          : visible
            ? "leak"
            : "clean";
      box.querySelector(".s5-status").textContent = !readable
        ? t(
            "No input file. Stop before building a request. The program cannot produce a source-based label.",
            "Falta el archivo. Detén el proceso antes de armar la solicitud. No hay datos para redactar la ficha.",
          )
        : !permitted
          ? t(
              "The network policy blocked this destination. No fields arrived. Change the destination to test the contents separately.",
              "La política de red bloqueó el destino. No llegó ningún campo. Cambia el destino para probar el contenido por separado.",
            )
          : visible
            ? t(
                "Four fields arrived, including SAMPLE-18. Read-only access protected the file from edits. It still let the program copy every field.",
                "Llegaron cuatro campos, incluido SAMPLE-18. El acceso de solo lectura impidió editar el archivo, pero permitió copiar todos los campos.",
              )
            : full
              ? t(
                  "Only the three public fields arrived. The app could still read the donor note. Compare this with mounting the public extract.",
                  "Solo llegaron los tres campos públicos. La aplicación aún podía leer la nota del donante. Compara con el extracto público.",
                )
              : t(
                  "Three fields arrived. The donor note was absent even from the app’s input. Check the actual request as well as the label.",
                  "Llegaron tres campos. La nota no aparece ni en la entrada de la aplicación. Revisa la solicitud real y la ficha.",
                );
    }
    box.onchange = trace;
    box.querySelector("[data-s5-replay]").onclick = trace;
    box.querySelector("[data-s5-reset]").onclick = () => {
      file.selectedIndex = filter.selectedIndex = dest.selectedIndex = 0;
      trace();
    };
    box.hidden = false;
    trace();
  })();

  (() => {
    const box = document.querySelector(".s5-run");
    if (!box) return;
    // Work in integer millionths of a dollar. Each reservation commits atomically
    // before another worker can make its decision in this local simulation.
    const cap = 18000,
      hold = 12000;
    const money = (n) => "$" + (n / 1e6).toFixed(4);
    const field = box.querySelector("input");
    const jobs = [...box.querySelectorAll(".s5-job")].map((el, i) => ({
      el,
      id: i ? "B" : "A",
    }));
    const blocks = box.querySelectorAll(".s5-balance i");
    const labels = box.querySelectorAll(".s5-legend b");
    const status = box.querySelector(".s5-status");
    function estimate() {
      const out = Number(field.value),
        input = 2500 - out,
        cost = 2 * input + 8 * out;
      const [left, right, total] = box.querySelector(".s5-bill").children;
      left.textContent = input + t(" in", " de entrada");
      right.textContent = out + t(" out", " de salida");
      total.textContent = money(cost);
      field.setAttribute(
        "aria-valuetext",
        right.textContent + " · " + money(cost),
      );
      return cost;
    }
    function balance() {
      let spent = 0,
        held = 0;
      for (const job of jobs) {
        if (job.state === "settled") spent += job.charge;
        if (job.state === "active" || job.state === "unknown") held += hold;
      }
      return [spent, held, cap - spent - held];
    }
    function paint(message) {
      field.disabled = jobs.every((job) => job.state !== "idle");
      balance().forEach((n, i) => {
        labels[i].textContent = money(n);
        blocks[i].style.width = (100 * n) / cap + "%";
      });
      for (const { el, state, charge } of jobs) {
        el.dataset.state = state;
        const [start, settle, timeout] = el.querySelectorAll("button");
        start.hidden = state !== "idle";
        settle.hidden = state === "idle" || state === "settled";
        timeout.hidden = state !== "active";
        const locked = el.querySelector("small");
        locked.hidden = state !== "active" && state !== "unknown";
        locked.textContent = t("Estimate ", "Estimación ") + money(charge);
        el.querySelector("span").textContent = {
          idle: t("Waiting", "En espera"),
          active: t("Reserved ", "Reserva ") + money(hold),
          unknown: t("Charge pending", "Cobro pendiente"),
          settled: t("Paid ", "Pago ") + money(charge),
        }[state];
      }
      status.textContent = message;
    }
    function reset(value) {
      field.value = value;
      estimate();
      jobs.forEach((job) => {
        job.state = "idle";
        job.charge = 0;
      });
      paint(
        t(
          "Start A and B in either order. Each worker sees only the balance left after existing reservations.",
          "Inicia A y B en cualquier orden. Cada tarea solo ve el saldo disponible después de las reservas anteriores.",
        ),
      );
    }
    for (const job of jobs) {
      const [start, settle, timeout] = job.el.querySelectorAll("button");
      start.onclick = () => {
        if (balance()[2] < hold) {
          paint(
            job.id +
              t(" waits. Available ", " espera. Hay ") +
              money(balance()[2]) +
              t(
                ". This policy needs the full $0.012 reservation, even if the estimate is lower.",
                ". Esta regla exige reservar $0.012 aunque la estimación sea menor.",
              ),
          );
          return;
        }
        job.state = "active";
        job.charge = estimate();
        paint(
          job.id +
            (jobs.some((j) => j.state === "idle")
              ? t(
                  " reserved $0.012 before sending. Try starting the other worker before confirming this bill.",
                  " reservó $0.012 antes del envío. Intenta iniciar la otra tarea antes de confirmar este cobro.",
                )
              : t(
                  " reserved $0.012 after the first bill cleared. Confirm this bill to compare the two charges with the batch limit.",
                  " reservó $0.012 al liquidarse el primer cobro. Confirma este costo y compara los dos cobros con el límite del lote.",
                )),
        );
        settle.focus({ preventScroll: true });
      };
      timeout.onclick = () => {
        job.state = "unknown";
        paint(
          t(
            "The caller stopped waiting. The service may still charge for the request. Keep the reservation until the bill is known.",
            "La aplicación dejó de esperar. El servicio aún puede cobrar. Conserva la reserva hasta conocer el costo.",
          ),
        );
        settle.focus({ preventScroll: true });
      };
      settle.onclick = () => {
        job.state = "settled";
        const remains = balance()[2];
        paint(
          t(
            "The bill replaces this reservation and releases ",
            "El cobro sustituye la reserva y libera ",
          ) +
            money(hold - job.charge) +
            ". " +
            (!jobs.some((j) => j.state === "idle")
              ? t("Both calls are settled.", "Ambas llamadas están pagadas.")
              : remains >= hold
                ? t(
                    "There is now room for another call.",
                    "Ya hay saldo para otra llamada.",
                  )
                : t(
                    "Less than $0.012 remains. Reset, set the first output to 100 and repeat.",
                    "Quedan menos de $0.012. Reinicia, fija la primera salida en 100 y repite.",
                  )),
        );
        const other = jobs.find((j) => j.state === "idle");
        const next =
          other && remains >= hold
            ? other.el.querySelector("button")
            : box.querySelector("[data-s5-reset]");
        next.focus();
      };
    }
    field.oninput = estimate;
    box.querySelector("[data-s5-reset]").onclick = () => reset(400);
    box.querySelector("[data-s5-review]").onclick = () => reset(900);
    box.hidden = false;
    reset(400);
  })();
})();
