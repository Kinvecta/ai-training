// Keep the full recording in the lesson and use native YouTube links for chapters.
// The poster and all timestamp links work even when the player cannot load.
(() => {
  const player = document.querySelector(".reading .yt-facade");
  if (!player) return;
  const poster = player.querySelector(".yt-link");
  const back = document.querySelector("[data-return]");
  const video = player.dataset.yt;
  const t = (en,es) => document.documentElement.lang.startsWith("es") ? es : en;
  const direct = document.querySelector(".film-links a");
  direct.target = "_blank";
  direct.rel = "noopener";
  direct.textContent = t("Open full video on YouTube", "Ver el video completo en YouTube") + " ↗";
  poster.addEventListener("click", event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey ||
        event.shiftKey || !/^[\w-]{11}$/.test(video)) return;
    event.preventDefault();
    document.dispatchEvent(new CustomEvent("kin-play", { detail: player }));
    const frame = document.createElement("iframe");
    frame.title = document.querySelector("h1").textContent.trim();
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.src = "https://www.youtube-nocookie.com/embed/" + video + "?autoplay=1&rel=0&playsinline=1&start=0";
    player.classList.add("playing");
    player.replaceChildren(frame);
    back.hidden = false;
    player.scrollIntoView({ block:"start", behavior:"instant" });
    frame.focus({ preventScroll:true });
  });
  function closePlayer() {
    player.classList.remove("playing");
    player.replaceChildren(poster);
    back.hidden = true;
  }
  back.onclick = () => {
    closePlayer();
    poster.focus();
  };
  document.querySelector(".reading").addEventListener("click", event => {
    if (event.target.closest('a[target="_blank"]') && !back.hidden)
      setTimeout(closePlayer, 0);
  });

  const chapters = [...document.querySelectorAll(".chapters li > a:first-child")];
  const controls = document.createElement("div");
  controls.className = "watch-controls";
  const selector = document.createElement("select");
  selector.setAttribute("aria-label", t("Video chapter", "Capítulo del video"));
  for (const link of chapters) {
    const row = link.parentElement.cloneNode(true);
    row.querySelector(".read-clip")?.remove();
    const text = row.textContent.trim();
    link.setAttribute("aria-label", t("Play from ", "Reproducir desde ") + text + " · " + link.title);
    selector.add(new Option(text, new URL(link.href).searchParams.get("t")));
  }
  const jump = document.createElement("a");
  jump.target = "_blank";
  jump.rel = "noopener";
  jump.textContent = "▶ YouTube ↗";
  function update() {
    const chapter = chapters[selector.selectedIndex];
    jump.href = chapter.href;
    jump.setAttribute("aria-label", chapter.getAttribute("aria-label"));
  }
  selector.onchange = update;
  update();
  controls.append(selector, jump);
  player.after(controls);
})();
