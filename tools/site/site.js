(function () {
  // Exclusive details groups only allow one open answer at a time.
  let printState;
  window.addEventListener("beforeprint", function () {
    if (printState) return;
    printState = Array.from(document.querySelectorAll("details"), (el) => ({
      el, open: el.open, name: el.getAttribute("name"),
    }));
    for (const { el } of printState) {
      el.removeAttribute("name");
      el.open = true;
    }
  });
  window.addEventListener("afterprint", function () {
    if (!printState) return;
    for (const { el, open } of printState) el.open = open;
    for (const { el, name } of printState)
      if (name !== null) el.setAttribute("name", name);
    printState = null;
  });

  // Reveal the selected tab without scrolling the lesson vertically.
  function revealCurrent() {
    for (const row of document.querySelectorAll(".tabs, .topnav")) {
      const active = row.querySelector("[aria-current]");
      if (!active || row.scrollWidth <= row.clientWidth) continue;
      const item = active.getBoundingClientRect();
      const box = row.getBoundingClientRect();
      row.scrollLeft += item.left - box.left + (item.width - box.width) / 2;
    }
  }
  revealCurrent();
  window.addEventListener("resize", revealCurrent);

  function ready(fn) {
    if (document.readyState === "loading")
      document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  ready(function () {
    // 2. Click-to-load video: the page shows the thumbnail; YouTube (no-cookie domain) loads on press.
    document.querySelectorAll(".yt-facade").forEach(function (box) {
      var link = box.querySelector(".yt-link");
      if (!link) return;
      link.addEventListener("click", function (e) {
        e.preventDefault();
        var f = document.createElement("iframe");
        f.src =
          "https://www.youtube-nocookie.com/embed/" +
          encodeURIComponent(box.dataset.yt) +
          "?autoplay=1&rel=0";
        f.title = (link.querySelector("img") || {}).alt || "Video";
        f.allow =
          "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        f.allowFullscreen = true;
        f.referrerPolicy = "strict-origin-when-cross-origin";
        box.classList.add("playing");
        box.replaceChildren(f);
        f.focus();
      });
    });

    // 3. A wide table that scrolls sideways gets a visible cue.
    function tableCues() {
      document.querySelectorAll(".table-wrap").forEach(function (w) {
        if (w.querySelector("td[width], td[valign]")) return; // layout tables of the README
        var cue =
          w.nextElementSibling &&
          w.nextElementSibling.classList.contains("scroll-cue")
            ? w.nextElementSibling
            : null;
        var wide = w.scrollWidth > w.clientWidth + 2;
        if (wide && !cue && w.dataset.hint) {
          cue = document.createElement("p");
          cue.className = "scroll-cue";
          cue.textContent = "← " + w.dataset.hint + " →";
          w.after(cue);
        }
        if (cue) cue.hidden = !wide;
      });
    }
    tableCues();
    window.addEventListener("resize", tableCues);
    window.addEventListener("load", tableCues);

    // 4. Worksheets: one button opens or closes every answer.
    document.querySelectorAll(".answers-list").forEach(function (list) {
      var items = list.querySelectorAll("details.answer");
      if (items.length < 2) return;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "open-all";
      b.textContent = list.dataset.open;
      b.addEventListener("click", function () {
        var open = Array.from(items).some(function (item) {
          return !item.open;
        });
        items.forEach(function (d) {
          d.open = open;
        });
        var outer = list.querySelector("details.answers");
        if (outer && open) outer.open = true;
        b.textContent = open ? list.dataset.close : list.dataset.open;
      });
      list.prepend(b);
    });

    // Keep the group control in sync when individual answers change.
    document.querySelectorAll(".answers-list").forEach(function (list) {
      var toggle = list.querySelector(".open-all");
      if (!toggle) return;
      list.addEventListener(
        "toggle",
        function () {
          toggle.textContent = list.querySelector("details.answer:not([open])")
            ? list.dataset.open
            : list.dataset.close;
        },
        true,
      );
    });
  });
})();

// Each experiment has two inputs. Its answer key is also available without JavaScript.
document.querySelectorAll(".simulation").forEach(function (lab) {
  const form = lab.querySelector("form");
  const out = form.querySelector("output");
  const counter = form.querySelector(".counter");
  const tested = new Set();
  const es = document.documentElement.lang.startsWith("es");
  form.hidden = false;
  form.addEventListener("change", function (event) {
    out.hidden = true;
    if (event.target.name !== "prediction") {
      form.querySelectorAll('[name="prediction"]').forEach((radio) => {
        radio.checked = false;
      });
    }
  });
  form.addEventListener("reset", function () {
    out.hidden = true;
    counter.textContent = "";
    tested.clear();
  });
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const input = new FormData(form);
    const index =
      2 * Number(input.get("setting-0")) + Number(input.get("setting-1"));
    const row = lab.querySelectorAll("[data-outcome]")[index];
    const hit = row.dataset.outcome === input.get("prediction");
    const feedback = hit
      ? es
        ? "Acertaste"
        : "Correct"
      : es
        ? "Revisa tu predicción"
        : "Check your prediction";
    tested.add(index);
    out.classList.toggle("hit", hit);
    const heading = document.createElement("strong");
    heading.textContent =
      feedback + " · " + row.querySelector("strong").textContent;
    out.replaceChildren(heading, row.querySelector("span").textContent);
    out.hidden = false;
    counter.textContent =
      tested.size +
      (es ? " de 4 combinaciones probadas." : " of 4 combinations tested.");
  });
});

// Swap complete, self-contained SVGs so a preview works without network requests.
for (const figure of document.querySelectorAll(".viz")) {
  const images = [...figure.querySelectorAll("[data-row]")];
  const show = (index) => {
    for (const image of images) image.hidden = Number(image.dataset.row) !== index;
    const label = figure.querySelector("figcaption > span");
    label.textContent = images[index].alt;
    if (figure.dataset.mode === "gallery") {
      for (const link of figure.closest("li").querySelectorAll(".enter")) {
        link.hash = "run-" + index;
      }
    }
  };
  const cycle = figure.querySelector(".cycle");
  if (cycle) {
    show(images.findIndex(image => !image.hidden));
    cycle.hidden = false;
    cycle.addEventListener("click", () => {
      // Gray code changes just one of the two settings at a time.
      const next = [1, 3, 0, 2];
      show(next[images.findIndex(image => !image.hidden)]);
    });
  }
  if (figure.dataset.mode === "live") {
    const form = figure.closest(".simulation").querySelector("form");
    const preset = /^#run-([0-3])$/.exec(location.hash);
    if (preset) {
      form.elements["setting-0"].value = String(Number(preset[1]) >> 1);
      form.elements["setting-1"].value = String(Number(preset[1]) % 2);
    }
    const sync = () => show(2 * Number(form.elements["setting-0"].value)
      + Number(form.elements["setting-1"].value));
    sync();
    form.addEventListener("change", sync);
    form.addEventListener("reset", () => show(0));
    window.addEventListener("pageshow", sync);
  }
}
