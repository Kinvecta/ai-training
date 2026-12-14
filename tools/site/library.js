// Keep a minimal, shared EN/ES record. Reading a lesson never marks it complete.
(() => {
  const t = (en, es) =>
    document.documentElement.lang.startsWith("es") ? es : en;
  const norm = (value) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  const matches = (value, query) =>
    query.split(/\s+/).every((word) => norm(value).includes(word));
  // Without script all site links stay visible, including on small screens.
  const menuButton = document.querySelector(".menu-toggle");
  const top = document.querySelector(".topbar");
  if (menuButton) {
    menuButton.hidden = false;
    top.classList.add("menu-ready");
    const setMenu = open => menuButton.setAttribute("aria-expanded", String(open));
    menuButton.onclick = () => setMenu(menuButton.getAttribute("aria-expanded") !== "true");
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuButton.focus();
      }
    });
    document.addEventListener("click", event => {
      if (!top.contains(event.target)) setMenu(false);
    });
    top.addEventListener("focusout", event => {
      if (event.relatedTarget && !top.contains(event.relatedTarget)) setMenu(false);
    });
  }
  const resources = {playground:0, summary:1, exercise:2, transcript:3};
  const storageKey = "kinvecta.ai-training.reader.v1";
  let memory = { done: [], last: "" };
  const valid = (value) => typeof value === "string" && /^[1-8AB]$/.test(value);
  let persistent = true;
  function load() {
    if (!persistent) return memory;
    try {
      const item = JSON.parse(localStorage.getItem(storageKey));
      memory = {
        done: [
          ...new Set(Array.isArray(item?.done) ? item.done.filter(valid) : []),
        ],
        last: valid(item?.last) ? item.last : "",
        view: Object.hasOwn(resources, item?.view) ? item.view : "lesson",
        clip: Number.isInteger(item?.clip) && item.clip > 0 ? item.clip : 0,
      };
    } catch {
      /* Storage is optional. */
    }
    return memory;
  }
  function save(state) {
    memory = state;
    try {
      if (state.done.length || state.last)
        localStorage.setItem(storageKey, JSON.stringify(state));
      else localStorage.removeItem(storageKey);
    } catch {
      persistent = false;
      document.querySelectorAll(".local-note, .track-lesson").forEach((box) => {
        if (!box.querySelector(".storage-error")) {
          const note = document.createElement("small");
          note.className = "storage-error";
          note.textContent = t(
            "Browser storage unavailable. Changes last only on this page.",
            "El navegador no puede guardar el avance. Los cambios solo duran en esta página.",
          );
          box.append(note);
        }
      });
    }
  }
  const track = document.querySelector(".track-lesson");
  const shelf = document.querySelector(".shelf");
  const checks = document.querySelectorAll("[data-complete]");
  if (track) {
    track.hidden = false;
    const remember = () => {
      const clip = location.hash.match(/^#clip-(\d+)$/);
      save({ ...load(), last: track.dataset.last, view: track.dataset.view, clip: clip ? +clip[1] : 0 });
    };
    remember();
    window.addEventListener("hashchange", remember);
    window.addEventListener("pageshow", e => { if (e.persisted) remember(); });
  }

  const sidebar = document.querySelector(".sidebar");
  const current = sidebar?.querySelector("[aria-current]");
  if (current && sidebar.clientHeight) {
    sidebar.scrollTop = Math.max(0, current.offsetTop - sidebar.clientHeight / 2);
  }
  function refresh(state) {
    document.querySelectorAll(".eplist [data-lesson]").forEach((link) => {
      link.querySelector(".completed").hidden = !state.done.includes(link.dataset.lesson);
    });
    for (const box of checks) {
      box.checked = state.done.includes(box.dataset.complete);
      box.closest("label").hidden = false;
    }
    if (!shelf) return;
    shelf.querySelector("progress").value = state.done.length;
    shelf.querySelector(".saved span").textContent =
      state.done.length + t(" of 10 complete", " de 10 completadas");
    const resume = shelf.querySelector(".resume");
    const last =
      state.last &&
      shelf.querySelector('[data-key="' + state.last + '"] .lesson-link');
    const welcome = document.querySelector(".returning");
    resume.hidden = !last || !!welcome;
    if (welcome) welcome.hidden = !last;
    if (last) {
      const entry = last.closest(".entry");
      const links = entry.querySelectorAll("nav a");
      const selected = links[resources[state.view]];
      const clip = state.view === "transcript" && state.clip
        ? entry.querySelectorAll(".chapter-hits a")[state.clip - 1] : null;
      const resumeHere = welcome ? welcome.querySelector("a") : resume;
      resumeHere.href = (clip || selected || last).href;
      const detail = clip ? clip.querySelector("b").textContent
        : selected ? selected.textContent : t("Lesson","Lección");
      const id = entry.querySelector(".entry-meta span").textContent;
      resumeHere.textContent = t("Continue","Continuar") + " · " + id + " / " + detail + " →";
      if (welcome) welcome.querySelector("span").textContent = last.textContent;
    }
    shelf.querySelector(".local-note button").hidden =
      !last && !state.done.length;
    filter();
  }
  for (const box of checks) {
    box.addEventListener("change", () => {
      const state = load();
      const done = new Set(state.done);
      if (box.checked) done.add(box.dataset.complete);
      else done.delete(box.dataset.complete);
      state.done = [...done];
      save(state);
      refresh(state);
    });
  }
  function filter() {
    const query = norm(shelf.querySelector("input[type=search]").value);
    const mode = shelf.querySelector("select").value;
    let count = 0;
    for (const group of shelf.querySelectorAll(".collection")) {
      let visible = 0;
      for (const entry of group.querySelectorAll(".entry")) {
        const allowed =
          !mode ||
          mode === group.dataset.group ||
          (mode === "short" && Number(entry.dataset.min) < 10) ||
          (mode === "todo" && !entry.querySelector("input").checked);
        const hits = entry.querySelector(".chapter-hits");
        let found = false;
        for (const link of hits.children) {
          link.hidden = !query || !matches(link.textContent, query);
          if (!link.hidden) found = true;
        }
        hits.hidden = !found;
        const body = [
          entry.dataset.terms,
          entry.dataset.key,
          entry.querySelector("h3").textContent,
          entry.querySelector(".example-link").textContent,
        ].join(" ");
        entry.hidden = !allowed || !(found || matches(body, query));
        if (!entry.hidden) visible++;
      }
      group.hidden = !visible;
      count += visible;
    }
    shelf.querySelector(".tally").textContent =
      count +
      (count === 1 ? t(" session", " sesión") : t(" sessions", " sesiones"));
    shelf.querySelector(".no-match").hidden = count > 0;
  }
  if (shelf) {
    for (const row of shelf.querySelectorAll(
      ".shelf-tools,.shelf-summary,.local-note",
    ))
      row.hidden = false;
    const input = shelf.querySelector("input[type=search]");
    const select = shelf.querySelector("select");
    input.addEventListener("input", filter);
    select.addEventListener("change", filter);
    shelf.querySelector(".no-match button").onclick = () => {
      select.value = input.value = "";
      filter();
      input.focus();
    };
    shelf.querySelector(".local-note button").onclick = () => {
      if (
        !confirm(
          t(
            "Clear your progress in both languages on this browser?",
            "¿Borrar tu avance en ambos idiomas en este navegador?",
          ),
        )
      )
        return;
      save({ done: [], last: "" });
      refresh(memory);
    };
  }
  if (track || shelf) {
    refresh(load());
    window.addEventListener("pageshow", () => refresh(load()));
    window.addEventListener("storage", (e) => {
      if (e.key === storageKey) refresh(load());
    });
  }

  const finder = document.querySelector(".finder");
  if (!finder) return;
  finder.hidden = false;
  const input = finder.querySelector("input");
  const sections = document.querySelectorAll(
    ".content .sec, .transcript-section",
  );
  const search = () => {
    const query = norm(input.value);
    let total = 0;
    for (const section of sections) {
      const rows = [...section.querySelectorAll("tbody tr, li")];
      const title = section.querySelector("h2")?.textContent || "";
      const units = rows.length ? rows : [section];
      let count = 0;
      for (const row of units) {
        row.hidden = !matches(title + " " + row.textContent, query);
        if (!row.hidden) count++;
      }
      section.hidden = count === 0;
      total += count;
    }
    finder.querySelector("[role=status]").textContent = query
      ? total
        ? t("Matches · ", "Coincidencias · ") + total
        : t(
            "No matches. Try another word.",
            "Sin resultados. Prueba otra palabra.",
          )
      : "";
  };
  input.addEventListener("input", search);
  window.addEventListener("pageshow", search);
})();
