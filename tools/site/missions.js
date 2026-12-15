(() => {
  const host = document.querySelector(".missions");
  if (!host) return;
  const lang = document.documentElement.lang;
  const t = (en, es) => lang.startsWith("es") ? es : en;
  const tabs = [...host.querySelectorAll('[role="tab"]')];
  const tasks = [...host.querySelectorAll(".mission")];
  const inputs = tasks.map(task => task.querySelector("textarea"));
  const project = host.querySelector(".transfer");
  const fields = [...host.querySelectorAll(".transfer textarea")];
  const hasDraft = () => [...inputs, ...fields].some(input => input.value.trim());
  const end = host.querySelector(".mission-end");
  const retry = end.querySelector("button");
  const download = host.querySelector("[data-download]");
  const message = host.querySelector(".mission-record small");
  const warning = message.textContent;
  const ratings = new Map();
  const labels = {
    blank: t("Unanswered", "Sin respuesta"),
    draft: t("Draft", "Borrador"),
    retry: t("Review again", "Repasar"),
    ready: t("I can explain it", "Puedo explicarlo")
  };
  const state = i => ratings.get(i) || (inputs[i].value.trim() ? "draft" : "blank");
  function guard(event) {
    event.preventDefault();
    event.returnValue = true;
  }
  function changed() {
    message.textContent = warning;
    if (hasDraft()) window.addEventListener("beforeunload", guard);
    else window.removeEventListener("beforeunload", guard);
  }
  function refresh() {
    tasks.forEach((task, i) => {
      const value = state(i);
      const tab = tabs[i];
      tab.dataset.state = value;
      tab.setAttribute("aria-label", task.querySelector("h3").textContent + " · " + labels[value]);
      tab.querySelector(".tick").textContent = {ready:" ✓", retry:" ↻", draft:" •", blank:""}[value];
      task.querySelectorAll("[data-rate]").forEach(button => {
        button.disabled = value === "blank";
        button.setAttribute("aria-pressed", String(value === button.dataset.rate));
      });
      const prompt = value === "blank"
        ? t("Write an answer before rating your reasoning.", "Escribe una respuesta antes de evaluar tu razonamiento.")
        : t("Did you explain the key reason? Flag it for more practice or mark it understood.",
            "¿Explicaste el motivo principal? Indica si necesitas practicar o si ya puedes explicarlo.");
      const guide = task.querySelector(".mission-guide");
      if (guide.textContent !== prompt) guide.textContent = prompt;
    });
    const flagged = [...ratings.values()].filter(x => x === "retry").length;
    host.querySelector("output").textContent = ratings.size + " / " + tasks.length +
      t(" reviewed", " revisadas") + (flagged ? " · ↻ " + flagged + t(" to revisit", " para repasar") : "");
    retry.hidden = !flagged;
    end.hidden = ratings.size !== tasks.length;
    download.disabled = !hasDraft();
  }
  const share = host.querySelector("[data-share]");
  const status = host.querySelector(".share-result");
  const shareText = t("Copy link to question ", "Copiar enlace a la pregunta ");
  function show(index, focus = true) {
    share.dataset.target = tasks[index].id;
    share.textContent = shareText + (index + 1);
    status.replaceChildren();
    tasks.forEach((task, i) => {
      task.hidden = i !== index;
      tabs[i].tabIndex = i === index ? 0 : -1;
      tabs[i].setAttribute("aria-selected", String(i === index));
    });
    if (focus) {
      document.dispatchEvent(new CustomEvent("kin-topic", { detail: tasks[index].id }));
      tabs[index].focus({preventScroll:true});
      const bounds = tabs[index].getBoundingClientRect();
      if (bounds.top < 75 || bounds.bottom > innerHeight - 120) {
        host.querySelector(".mission-nav").scrollIntoView({block:"start"});
      }
    }
  }
  tasks.forEach((task, i) => {
    const tab = tabs[i];
    const solution = task.querySelector(".solution");
    task.setAttribute("role", "tabpanel");
    task.setAttribute("aria-labelledby", tab.id);
    tab.onclick = () => show(i);
    tab.onkeydown = event => {
      const next = {ArrowRight:(i + 1) % tasks.length, ArrowLeft:(i + tasks.length - 1) % tasks.length,
        Home:0, End:tasks.length - 1}[event.key];
      if (next === undefined || event.altKey || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      show(next);
    };
    task.querySelector(".reflection").hidden = false;
    task.querySelector("[data-revise]").onclick = () => {
      solution.open = false;
      inputs[i].focus();
    };
    inputs[i].oninput = () => {
      ratings.delete(i);
      changed();
      refresh();
    };
    task.querySelectorAll("[data-rate]").forEach(button => {
      button.onclick = () => {
        if (!inputs[i].value.trim() || !solution.open) return;
        ratings.set(i, button.dataset.rate);
        changed();
        refresh();
        // Continue in order, including unfinished questions before the current one.
        for (let offset = 1; offset < tasks.length; offset++) {
          const next = (i + offset) % tasks.length;
          if (!ratings.has(next)) return show(next);
        }
        end.focus();
      };
    });
  });
  retry.onclick = () => {
    const index = tasks.findIndex((_, i) => ratings.get(i) === "retry");
    show(index);
    tasks[index].querySelector(".solution").open = false;
    inputs[index].focus();
  };
  // Plain text preserves typed markup literally. No answers go into URLs or browser storage.
  download.onclick = () => {
    const lines = [host.dataset.title, host.querySelector("output").textContent];
    tasks.forEach((task, i) => {
      lines.push("", task.querySelector("h3").textContent + " · " + labels[state(i)],
        task.querySelector("label").textContent, "", t("My answer", "Mi respuesta"),
        inputs[i].value.trim() || labels.blank);
      if (state(i) !== "blank") {
        lines.push("", t("Hint", "Pista"), task.querySelector(".hint p").textContent,
          "", t("Worked answer", "Respuesta razonada"), task.querySelector(".solution p").textContent);
      }
    });
    if (project) {
      lines.push("", project.querySelector("h3").textContent, project.querySelector("h3 + p").textContent);
      fields.forEach(field => lines.push("", field.labels[0].textContent, field.value.trim() || labels.blank));
      lines.push("", project.querySelector("details summary").textContent, project.querySelector("details p").textContent);
    }
    const link = document.createElement("a");
    link.download = "kinvecta-" + host.dataset.key + "-" + lang + ".txt";
    link.href = URL.createObjectURL(new Blob([lines.join("\n") + "\n"], {type:"text/plain;charset=utf-8"}));
    host.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    message.textContent = t("Download requested. Check your file before leaving.", "Descarga solicitada. Revisa el archivo antes de salir.");
    window.removeEventListener("beforeunload", guard);
  };
  for (const field of fields) {
    field.addEventListener("input", () => { changed(); refresh(); });
  }
  window.addEventListener("beforeprint", () => fields.forEach(field => {
    field.nextElementSibling.textContent = field.value || labels.blank;
  }));
  window.addEventListener("beforeprint", () => tasks.forEach((task, i) => {
    task.querySelector(".mission-print").textContent = labels[state(i)] + "\n" + inputs[i].value;
  }));
  window.addEventListener("afterprint", () => host.querySelectorAll(".mission-print").forEach(box => box.textContent = ""));
  host.classList.add("enhanced");
  host.querySelector(".mission-nav").hidden = false;
  host.querySelector(".mission-record").hidden = false;
  refresh();
  // Share a question, never the learner’s answer, ratings or other URL parameters.
  share.onclick = async () => {
    const url = new URL(location.href);
    url.search = "";
    url.hash = share.dataset.target;
    try {
      await navigator.clipboard.writeText(url.href);
      status.textContent = t("Link copied", "Enlace copiado");
    } catch {
      const link = document.createElement("a");
      link.href = link.textContent = url.href;
      status.replaceChildren(t("Copy this link ", "Copia este enlace "), link);
    }
  };
  function fromLink() {
    const index = tasks.findIndex(task => "#" + task.id === location.hash);
    if (index !== -1) show(index, false);
  }
  show(0, false);
  fromLink();
  window.addEventListener("hashchange", fromLink);
})();
