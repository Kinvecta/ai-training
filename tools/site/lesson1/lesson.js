(() => {
  const figure = document.querySelector(".prediction");
  const words = figure.querySelectorAll(".prefix b");
  const steps = figure.querySelectorAll("[role=status] span");
  const button = figure.querySelector("button");
  const labels = JSON.parse(button.dataset.steps);
  let count = 0;
  function display(n) {
    count = n;
    figure.dataset.step = n;
    words.forEach((word, i) => (word.hidden = i >= n));
    steps.forEach((step, i) => (step.hidden = i !== n));
    button.textContent = labels[n];
  }
  button.onclick = () => display((count + 1) % labels.length);
  display(0);
  button.parentElement.hidden = false;

  // A chapter jump starts the shared player above the reading. Let the reader
  // stop the clip and resume at the paragraph that launched it.
  const back = document.querySelector("[data-return]");
  const player = document.querySelector(".reading .yt-facade");
  const poster = player.querySelector("a");
  const direct = document.querySelector(".film-links a");
  const initialLink = direct.cloneNode(true);
  const selector = document.querySelector(".watch-controls select");
  let origin;
  const returnLabel = back.textContent;
  const closeLabel = document.documentElement.lang.startsWith("es")
    ? "Cerrar video"
    : "Close video";
  function remember(link) {
    if (!player.classList.contains("playing")) return;
    origin = link;
    back.hidden = false;
    back.textContent =
      link === poster || link.tagName === "BUTTON" ? closeLabel : returnLabel;
  }
  for (const link of document.querySelectorAll(
    ".reading .video-cue a, .reading .chapters li > a:first-child, .reading .yt-link",
  )) {
    link.addEventListener("click", (event) => {
      if (event.defaultPrevented) remember(link);
    });
  }
  const playChapter = document.querySelector(".watch-controls button");
  playChapter.addEventListener("click", () => {
    if (!origin) remember(playChapter);
  });
  back.onclick = () => {
    player.classList.remove("playing");
    player.replaceChildren(poster);
    direct.href = initialLink.href;
    direct.textContent = initialLink.textContent;
    direct.removeAttribute("target");
    direct.classList.remove("video-fallback");
    selector.selectedIndex = 0;
    back.hidden = true;
    origin.focus({ preventScroll: true });
    origin
      .closest(".reading-heading,li,.recording")
      .scrollIntoView({ block: "start", behavior: "instant" });
    origin = null;
  };
  function keepTopic() {
    const topic = document.getElementById(location.hash.slice(1));
    if (topic?.matches(".reading-heading")) {
      document
        .querySelectorAll(".topnav [hreflang], .switch")
        .forEach((a) => (a.hash = topic.id));
    }
  }
  window.addEventListener("hashchange", keepTopic);
  keepTopic();
})();
