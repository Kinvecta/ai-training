(() => {
  const es = document.documentElement.lang.startsWith("es");
  const t = (en, mx) => (es ? mx : en);
  for (const lab of document.querySelectorAll(".s1c-lab")) {
    const find = (selector) => lab.querySelector(selector);
    const preset = find(".s1c-preset");
    const access = find(".s1c-access");
    const ask = find(".s1c-ask input");
    const files = [...lab.querySelectorAll(".s1c-files button")];
    const paths = [...lab.querySelectorAll(".s1c-path")];
    const status = find('[role="status"]');
    const allow = find(".s1c-allow");
    const decline = find(".s1c-decline");
    const retry = find(".s1c-retry");
    const time = (file) => file.querySelector("time").textContent;
    const latest = files.reduce((a, b) => (time(a) > time(b) ? a : b));
    const name = (file) => file.querySelector("b").textContent;
    let mode, choice, approval;

    function paint() {
      const single = access.value === "one";
      const listing = access.value === "index";
      const human = mode === "chat";
      const agent = mode === "agent";
      // A person may work on a single attachment. This script and agent
      // both require a complete listing to substantiate the word “latest”.
      const file = human ? choice : single ? null : latest;
      const waiting = !!file && !listing && ask.checked && !approval;
      const read = !!file && !listing && !waiting && approval !== "no";
      const verified = read && !single && file === latest;
      const request = (file) => t("Read ", "Leer ") + name(file);

      for (const doc of files) {
        const available = !single || doc === files[0];
        doc.disabled = !human || !available;
        doc.dataset.state = !available
          ? "outside"
          : file === doc
            ? "chosen"
            : "idle";
        doc.setAttribute("aria-pressed", String(doc === file));
      }
      for (const path of paths) {
        const id = path.dataset.mode;
        const active = id === mode;
        path.setAttribute("aria-pressed", String(active));
        let action, result;
        if (id === "chat") {
          action = choice
            ? name(choice)
            : single
              ? t("One file", "Un archivo")
              : t("Which file?", "¿Qué archivo?");
          result = choice
            ? listing
              ? t("Read blocked", "Lectura bloqueada")
              : t("Request read", "Solicitar lectura")
            : t("Your turn", "Tu turno");
        } else if (id === "flow") {
          action = single
            ? t("List missing", "Falta la lista")
            : t("Latest time", "Última hora");
          result = single
            ? t("Stop", "Detener")
            : listing
              ? t("Read blocked", "Lectura bloqueada")
              : request(latest);
        } else {
          action = single
            ? t("Check scope", "Ver alcance")
            : t("Compare times", "Comparar horas");
          result = single
            ? t("Ask for list", "Pedir lista")
            : listing
              ? t("Ask for file", "Pedir archivo")
              : request(latest);
        }
        path.querySelector(".s1c-action").textContent = action;
        path.querySelector(".s1c-result").textContent =
          active && approval === "no"
            ? t("Read declined", "Lectura rechazada")
            : active && read
              ? t("Read complete", "Lectura lista")
              : result;
      }
      allow.hidden = decline.hidden = !waiting;
      retry.hidden = !approval && !choice;
      let title, detail;
      if (human && !choice) {
        title = t("Choose a file above.", "Elige un archivo arriba.");
        detail = single
          ? t(
              "You see the whole folder. This chat gets only Final.md. Can it verify which file is latest?",
              "Tú ves la carpeta completa. El chat solo recibe Final.md. ¿Puede verificar cuál es el más reciente?",
            )
          : t(
              "You direct this chat. Check the times, then select the file to summarize.",
              "Tú diriges el chat. Revisa las horas y selecciona el archivo que quieres resumir.",
            );
      } else if (!file) {
        title = t(
          "The app cannot identify the latest file.",
          "La aplicación no sabe cuál es el más reciente.",
        );
        detail = agent
          ? t(
              "With only Final.md, the model asks you for a dated listing. In this run it changes its plan when evidence is missing.",
              "Con solo Final.md, el modelo pide la lista con fechas. En esta prueba cambia de plan al detectar que faltan datos.",
            )
          : t(
              "A rule stops the script when the listing is incomplete. Compare the agent’s next step with the same access.",
              "Una regla detiene el script si la lista está incompleta. Compara el siguiente paso del agente con el mismo acceso.",
            );
      } else if (listing) {
        title =
          name(file) +
          t(" · Contents unavailable.", " · Contenido inaccesible.");
        detail = agent
          ? t(
              "The model asks you to supply the file. Approval alone cannot grant access. Try giving the agent read access.",
              "El modelo pide que compartas el archivo. La aprobación por sí sola no da acceso. Prueba darle permiso de lectura.",
            )
          : t(
              "The listing reveals the times. Reading the text requires a separate permission, even with approval.",
              "La lista indica las horas. Leer el texto requiere un permiso aparte, incluso si alguien aprueba la lectura.",
            );
      } else if (waiting) {
        title =
          t("Approve reading ", "¿Autorizar la lectura de ") + name(file) + "?";
        detail = human
          ? t(
              "You selected the file. The app still needs approval to read it.",
              "Elegiste el archivo. La aplicación aún necesita aprobación para leerlo.",
            )
          : agent
            ? t(
                "The model chose to open the newest file. You control whether that call runs.",
                "El modelo eligió abrir el archivo más reciente. Tú decides si se ejecuta la llamada.",
              )
            : t(
                "The script selected the newest file. Approve or decline this read, then compare the agent.",
                "El script eligió el archivo más reciente. Aprueba o rechaza la lectura y compara con el agente.",
              );
      } else if (approval === "no") {
        title = t("Read declined.", "Lectura rechazada.");
        detail = t(
          "The app could access the file, but you stopped the read. Turn off review and compare what happens with the same permission.",
          "La aplicación conserva el permiso de lectura. Tu decisión detuvo esta llamada. Desactiva la revisión para probar el mismo permiso con más autonomía.",
        );
      } else {
        title = name(file) + " · " + file.dataset.summary;
        if (single) {
          detail = t(
            "This summary covers the supplied file. Without the listing the app cannot verify its age relative to the others.",
            "El resumen corresponde al archivo recibido. Sin la lista, la aplicación no puede verificar si es el más reciente.",
          );
        } else if (!verified) {
          detail =
            t(
              "You chose an older file. Compare its time with ",
              "Elegiste un archivo anterior. Compara su hora con la de ",
            ) +
            name(latest) +
            " (" +
            time(latest) +
            ").";
        } else {
          const actor = human
            ? t("You selected", "Elegiste")
            : agent
              ? t("The model selected", "El modelo eligió")
              : t("The fixed rule selected", "La regla fija eligió");
          detail =
            actor +
            t(" the latest file (", " el archivo más reciente (") +
            time(file) +
            "). " +
            (ask.checked
              ? t("You approved the read.", "Aprobaste la lectura.")
              : t(
                  "The app read it without a separate approval.",
                  "La aplicación lo leyó sin otra aprobación.",
                ));
        }
      }
      lab.dataset.phase =
        waiting || (human && !choice)
          ? "waiting"
          : verified
            ? "verified"
            : "limited";
      status.querySelector("strong").textContent = title;
      status.querySelector("span").textContent = detail;
      // The line ends where the run stops. A pending review blocks the last segment.
      lab.style.setProperty(
        "--s1c-through",
        !file ? ".46" : waiting || !read ? ".76" : "1",
      );
      // Retrace only the active lane. No timers control whether the controls work.
      for (const node of lab.querySelectorAll(
        '.s1c-path[aria-pressed="true"] > *, .s1c-files [data-state="chosen"]',
      )) {
        for (const animation of node.getAnimations?.() ?? []) {
          if (animation.animationName?.startsWith("s1c-")) {
            animation.cancel();
            animation.play();
          }
        }
      }
    }
    function configure() {
      const example = preset.selectedOptions[0];
      mode = example.dataset.mode;
      access.value = example.dataset.access;
      ask.checked = example.hasAttribute("data-ask");
      choice = approval = null;
      paint();
    }
    preset.onchange = configure;
    access.onchange = ask.onchange = () => {
      preset.value = "custom";
      approval = null;
      if (access.value === "one" && choice !== files[0]) choice = null;
      paint();
    };
    for (const path of paths) {
      path.disabled = false;
      path.onclick = () => {
        if (path.dataset.mode !== mode) preset.value = "custom";
        mode = path.dataset.mode;
        choice = approval = null;
        paint();
      };
    }
    for (const doc of files) {
      doc.onclick = () => {
        choice = doc;
        approval = null;
        paint();
      };
    }
    for (const [button, value] of [
      [allow, "yes"],
      [decline, "no"],
      [retry, null],
    ]) {
      button.onclick = () => {
        approval = value;
        if (!value) choice = null;
        paint();
        if (button.hidden) status.focus({ preventScroll: true });
      };
    }
    preset.value = "script";
    find(".s1c-settings").hidden = find(".s1c-outcome").hidden = false;
    configure();
  }
})();
