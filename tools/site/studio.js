// Every drawing, caption and decision is a function of one continuous playhead.
// Normalized stage times let the learner rewind through motion, not just stills.
(() => {
  const t = (en, es) =>
    document.documentElement.lang.startsWith("es") ? es : en;
  const adjust = /* exercise */ null;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => x * x * (3 - 2 * x);
  const between = (a, b, x) => a + (b - a) * x;

  function track(el) {
    const { k, fade, number, trace } = el.dataset;
    if (k) {
      const points = k
        .split(";")
        .filter((row) => row.trim())
        .map((row) => {
          const [time, x = 0, y = 0, scale = 1, alpha = 1, angle = 0] = row
            .trim()
            .split(/\s+/)
            .map(Number);
          return [time, x, y, scale, alpha, angle];
        });
      return (time) => {
        const i = points.findIndex((p) => p[0] >= time);
        const b = points[i] || points.at(-1);
        const a = points[i - 1] || b;
        const f = a === b ? 0 : ease((time - a[0]) / (b[0] - a[0]));
        const v = (j) => between(a[j], b[j], f);
        el.setAttribute(
          "transform",
          `translate(${v(1)} ${v(2)}) rotate(${v(5)}) scale(${v(3)})`,
        );
        el.setAttribute("opacity", v(4));
      };
    }
    const [a, b, c, d] = (fade || trace || number)
      .trim()
      .split(/\s+/)
      .map(Number);
    const ratio = (time) => clamp((time - a) / (b - a));
    if (number)
      return (time) =>
        (el.textContent = Math.round(between(c, d, ease(ratio(time)))));
    if (trace) {
      el.setAttribute("pathLength", "1");
      el.setAttribute("stroke-dasharray", "1 1");
      return (time) => el.setAttribute("stroke-dashoffset", 1 - ratio(time));
    }
    return (time) =>
      el.setAttribute(
        "opacity",
        Math.min(
          ratio(time),
          d === undefined ? 1 : clamp((d - time) / (d - c)),
        ),
      );
  }
  for (const panel of document.querySelectorAll(".inquiry")) {
    const form = panel.querySelector("form");
    const replies = [...form.querySelectorAll("[data-valid]")];
    const submit = form.querySelector("button");
    const show = (value) => {
      replies.forEach((reply, i) => (reply.hidden = i !== value));
      form.querySelectorAll("label").forEach((label, i) => {
        if (i === value) label.dataset.result = replies[i].dataset.valid;
        else delete label.dataset.result;
      });
    };
    form.onchange = () => show(-1);
    form.onsubmit = (event) => {
      event.preventDefault();
      const answer = +form.elements.claim.value;
      show(answer);
      if (replies[answer].dataset.valid === "1")
        panel.querySelector("details").open = true;
      submit.textContent = t("Check again", "Volver a comprobar");
    };
    form.hidden = false;
  }
  // Preview only the shared evidence. Keep both decisions for the full case.
  for (const cover of document.querySelectorAll(".case-cover")) {
    const art = cover.querySelector(".seq-field");
    const update = Array.from(
      art.querySelectorAll("[data-k],[data-fade],[data-number],[data-trace]"),
      track,
    );
    let frame = 0;
    const paint = (time) => update.forEach((fn) => fn(time));
    const preview = () => {
      if (reduced.matches || frame) return;
      const start = performance.now();
      const next = (now) => {
        const progress = clamp((now - start) / 3250);
        paint(progress * 2);
        if (progress < 1) frame = requestAnimationFrame(next);
      };
      frame = requestAnimationFrame(next);
    };
    const finish = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      paint(0);
    };
    cover.onpointerenter = (e) => {
      if (e.pointerType === "mouse") preview();
    };
    cover.onpointerleave = finish;
    cover.onfocus = preview;
    cover.onblur = finish;
    paint(0);
    art.hidden = false;
  }
  for (const box of document.querySelectorAll(".film")) {
    const table = box.querySelector(".film-table");
    const one = (s) => table.querySelector(s),
      all = (s) => Array.from(table.querySelectorAll(s));
    const media = one(".seq-field"),
      notes = all("[data-note]"),
      buttons = all(".seq-switch button");
    const chapters = all("[data-chapter]");
    const max = notes.length - 1,
      fork = Number(box.dataset.fork);
    const seek = one(".film-seek input"),
      play = one("[data-play]"),
      speed = one("[data-speed]");
    const paths = all("[data-route]");
    const tracks = all("[data-k],[data-fade],[data-number],[data-trace]").map(
      track,
    );
    let hold = 0,
      time = 0,
      route = -1,
      frame = 0,
      previous = 0,
      visible = -1,
      lastPaint = -1;
    const waiting = () => time === fork && route === -1;
    const rate = () => Number(speed.value);
    const zoom = one("[data-zoom]");
    const dialog = document.createElement("dialog");
    dialog.setAttribute("aria-labelledby", box.getAttribute("aria-labelledby"));
    box.append(dialog);
    const slider = one("[data-adjust]");
    if (slider)
      slider.oninput = () => {
        box.toggleAttribute("data-adjusted", true);
        buttons.forEach((b) => b.setAttribute("aria-pressed", "false"));
        one(".adjustment b").textContent = slider.value;
        one(".film-note output").textContent = adjust(media, +slider.value, t);
        one(".film-note output").hidden = false;
        notes[max].hidden = true;
      };
    function controls() {
      box.toggleAttribute("data-playing", !!frame);
      box.toggleAttribute("data-waiting", waiting());
      const [icon, label] = frame
        ? ["Ⅱ", t("Pause", "Pausa")]
        : waiting()
          ? ["↓", t("Choose", "Elige")]
          : time >= max
            ? ["↻", t("Replay", "Repetir")]
            : time === 0
              ? ["▶", t("Play", "Iniciar")]
              : ["▶", t("Resume", "Seguir")];
      play.textContent = icon + " " + label;
      play.setAttribute("aria-label", (play.title = label));
      if (chapters.length) {
        const end = one("[data-end]");
        end.title = route === -1 ? t("Skip to the decision", "Ir a la decisión")
          : t("Show result", "Ver resultado");
        end.setAttribute("aria-label", end.title);
      }
      one("[data-prev]").disabled = time <= 0;
      one("[data-next]").disabled = one("[data-end]").disabled = time === max;
      if (
        document.activeElement?.disabled &&
        table.contains(document.activeElement)
      )
        play.focus({ preventScroll: true });
    }
    function select(value) {
      route = value;
      box.dataset.variant = String(route);
      buttons.forEach((b, i) =>
        b.setAttribute("aria-pressed", String(i === route)),
      );
      paths.forEach(
        (el) =>
          (el.style.display =
            Number(el.dataset.route) === Math.max(0, route) ? "" : "none"),
      );
      visible = -1;
    }
    function draw() {
      const stage = Math.floor(time);
      const position = reduced.matches ? stage : time;
      if (position !== lastPaint) {
        for (const update of tracks) update(position);
        lastPaint = position;
      }
      seek.value = time;
      if (stage === visible) return;
      visible = stage;
      if (slider) {
        box.removeAttribute("data-adjusted");
        one(".film-note output").hidden = true;
        one(".adjustment").hidden = stage !== max;
        one(".film-note output").textContent = "";
        slider.value = slider.dataset.presets.split(" ")[Math.max(0, route)];
        one(".adjustment b").textContent = slider.value;
        buttons.forEach((b, i) =>
          b.setAttribute("aria-pressed", String(i === route)),
        );
      }
      box.dataset.step = String(stage);
      chapters.forEach((button, i) => {
        if (i === stage) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
      });
      const current = notes[stage];
      for (const note of notes) note.hidden = note !== current;
      Array.from(current.querySelectorAll("span")).forEach(
        (s, i) => (s.hidden = i !== Math.max(0, route)),
      );
      const label = stage + 1 + " / " + (max + 1);
      one("[data-count]").textContent = label;
      seek.setAttribute(
        "aria-valuetext",
        label + " · " + current.querySelector("b").textContent,
      );
      controls();
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      controls();
    }
    function jump(n) {
      stop();
      hold = 0;
      time = Math.max(0, Math.min(max, n));
      if (time > fork && route === -1 && chapters.length) {
        time = fork;
        draw();
        controls();
        choose();
        return;
      }
      if (time > fork && route === -1) select(0);
      draw();
      controls();
    }
    function tick(now) {
      const n = Math.floor(time);
      const dt = Math.max(0, Math.min(100, now - previous)) * rate();
      previous = now;
      // Hold briefly at each complete piece of evidence before the next move.
      const next =
        time + Math.max(0, dt - hold) / (n === max - 1 ? 3000 : 2700);
      hold = Math.max(0, hold - dt);
      if (Math.floor(next) > n) hold = 600;
      if (route === -1 && next >= fork) time = fork;
      else time = Math.min(next, max);
      draw();
      if (waiting() || time === max) {
        stop();
        if (
          waiting() &&
          one(".film-choice").getBoundingClientRect().bottom > innerHeight
        )
          one(".film-choice").scrollIntoView({
            block: "end",
            behavior: "instant",
          });
      } else frame = requestAnimationFrame(tick);
    }
    function start() {
      stop();
      hold = 0;
      document.dispatchEvent(new CustomEvent("kin-play", { detail: box }));
      previous = performance.now();
      frame = requestAnimationFrame(tick);
      controls();
      if (!dialog.open && media.getBoundingClientRect().top < 55)
        media.scrollIntoView({ block: "start", behavior: "instant" });
    }
    function choose() {
      buttons[0].focus({ preventScroll: true });
      one(".film-choice").scrollIntoView({
        block: "nearest",
        behavior: "instant",
      });
    }
    play.onclick = () => {
      if (frame) return stop();
      if (waiting()) return choose();
      if (time === max) jump(0);
      start();
    };
    buttons.forEach(
      (b, i) =>
        (b.onclick = () => {
          const run = waiting() || !!frame || (time === 0 && !reduced.matches);
          stop();
          select(i);
          draw();
          if (run) start();
        }),
    );
    chapters.forEach((b, i) => (b.onclick = () => jump(i)));
    one("[data-prev]").onclick = () => jump(Math.ceil(time) - 1);
    one("[data-next]").onclick = () =>
      waiting() ? choose() : jump(Math.floor(time) + 1);
    one("[data-end]").onclick = () => {
      jump(max);
      if (!dialog.open && one(".film-choice").getBoundingClientRect().bottom > innerHeight)
        one(".film-choice").scrollIntoView({ block: "end", behavior: "instant" });
    };
    one("[data-reset]").onclick = () => {
      select(-1);
      jump(0);
    };
    seek.oninput = () => jump(+seek.value);
    seek.onkeydown = (e) => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key))
        return;
      e.preventDefault();
      jump(
        ["ArrowLeft", "ArrowDown"].includes(e.key)
          ? Math.ceil(time) - 1
          : Math.floor(time) + 1,
      );
    };
    const expand = zoom.getAttribute("aria-label");
    zoom.onclick = () => {
      if (dialog.open) return dialog.close();
      dialog.append(table);
      dialog.showModal();
      zoom.setAttribute(
        "aria-label",
        (zoom.title = t("Close expanded view", "Cerrar vista ampliada")),
      );
      zoom.focus({ preventScroll: true });
    };
    dialog.onclose = () => {
      box.querySelector("header").after(table);
      zoom.setAttribute("aria-label", (zoom.title = expand));
      zoom.focus({ preventScroll: true });
    };
    dialog.onclick = (e) => {
      if (e.target === dialog) dialog.close();
    };
    document.addEventListener("kin-play", (e) => {
      if (e.detail !== box && frame) stop();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
    });
    all("button[aria-label]").forEach(
      (b) => (b.title = b.getAttribute("aria-label")),
    );
    select(-1);
    draw();
    table.hidden = false;
    box.querySelector("details").open = false;
  }
})();
