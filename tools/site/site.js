// The only script this site loads. No tracking, and no request to another host until a visitor presses play.
(function () {
  // 1. Print: open every <details>, then put each one back.
  var opened = [];
  window.addEventListener("beforeprint", function () {
    opened = [];
    document.querySelectorAll("details:not([open])").forEach(function (d) {
      d.open = true;
      opened.push(d);
    });
  });
  window.addEventListener("afterprint", function () {
    opened.forEach(function (d) {
      d.open = false;
    });
    opened = [];
  });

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
