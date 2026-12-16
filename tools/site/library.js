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
  const resources = {playground:"playground/", summary:"summary/", exercise:"practice/", transcript:"transcript/"};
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
        route: Number.isInteger(item?.route) && item.route >= 1 && item.route <= 5 ? item.route : 0,
        view: Object.hasOwn(resources, item?.view) ? item.view : "lesson",
        clip: Number.isInteger(item?.clip) && item.clip > 0 ? item.clip : 0,
        activity: typeof item?.activity === "string" ? item.activity : "",
      };
    } catch {
      /* Storage is optional. */
    }
    return memory;
  }
  function save(state) {
    memory = state;
    try {
      if (state.done.length || state.last || state.route)
        localStorage.setItem(storageKey, JSON.stringify(state));
      else localStorage.removeItem(storageKey);
    } catch {
      persistent = false;
      document.querySelectorAll(".local-note, .track-lesson, .path-picker + p").forEach((box) => {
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
  const finish = document.querySelector("[data-finish]");
  if (finish) finish.onclick = () => track.querySelector("input").click();
  const checks = document.querySelectorAll("[data-complete]");
  // Remember only a known activity ID. Answers and typed drafts stay on the page.
  let activeLab = "";
  let currentActivity = "";
  document.addEventListener("kin-topic", event => {
    if (!document.getElementById(event.detail)) return;
    currentActivity = event.detail;
    languageLinks();
  });
  if (track) {
    track.hidden = false;
    const remember = () => {
      const clip = location.hash.match(/^#clip-(\d+)$/);
      const target = document.getElementById(location.hash.slice(1));
      currentActivity = "";
      activeLab = target?.matches(".course-lab") ? target.id : "";
      save({ ...load(), last: track.dataset.last, view: track.dataset.view,
        clip: clip ? +clip[1] : 0, activity: activeLab });
    };
    remember();
    window.addEventListener("hashchange", remember);
    window.addEventListener("pageshow", e => {
      if (!e.persisted) return;
      if (activeLab) save({ ...load(), last: track.dataset.last,
        view: track.dataset.view, clip: 0, activity: activeLab });
      else remember();
    });
    function trackActivity(event) {
      const lab = event.target.closest(".course-lab");
      if (!lab || (lab.id === activeLab && !currentActivity)) return;
      activeLab = lab.id;
      currentActivity = "";
      save({ ...load(), last: track.dataset.last, view: track.dataset.view,
        activity: activeLab, clip: 0 });
      languageLinks();
    }
    document.addEventListener("focusin", trackActivity);
    document.addEventListener("click", trackActivity);
  }

  const sidebar = document.querySelector(".sidebar");
  const current = sidebar?.querySelector("[aria-current]");
  if (current && sidebar.clientHeight) {
    sidebar.scrollTop = Math.max(0, current.offsetTop - sidebar.clientHeight / 2);
  }
  // Use the same session keys for paths and progress in either language.
  const picker = document.querySelector(".path-picker");
  const routes = [...document.querySelectorAll(".route")];
  const options = [...document.querySelectorAll(".path-options a")];
  const pinned = document.querySelector(".saved-path");
  if (picker) {
    picker.classList.add("enhanced");
    const choose = () => {
      const i = options.findIndex(option => option.hash === location.hash);
      const selected = i >= 0 ? i : (load().route || 1) - 1;
      routes.forEach((route, j) => {
        route.hidden = j !== selected;
        if (j === selected) options[j].setAttribute("aria-current","true");
        else options[j].removeAttribute("aria-current");
      });
    };
    options.forEach((link,i) => {
      link.addEventListener("click", e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        history.replaceState(null, "", link.hash);
        languageLinks();
        choose();
        if (matchMedia("(max-width:720px)").matches) {
          routes[i].scrollIntoView({block:"start"});
        }
      });
      const controls = routes[i].querySelector(".route-actions");
      controls.hidden = false;
      // Choosing a lesson starts the selected path. Browsing the tabs alone
      // never changes the learner's saved path or completion record.
      routes[i].addEventListener("click", e => {
        if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        if (!e.target.closest(".route-start, [data-id] a")) return;
        save({...load(), route: i + 1});
      });
      controls.querySelector("button").onclick = () => {
        const current = load();
        save({...current,route:current.route === i + 1 ? 0 : i + 1});
        refresh(memory);
      };
    });
    choose();
    window.addEventListener("hashchange", choose);
  }
  // Keep the original full-course destinations, including the corresponding
  // transcript/worksheet, as secondary links. Paths always open lesson pages.
  const courseNav = document.querySelector("nav.prevnext");
  const pathNext = document.querySelector(".next-in-path");
  const pathNav = document.createElement("nav");
  pathNav.className = "path-neighbors";
  pathNav.hidden = true;
  courseNav?.before(pathNav);
  function pathNeighbors(path, forward) {
    if (!courseNav || !track || !pathNext) return;
    const order = path?.dataset.order || "";
    const position = order.indexOf(track.dataset.last);
    const active = position >= 0;
    courseNav.classList.toggle("course-neighbors", active);
    courseNav.classList.toggle("prevnext", !active);
    pathNav.classList.toggle("prevnext", active);
    pathNav.hidden = !active;
    if (!active) return;
    const name = path.textContent;
    pathNav.setAttribute("aria-label", name);
    const label = (link, direction, text) => {
      const small = document.createElement("small");
      small.textContent = direction;
      link.replaceChildren(small, text);
    };
    const sibling = id => document.querySelector('.eplist [data-lesson="' + id + '"]');
    const previous = sibling(order[position - 1]);
    const next = sibling(order[position + 1]);
    const back = document.createElement("a");
    back.href = (previous || path).href;
    label(back, "← " + (previous ? t("Previous", "Anterior") : t("Your path", "Tu ruta")),
      previous?.title || name);
    pathNext.className = "next-in-path next";
    pathNext.hidden = false;
    pathNext.href = (next || forward).href;
    const direction = next ? t("Next", "Siguiente") + " · " + name : name;
    label(pathNext, direction + " →", next?.title || forward.textContent.replace(/ →$/, ""));
    pathNav.replaceChildren(back, pathNext);
  }
  function pathStatus(state) {
    routes.forEach((route,i) => {
      const tasks = [...route.querySelectorAll("[data-id]")];
      const pending = tasks.filter(task => !state.done.includes(task.dataset.id));
      const selected = state.route === i + 1;
      options[i].classList.toggle("pinned",selected);
      const button = route.querySelector("button");
      button.setAttribute("aria-pressed",String(selected));
      button.textContent = selected ? t("Unsave path","Quitar ruta") : t("Save path","Guardar ruta");
      tasks.forEach(task => {
        const done = state.done.includes(task.dataset.id);
        task.classList.toggle("done",done);
        task.querySelector(".route-num").textContent = done ? "✓" : task.dataset.id;
      });
      route.querySelector("[role=status]").textContent =
        (tasks.length - pending.length) + " / " + tasks.length + t(" complete"," completadas");
      const start = route.querySelector(".route-start");
      if (pending.length) {
        start.href = pending[0].querySelector("a").href;
        start.textContent = (pending.length === tasks.length ? t("Begin","Empezar") : t("Continue","Continuar")) + " →";
      } else {
        const assignment = route.querySelector(".route-task a");
        start.href = assignment.href;
        start.textContent = t("Final activity","Actividad final") + " →";
      }
    });
    if (!pinned) return;
    const paths = [...pinned.querySelectorAll("[data-order]")];
    const path = paths[state.route-1];
    pinned.hidden = !path;
    if (!path) {
      pathNeighbors(null);
      return;
    }
    paths.forEach(link => link.hidden = link !== path);
    const order = [...path.dataset.order];
    const pending = order.filter(id => !state.done.includes(id));
    const next = pending[0];
    const forward = pinned.querySelector(".path-continue");
    pinned.querySelector("span").textContent = (order.length - pending.length) + " / " + order.length + t(" complete"," completadas");
    if (next) {
      const dest = document.querySelector('a[data-lesson="' + next + '"], [data-key="' + next + '"] .lesson-link');
      forward.href = dest.href;
      forward.textContent = (next === track?.dataset.last ? t("Your path","Tu ruta") : t("Next up","Siguiente") + " · " + (dest.title || dest.textContent)) + " →";
      if (next === track?.dataset.last) forward.href = path.href;
    } else {
      forward.href = path.href;
      forward.textContent = t("Final activity","Actividad final") + " →";
    }
    pathNeighbors(path, forward);
  }
  function refresh(state) {
    pathStatus(state);
    if (finish) {
      finish.hidden = false;
      const done = state.done.includes(track.dataset.last);
      finish.setAttribute("aria-pressed",String(done));
      finish.textContent = done ? t("✓ Completed · Undo","✓ Completada · Deshacer")
        : t("Mark session complete","Marcar sesión como completada");
    }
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
      const selected = entry.querySelector('[data-resource="' + resources[state.view] + '"]');
      const clip = state.view === "transcript" && state.clip
        ? entry.querySelectorAll(".chapter-hits a")[state.clip - 1] : null;
      const lab = state.activity && [...entry.querySelectorAll(".activity-hits a")]
        .find(link => link.hash === "#" + state.activity);
      const resumeHere = welcome ? welcome.querySelector("a") : resume;
      resumeHere.href = (clip || selected || last).href;
      if (lab) resumeHere.hash = lab.hash;
      const detail = lab ? lab.textContent : clip ? clip.querySelector("b").textContent
        : selected ? selected.textContent : t("Lesson","Lección");
      const id = entry.querySelector(".entry-meta span").textContent;
      resumeHere.textContent = t("Continue","Continuar") + " · " + id + " / " + detail + " →";
      if (welcome) welcome.querySelector("span").textContent = last.textContent;
    }
    shelf.querySelector(".local-note button").hidden =
      !last && !state.done.length && !state.route;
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
  // Search the local transcript as well as the chapter heading. Preserve
  // original spelling in the excerpt even when the search is accent-free.
  const index = new Map();
  if (shelf) {
    for (const link of shelf.querySelectorAll(".chapter-hits a")) {
      index.set(link, {title:norm(link.textContent), speech:norm(link.dataset.speech)});
    }
  }
  function excerpt(link, query, speech) {
    const text = link.dataset.speech;
    const exact = speech.indexOf(query);
    const term = exact >= 0 ? query : query.split(/\s+/).filter(w => speech.includes(w)).sort((a,b) => b.length - a.length)[0];
    if (!term) return;
    const at = speech.indexOf(term);
    const start = Math.max(0, text.lastIndexOf(" ",Math.max(0,at-38)) + 1);
    const end = text.indexOf(" ", at + term.length + 63);
    const line = document.createElement("small");
    const mark = document.createElement("mark");
    mark.textContent = text.slice(at, at + term.length);
    line.append((start ? "…" : "") + text.slice(start,at),mark,
      text.slice(at + term.length, end < 0 ? text.length : end) + (end < 0 ? "" : "…"));
    link.append(line);
  }
  function filter() {
    const query = norm(shelf.querySelector("input[type=search]").value);
    const mode = shelf.querySelector("select").value;
    const focused = document.activeElement?.closest(".entry");
    let count = 0;
    for (const group of shelf.querySelectorAll(".collection")) {
      let visible = 0;
      for (const entry of group.querySelectorAll(".entry")) {
        const allowed =
          !mode ||
          mode === group.dataset.group ||
          (mode === "short" && Number(entry.dataset.min) < 10) ||
          (mode === "todo" && !entry.querySelector("input").checked);
        const activities = entry.querySelector(".activity-hits");
        let experimentFound = false;
        for (const link of activities.querySelectorAll("a")) {
          link.hidden = !allowed || !query ||
            !matches(link.textContent + " " + link.dataset.terms, query);
          if (!link.hidden) experimentFound = true;
        }
        activities.hidden = !experimentFound;
        const hits = entry.querySelector(".chapter-hits");
        const matching = [];
        for (const link of hits.children) {
          link.querySelector("small")?.remove();
          const {title, speech} = index.get(link);
          link.hidden = true;
          if (!allowed || !query || !matches(title + " " + speech, query)) continue;
          if (!matches(title,query)) excerpt(link,query,speech);
          matching.push(link);
        }
        const found = matching.length > 0;
        hits.hidden = !found;
        const more = entry.querySelector(".more-hits");
        more.hidden = matching.length <= 3;
        const show = expanded => {
          matching.forEach((link,i) => link.hidden = !expanded && i >= 3);
          more.setAttribute("aria-expanded",String(expanded));
          more.textContent = expanded ? t("Show fewer", "Ver menos")
            : t("Show all matches", "Ver todas las coincidencias") + " (" + matching.length + ")";
        };
        show(false);
        more.onclick = () => show(more.getAttribute("aria-expanded") !== "true");
        const body = [
          entry.dataset.terms,
          entry.dataset.key,
          entry.querySelector("h3").textContent,
          entry.querySelector(".example-link").textContent,
        ].join(" ");
        entry.hidden = !allowed || !(found || experimentFound || matches(body, query));
        if (!entry.hidden) visible++;
      }
      group.hidden = !visible;
      count += visible;
    }
    shelf.querySelector(".tally").textContent =
      count +
      (count === 1 ? t(" session", " sesión") : t(" sessions", " sesiones"));
    shelf.querySelector(".no-match").hidden = count > 0;
    // In the unfinished list the just-completed row disappears under the
    // keyboard user. Continue with the next row, even across sections.
    if (focused?.hidden) {
      const entries = [...shelf.querySelectorAll(".entry")];
      const pos = entries.indexOf(focused);
      const next = entries.slice(pos + 1).find(e => !e.hidden)
        || entries.slice(0, pos).reverse().find(e => !e.hidden);
      (next?.querySelector("[data-complete]") || shelf.querySelector("select")).focus();
    }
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
  if (track || shelf || picker) {
    refresh(load());
    window.addEventListener("pageshow", () => refresh(load()));
    window.addEventListener("storage", (e) => {
      if (e.key === storageKey) refresh(load());
    });
  }

  // These anchors refer to the same content in both editions.
  function languageLinks() {
    const hash = location.hash;
    const target = document.getElementById(hash.slice(1));
    const shared = /^#(clip-\d+|route-[1-5]|stages|finders|project|missions|task-[1-4]|worked|apply|compare|predict|browse|run-[0-3]|desk)$/.test(hash);
    let destination = target && (shared ||
      target.matches(".reading-heading, #trace, #tasks, .film, .course-lab, .lab-brief, .lab-guide, .lab-setup")) ? hash : "";
    if (document.querySelector(".reading") && hash === t("#chapters", "#cap%C3%ADtulos"))
      destination = t("#capítulos", "#chapters");
    for (const link of document.querySelectorAll(".topbar a[hreflang]"))
      if (!document.body.classList.contains("page-lab"))
        link.hash = currentActivity || activeLab || destination;
  }
  languageLinks();
  window.addEventListener("hashchange", languageLinks);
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
  const jump = document.querySelector(".chapter-select");
  if (jump) {
    const select = jump.querySelector("select");
    const align = () => {
      if (/^#clip-\d+$/.test(location.hash)) select.value = location.hash.slice(1);
    };
    align();
    window.addEventListener("hashchange", align);
    jump.hidden = false;
    jump.querySelector("button").onclick = () => {
      const section = document.getElementById(select.value);
      if (!section) return;
      input.value = "";
      search();
      location.hash = section.id;
      section.tabIndex = -1;
      section.focus({preventScroll:true});
      section.scrollIntoView();
    };
  }
  input.addEventListener("input", search);
  window.addEventListener("pageshow", search);
})();
