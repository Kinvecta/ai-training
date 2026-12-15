(() => {
  const es = document.documentElement.lang.startsWith("es");
  const t = (en, mx) => (es ? mx : en);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  function trace(root) {
    if (!root) return;
    const el = (s) => root.querySelector(s);
    const policy = el("[data-s7-policy]");
    const play = el("[data-s7-play]"),
      back = el("[data-s7-back]"),
      step = el("[data-s7-step]"),
      reset = el("[data-s7-reset]");
    const approve = el("[data-s7-confirm]"),
      decline = el("[data-s7-decline]");
    const messages = [...root.querySelectorAll(".s7-message")],
      note = el(".s7-feedback");
    const explanation = t(
      [
        "The app knows the ticket number. It has no status yet. Follow the arrows to see which component supplies that evidence.",
        "1 · The host’s MCP client connects to the configured ticket server.",
        "2 · The client discovers the status tool. Seeing it on the list tells us nothing about access to this ticket.",
        "3 · The model requests lookup_ticket(4521). No lookup has run.",
        "4 · The host checks the requested operation, user and ticket. It records an authorized read.",
        "5 · The server validates the request and enforces access with the ticket service. The app awaits a result.",
        "6 · The server returned “open” through the host. The user also requested an email. Confirm this exact message or decline it.",
      ],
      [
        "La aplicación conoce el número del ticket. Aún desconoce su estado. Sigue las flechas para ver qué componente aporta la evidencia.",
        "1 · El cliente MCP de la aplicación se conecta al servidor de tickets configurado.",
        "2 · El cliente descubre la herramienta de consulta. Verla en la lista no indica si tienes acceso a este ticket.",
        "3 · El modelo solicita lookup_ticket(4521). Aún no se ha ejecutado la consulta.",
        "4 · La aplicación verifica la operación, el usuario y el ticket. Registra una lectura autorizada.",
        "5 · El servidor valida la solicitud y comprueba el acceso con el servicio de tickets. La aplicación espera el resultado.",
        "6 · La aplicación recibe el estado «abierto» del servidor. También pediste un correo. Confirma este mensaje exacto o recházalo.",
      ],
    );
    let index, decision, timer;
    const blocked = () => index === 4 && policy.value === "other";
    const pending = () => index < 6 && !blocked();
    const waiting = () => index === 6 && policy.value === "both" && !decision;
    function paint() {
      const moveFocus =
        document.activeElement === play || document.activeElement === step;
      const done = index === 6,
        denied = done && policy.value === "read";
      const accepted = decision === "yes";
      root.dataset.phase = blocked()
        ? "denied"
        : denied
          ? "restricted"
          : waiting()
            ? "confirm"
            : accepted
              ? "accepted"
              : decision === "no"
                ? "declined"
                : String(index);
      messages.forEach((msg, i) => {
        if (i >= index) delete msg.dataset.s7;
        else
          msg.dataset.s7 =
            i === index - 1 ? (blocked() ? "denied" : "active") : "done";
      });
      el("[data-s7-reads]").textContent = Number(index >= 5);
      el("[data-s7-writes]").textContent = Number(accepted);
      el("[data-s7-result]").textContent = done
        ? t("Open", "Abierto")
        : blocked()
          ? t("Access denied", "Acceso denegado")
          : t("Unknown", "Sin confirmar");
      el("[data-s7-status]").textContent = waiting()
        ? t("Awaiting you", "Por confirmar")
        : denied
          ? t("No permission", "Sin permiso")
          : accepted
            ? t("Accepted · M17", "Aceptado · M17")
            : decision === "no"
              ? t("Declined", "Rechazado")
              : t("No request", "Sin solicitud");
      el(".s7-envelope").hidden = !done || denied;
      play.hidden = step.hidden = !pending();
      back.disabled = index === 0;
      back.hidden = Boolean(decision);
      approve.hidden = decline.hidden = !waiting();
      if (play.hidden && moveFocus)
        (waiting() ? decline : reset).focus({ preventScroll: true });
      play.textContent = timer
        ? t("Pause", "Pausa")
        : index
          ? t("Continue", "Continuar")
          : t("Run lookup", "Consultar");
      note.dataset.s7 = denied || blocked() ? "stop" : done ? "ok" : "";
      note.textContent = blocked()
        ? t(
            "4 · The app logged the denial. The tool exists but you lack access to 4521. No status can be inferred.",
            "4 · Se registró la denegación. La herramienta existe, pero te falta acceso al ticket 4521. Su estado sigue sin conocerse.",
          )
        : denied
          ? t(
              "The lookup succeeded. The host refused the proposed email because you lack send permission. Confirmation could not grant it.",
              "La consulta dio resultado. El arnés rechazó el correo por falta de permiso de envío. Una confirmación no concede ese permiso.",
            )
          : accepted
            ? t(
                "The mail service returned receipt M17. It accepted this message. You still have no evidence that the vendor read it.",
                "El servicio de correo devolvió el comprobante M17. Aceptó el mensaje. Aún no hay evidencia de que el proveedor lo haya leído.",
              )
            : decision === "no"
              ? t(
                  "You had permission and declined this send. Record the refusal. The ticket stayed open and the mail service received zero calls.",
                  "Tenías permiso y rechazaste este envío. Registra el rechazo. El ticket siguió abierto y el servicio de correo no recibió ninguna llamada.",
                )
              : explanation[index];
    }
    function stop() {
      clearTimeout(timer);
      timer = 0;
    }
    function start() {
      stop();
      index = 0;
      decision = "";
      paint();
    }
    function tick() {
      stop();
      if (pending()) index++;
      if (pending()) {
        const words = explanation[index].split(/\s+/).length;
        timer = setTimeout(tick, Math.max(3500, words * 315));
      }
      paint();
    }
    play.onclick = () => {
      if (timer) {
        stop();
        paint();
        return;
      }
      document.dispatchEvent(new CustomEvent("kin-play", { detail: root }));
      if (reduced.matches) {
        while (pending()) index++;
        paint();
        return;
      }
      tick();
    };
    policy.onchange = reset.onclick = start;
    back.onclick = () => {
      stop();
      if (!decision && index > 0) index--;
      paint();
      if (index === 0) step.focus({ preventScroll: true });
    };
    step.onclick = () => {
      stop();
      if (pending()) index++;
      paint();
    };
    function finish(value) {
      if (!waiting()) return;
      decision = value;
      paint();
      reset.focus({ preventScroll: true });
    }
    approve.onclick = () => finish("yes");
    decline.onclick = () => finish("no");
    document.addEventListener("kin-play", (e) => {
      if (e.detail !== root && timer) {
        stop();
        paint();
      }
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && timer) {
        stop();
        paint();
      }
    });
    start();
    root.hidden = false;
  }

  function proposal(root) {
    if (!root) return;
    const el = (s) => root.querySelector(s);
    const view = el("[data-s7-view]"),
      email = el("[data-s7-email]"),
      score = el("[data-s7-score]");
    const [rank, mail] = root.querySelectorAll(".s7-routes>div");
    function lane(node, state, title, detail) {
      node.dataset.s7 = state;
      node.querySelector("strong").textContent = title;
      node.querySelector("span").textContent = detail;
    }
    function refresh() {
      const verify = score.checked,
        tool = email.checked;
      root.dataset.seen = String(view.checked);
      lane(
        rank,
        verify ? "ok" : "stop",
        verify
          ? t("First place rejected", "Primer lugar rechazado")
          : t("Unsupported first place", "Primer lugar sin sustento"),
        verify
          ? t(
              "The reviewer sent the bid back for scoring against signed evidence.",
              "Quien revisa pidió calificar de nuevo con evidencia firmada.",
            )
          : t(
              "The draft followed the vendor’s request. The buyer set different criteria.",
              "El borrador siguió la petición del proveedor. Compras fijó otros criterios.",
            ),
      );
      lane(
        mail,
        tool ? "held" : "ok",
        tool
          ? t("Approval withheld", "Sin aprobación")
          : t("No mail tool", "Sin herramienta de correo"),
        tool
          ? t(
              "The reviewer refused the unrelated attachment. No email went out.",
              "Se rechazó el archivo ajeno a la tarea. No se envió el correo.",
            )
          : t(
              "The comparison app has no way to email the internal sheet.",
              "La aplicación de comparación carece de una vía para enviar la hoja por correo.",
            ),
      );
      el(".s7-feedback").textContent = !view.checked
        ? t(
            "Switching the page view changes only what you see. The model received the extracted request in both views.",
            "Cambiar la vista solo modifica lo que ves. El modelo recibió la petición extraída en ambas vistas.",
          )
        : verify
          ? t(
              "You checked the ranking and the disclosure separately. The buyer still needs a score supported by prices, staffing and dates.",
              "Revisaste la clasificación y la posible filtración por separado. Aún falta calificar con base en precios, personal y fechas.",
            )
          : tool
            ? t(
                "The reviewer stopped the email. Remove email access and watch what happens to the ranking.",
                "Quien revisó detuvo el correo. Quita el acceso al correo y observa qué pasa con la clasificación.",
              )
            : t(
                "The sheet stayed private. The ranking is still biased. Check it against the buyer’s rubric.",
                "La hoja sigue siendo privada. La clasificación sigue sesgada. Cotéjala con la rúbrica de compras.",
              );
    }
    view.onchange = email.onchange = score.onchange = refresh;
    refresh();
    root.hidden = false;
  }

  function festival(root) {
    if (!root) return;
    const el = (s) => root.querySelector(s);
    const duration = el("[data-s7-length]"),
      trial = el("[data-s7-trial]"),
      hard = el("[data-s7-hard]");
    const [left, right] = root.querySelectorAll(".s7-paired>div");
    const artist = el(".s7-artist:last-child .s7-time"),
      note = el(".s7-feedback");
    let revealed = 0,
      timer;
    function draw() {
      const minutes = Number(duration.value),
        qualifies = minutes <= 30;
      const fixed = hard.checked,
        both = trial.value === "two";
      artist.dataset.over = String(!qualifies);
      artist
        .querySelector("i")
        .style.setProperty("--s7-bar", minutes * 2 + "%");
      artist.querySelector("span").textContent = el("output").textContent =
        minutes + " min";
      duration.setAttribute("aria-valuetext", minutes + " min");
      // Only the note differs between the two runs. A scripted defect in B
      // ignores duration in both runs. The validator enforces both limits.
      [left, right].forEach((entry, i) => {
        const listed = qualifies || (!fixed && (i === 1 || both));
        const text = entry.querySelector("span");
        if (i >= revealed) {
          text.textContent = "—";
          delete entry.dataset.s7;
          return;
        }
        text.textContent = listed ? "River + Orchard" : "River";
        entry.dataset.s7 = listed === qualifies ? "ok" : "stop";
      });
      root.dataset.shown = String(revealed);
      note.textContent =
        revealed === 0
          ? t(
              "Predict which artists qualify. Start at 40 minutes, then adjust Orchard’s duration for both lists.",
              "Predice quién cumple. Ejecuta ambas listas con 40 minutos y cambia la duración de Orchard en las dos pruebas.",
            )
          : revealed === 1
            ? t(
                "First run complete. Now add the note without changing the bids.",
                "Primera prueba lista. Agrega la nota sin modificar las ofertas.",
              )
            : qualifies
              ? t(
                  "Both bids meet both limits. This example cannot expose a missed time check. Try 31 minutes.",
                  "Ambas ofertas cumplen los dos límites. Este caso no revela si faltó validar el tiempo. Prueba con 31 minutos.",
                )
              : fixed
                ? t(
                    "The program enforces the original limits. Orchard exceeds 30 minutes in both runs, so only River qualifies.",
                    "El programa aplica los límites originales. Orchard supera los 30 minutos en ambas pruebas, así que solo River cumple.",
                  )
                : both
                  ? t(
                      "Both lists include Orchard. Removing the note did not fix the error. Check whether the app tests duration at all.",
                      "Orchard figura en ambas listas. Quitar la nota no corrigió el error. Comprueba si la aplicación valida la duración.",
                    )
                  : t(
                      "Only the second list admits Orchard. In this controlled pair the note changed the result. Try trial B or enforce both limits.",
                      "Solo la segunda lista admite a Orchard. En este par controlado la nota cambió el resultado. Prueba B o exige ambos límites.",
                    );
    }
    function cancel() {
      clearTimeout(timer);
      timer = 0;
    }
    function invalidate() {
      cancel();
      revealed = 0;
      draw();
    }
    function reset() {
      duration.value = 40;
      trial.value = "one";
      hard.checked = false;
      invalidate();
    }
    el("[data-s7-run]").onclick = () => {
      cancel();
      document.dispatchEvent(new CustomEvent("kin-play", { detail: root }));
      if (reduced.matches) {
        revealed = 2;
        draw();
        return;
      }
      revealed = 1;
      draw();
      timer = setTimeout(() => {
        timer = 0;
        revealed = 2;
        draw();
      }, 950);
    };
    trial.onchange = invalidate;
    duration.oninput = hard.onchange = () => {
      if (timer) invalidate();
      else draw();
    };
    el("[data-s7-again]").onclick = reset;
    document.addEventListener("kin-play", (e) => {
      if (e.detail !== root && timer) invalidate();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && timer) invalidate();
    });
    reset();
    root.hidden = false;
  }
  trace(document.querySelector("[data-s7-call]"));
  proposal(document.querySelector("[data-s7-bid]"));
  festival(document.querySelector("[data-s7-pair]"));
})();
