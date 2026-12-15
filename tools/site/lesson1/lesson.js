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

  // Full playback stays inline. Stop it before opening a timestamp in another tab.
  const back = document.querySelector("[data-return]");
  const player = document.querySelector(".reading .yt-facade");
  const poster = player.querySelector("a");
  const direct = document.querySelector(".film-links a");
  const initialText = direct.textContent;
  poster.addEventListener("click", (event) => {
    if (event.defaultPrevented) back.hidden = false;
  });
  function closePlayer() {
    if (!player.classList.contains("playing")) return;
    player.classList.remove("playing");
    player.replaceChildren(poster);
    direct.href = poster.href;
    direct.textContent = initialText;
    direct.removeAttribute("target");
    direct.classList.remove("video-fallback");
    back.hidden = true;
  }
  back.onclick = () => {
    closePlayer();
    poster.focus();
  };
  document.querySelector(".reading").addEventListener("click", (event) => {
    if (event.target.closest('a[target="_blank"]') && !back.hidden)
      setTimeout(closePlayer, 0);
  });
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
