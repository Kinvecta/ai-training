(() => {
  const es = document.documentElement.lang.startsWith("es");
  const t = (en, mx) => (es ? mx : en);
  const num = (n) => n.toLocaleString(es ? "es-MX" : "en-US");
  function loading(root) {
    if (!root) return;
    const el = (s) => root.querySelector(s);
    const task = el("[data-sk8-task]");
    const files = [...root.querySelectorAll("[data-sk8-file]")];
    const segments = [...root.querySelectorAll(".sk8-budget i")];
    function show() {
      const active = task.value === "draft";
      root.dataset.active = String(active);
      files.forEach((x) => {
        x.disabled = !active;
        if (!active) x.checked = false;
      });
      const amounts = [
        480,
        active ? 2000 : 0,
        ...files.map((x) => (x.checked ? Number(x.dataset.sk8File) : 0)),
      ];
      const used = amounts.reduce((a, b) => a + b, 0);
      const balance = 3000 - used;
      root.dataset.over = String(balance < 0);
      // Keep the axis fixed, with space for 200 tokens beyond the worksheet allowance.
      segments.forEach(
        (seg, i) => (seg.style.width = (amounts[i] / 3200) * 100 + "%"),
      );
      el("[data-sk8-usage]").textContent = num(used) + " tokens";
      el("[data-sk8-balance]").textContent =
        balance >= 0
          ? num(balance) + t(" left", " disponibles")
          : num(-balance) + t(" over", " de exceso");
      el("[data-sk8-share]").textContent =
        (Math.round(used / 20) / 100).toFixed(2) +
        "% " +
        t("of 200,000", "de 200,000");
      el("[role=status]").textContent =
        task.value === "none"
          ? t(
              "Only the six descriptions are loaded. Choose a request to see which instructions enter the window.",
              "Solo se han cargado las seis descripciones. Elige una solicitud para ver qué instrucciones entran en la ventana.",
            )
          : !active
            ? t(
                "This skill drafts monthly reports. Translating an existing report falls outside that scope. None of these six skills activates here.",
                "Esta skill redacta reportes mensuales. Traducir un reporte existente queda fuera de su alcance. Aquí no se activa ninguna de las seis.",
              )
            : !files[0].checked
              ? files[1].checked
                ? t(
                    "You have 100 tokens left. The required template needs 150. Remove the optional file to make room for it.",
                    "Quedan 100 tokens. La plantilla obligatoria requiere 150. Quita el archivo opcional para darle espacio.",
                  )
                : t(
                    "The host selected status-report. Load template.md to match the required monthly format.",
                    "La aplicación eligió status-report. Carga template.md para usar el formato mensual solicitado.",
                  )
              : balance >= 0
                ? t(
                    "The report now has its template. Will the optional 420-token file fit? Compare its size with the remaining allowance.",
                    "El reporte ya tiene plantilla. ¿Cabe el archivo opcional de 420 tokens? Compara su tamaño con el espacio disponible.",
                  )
                : t(
                    "Both templates exceed the allowance by 50 tokens. Leave extra.md out or shorten the loaded material by at least 50 tokens while preserving the report requirements.",
                    "Las dos plantillas rebasan el límite por 50 tokens. Omite extra.md o acorta el material al menos 50 tokens sin perder los requisitos del reporte.",
                  );
    }
    task.onchange = () => {
      files.forEach((x) => (x.checked = false));
      show();
    };
    files.forEach((x) => (x.onchange = show));
    show();
    root.hidden = false;
  }
  function contract(root) {
    if (!root) return;
    const el = (s) => root.querySelector(s);
    const mismatch = el("[data-sk8-mismatch]");
    const sources = [...root.querySelectorAll("[data-sk8-tool]")];
    const original = sources.map((b) => b.querySelector("b").textContent);
    const note = el("[role=status]"),
      cite = el("[data-sk8-cite]"),
      gap = el("[data-sk8-gap]");
    const join = el("[data-sk8-join]");
    const saved = 1200000;
    const draft = () => (mismatch.checked ? 1020000 : saved);
    function clear() {
      sources.forEach((b, i) => {
        b.disabled = false;
        b.querySelector("b").textContent = original[i];
        b.removeAttribute("data-loaded");
      });
      join.disabled = false;
      gap.textContent = "";
      cite.textContent = "—";
      note.textContent = t(
        "Open each tool result before reconciling the report. Each tool answers a different question.",
        "Consulta el resultado de cada herramienta antes de revisar el reporte. Cada una responde una pregunta distinta.",
      );
    }
    mismatch.onchange = clear;
    el("[data-sk8-reset]").onclick = () => {
      mismatch.checked = false;
      clear();
    };
    sources.forEach(
      (button, i) =>
        (button.onclick = () => {
          button.dataset.loaded = "";
          button.disabled = true;
          button.querySelector("b").textContent = [
            "C-17 · $" + num(saved),
            t("2 clauses", "2 cláusulas") +
              (mismatch.checked ? t(" · unsigned", " · sin firma") : "") +
              " · $" +
              num(draft()),
            t("Start ≤ end", "Inicio ≤ fin"),
          ][i];
          note.textContent = [
            t(
              "The skill requires a system amount and record ID. The report can cite both now.",
              "La skill exige el monto del sistema y el ID del registro. Ya se pueden citar ambos.",
            ),
            t(
              "The reader located two clauses. A reviewer still needs the wording and the document version.",
              "El lector localizó dos cláusulas. Aún hay que verificar el texto y la versión del documento.",
            ),
            t(
              "The dates passed an ordering check. This says nothing about the value of the contract.",
              "Las fechas pasaron la prueba de orden. Este resultado no verifica el monto del contrato.",
            ),
          ][i];
          const next = sources.find((b) => !b.disabled) || join;
          next.focus();
        }),
    );
    join.onclick = () => {
      const missing = sources.find((b) => !b.disabled);
      if (missing) {
        note.textContent =
          t("Missing evidence. Open ", "Falta evidencia. Consulta ") +
          missing.querySelector("span").textContent +
          ".";
        missing.focus({ preventScroll: true });
        return;
      }
      const delta = Math.abs(saved - draft());
      cite.textContent = "$" + num(saved) + " · Contracts MCP · C-17";
      gap.textContent =
        t("Audit difference", "Diferencia detectada") + " $" + num(delta);
      note.textContent = delta
        ? t(
            "Hold the change. The unsigned draft conflicts with C-17. Ask the reviewer to locate the signed version. The difference alone cannot settle the issue.",
            "Detén el cambio. El borrador sin firma contradice a C-17. Pide revisar la versión firmada. La diferencia por sí sola no resuelve el conflicto.",
          )
        : t(
            "The amounts match. Send the draft for review of the clauses and dates before writing back. Try the unsigned version next.",
            "Los montos coinciden. Pide verificar las cláusulas y las fechas antes de actualizar el sistema. Ahora prueba el borrador sin firma.",
          );
      join.disabled = true;
      el("[data-sk8-reset]").focus({ preventScroll: true });
    };
    clear();
    root.hidden = false;
  }
  function agent(root) {
    if (!root) return;
    const el = (s) => root.querySelector(s);
    const people = [...root.querySelectorAll(".sk8-tracker b")].map(
      (x) => x.textContent,
    );
    const act = (name) => el("[data-sk8-act=" + name + "]");
    const lost = el("[data-sk8-lost]");
    const log = el("[data-sk8-log]"),
      note = el("[role=status]");
    let status, closed;
    function inspect(entry) {
      [...log.children].forEach((b) =>
        b.setAttribute("aria-pressed", String(b === entry)),
      );
      const historical = log.lastElementChild !== entry;
      const snapshot = entry.dataset.reason;
      note.textContent = historical
        ? t("Earlier step · ", "Paso anterior · ") + snapshot
        : snapshot;
    }
    function record(label, reason) {
      const entry = document.createElement("button");
      entry.type = "button";
      entry.textContent = log.children.length + 1 + " · " + label;
      entry.dataset.reason = reason;
      entry.onclick = () => inspect(entry);
      log.append(entry);
      inspect(entry);
    }
    function paint(label) {
      root.dataset.status = status;
      root.dataset.closed = String(closed);
      const recipients = people.slice(0, closed ? 3 : 4);
      const list = recipients.join(", ");
      el("[data-sk8-to]").textContent = t("To", "Para") + " · " + list;
      el("[data-sk8-current]").textContent = {
        review: t("Awaiting approval", "Pendiente de aprobación"),
        changed: t("New approval required", "Se requiere otra aprobación"),
        approved: t("Approved once", "Autorizado para un envío"),
        declined: t("Declined", "Rechazado"),
        unknown: t("Send unconfirmed", "Envío sin confirmar"),
        sent: t("Send recorded", "Envío registrado"),
      }[status];
      const calls = Number(["unknown", "sent"].includes(status));
      el("[data-sk8-count]").textContent =
        t("Mail calls", "Solicitudes de envío") + " · " + calls;
      const pending = status === "review" || status === "changed";
      const approved = status === "approved";
      act("approve").hidden = act("decline").hidden = !pending;
      act("close").hidden = closed || !approved;
      act("send").hidden = !approved;
      act("inspect").hidden = status !== "unknown";
      lost.disabled = !pending && !approved;
      const reason = {
        review: t(
          "The agent paused for review. Check all four rows and the exact message. Approval permits a single simulated send.",
          "El agente se detuvo. Revisa las cuatro filas y el mensaje exacto. La autorización permite un solo envío simulado.",
        ),
        approved: t(
          "Approved for " + list + ". No mail call had been made at this step.",
          "Se aprobó el envío a " +
            list +
            ". En este paso aún no se había solicitado el envío.",
        ),
        changed: t(
          "Max’s row closed. The old approval covered four recipients. Review the revised draft for three before any mail call.",
          "Se cerró la fila de Max. La autorización anterior cubría cuatro destinatarios. Revisa el borrador para tres antes de enviar.",
        ),
        declined: t(
          "Stopped. The agent honored the refusal and made zero calls to the mail service.",
          "El agente respetó el rechazo y se detuvo sin hacer llamadas al servicio de correo.",
        ),
        unknown: t(
          "The call timed out. It may have succeeded. Check the service record before considering another attempt.",
          "Se agotó el tiempo de espera. El envío pudo realizarse. Consulta el registro del servicio antes de considerar otro intento.",
        ),
        sent: t(
          "The mail service recorded a send for the approved list. This establishes a send, but delivery and reading remain unverified.",
          "El servicio registró el envío a la lista autorizada. Aún se desconoce si los mensajes se entregaron o se leyeron.",
        ),
      }[status];
      record(label, reason);
    }
    function reset() {
      status = "review";
      closed = false;
      lost.checked = false;
      log.replaceChildren();
      record(
        "Plan",
        t(
          "The agent plans to find open tasks with a due date before May 8. It will draft a reminder only if it finds at least one.",
          "El agente planea buscar tareas abiertas con fecha anterior al 8 de mayo. Solo redactará el recordatorio si encuentra al menos una.",
        ),
      );
      record(
        "tracker.csv",
        t(
          "The harness allows the agent to read this tracker. Reading it grants no permission to send email.",
          "El arnés permite leer este archivo de seguimiento. Cada envío de correo exige una autorización aparte.",
        ),
      );
      record(
        t("4 overdue", "4 vencidos"),
        t(
          "Four open rows were overdue on May 8. The agent recorded the original dates and owners for review.",
          "El 8 de mayo había cuatro filas abiertas y vencidas. El agente registró las fechas originales y los responsables para su revisión.",
        ),
      );
      record(
        t("Draft", "Borrador"),
        t(
          "Based on those four rows, the agent drafted one reminder for Ana, Leo, Luz and Max.",
          "Con esas cuatro filas, el agente redactó un recordatorio para Ana, Leo, Luz y Max.",
        ),
      );
      paint(t("Hold", "Pausa"));
    }
    const events = {
      approve: () => [
        "approved",
        t("Approved", "Autorizado") + " × " + (closed ? 3 : 4),
      ],
      decline: () => ["declined", t("Declined", "Rechazado")],
      close: () => {
        closed = true;
        return [
          "changed",
          t("3 overdue · review again", "3 vencidos · revisar de nuevo"),
        ];
      },
      send: () =>
        lost.checked
          ? ["unknown", t("Timeout", "Sin respuesta")]
          : ["sent", t("Sent · M-17", "Enviado · M-17")],
      inspect: () => ["sent", t("Log · M-17 sent", "Registro · M-17 enviado")],
    };
    for (const [action, transition] of Object.entries(events))
      act(action).onclick = () => {
        if (act(action).hidden) return;
        const [next, label] = transition();
        status = next;
        paint(label);
        const nextButton =
          {
            approved: closed ? "send" : "close",
            changed: "approve",
            unknown: "inspect",
          }[status] || "reset";
        act(nextButton).focus({ preventScroll: true });
      };
    act("reset").onclick = reset;
    reset();
    root.hidden = false;
  }
  function pilot(root) {
    if (!root) return;
    const el = (s) => root.querySelector(s);
    const easier = el("[data-sk8-easier]"),
      reviewer = el("[data-sk8-reviewer]"),
      toggle = el("[data-sk8-after]");
    let after = false;
    function show() {
      root.dataset.after = String(after);
      toggle.textContent = after
        ? t("Show baseline", "Ver línea base")
        : t("Show pilot", "Ver piloto");
      easier.disabled = reviewer.disabled = !after;
      el("[role=status]").textContent = !after
        ? t(
            "The old process took six hours and nine corrections per report. The other two counts track adoption.",
            "El proceso anterior requería seis horas y nueve correcciones por reporte. Las otras dos cifras miden la adopción.",
          )
        : easier.checked && reviewer.checked
          ? t(
              "Four hours and six corrections fewer per report. The reports and reviewer also changed. Clear each assumption to design a fairer comparison.",
              "Cuatro horas y seis correcciones menos por reporte. También cambiaron los reportes y el revisor. Desmarca cada supuesto para diseñar una comparación más justa.",
            )
          : easier.checked
            ? t(
                "The reviewer stayed the same, but shorter reports could account for time savings. Match report length and complexity.",
                "El revisor sigue siendo el mismo, pero los reportes más cortos podrían explicar el ahorro. Compara reportes de longitud y complejidad similares.",
              )
            : reviewer.checked
              ? t(
                  "Comparable reports still need a consistent review standard. Ask both reviewers to score the same sample.",
                  "Incluso con reportes similares se necesitan criterios uniformes. Pide a ambos revisores que califiquen la misma muestra.",
                )
              : t(
                  "These two differences are controlled. To test the skill’s effect, assign comparable reports at random, use one rubric and include all review work. Pause if errors increase.",
                  "Ya controlaste esas dos diferencias. Para medir el efecto de la skill, asigna reportes similares al azar, usa una rúbrica e incluye todo el trabajo de revisión. Haz una pausa si aumentan los errores.",
                );
    }
    toggle.onclick = () => {
      after = !after;
      show();
    };
    easier.onchange = reviewer.onchange = show;
    show();
    root.hidden = false;
  }
  loading(document.querySelector(".sk8-loading"));
  contract(document.querySelector(".sk8-contract"));
  agent(document.querySelector(".sk8-agent"));
  pilot(document.querySelector(".sk8-pilot"));
})();
