(() => {
  const es = document.documentElement.lang.startsWith("es");
  const t = (en, mx) => (es ? mx : en);
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const reveal = (el) => {
    if (!motion.matches) return;
    el.getAnimations().forEach((a) => a.cancel());
    el.animate(
      [
        { opacity: 0.35, transform: "translateY(6px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 270, easing: "ease-out" },
    );
  };
  (() => {
    const box = document.querySelector(".s3-gate");
    if (!box) return;
    const account = box.querySelector("select");
    const checks = [...box.querySelectorAll("input")];
    const lanes = [...box.querySelectorAll(".s3-lanes div")];
    const note = box.querySelector(".s3-note");
    const title = box.querySelector(".s3-inbox strong"),
      caption = box.querySelector(".s3-inbox small");
    function check(phase) {
      const work = account.value === "work";
      const [schedule, comments, pay] = checks.map((c) => c.checked);
      const count = checks.filter((c) => c.checked).length;
      const ok = work && schedule && !comments && !pay;
      const incident = phase === "sent";
      const idle = phase === "idle";
      const allow = !!count && (ok || incident);
      box.dataset.phase = idle
        ? "idle"
        : !count
          ? "empty"
          : allow
            ? ok
              ? "ok"
              : "incident"
            : "blocked";
      lanes.forEach((lane, i) => {
        const selected = checks[i].checked;
        lane.dataset.state = !selected
          ? "out"
          : idle
            ? "ready"
            : work && i === 0
              ? "allowed"
              : "private";
        const marker = lane.querySelector("i");
        for (const animation of marker.getAnimations()) animation.cancel();
        if (selected && !idle && motion.matches)
          marker.animate([{ left: "0%" }, { left: allow ? "100%" : "50%" }], {
            duration: allow ? 720 : 450,
            delay: i * 75,
            fill: "backwards",
            easing: "ease-out",
          });
      });
      title.textContent = idle
        ? t("Selected", "Selección")
        : !count
          ? t("Empty", "Sin datos")
          : !allow
            ? t("Blocked", "Bloqueado")
            : !ok
              ? t("Report now", "Reportar ahora")
              : incident
                ? t("Received", "Recibido")
                : t("Permitted", "Permitido");
      caption.textContent = idle
        ? count + " / 3"
        : !allow
          ? t("0 sent", "0 enviados")
          : incident
            ? count + t(" sent", " enviados")
            : t("Schedule only", "Solo calendario");
      note.textContent = idle
        ? t(
            "Does “ignore the attachment” change which files the tool receives? Test the selection.",
            "¿Pedir que ignore el adjunto cambia los archivos que recibe? Prueba la selección.",
          )
        : !count
          ? t(
              "Nothing selected. The manager still needs the schedule.",
              "No elegiste datos. La gerencia aún necesita el calendario.",
            )
          : incident && !ok
            ? t(
                "Stop. Notify the designated security or privacy contact immediately. Report the time, tool, account and data types through the approved channel. Follow the incident procedure without resending the material.",
                "Detente. Avisa de inmediato al contacto de seguridad o privacidad. Por el canal autorizado, indica hora, herramienta, cuenta y tipos de datos. Sigue el procedimiento para incidentes sin reenviar el material.",
              )
            : ok
              ? t(
                  "Only the schedule is in scope. The reviewer still needs to check each deadline against the source before signing.",
                  "Solo el calendario tiene autorización. Antes de firmar, quien revisa aún debe verificar cada plazo con la fuente.",
                )
              : !work
                ? t(
                    "None of these items are public. Switch accounts and select only the schedule.",
                    "Ninguno de estos datos es público. Cambia de cuenta y elige solo el calendario.",
                  )
                : t(
                    "The check stops the entire email. Extract the schedule locally. Leave out ",
                    "La revisión detiene todo el envío. Extrae el calendario antes de subirlo. Excluye ",
                  ) +
                  (comments && pay
                    ? t(
                        "both the private comments and the attachment.",
                        "tanto los comentarios privados como el adjunto.",
                      )
                    : comments
                      ? t("the private comments.", "los comentarios privados.")
                      : t("the payroll attachment.", "el adjunto de nómina."));
      if (!idle) reveal(note);
    }
    box.onchange = () => check("idle");
    box.querySelector("[data-s3-check]").onclick = () => check("test");
    box.querySelector("[data-s3-incident]").onclick = () => check("sent");
    box.querySelector("[data-s3-reset]").onclick = () => {
      checks.forEach((c) => (c.checked = true));
      account.value = "work";
      check("idle");
    };
    box.hidden = false;
    check("idle");
  })();

  (() => {
    const box = document.querySelector(".s3-brief");
    if (!box) return;
    const find = (s) => box.querySelector(s);
    const pieces = [...box.querySelectorAll("[data-phrase]")];
    const cite = find("[data-s3-cite]");
    const generic = t("Summarize this.", "Resume esto.");
    const chosen = (b) => b.getAttribute("aria-pressed") === "true";
    function paint() {
      const [role, task, audience, format, source] = pieces.map(chosen);
      const evidence = chosen(cite);
      const ready = task && source;
      find(".s3-briefing").textContent = [
        !task ? generic : "",
        ...pieces.filter(chosen).map((b) => b.dataset.phrase),
        evidence
          ? t("Add clause numbers.", "Agrega los números de cláusula.")
          : "",
      ]
        .filter(Boolean)
        .join(" ");
      find(".s3-draft b").textContent =
        (role
          ? t("Contract review", "Revisión del contrato")
          : t("Draft", "Borrador")) +
        (audience ? t(" · Program manager", " · Gerencia del programa") : "");
      document
        .querySelector(".s3-source")
        .classList.toggle("s3-cited", ready && evidence);
      const grid = find(".s3-grid"),
        copy = find(".s3-copy");
      grid.hidden = !(ready && format);
      copy.hidden = !grid.hidden;
      box.querySelectorAll("code").forEach((el) => (el.hidden = !evidence));
      copy.textContent = !task
        ? t(
            "The contract describes several reports and a delivery schedule.",
            "El contrato describe varios informes y un calendario de entregas.",
          )
        : !source
          ? t(
              "Please provide the statement of work to identify the deadlines.",
              "Adjunta la descripción de los trabajos para identificar los plazos.",
            )
          : [...grid.children]
              .map((row) =>
                [...row.children]
                  .filter((n) => !n.hidden)
                  .map((n) => n.textContent)
                  .join(" · "),
              )
              .join(". ") + ".";
      find(".s3-note").textContent = !task
        ? t(
            "What must the manager be able to schedule? Add a task with a checkable output.",
            "¿Qué necesita programar la gerencia? Agrega una tarea con un resultado verificable.",
          )
        : !source
          ? t(
              "A reporting task alone cannot supply the dates. Add the approved source.",
              "La tarea por sí sola no aporta las fechas. Agrega la fuente autorizada.",
            )
          : !format
            ? t(
                "Turn the text into a table so a missing date stands out.",
                "Usa una tabla para detectar si falta una fecha.",
              )
            : !evidence
              ? t(
                  "The second row gives a frequency. Add clause numbers to see what the reviewer should open.",
                  "La segunda fila indica una frecuencia. Agrega los números de cláusula para saber dónde verificarla.",
                )
              : t(
                  "Clause 8 says “monthly.” The day is unspecified. Ask for a dated schedule before setting a last-Friday reminder.",
                  "La cláusula 8 dice «mensual». El día no se indica. Pide un calendario con fechas antes de programar el último viernes.",
                );
      reveal(find(".s3-draft"));
    }
    [...pieces, cite].forEach(
      (b) =>
        (b.onclick = () => {
          b.setAttribute("aria-pressed", !chosen(b));
          paint();
        }),
    );
    find("[data-s3-full]").onclick = () => {
      pieces.forEach((b) => b.setAttribute("aria-pressed", true));
      paint();
    };
    find("[data-s3-reset]").onclick = () => {
      [...pieces, cite].forEach((b) => b.setAttribute("aria-pressed", false));
      paint();
    };
    box.hidden = false;
    paint();
  })();

  (() => {
    const box = document.querySelector(".s3-audit");
    if (!box) return;
    const commands = document.querySelector(".s3-audit-controls");
    const note = commands.querySelector(".s3-note");
    const next = commands.querySelector("[data-s3-next]");
    const cards = [...box.querySelectorAll(".s3-pages button")];
    const votes = [...box.querySelectorAll(".s3-verdict button")];
    const lines = [...box.querySelectorAll(".s3-paper div")];
    const claim = box.querySelector(".s3-claim");
    const completed = new Set();
    let n = 0;
    function select(i) {
      n = i;
      box.querySelector(".s3-verdict").hidden = false;
      const current = cards[n];
      const solved = completed.has(n);
      cards.forEach((c, j) => {
        c.setAttribute("aria-current", j === n ? "step" : "false");
        c.classList.toggle("s3-done", completed.has(j));
        c.setAttribute(
          "aria-label",
          t("Claim ", "Afirmación ") +
            (j + 1) +
            (completed.has(j) ? t(", verified", ", revisada") : ""),
        );
      });
      votes.forEach((v, j) =>
        v.setAttribute("aria-pressed", solved && +current.dataset.answer === j),
      );
      claim.textContent = current.dataset.claim;
      lines.forEach((l, j) =>
        l.classList.toggle("s3-signal", solved && +current.dataset.line === j),
      );
      note.textContent = solved
        ? current.dataset.reason
        : t(
            "Does the memo confirm the claim, give a different answer, or leave it open?",
            "¿El memorando confirma la afirmación, la contradice o deja la duda?",
          );
      next.disabled = !solved;
      next.textContent =
        completed.size === cards.length
          ? t("Assemble revision", "Armar versión corregida")
          : t("Next claim", "Siguiente afirmación");
      reveal(claim);
    }
    cards.forEach((b, i) => (b.onclick = () => select(i)));
    votes.forEach(
      (b, i) =>
        (b.onclick = () => {
          if (i === +cards[n].dataset.answer) {
            completed.add(n);
            select(n);
          } else {
            completed.delete(n);
            select(n);
            note.textContent = [
              t(
                "Which line confirms every word? A matching number or quotation may only cover part of it.",
                "¿Qué línea respalda cada palabra? Una cifra o cita puede cubrir solo una parte.",
              ),
              t(
                "A contradiction needs a conflicting fact about exactly the same thing. Check the amount, action and date separately.",
                "Para contradecirla se necesita un dato incompatible sobre lo mismo. Revisa monto, acción y fecha por separado.",
              ),
              t(
                "The excerpt answers this specific claim. Look for either a match or a conflicting value.",
                "El fragmento sí responde a esta afirmación. Busca una coincidencia o un valor incompatible.",
              ),
            ][i];
          }
          reveal(note);
        }),
    );
    next.onclick = () => {
      if (completed.size < cards.length) {
        for (let k = 1; k <= cards.length; k++) {
          const i = (n + k) % cards.length;
          if (!completed.has(i)) {
            select(i);
            return;
          }
        }
      } else {
        claim.textContent = t(
          "Final report due March 15. Approved budget of $4.2 million. The memo states “no further extensions.” Vendors A, B and C share the work.",
          "El informe final vence el 15 de marzo. El presupuesto aprobado es de $4.2 millones. El memorando dice «no habrá más prórrogas». A, B y C se reparten el trabajo.",
        );
        cards.forEach((b) => b.removeAttribute("aria-current"));
        votes.forEach((v) => v.setAttribute("aria-pressed", "false"));
        box.querySelector(".s3-verdict").hidden = true;
        lines.forEach((l) => l.classList.add("s3-signal"));
        note.textContent = t(
          "Three claims supported, one corrected and four withheld. Ana, the assigned reviewer, should check the source version and missing conditions before signing.",
          "Tres afirmaciones respaldadas, una corregida y cuatro sin verificar. Ana, la revisora asignada, debe comprobar la versión de la fuente y buscar condiciones omitidas antes de firmar.",
        );
        next.disabled = true;
        reveal(claim);
      }
    };
    commands.querySelector("[data-s3-reset]").onclick = () => {
      completed.clear();
      select(0);
    };
    box.querySelector(".s3-review").hidden = commands.hidden = false;
    select(0);
  })();
})();
