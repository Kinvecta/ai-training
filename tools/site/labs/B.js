(() => {
  const t = (en, mx) =>
    document.documentElement.lang.startsWith("es") ? mx : en;
  function registry(root) {
    if (!root) return;
    const el = (s) => root.querySelector(s);
    const move = el("[data-db-move]"),
      ref = el("[data-db-ref]");
    let tag = "R";
    function show() {
      const pin = ref.value === "pin";
      const image = pin ? "R" : tag;
      root.dataset.tag = tag;
      root.dataset.image = image;
      root.dataset.pinned = String(pin);
      move.textContent =
        t("Move stable to ", "Mover stable a ") + (tag === "R" ? "S" : "R");
      el("[data-db-selected]").textContent = image;
      el("[data-db-match]").textContent =
        image === "R"
          ? t("Matches staging", "Coincide con pruebas")
          : t("No test for S", "Sin prueba para S");
      el("[data-db-verdict]").textContent = !pin
        ? image === "R"
          ? t("Hold · movable reference", "En espera · referencia variable")
          : t("Hold · untested digest", "En espera · digest sin probar")
        : t("Identity check passed · R", "Identidad verificada · R");
      el("[role=status]").textContent = pin
        ? t(
            "The plan names the tested digest R directly. Move the tag again. Neither staging nor the proposed pull changes. Other release checks still apply.",
            "El plan usa directamente el digest R que pasó las pruebas. Mueve otra vez la etiqueta. Ninguna de las dos imágenes cambia. Aún se requieren las demás verificaciones.",
          )
        : image === "R"
          ? t(
              "Both references resolve to R now. A later pull can change. Move stable before the next pull and compare the two environments.",
              "Ambas referencias apuntan a R por ahora. Mueve stable antes de la siguiente descarga y compara los dos entornos.",
            )
          : t(
              "The running staging container stays on R. A new pull by tag would fetch S. Pin R or obtain a fresh scan, signature and staging results for S.",
              "El contenedor de pruebas sigue en R. Una descarga por etiqueta obtendría S. Fija R o consigue un nuevo análisis, firma y resultados de pruebas para S.",
            );
    }
    move.onclick = () => {
      tag = tag === "R" ? "S" : "R";
      show();
    };
    ref.onchange = show;
    el("[data-db-reset]").onclick = () => {
      tag = "R";
      ref.value = "tag";
      show();
    };
    show();
    root.hidden = false;
  }
  function layers(root) {
    if (!root) return;
    const el = (s) => root.querySelector(s);
    const modes = [...root.querySelectorAll("[data-db-entry]")];
    const sign = el("[data-db-sign]");
    let mode = "copy";
    function show() {
      const clean = mode === "runtime";
      root.dataset.mode = mode;
      modes.forEach((button) =>
        button.setAttribute("aria-pressed", button.dataset.dbEntry === mode),
      );
      el("[data-db-remove]").hidden = mode !== "delete";
      el("[data-db-copy]").hidden = clean;
      for (const [key, has] of [
        ["view", mode === "copy"],
        ["history", !clean],
        ["live", clean],
      ]) {
        const entry = el("[data-db-loc=" + key + "]");
        entry.textContent = has
          ? t("Present", "Presente")
          : t("Absent", "Ausente");
        entry.dataset.safe = String(key === "live" ? has : !has);
      }
      el("[role=status]").textContent =
        (sign.checked
          ? t(
              "The expected signer signed this digest. ",
              "La firma de este digest corresponde al firmante esperado. ",
            )
          : "") +
        (mode === "copy"
          ? t(
              "Hold this build. A runtime image layer contains the key. What changes if another layer removes the file?",
              "Detén la publicación. Una capa de la imagen contiene la clave. ¿Qué cambia si otra capa elimina el archivo?",
            )
          : mode === "delete"
            ? t(
                "Still blocked. The final view hides the file but the copy layer retains it. Revoke the exposed key, investigate access and rebuild from clean inputs.",
                "Sigue bloqueada. La vista final oculta el archivo, pero la capa de copia conserva la clave. Revoca la clave expuesta, investiga el acceso y vuelve a compilar con entradas limpias.",
              )
            : t(
                "This build leaves the key out of the image. The workload receives a replacement at runtime. Verify rotation, revoke the old key and check access records.",
                "Esta compilación deja la clave fuera de la imagen. El servicio recibe otra al ejecutarse. Verifica la rotación, revoca la clave anterior y revisa los registros de acceso.",
              ));
    }
    modes.forEach(
      (button) =>
        (button.onclick = () => {
          if (mode !== button.dataset.dbEntry) sign.checked = false;
          mode = button.dataset.dbEntry;
          show();
        }),
    );
    sign.onchange = show;
    show();
    root.hidden = false;
  }
  function gate(root) {
    if (!root) return;
    const el = (s) => root.querySelector(s);
    const rows = [...root.querySelectorAll("[data-db-key]")];
    const policy = el("[data-db-policy]");
    const rule = {
      manual: t(
        "Block for any one of these reasons. KEV listing, EPSS ≥ 0.10, or CVSS ≥ 9.0 with a fix.",
        "Bloquea si se cumple al menos una condición. Aparece en KEV, EPSS ≥ 0.10 o CVSS ≥ 9.0 con parche.",
      ),
      slide: t(
        "Block HIGH and CRITICAL findings with an available fix. The scanner ignores unfixed findings in this pass.",
        "Bloquea los hallazgos de gravedad alta y crítica con parche. El escáner omite los que aún no tienen solución.",
      ),
      ci: t(
        "Block all HIGH and CRITICAL findings. The example workflow includes findings without a patch.",
        "Bloquea todos los hallazgos de gravedad alta y crítica. El ejemplo de CI incluye los que aún no tienen parche.",
      ),
    };
    function reasons({ cvss, epss, fix, kev }) {
      const hits = [];
      if (policy.value === "manual") {
        if (+kev) hits.push("KEV");
        if (+epss >= 10) hits.push("EPSS ≥ 0.10");
        if (+cvss >= 9 && +fix)
          hits.push(t("critical with fix", "crítico con parche"));
      } else if (+cvss >= 7 && (policy.value === "ci" || +fix)) {
        hits.push(
          (+cvss >= 9 ? "CRITICAL" : "HIGH") +
            (+fix
              ? t(" with fix", " con parche")
              : t(" without fix", " sin parche")),
        );
      }
      return hits;
    }
    function show(checked) {
      el("[data-db-rule]").textContent = rule[policy.value];
      const blocked = [];
      let selected = 0,
        errors = 0;
      for (const row of rows) {
        const picked = row.querySelector("input").checked;
        const explanation = row.querySelector("small");
        const flags = reasons(row.dataset);
        const hold = flags.length > 0;
        if (hold) blocked.push(row.dataset.dbKey);
        if (picked) selected++;
        const correct = picked === hold;
        if (!correct) errors++;
        row.dataset.result = checked
          ? correct
            ? "ok"
            : "wrong"
          : picked
            ? "marked"
            : "idle";
        explanation.hidden = !checked;
        if (!checked) {
          // aria-describedby can expose text in hidden elements. Clear previous answers.
          explanation.textContent = "";
          continue;
        }
        const answer = hold ? t("Block", "Bloquear") : t("Review", "Revisar");
        const followup =
          row.dataset.dbKey === "C"
            ? t(
                "No patch. Request approval for a temporary exception with an owner, mitigation and expiry.",
                "Sin parche. Solicita aprobación para una excepción con responsable, mitigación y vencimiento.",
              )
            : row.dataset.dbKey === "D"
              ? t(
                  "Verify that the affected code cannot run in this build before recording “not affected” in VEX.",
                  "Verifica que el código afectado no se pueda ejecutar en esta versión antes de indicar «no afectado» en VEX.",
                )
              : t(
                  "Medium severity, low EPSS and a patch available. Schedule a routine fix.",
                  "Gravedad media, EPSS bajo y parche disponible. Programa una corrección de rutina.",
                );
        explanation.textContent =
          (correct ? "✓ " : "× ") +
          answer +
          " · " +
          (hold ? flags.join(" + ") : followup);
      }
      el("[data-db-count]").textContent =
        selected + " / " + rows.length + t(" selected", " marcados");
      el("[role=status]").textContent = checked
        ? (errors
            ? t("Revisit the rows marked ×. ", "Revisa las filas con ×. ")
            : t(
                "Your choices match this policy. ",
                "Tu selección coincide con la política. ",
              )) +
          t("Blocked", "Bloqueados") +
          " · " +
          blocked.join(", ") +
          " (" +
          blocked.length +
          "). " +
          (policy.value === "manual"
            ? t(
                "A meets three conditions but counts once. Find F. Which condition makes it a blocker?",
                "A cumple tres condiciones pero cuenta una vez. Busca F. ¿Qué condición impide publicar?",
              )
            : policy.value === "ci"
              ? t(
                  "C is HIGH. The example sets ignore-unfixed to false.",
                  "C tiene gravedad alta. El ejemplo usa ignore-unfixed con el valor false.",
                )
              : t(
                  "C still needs review. D blocks because this scan checks severity and patch availability, without a verified exception.",
                  "C sigue pendiente. D bloquea porque este análisis revisa gravedad y parche disponible, sin una excepción verificada.",
                ))
        : t(
            "Try predicting what changes when the scanner includes unfixed issues.",
            "Predice qué cambia cuando el escáner incluye problemas sin parche.",
          );
    }
    root
      .querySelectorAll("input")
      .forEach((input) => (input.onchange = () => show(false)));
    policy.onchange = () => show(false);
    el("[data-db-check]").onclick = () => {
      show(true);
      // The per-row explanations expand above the button on narrow screens.
      el("[role=status]").scrollIntoView({
        block: "nearest",
        behavior: "instant",
      });
    };
    el("[data-db-clear]").onclick = () => {
      rows.forEach((r) => (r.querySelector("input").checked = false));
      show(false);
    };
    show(false);
    root.hidden = false;
  }
  registry(document.querySelector(".ddb-promotion"));
  layers(document.querySelector(".ddb-layers"));
  gate(document.querySelector(".ddb-gate"));
})();
