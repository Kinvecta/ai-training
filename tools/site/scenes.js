// Each figure can be studied independently. Timers only run on request.
(() => {
  const t = (en, es) => (document.documentElement.lang.startsWith("es") ? es : en);
  // Decorative SVG. The live caption and both complete paths carry the same evidence in text.
  function illustrate(svg, lesson, step, variant) {
    const alt = Boolean(variant);
    const navy = "#0a1a2f",
      ink = "#102f51",
      steel = "#98c5ff",
      white = "#f0f7ff",
      gold = "#ffd36c",
      mint = "#5de4b6",
      red = "#ffa08e",
      muted = "#6684a4",
      accent = "var(--accent)";
    const frame = document.createDocumentFragment();
    function mark(tag, attrs, parent = frame) {
      const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      parent.append(el);
      return el;
    }
    const rect = (x, y, width, height, fill, stroke = "none", rx = 5) =>
      mark("rect", { x, y, width, height, fill, stroke, rx, "stroke-width": 1.6 });
    const dot = (cx, cy, r, fill, stroke = "none") =>
      mark("circle", { cx, cy, r, fill, stroke, "stroke-width": 2 });
    const line = (d, stroke = steel, w = 2) =>
      mark("path", {
        d,
        stroke,
        fill: "none",
        "stroke-linejoin": "round",
        "stroke-linecap": "round",
        "stroke-width": w,
      });
    function text(x, y, message, fill = white, size = 16) {
      const label = mark("text", { x, y, fill, "font-size": size, "text-anchor": "middle" });
      label.textContent = message;
      return label;
    }
    function reveal(el, delay = 0, name = "seq-reveal") {
      el.setAttribute("class", name);
      el.style.animationDelay = delay + "ms";
    }
    function flag(x, y, pass) {
      const c = pass == null ? gold : pass ? mint : red;
      dot(x, y, 11, c, navy);
      if (pass == null) text(x, y + 6, "?", navy, 16);
      else reveal(line(pass ? `M${x - 5} ${y}l4 4 7-8` : `M${x - 4} ${y - 4}l8 8m0-8-8 8`, navy, 2.8));
    }
    function arrow(x, y, end, color = accent) {
      line(`M${x} ${y}H${end - 4}`, color, 2.5).setAttribute("class", "seq-scan");
      line(`M${end - 9} ${y - 6}l7 6-7 6`, color, 2.5);
    }
    function page(x, y, tone = steel) {
      rect(x, y, 39, 51, ink, tone);
      line(`M${x + 8} ${y + 13}h23m-23 10h22m-22 10h12`, tone, 3);
    }
    function envelope(x, y, c) {
      rect(x, y, 51, 35, ink, c);
      line(`M${x + 2} ${y + 3}l23 18 24-18`, c);
    }
    switch (lesson) {
      case "2": {
        // The printer rejects extra words even when the code is right.
        const a = alt ? 13 : 20,
          b = alt ? 14 : 20;
        const count = [0, a, 0, b, b][step];
        rect(26, 6, 84, 42, white);
        rect(7, 24, 122, 55, ink, steel, 9);
        dot(114, 37, 4, step === 0 ? gold : count === 20 ? mint : alt ? red : steel);
        rect(17, 51, 102, 14, navy);
        reveal(rect(21, 57, 94, 44, white), 0, "seq-feed");
        reveal(text(68, 85, alt && step >= 3 ? t("Bin B-07", "Ubic. B-07") : "B-07", navy, 16), 0, "seq-feed");
        text(
          68,
          123,
          step === 0
            ? t("Target", "Objetivo")
            : step === 2
              ? "A → B"
              : step < 2
                ? t("Model A", "Modelo A")
                : t("Model B", "Modelo B"),
          gold,
        );
        const n = step === 4 ? 2 : 1;
        for (let j = 0; j < n; j++) {
          const passed = step === 4 ? (j === 0 ? 14 : 20) : count;
          const y = step === 4 ? 10 + 61 * j : 20;
          for (let i = 0; i < 20; i++) {
            const x = 153 + (i % 10) * 18,
              yy = y + Math.floor(i / 10) * 18;
            reveal(
              rect(x, yy, 14, 14, !passed ? ink : i < passed ? mint : red, passed ? "none" : muted, 3),
              i * 43,
            );
            if (passed && i >= passed) line(`M${x + 4} ${yy + 4}l6 6m-6 0 6-6`, navy, 1.5);
          }
          if (step === 4)
            text(
              240,
              y + 49,
              (j ? t("Code", "Código") : t("Describe", "Describe")) + " · " + passed + "/20",
              alt === Boolean(j) ? steel : accent,
              15,
            );
          else
            text(
              240,
              94,
              passed
                ? passed + " / 20"
                : step === 0
                  ? t("20 orders", "20 órdenes")
                  : t("Same orders", "Mismas órdenes"),
              accent,
              passed ? 25 : 17,
            );
        }
        break;
      }
      case "3": {
        const mismatches = [t("Spent", "Gasto"), t("Phase 2", "Fase 2"), t("Director", "Directora")];
        const target = ["$4.2M", t("Mar 15", "15 mar"), t("“no further…”", "“no habrá…”")];
        const context = [t("Budget", "Presupuesto"), t("Final", "Final"), t("Unnamed", "Sin autor")];
        const i = Math.min(step, 2);
        for (const [x, label] of [
          [6, t("Memo", "Fuente")],
          [190, t("Draft", "Borrador")],
        ]) {
          rect(x, 7, 140, 116, white, steel, 9);
          text(x + 70, 30, label, ink);
          line(`M${x + 12} 39h116`, "#a0b3ca");
        }
        arrow(153, 66, 184);
        if (step < 3) {
          text(76, 68, target[i], navy, i === 2 ? 16 : 19);
          text(76, 96, context[i], ink);
          reveal(rect(197, 47, 126, 28, alt ? "#abebd5" : "#fff0ad"));
          text(260, 67, target[i], navy, i === 2 ? 16 : 19);
          text(260, 96, alt ? context[i] : mismatches[i], ink);
          flag(314, 111, alt);
        } else {
          for (let j = 0; j < 3; j++) {
            text(76, 61 + 24 * j, context[j], navy, 15);
            text(250, 61 + 24 * j, alt ? context[j] : mismatches[j], navy, 15);
            flag(311, 56 + 24 * j, alt);
          }
        }
        break;
      }
      case "4": {
        const known = step >= 3,
          rule = (step === 4 && alt) || step === 5;
        for (let i = 0; i < 6; i++) {
          const x = 9 + (i % 3) * 62,
            y = 12 + Math.floor(i / 3) * 50;
          const color = !known ? steel : i < 3 ? mint : i === 5 ? red : gold;
          rect(x + 12, y, 19, 9, color);
          rect(x, y + 6, 47, 31, ink, color);
          dot(x + 24, y + 21, 10, navy, color);
          dot(x + 21, y + 18, 2.5, color);
          if (known && i >= 3) flag(x + 42, y + 32, false);
        }
        text(
          94,
          124,
          known ? t("3 available", "3 disponibles") : t("6 cameras", "6 cámaras"),
          known ? mint : steel,
        );
        line("M201 8v114", muted);
        dot(264, 26, 13, accent);
        line("M242 66v-8q0-13 22-13t22 13v8", accent, 8);
        text(264, 96, rule ? t("Max. 1", "Máx. 1") : t("Wants 2", "Pide 2"), rule ? gold : white, 17);
        text(264, 121, t("Visitor", "Visitante"), steel, 15);
        if (step <= 2) {
          const x = alt ? 264 : 31 + step * 62;
          const y = alt ? 28 + step * 9 : 33;
          reveal(dot(x, y, 26, "#ffdb7726", gold));
          line(`M${x + 20} ${y + 19}l11 12`, gold, 6);
        }
        if (step === 4 && !alt) {
          dot(201, 57, 15, navy, gold);
          line("M201 47v10l-7 4", gold, 2.5);
        }
        if (step === 5) {
          if (alt) line("M220 81h-38m8-6-8 6 8 6", gold, 2.5);
          else arrow(192, 81, 225, gold);
        }
        break;
      }
      case "5": {
        const fields = [t("Title", "Título"), t("Artist", "Artista"), t("Year", "Año"), "SAMPLE-18"];
        rect(4, 4, 125, 124, ink, steel, 10);
        fields.forEach((name, i) => {
          const y = 10 + i * 29;
          const omit = i === 3 && step >= 2 && alt;
          rect(10, y, 113, 24, i === 3 ? red : white);
          text(66, y + 18, name, navy, 15);
          if (omit) line(`M13 ${y + 12}h107`, navy, 2.3);
          if (step >= 2 && !omit) {
            const field = rect(157, y, 45, 24, i === 3 ? red : mint);
            const value = line(`M166 ${y + 12}h27`, ink, 3);
            if (step === 2) {
              reveal(field, i * 230 + 470);
              reveal(value, i * 230 + 470);
            }
          }
        });
        if (step === 1) {
          line("M164 58v-9a15 15 0 0 1 30 0v9", gold, 5);
          rect(157, 58, 44, 35, ink, gold);
          dot(179, 75, 4, gold);
        }
        if (step >= 3) {
          arrow(209, 63, 258, step === 4 && !alt ? red : gold);
          if (step === 4) flag(230, 63, alt);
        }
        rect(264, 33, 66, 65, ink, step >= 3 ? mint : muted, 11);
        text(297, 72, "API", white, 21);
        if (step >= 3) flag(317, 36, true);
        break;
      }
      case "6": {
        const failed = alt && step >= 3;
        dot(36, 45, 26, ink, step === 0 ? gold : steel);
        line("M36 27v18l-12 7", white, 3);
        text(36, 95, "08:00", steel);
        if (step >= 1) arrow(68, 44, 93);
        for (let i = 0; i < 5; i++) {
          const x = 95 + i * 6,
            y = 12 + i * 4;
          const sheet = rect(x, y, 38, 43, ink, step >= 1 ? steel : muted, 4);
          if (step === 1) reveal(sheet, i * 70);
        }
        line("M127 40h22m-22 9h17m-17 9h20", steel);
        text(126, 95, step >= 2 ? "v2" : t("5 files", "5 archivos"), step >= 2 ? gold : white);
        if (step >= 2) arrow(163, 45, 187);
        const status = step >= 3 ? (failed ? red : mint) : muted;
        rect(192, 8, 32, 70, ink, status, 12);
        for (let i = 0; i < 4; i++)
          dot(208, 21 + i * 15, 4.5, step < 3 ? muted : i === 3 && failed ? red : mint);
        text(208, 95, step >= 3 ? (failed ? "3 / 4" : "4 / 4") : "?", status === muted ? steel : status);
        if (step >= 4) {
          arrow(228, 43, 268, failed ? red : mint);
          flag(245, 43, !failed);
        }
        envelope(275, 26, step === 5 && !failed ? mint : muted);
        if (step === 5) flag(316, 66, !failed);
        text(300, 95, step === 5 ? (failed ? "0" : "1") : "—", step === 5 ? status : steel, 20);
        const caption = [
          t("Start", "Inicio"),
          t("Collect", "Reunir"),
          t("Draft", "Redactar"),
          t("Check links", "Revisar enlaces"),
          failed ? t("Investigate", "Investigar") : t("Approved", "Aprobado"),
          failed ? t("On hold", "En espera") : t("Delivered", "Entregado"),
        ];
        reveal(text(168, 123, caption[step], failed ? red : gold));
        break;
      }
      case "7": {
        // Restricting tool access contains disclosure while a biased draft remains possible.
        page(15, 31, steel);
        text(35, 107, "PDF", white);
        if (step >= 1) {
          flag(56, 37, null);
          arrow(63, 59, 112, gold);
        }
        rect(118, 33, 68, 57, ink, accent, 10);
        text(152, 68, t("AI", "IA"), accent, 22);
        const blocked = step >= 2 && alt;
        line("M186 52H204Q213 52 213 43V32H273", step < 2 ? muted : blocked ? red : mint, 2.5);
        line("M186 70H204Q213 70 213 79V99H273", step < 3 ? muted : red, 2.5);
        rect(277, 8, 44, 44, ink, steel);
        line("M277 23h44m-44 14h44m-29-29v44m14-44v44", steel);
        envelope(274, 81, alt ? muted : steel);
        if (step >= 2) flag(243, 32, !blocked);
        if (step >= 3) flag(243, 99, false);
        if (step === 4) {
          reveal(rect(116, 109, 22, 14, steel));
          reveal(rect(143, 96, 22, 27, gold));
          reveal(rect(170, 114, 22, 9, steel));
          flag(194, 107, null);
        } else
          text(152, 117, alt ? t("Bids only", "Solo ofertas") : t("Full access", "Acceso amplio"), white, 15);
        break;
      }
      case "8": {
        if (!alt) {
          for (let i = 0; i < 5; i++) {
            const y = 6 + i * 24;
            rect(8, y, 62, 19, ink, steel);
            line(`M16 ${y + 9}h28`, steel, 2.5);
            line(`M70 ${y + 10}H87Q95 ${y + 10} 95 66H120`, step > 0 ? accent : muted).setAttribute(
              "class",
              "seq-scan",
            );
          }
          page(121, 40, step > 0 ? accent : steel);
          if (step >= 2) {
            arrow(165, 65, 212);
            flag(190, 65, true);
          }
          envelope(222, 46, step >= 2 ? mint : muted);
          if (step >= 2) {
            text(220, 23, t("Stage 3", "Etapa 3"), gold);
            text(220, 111, t("Monday · 08:00", "Lunes · 08:00"), white);
          }
          if (step > 2) {
            line("M294 12v106", gold, 3);
            if (step === 3) {
              line("M307 53h17v8a8.5 8.5 0 0 1-17 0Zm5-7v7m7-7v7m-4 16v8", gold, 2.5);
            } else flag(315, 63, true);
          }
        } else {
          rect(122, 25, 118, 101, "#243e57", gold, 6);
          for (let i = 0; i <= 4; i++) text(63 + i * 59, 18, 8 + i, i >= 1 && i <= 3 ? gold : steel, 15);
          ["Ari", "Sol", "Luz"].forEach((name, i) => text(27, 49 + 32 * i, name, white));
          rect(63, 34, 236, 19, mint);
          rect(181, 66, 118, 19, steel);
          const pending = rect(63, 98, 236, 19, "none", step === 4 ? gold : muted);
          pending.setAttribute("stroke-dasharray", "5 4");
          text(181, 113, step === 4 ? t("Morning?", "¿Por la mañana?") : "?", gold, 15);
          if (step >= 1) flag(316, 43, true);
          if (step >= 2) flag(316, 75, false);
          if (step >= 3) flag(316, 107, null);
        }
        break;
      }
      case "A": {
        const moved = alt && step > 0;
        rect(4, 7, 117, 118, ink, steel, 10);
        text(62, 33, "R17 · v4", steel, 17);
        text(62, 67, "14:00", white, 24);
        if (step > 0) flag(62, 99, true);
        else text(62, 103, "?", gold, 22);
        arrow(130, 56, 204, step >= 3 ? (moved ? red : mint) : gold);
        text(167, 36, step >= 2 ? "v4" : "MCP", gold);
        if (step >= 3) text(167, 85, moved ? "412" : "✓", moved ? red : mint, 22);
        rect(214, 7, 118, 118, ink, steel, 10);
        text(273, 30, moved ? "R17 · v5" : "R17 · v4", steel);
        [
          [14, 40],
          [16, 80],
        ].forEach(([hour, y], index) => {
          const active = Number(moved) === index;
          const cancelled = active && step >= 3 && !moved;
          const slot = rect(222, y, 102, 32, active && !cancelled ? accent : navy, active ? accent : muted);
          if (step === 1 && moved && active) reveal(slot);
          text(273, y + 23, hour + ":00", active && !cancelled ? navy : steel, 18);
          if (cancelled) line(`M234 ${y + 16}h79`, red, 3);
        });
        if (step === 4) flag(316, moved ? 111 : 68, moved ? null : true);
        break;
      }
      case "B": {
        const test = step >= 3,
          ready = step === 4;
        rect(135, 4, 66, 32, ink, step >= 2 ? mint : steel);
        text(168, 26, "M", white, 18);
        if (step >= 2) flag(202, 14, true);
        line("M135 20H66v21M201 20h69v14", step >= 2 ? mint : steel).setAttribute("class", "seq-scan");
        // Two different processors need their own playback evidence.
        rect(15, 42, 102, 58, ink, steel);
        line("M5 102h122l-7 5H12Z", steel, 2.2);
        rect(235, 30, 70, 74, ink, steel);
        line("M269 105v7m-15 0h30", steel, 3);
        text(66, 76, "X", white, 21);
        text(270, 72, "Y", white, 21);
        text(66, 126, "amd64", steel, 15);
        text(270, 129, "arm64", steel, 15);
        if (step >= 1) {
          flag(112, 46, true);
          flag(305, 36, true);
        }
        if (test) {
          reveal(line("M31 87h70m-59 6h48", mint, 3));
          if (alt) reveal(line("M246 86h48m-41 7h36", mint, 3));
          else flag(270, 89, null);
        }
        if (ready) flag(168, 86, alt);
        else
          text(
            168,
            77,
            [t("Build", "Crear"), t("Scan", "Escaneo"), t("Sign", "Firma"), t("Test", "Prueba")][step],
            gold,
            15,
          );
        break;
      }
    }
    // Carry a marker only along the active connection. A denied action stops at the check.
    function travel(d, color = gold, delay = 0) {
      const marker = dot(0, 0, 5, color, navy);
      marker.setAttribute("class", "seq-moving");
      marker.style.offsetPath = 'path("' + d + '")';
      marker.style.animationDelay = delay + "ms";
    }
    function focus(x, y, w, h, delay = 0, color = gold) {
      const ring = rect(x, y, w, h, "none", color, 6);
      reveal(ring, delay, "seq-emphasis");
    }
    switch (lesson) {
      case "2":
        if (step === 1 || step === 3) travel("M118 75 Q138 75 149 31", accent);
        if (step === 4) focus(147, alt ? 5 : 66, 186, 59);
        break;
      case "3":
        if (step < 3) {
          travel("M128 62H205", gold);
          if (alt) travel("M128 91H205", mint, 350);
          focus(204, 75, 109, 30, 750, alt ? "#12765a" : "#c2472a");
        } else [0, 1, 2].forEach((i) => travel("M136 " + (56 + i * 24) + "h59", alt ? mint : red, i * 270));
        break;
      case "4":
        if (step === 1 || step === 2) travel(alt ? "M264 52V84" : "M" + (31 + 62 * (step - 1)) + " 33h62");
        if (step === 3) focus(3, 5, 179, 49, 120, mint);
        if (step === 4 && alt) focus(226, 74, 76, 29);
        if (step === 5) travel(alt ? "M220 81H182" : "M192 81H225", mint);
        break;
      case "5":
        if (step === 1) focus(131, 22, 96, 86);
        if (step === 2)
          for (let i = 0; i < (alt ? 3 : 4); i++)
            travel("M116 " + (22 + i * 29) + "h60", i === 3 ? red : mint, i * 230);
        if (step === 3) focus(260, 27, 74, 78, 0, mint);
        if (step === 4) travel(alt ? "M203 63H264" : "M203 63H224", alt ? mint : red);
        break;
      case "6":
        if (step === 1) travel("M62 44H101");
        if (step === 2) travel("M150 45H190");
        if (step === 3) travel("M208 17V64", alt ? red : mint);
        if (step === 4) travel("M220 43H237", alt ? red : mint);
        if (step === 5) {
          if (alt) focus(232, 29, 26, 28, 0, red);
          else travel("M256 43H297", mint);
        }
        break;
      case "7":
        if (step === 1) travel("M52 59H126");
        if (step === 2) travel("M186 52H204Q213 52 213 43V32H" + (alt ? 232 : 277), alt ? red : mint);
        if (step === 3) travel("M186 70H204Q213 70 213 79V99H232", red);
        if (step === 4) focus(110, 92, 99, 38);
        break;
      case "8":
        if (!alt) {
          if (step === 1)
            for (let i = 0; i < 5; i++) travel("M70 " + (16 + i * 24) + " Q92 65 120 65", mint, i * 175);
          if (step === 2) travel("M160 65H220", mint);
          if (step > 2) focus(299, 39, 32, 48, 0, step === 3 ? gold : mint);
        } else if (step > 0) {
          const y = step === 1 ? 44 : step === 2 ? 75 : 108;
          travel("M122 " + y + "H240", step === 1 ? mint : step === 2 ? red : gold);
        }
        break;
      case "A":
        if (step === 1) {
          if (alt) travel("M224 54V100");
          else focus(218, 36, 110, 40, 0, mint);
        }
        if (step === 2) travel("M119 56H210");
        if (step === 3) travel("M216 76H179", alt ? red : mint);
        if (step === 4) focus(218, alt ? 76 : 36, 110, 40, 0, alt ? gold : mint);
        break;
      case "B":
        if (step === 1 || step === 2) {
          travel("M135 20H66V42", mint);
          travel("M201 20H270V34", mint, 300);
        }
        if (step === 3) {
          focus(24, 80, 84, 18, 0, mint);
          focus(242, 80, 56, 20, 390, alt ? mint : gold);
        }
        if (step === 4) travel("M234 86H180", alt ? mint : red);
        break;
    }

    svg.replaceChildren(frame);
    svg.removeAttribute("hidden");
  }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  for (const box of document.querySelectorAll(".sequence")) {
    const one = (selector) => box.querySelector(selector);
    const all = (selector) => box.querySelectorAll(selector);
    const notes = all("[data-note]");
    const range = one('input[type="range"]');
    const speed = one("[data-speed]");
    const last = notes.length - 1;
    const play = one("[data-play]");
    const art = one(".seq-art");
    let step = 0,
      variant = 0,
      elapsed = 0,
      frame = 0,
      started = 0,
      duration = 0,
      rate = 1;
    for (const el of all("[data-alt]")) el.dataset.base = el.textContent;
    for (const el of all(".seq-buttons [aria-label]")) el.title = el.getAttribute("aria-label");
    function controls() {
      const label = frame
        ? t("Pause", "Pausar")
        : step === last
          ? t("Replay", "Repetir")
          : elapsed
            ? t("Resume", "Continuar")
            : t("Play", "Reproducir");
      play.firstElementChild.textContent = frame ? "Ⅱ" : "▶";
      one("[data-action]").textContent = label;
      play.title = label;
      play.setAttribute("aria-label", label);
      box.toggleAttribute("data-playing", !!frame);
      box.toggleAttribute("data-paused", !frame && elapsed > 0);
      one("[data-prev]").disabled = step === 0;
      one("[data-next]").disabled = one("[data-end]").disabled = step === last;
    }
    function draw(still = false) {
      elapsed = 0;
      play.style.setProperty("--played", 0);
      box.toggleAttribute("data-still", still);
      box.dataset.variant = variant;
      box.dataset.step = step;
      range.value = step + 1;
      const count = step + 1 + " / " + notes.length;
      one("[data-count]").textContent = count;
      range.setAttribute("aria-valuetext", count + " · " + notes[step].querySelector("b").textContent);
      if (art) illustrate(art, box.dataset.lesson, step, variant);
      for (const el of all("[data-alt]")) el.textContent = variant ? el.dataset.alt : el.dataset.base;
      for (const el of all("[data-frame]")) el.hidden = +el.dataset.frame !== step;
      for (const el of all("[data-node]")) {
        el.classList.toggle("now", +el.dataset.node === step);
        el.classList.toggle("past", +el.dataset.node < step);
      }
      all(".seq-switch button").forEach((el, i) => el.setAttribute("aria-pressed", i === variant));
      notes.forEach((el, i) => {
        el.hidden = i !== step;
        el.querySelectorAll("span").forEach((span, j) => (span.hidden = j !== variant));
      });
      // A changing branch should show which app actually has permission at this point.
      all(".seq-app").forEach((app, i) => {
        const allowed = step === 0 || (step === 1 ? i > 0 : i === 2 && !variant);
        app.classList.toggle("can-act", allowed);
        all(".seq-fork path")[i].classList.toggle("can-act", allowed);
      });
      for (const [selector, target] of [
        ["[data-next]", step + 1],
        ["[data-prev]", step - 1],
        ["[data-end]", last],
      ]) {
        const action = one(selector);
        action.title =
          action.getAttribute("aria-label") +
          (notes[target] ? " · " + notes[target].querySelector("b").textContent : "");
      }
      const words = notes[step].querySelectorAll("span")[variant].textContent.trim().split(/\s+/).length;
      duration = Math.max(3000, Math.min(6000, 900 + words * 190));
      controls();
      syncAnimations();
    }
    function syncAnimations() {
      if (reduced.matches) return;
      for (const animation of one(".seq-field").getAnimations({ subtree: true })) animation.playbackRate = rate;
    }
    function pause() {
      if (frame) elapsed = Math.max(elapsed, 1);
      cancelAnimationFrame(frame);
      frame = 0;
      controls();
    }
    function seek(value, still = false) {
      pause();
      step = Math.max(0, Math.min(value, last));
      draw(still);
    }
    function tick(now) {
      elapsed += Math.max(0, now - started) * rate;
      started = now;
      if (elapsed >= duration) {
        step++;
        if (step === last) frame = 0;
        draw();
      } else if (!reduced.matches) play.style.setProperty("--played", elapsed / duration);
      if (frame) frame = requestAnimationFrame(tick);
    }
    all(".seq-switch button").forEach(
      (el, i) =>
        (el.onclick = () => {
          if (variant === i) return;
          variant = i;
          seek(step);
        }),
    );
    one("[data-reset]").onclick = () => {
      variant = 0;
      seek(0, true);
    };
    one("[data-end]").onclick = () => seek(last);
    range.oninput = () => seek(+range.value - 1, true);
    one("[data-prev]").onclick = () => seek(step - 1);
    one("[data-next]").onclick = () => seek(step + 1);
    speed.onchange = () => {
      rate = Number(speed.value);
      syncAnimations();
    };
    play.onclick = () => {
      if (frame) {
        pause();
        return;
      }
      document.dispatchEvent(new CustomEvent("kin-play", { detail: box }));
      started = performance.now();
      frame = requestAnimationFrame(tick);
      if (elapsed) controls();
      else {
        // The opening frame is already visible. Play starts its first transition immediately.
        step = step === last ? 0 : step + 1;
        if (step === last) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
        draw();
      }
    };
    document.addEventListener("kin-play", (event) => {
      if (event.detail !== box && frame) pause();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && frame) pause();
    });
    draw(true);
    one(".seq-player").hidden = one(".seq-switch").hidden = false;
  }
})();
