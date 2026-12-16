// Reproduce the teaching server's two fixtures locally. No real tickets or network calls.
(() => {
  const t = (en, mx) =>
    document.documentElement.lang.startsWith("es") ? mx : en;
  function wire(root) {
    if (!root) return;
    const el = (s) => root.querySelector(s);
    const ticket = el("[data-ma-ticket]"),
      request = el("[data-ma-request]"),
      reply = el("[data-ma-reply]"),
      priority = el("[data-ma-priority]"),
      note = el("[role=status]");
    const ops = [...root.querySelectorAll("[data-ma-op]")];
    const tickets = { "TCK-1001": "high", "TCK-1002": "low" };
    let operation = 0;
    function select() {
      const id = ticket.value;
      root.removeAttribute("data-sent");
      ops.forEach((b, i) => b.setAttribute("aria-pressed", i === operation));
      request.textContent = [
        "prompts/get · triage_ticket · " + id,
        "tools/list",
        "resources/read · tickets://" + id,
        "tools/call · get_ticket · " + id,
      ][operation];
      reply.textContent = t("Awaiting request", "En espera de la solicitud");
      priority.textContent = "—";
      note.textContent = [
        t(
          "The user chose a template. Does asking for a triage plan read the record?",
          "La persona eligió una plantilla. ¿Pedir un plan de clasificación consulta el registro?",
        ),
        t(
          "The client requests the tool definitions. Does the list contain ticket data?",
          "El cliente solicita las definiciones. ¿La lista contiene datos del ticket?",
        ),
        t(
          "The app requests a document by its address. Check what the server returns.",
          "La aplicación pide un documento por su dirección. Examina la respuesta del servidor.",
        ),
        t(
          "The host sends a proposed lookup. Which fields come back?",
          "La aplicación envía la consulta propuesta. ¿Qué campos recibe?",
        ),
      ][operation];
    }
    ops.forEach(
      (b, i) =>
        (b.onclick = () => {
          operation = i;
          select();
        }),
    );
    ticket.onchange = select;
    el("[data-ma-send]").onclick = () => {
      const id = ticket.value;
      const priorityValue = tickets[id];
      const hasData = operation >= 2 && priorityValue;
      const value = id + " · status = open · priority = " + priorityValue;
      reply.textContent = [
        "Use get_ticket to read " + id + ". …",
        "get_ticket  ·  close_ticket",
        hasData ? "JSON · " + value : "JSON-RPC · -32602",
        hasData
          ? "structuredContent · " + value
          : "isError = true · No ticket " + id,
      ][operation];
      priority.textContent = hasData ? priorityValue : "—";
      note.textContent = [
        t(
          "The prompt asks for a lookup. The client still needs to request the ticket. Try the tool list next.",
          "La plantilla pide hacer una consulta. El cliente aún debe solicitar el ticket. Prueba ahora la lista de herramientas.",
        ),
        t(
          "These are operation names. Choose Resource or Tool to obtain the actual record.",
          "Son nombres de operaciones. Elige Recurso o Herramienta para obtener el registro.",
        ),
        hasData
          ? t(
              "The app can attach this JSON as context. The resource supplied the priority without calling get_ticket.",
              "La aplicación puede adjuntar este JSON como contexto. El recurso proporcionó la prioridad sin llamar a get_ticket.",
            )
          : t(
              "The resource is missing. Compare the JSON-RPC error with the result from get_ticket for the same ID.",
              "Falta el recurso. Compara el error de JSON-RPC con el resultado de get_ticket para el mismo ID.",
            ),
        hasData
          ? t(
              "The result contains a priority field. Compare the same ID through the resource, then look up TCK-9999.",
              "El resultado incluye un campo de prioridad. Consulta el mismo ID como recurso y luego prueba TCK-9999.",
            )
          : t(
              "Four digits pass validation. The handler reports a missing ticket, so there is no priority to quote.",
              "Los cuatro dígitos cumplen el formato. La función informa que falta el registro. No hay prioridad que citar.",
            ),
      ][operation];
      root.removeAttribute("data-sent");
      void root.offsetWidth;
      root.setAttribute("data-sent", "");
    };
    select();
    root.hidden = false;
  }
  function close(root) {
    if (!root) return;
    const el = (s) => root.querySelector(s);
    const id = el("[data-ma-id]"),
      input = el("[data-ma-note]"),
      handler = el("[data-ma-handler]"),
      log = el("[data-ma-log]"),
      box = el("[data-ma-box]"),
      form = el(".mca-form"),
      note = el("[role=status]"),
      call = el("[data-ma-call]");
    const cells = [...root.querySelectorAll(".mca-stages li")];
    const length = () => [...input.value].length;
    function state(completed, stop = -1) {
      cells.forEach(
        (cell, index) =>
          (cell.dataset.status =
            index === stop ? "stop" : index < completed ? "ok" : "pending"),
      );
    }
    function line(request, response) {
      const row = document.createElement("div");
      for (const value of ["→ " + request, "← " + response]) {
        const entry = document.createElement("code");
        entry.textContent = value;
        row.append(entry);
      }
      log.append(row);
    }
    function evidence(forms, status = "—", resource = status) {
      el("[data-ma-forms]").textContent = forms;
      el(".mca-reads").dataset.read =
        status === "—" ? "idle" : status === resource ? "ok" : "missing";
      el("[data-ma-read-id]").textContent = id.value;
      el("[data-ma-saved]").textContent = status;
      el("[data-ma-resource]").textContent = resource;
    }
    // Both rounds keep the original arguments. Only the request ID and response change.
    function request(number) {
      const chars = [...input.value];
      const resolution =
        chars.length > 50 ? chars.slice(0, 49).join("") + "…" : input.value;
      return (
        number +
        " · close_ticket(" +
        id.value +
        ", " +
        JSON.stringify(resolution) +
        ")"
      );
    }
    function ready() {
      state(0);
      form.hidden = true;
      call.disabled = false;
      box.checked = false;
      evidence(0);
      log.replaceChildren();
      el("[data-ma-length]").textContent =
        length() + t(" characters", " caracteres");
      note.textContent = t(
        "Which inputs will reach a confirmation form? Try a four-character note or a different ticket ID.",
        "¿Qué datos permiten llegar al formulario? Prueba una nota de cuatro caracteres u otro ID.",
      );
    }
    input.oninput = id.onchange = handler.onchange = ready;
    el("[data-ma-reset]").onclick = () => {
      input.value = input.defaultValue;
      id.selectedIndex = handler.selectedIndex = 0;
      ready();
    };
    call.onclick = () => {
      ready();
      const first = request(41);
      if (!/^TCK-\d{4}$/.test(id.value) || length() < 5 || length() > 500) {
        state(0, 0);
        line(first, t("Invalid arguments", "Argumentos inválidos"));
        note.textContent = t(
          "Check both arguments. The ID needs four digits after TCK- and the resolution needs 5–500 characters. The request stopped before the handler.",
          "Revisa ambos argumentos. El ID requiere cuatro dígitos después de TCK- y la resolución debe tener de 5 a 500 caracteres. La solicitud se detuvo antes de ejecutar la función.",
        );
      } else if (id.value === "TCK-9999") {
        state(1, 1);
        line(first, "No ticket TCK-9999");
        evidence(0, t("No ticket", "Sin ticket"), "-32602");
        note.textContent = t(
          "The ID passes validation. The server stops before confirmation. The lookup reports a missing ticket and the resource read returns JSON-RPC error -32602.",
          "El ID es válido. El servidor se detiene antes de pedir confirmación. La consulta indica que falta el ticket y la lectura del recurso devuelve el error -32602 de JSON-RPC.",
        );
      } else if (handler.value === "unattended") {
        state(2, 2);
        line(first, "JSON-RPC · -32021 · elicitation.form");
        evidence(0, "open");
        note.textContent = t(
          "This client cannot display the form. Nobody declined. The server stopped before asking, and both reads still show open. Select Read decision first to try with a form.",
          "El cliente no puede mostrar el formulario. Nadie rechazó la solicitud. El servidor se detuvo antes de preguntar y ambas lecturas indican open. Elige Leer primero la decisión para probar con el formulario.",
        );
      } else {
        state(3);
        line(first, "input_required · confirm");
        el("[data-ma-proposal]").textContent = input.value;
        evidence(1, "open");
        form.hidden = false;
        call.disabled = true;
        note.textContent = t(
          "The ticket is still open. Submit an unchecked form to test whether submitting alone grants permission.",
          "El ticket sigue abierto. Envía el formulario sin marcar la casilla para probar si basta con enviarlo.",
        );
        box.focus({ preventScroll: true });
        form.scrollIntoView({ block: "nearest", behavior: "instant" });
      }
      if (form.hidden) note.focus();
    };
    for (const button of root.querySelectorAll("[data-ma-replytype]"))
      button.onclick = () => {
        const action = button.dataset.maReplytype;
        const loop = handler.value === "bug" && action !== "accept";
        const closed = action === "accept" && box.checked;
        const reply =
          action + (action === "accept" ? " · confirm=" + box.checked : "");
        line(
          request(42) + " · inputResponses · " + reply,
          loop
            ? "input_required · confirm"
            : closed
              ? "TCK-1002 closed"
              : "TCK-1002 NOT closed",
        );
        state(4, loop ? 3 : -1);
        evidence(loop ? 2 : 1, closed ? "closed" : "open");
        form.hidden = true;
        call.disabled = false;
        note.textContent = loop
          ? t(
              "Stopped at the second form. The decline or cancellation arrived, but acceptedContent treats it like a missing reply. Read the decision first and repeat this test.",
              "La prueba se detuvo en el segundo formulario. Llegó el rechazo o la cancelación, pero acceptedContent lo trata como una respuesta ausente. Lee primero la decisión y repite la prueba.",
            )
          : closed
            ? t(
                "The accepted form contained confirm=true. Both reads show closed. The lab logs the ticket ID and status and omits the resolution.",
                "El formulario aceptado incluía confirm=true. Ambas consultas indican el cierre. La bitácora incluye el ID y el estado del ticket y omite la solución.",
              )
            : action === "accept"
              ? t(
                  "The submitted form contained confirm=false. Both reads still show open.",
                  "El formulario enviado incluía confirm=false. Ambas consultas muestran que el ticket sigue abierto.",
                )
              : t(
                  "The server honored the decision once. The retry used a new ID and both reads still show open. Change the handler to reproduce the loop.",
                  "El servidor respetó la decisión una sola vez. La segunda llamada usó otro ID. Ambas consultas indican que sigue abierto. Cambia la función para reproducir el ciclo.",
                );
        note.focus();
      };
    ready();
    root.hidden = false;
  }
  function audit(root) {
    if (!root) return;
    const el = (s) => root.querySelector(s);
    const meta = el("[data-ma-meta]"),
      data = el("[data-ma-data]"),
      note = el("[role=status]");
    const rows = [...root.querySelectorAll("[data-ma-row]")];
    function render(run = false) {
      let failures = 0;
      rows.forEach((row, i) => {
        const [baseline, candidate] = row.querySelectorAll("code");
        candidate.textContent =
          i === 1 && meta.checked
            ? "Read one ticket by ID."
            : i === 2 && data.checked
              ? "Printer on 3rd floor offline"
              : baseline.textContent;
        const pass = baseline.textContent === candidate.textContent;
        if (!pass) failures++;
        row.dataset.status = run ? (pass ? "ok" : "stop") : "pending";
        row.querySelector("small").textContent = run
          ? pass
            ? t("Match", "Coincide")
            : t("Changed", "Cambio")
          : "";
      });
      note.textContent = !run
        ? t(
            "Would checking the two names alone catch this build’s changes?",
            "¿Basta con verificar los dos nombres para detectar los cambios?",
          )
        : !failures
          ? t(
              "All three checks match. They cover this definition and this lookup. A refusal still requires its own state test.",
              "Las tres pruebas coinciden. Cubren esta definición y esta consulta. Un rechazo aún requiere su propia prueba de estado.",
            )
          : [
              meta.checked
                ? t(
                    "Review the changed definition even if the new wording looks harmless.",
                    "Revisa la definición modificada aunque el cambio parezca inocuo.",
                  )
                : "",
              data.checked
                ? t(
                    "The lookup test found the wrong title. A snapshot of the definitions alone would miss it.",
                    "La consulta devolvió un título equivocado. Una copia de las definiciones por sí sola no revelaría el error.",
                  )
                : "",
            ]
              .join(" ")
              .trim();
    }
    meta.onchange = data.onchange = () => render();
    el("[data-ma-run]").onclick = () => render(true);
    el("[data-ma-restore]").onclick = () => {
      meta.checked = data.checked = false;
      render();
    };
    render();
    root.hidden = false;
  }
  wire(document.querySelector(".mca-wire"));
  close(document.querySelector(".mca-test"));
  audit(document.querySelector(".mca-audit"));
})();
