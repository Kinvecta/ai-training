(() => {
  const t = (en, es) => document.documentElement.lang.startsWith("es") ? es : en;

  // Retain the table relationships for screen readers when the mobile layout stacks cells.
  for (const table of document.querySelectorAll(".page-glossary article table, .page-lab article table")) {
    const headers = [...table.querySelectorAll("thead th")];
    if (!headers.length) continue;
    table.setAttribute("role", "table");
    table.classList.add("study-table");
    for (const group of table.children) {
      if (group.matches("thead, tbody")) group.setAttribute("role", "rowgroup");
    }
    for (const row of table.rows) {
      row.setAttribute("role", "row");
      [...row.cells].forEach((cell, index) => {
        if (cell.tagName === "TH") {
          cell.setAttribute("scope", "col");
          cell.setAttribute("role", "columnheader");
          return;
        }
        cell.setAttribute("role", "cell");
        if (document.body.classList.contains("page-lab")) {
          const text = cell.textContent.trim();
          if (!text) {
            cell.classList.add("study-empty");
            return;
          }
          if (headers[index].textContent.length + text.length <= 23) cell.classList.add("study-short");
          const heading = document.createElement("span");
          heading.className = "study-field";
          heading.setAttribute("aria-hidden", "true");
          heading.textContent = headers[index].textContent;
          cell.prepend(heading);
        }
      });
    }
  }

  // Keep controls outside pre so selection and copying preserve indentation.
  for (const code of document.querySelectorAll(":is(.page-lab,.page-labs) article pre > code[class^=language-]")) {
    const pre = code.parentElement;
    const language = code.className.slice("language-".length);
    const toolbar = document.createElement("div");
    toolbar.className = "code-tools";
    const label = document.createElement("span");
    label.textContent = language === "bash" ? t("Shell", "Terminal") : language.toUpperCase();
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = t("Copy code", "Copiar código");
    const status = document.createElement("span");
    status.setAttribute("role", "status");
    toolbar.append(label, button, status);
    pre.before(toolbar);
    button.onclick = async () => {
      status.textContent = "";
      try {
        // Avoid a trailing newline when pasting a command into a terminal.
        await navigator.clipboard.writeText(code.textContent.replace(/\n$/, ""));
        status.textContent = t("Copied", "Copiado");
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = t("Code selected. Use your device’s Copy command.", "Código seleccionado. Usa la opción Copiar de tu dispositivo.");
      }
    };
  }

  for (const lab of document.querySelectorAll(".simulation")) {
    const form = lab.querySelector("form");
    const output = form.querySelector("output");
    const trace = lab.querySelector(".trace");
    const rows = [...trace.querySelectorAll("[data-outcome]")];
    const next = document.createElement("button");
    next.type = "button";
    next.className = "next-run";
    next.hidden = true;
    form.append(next);
    const current = () => 2 * Number(form.elements["setting-0"].value)
      + Number(form.elements["setting-1"].value);
    const untested = () => {
      // Try changing just one setting before changing both.
      const i = current();
      return [i ^ 1, i ^ 2, i ^ 3].find(index => !rows[index].dataset.tested);
    };

    form.addEventListener("submit", () => {
      // site.js has checked this prediction and displayed the worked answer.
      if (output.hidden) return;
      const row = rows[current()];
      row.dataset.tested = "true";
      let status = row.querySelector(".prediction-status");
      if (!status) {
        status = document.createElement("small");
        status.className = "prediction-status";
        row.append(status);
      }
      status.textContent = output.classList.contains("hit")
        ? t("Last prediction matched", "Tu última predicción coincidió")
        : t("Review this prediction", "Revisa esta predicción");
      next.textContent = untested() === undefined
        ? t("Review all four results", "Repasar los cuatro resultados")
        : t("Try an untested combination", "Probar otra combinación");
      next.hidden = false;
      if (next.getBoundingClientRect().bottom > window.innerHeight) {
        next.scrollIntoView({block:"end"});
      }
      if (output.getBoundingClientRect().top < 0) output.scrollIntoView({block:"start"});
    });
    next.onclick = () => {
      const index = untested();
      if (index === undefined) {
        trace.open = true;
        trace.querySelector("summary").focus({preventScroll:true});
        trace.scrollIntoView({block:"start"});
        return;
      }
      const previous = current();
      form.elements["setting-0"].value = String(index >> 1);
      form.elements["setting-1"].value = String(index % 2);
      const changed = (index ^ previous) & 2 ? "setting-0" : "setting-1";
      const input = form.querySelector('input[name="' + changed + '"]:checked');
      input.dispatchEvent(new Event("change", {bubbles:true}));
      input.focus({preventScroll:true});
      lab.querySelector(".viz").scrollIntoView({block:"start"});
      input.scrollIntoView({block:"nearest"});
    };
    form.addEventListener("change", () => { next.hidden = true; });
    form.addEventListener("reset", () => {
      next.hidden = true;
      trace.open = false;
      for (const row of rows) {
        delete row.dataset.tested;
        row.querySelector(".prediction-status")?.remove();
      }
    });
  }
})();
