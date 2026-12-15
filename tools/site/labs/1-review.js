(() => {
  const es = document.documentElement.lang.startsWith("es");
  const t = (en, mx) => (es ? mx : en);
  for (const lab of document.querySelectorAll(".s1r-lab")) {
    const part = (name) => lab.querySelector("[data-s1r-" + name + "]");
    const access = part("access");
    const skill = part("skill");
    const input = part("score");
    const original = lab.querySelector(".s1r-original");
    const mask = lab.querySelector(".s1r-mask");
    const note = lab.querySelector(".s1r-note");
    const scan = Number(part("original").textContent);
    const extracted = Number(part("current").textContent);
    const prior = Number(part("prior").textContent);
    const label = part("label").textContent;
    const readLabel = part("read").textContent;

    function citation() {
      const retrieved = !original.hidden;
      lab.querySelector(".s1r-cite").textContent = !skill.checked
        ? t(
            "Skill off · The draft omits the source.",
            "Sin skill · El borrador omite la fuente.",
          )
        : retrieved
          ? t(
              "Draft cites Proposal A, p. 6.",
              "El borrador cita la propuesta A, p. 6.",
            )
          : t(
              "Citation required · Source missing",
              "Cita obligatoria · Falta la fuente",
            );
    }

    const vendor = part("vendor");
    const sourceTest = lab.querySelector(".s1r-source-test");
    vendor.onchange = () =>
      render(
        "corrected",
        vendor.value === "A"
          ? t(
              "Both pages cover vendor A in consecutive quarters. The verified gain is 1.2 points.",
              "Ambas páginas corresponden al proveedor A en trimestres consecutivos. El aumento verificado es de 1.2 puntos.",
            )
          : t(
              "Only 8.6 is supported for vendor A. Its change is unknown. Test retrieval with both vendors in the index and require the returned record to match A and the previous quarter.",
              "Solo el 8.6 corresponde al proveedor A. Se desconoce el cambio. Prueba la búsqueda con ambos proveedores en el índice y exige que el registro corresponda a A y al trimestre anterior.",
            ),
      );
    function render(state, message) {
      const verified = state === "corrected";
      const open = state === "open" || verified;
      lab.dataset.state = state;
      sourceTest.hidden = !verified;
      if (!verified) vendor.value = "A";
      const mismatch = vendor.value === "B";
      lab.toggleAttribute("data-mismatch", mismatch);
      original.hidden = !open;
      mask.hidden = open;
      mask.querySelector("span").textContent =
        state === "denied"
          ? t("Access denied · 0 reads", "Acceso denegado · 0 lecturas")
          : t("Source not loaded", "Fuente sin consultar");
      part("read").textContent = open
        ? t("Page 6 retrieved", "Página 6 recibida")
        : readLabel;
      part("read").disabled = open;
      input.disabled = part("apply").disabled = state !== "open";
      input.removeAttribute("aria-invalid");
      if (!verified) input.value = "";
      const score = verified ? scan : extracted;
      const change = score - prior;
      part("label").textContent = verified
        ? t("Verified", "Verificado")
        : label;
      part("current").textContent = score.toFixed(1);
      part("change").textContent =
        (change < 0 ? "−" : "+") + Math.abs(change).toFixed(1);
      lab.style.setProperty("--s1r-ratio", change / 1.5);
      part("prior").textContent = mismatch ? "?" : prior.toFixed(1);
      if (mismatch) part("change").textContent = "?";
      citation();
      note.textContent = message;
    }

    function reset() {
      skill.checked = true;
      access.checked = false;
      render(
        "idle",
        t(
          "The draft reports a loss of 0.6 points. Request the original page. Can a citation skill give the reviewer access?",
          "El borrador indica una caída de 0.6 puntos. Solicita la página original. ¿Puede una skill dar permiso de lectura?",
        ),
      );
    }

    access.onchange = () =>
      render(
        "idle",
        access.checked
          ? t(
              "New run with permission. Request page 6 and compare it with the vision model’s reading.",
              "Nueva prueba con permiso. Solicita la página 6 y compárala con la lectura del modelo de visión.",
            )
          : t(
              "New run without permission. Request the same page and check whether the tool runs.",
              "Nueva prueba sin permiso. Solicita la misma página y comprueba si se ejecuta la herramienta.",
            ),
      );

    skill.onchange = () => {
      citation();
      if (lab.dataset.state === "corrected") return;
      note.textContent = t(
        "The skill changes how the draft cites evidence. Access and the calculation stay the same.",
        "La skill cambia cómo se cita la fuente. El permiso y el cálculo siguen iguales.",
      );
    };

    part("read").onclick = (event) => {
      if (!access.checked) {
        render(
          "denied",
          t(
            "The harness blocked the lookup. The score remains unverified. Give the simulated reviewer read access and try again.",
            "El arnés bloqueó la consulta. Falta verificar el puntaje. Activa el permiso de lectura en la simulación y vuelve a intentarlo.",
          ),
        );
        access.focus({ preventScroll: true });
        return;
      }
      render(
        "open",
        t(
          "The tool returned the page. Enter the original score to check whether the draft’s conclusion holds.",
          "La herramienta devolvió la página. Ingresa el puntaje original para comprobar la conclusión del borrador.",
        ),
      );
      // Keep the original page visible on phones until the learner taps the score field.
      if (event.detail === 0) input.focus({ preventScroll: true });
    };

    input.oninput = () => input.removeAttribute("aria-invalid");
    lab.querySelector(".s1r-entry").onsubmit = (event) => {
      event.preventDefault();
      if (lab.dataset.state !== "open") return;
      const raw = input.value.trim().replace(",", ".");
      const score = Number(raw);
      if (!/^\d+(\.\d+)?$/.test(raw) || score !== scan) {
        input.setAttribute("aria-invalid", "true");
        note.textContent =
          score === extracted
            ? t(
                "That repeats the vision model’s reading. Inspect the highlighted row.",
                "Esa es la lectura del modelo de visión. Revisa la fila resaltada.",
              )
            : score === prior
              ? t(
                  "That is last quarter’s score. Check the current quarter.",
                  "Ese es el puntaje anterior. Revisa el trimestre actual.",
                )
              : t(
                  "Use the score out of ten in the highlighted row.",
                  "Usa el puntaje sobre diez de la fila resaltada.",
                );
        input.focus();
        input.select();
        return;
      }
      render(
        "corrected",
        t(
          "The vision model reversed two digits. The subtraction was correct. With 8.6 instead of 6.8, a decline of 0.6 becomes a gain of 1.2 points. Now change the source of the 7.4.",
          "El modelo de visión invirtió dos dígitos. La resta era correcta. Con 8.6 en lugar de 6.8, la caída de 0.6 se convierte en un aumento de 1.2 puntos. Ahora cambia la fuente del 7.4.",
        ),
      );
      vendor.focus({ preventScroll: true });
    };
    part("reset").onclick = reset;
    reset();
    for (const control of lab.querySelectorAll("[data-s1r-ui]"))
      control.hidden = false;
  }
})();
