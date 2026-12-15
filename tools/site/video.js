// Plain timestamp links still work without JavaScript. Only load YouTube
// following a play request, and keep all third-party code inside the iframe.
(() => {
  const t = (en, es) => document.documentElement.lang.startsWith("es") ? es : en;
  const article = document.querySelector("article.content");
  if (!article) return;
  const facade = article.querySelector(".yt-facade");
  const chapters = [...article.querySelectorAll(".chapters li > a:first-child")];
  const moments = [...article.querySelectorAll(
    ".transcript-section h2 a, .video-cue a, .chapters li > a:first-child",
  )];
  const normalClick = e => !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey;
  const minutes = seconds =>
    Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  const startTime = link => Number(new URL(link.href).searchParams.get("t"));
  const youtube = (a, href, stamp) => {
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    a.className = "video-fallback";
    a.textContent = t("Open on YouTube", "Abrir en YouTube") + " · " + stamp + " ↗";
  };

  // Keep an exact YouTube link beside every player, even when a browser
  // blocks embeds. Reload only the frame on jumps to another timestamp.
  let inline, trigger;
  function closeInline() {
    inline?.remove();
    inline = null;
  }
  function temporaryPlayer(link) {
    closeInline();
    trigger = link;
    inline = document.createElement("div");
    inline.className = "inline-video";
    const box = document.createElement("div");
    box.className = "yt-facade";
    const controls = document.createElement("div");
    controls.className = "film-links";
    const fallback = document.createElement("a");
    youtube(fallback, link.href, minutes(startTime(link)));
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = t("Close player", "Cerrar video");
    close.onclick = () => {
      closeInline();
      trigger.focus();
    };
    controls.append(fallback, close);
    inline.append(box, controls);
    const anchor = link.closest("h2, .video-cue");
    anchor.after(inline);
    return box;
  }

  const selector = document.createElement("select");
  function play(link) {
    const id = link.pathname.slice(1);
    if (link.hostname !== "youtu.be" || !/^[\w-]{11}$/.test(id)) return;
    const seconds = startTime(link);
    if (!Number.isSafeInteger(seconds) || seconds < 0) return;
    const box = facade || temporaryPlayer(link);
    const stamp = minutes(seconds);
    if (facade) {
      const fallback = article.querySelector(".film-links a");
      youtube(fallback, link.href, stamp);
      if (!chapters[0]?.target) selector.value = String(seconds);
    }
    const src = new URL("https://www.youtube-nocookie.com/embed/" + id);
    src.search = new URLSearchParams({autoplay: "1", rel: "0", playsinline: "1", start: seconds});
    // Replacing the iframe avoids adding each jump to Back/Forward history.
    const frame = document.createElement("iframe");
    frame.title = document.querySelector("h1").textContent.trim() + " · " + stamp;
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.src = src.href;
    box.classList.add("playing");
    box.replaceChildren(frame);
    box.scrollIntoView({ block: "start", behavior: "instant" });
    frame.focus({ preventScroll: true });
    return true;
  }
  function enhance(link) {
    link.addEventListener("click", e => {
      if (normalClick(e) && play(link)) e.preventDefault();
    });
  }
  for (const link of moments) if (!link.target) enhance(link);
  if (facade) enhance(facade.querySelector(".yt-link"));
  if (chapters.length && facade) {
    const controls = document.createElement("div");
    controls.className = "watch-controls";
    selector.setAttribute("aria-label", t("Video chapter", "Capítulo del video"));
    for (const link of chapters) {
      const row = link.parentElement.cloneNode(true);
      row.querySelector(".read-clip")?.remove();
      const text = row.textContent.trim();
      link.setAttribute("aria-label", t("Play from ", "Reproducir desde ") + text + (link.title ? " · " + link.title : ""));
      selector.add(new Option(text, String(startTime(link))));
    }
    if (chapters[0].target === "_blank") {
      // Use a native link so a chapter can open without losing the reading.
      const jump = document.createElement("a");
      jump.target = "_blank";
      jump.rel = "noopener";
      jump.textContent = "▶ YouTube ↗";
      const update = () => {
        const chapter = chapters[selector.selectedIndex];
        jump.href = chapter.href;
        jump.setAttribute("aria-label", chapter.getAttribute("aria-label"));
      };
      selector.onchange = update;
      update();
      controls.append(selector, jump);
    } else {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = t("▶ Play chapter", "▶ Ver capítulo");
      button.onclick = () => play(chapters[selector.selectedIndex]);
      controls.append(selector, button);
    }
    facade.after(controls);
  }
  // Stop the old chapter before jumping to a different section of text.
  article.querySelector(".chapter-select button")?.addEventListener("click", closeInline, true);
  // Filtering the transcript must not leave a hidden player running.
  article.querySelector(".finder input")?.addEventListener("input", () => {
    if (inline?.closest("[hidden]")) closeInline();
  });
})();
