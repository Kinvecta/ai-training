(() => {
  function mount(game) {
    if (game.classList.contains("kw-ready")) return;
    const rounds = Array.from(game.querySelectorAll(".kw-round"));
    const results = game.querySelector(".kw-result");
    const links = results.querySelector(".kw-links");
    const hits = [];

    function show(index, focus = true) {
      rounds.forEach((round, i) => {
        round.hidden = i !== index;
      });
      results.hidden = index < rounds.length;
      if (!results.hidden) {
        const score = hits.filter(Boolean).length;
        results.querySelector("h2 span").textContent =
          score + " / " + rounds.length;
        results.querySelector(".kw-review").hidden = score === rounds.length;
        results.querySelector(".kw-perfect").hidden = score !== rounds.length;
        links.replaceChildren();
        rounds.forEach((round, i) => {
          if (!hits[i])
            links.append(round.querySelector(".kw-key a").cloneNode(true));
        });
      } else {
        const round = rounds[index];
        round.querySelector(".kw-response").hidden = true;
        round.querySelectorAll(".kw-choice").forEach((button) => {
          button.disabled = false;
          button.removeAttribute("data-state");
        });
        round.querySelectorAll(".kw-meter i").forEach((tick, i) => {
          tick.className =
            i === index
              ? "kw-active"
              : i < index
                ? hits[i]
                  ? "kw-hit"
                  : "kw-miss"
                : "";
        });
      }
      if (focus) (rounds[index] || results).querySelector("h2").focus();
    }

    rounds.forEach((round, index) => {
      const correct = Number(round.dataset.key);
      const response = round.querySelector(".kw-response");
      const status = response.querySelector("strong");
      const buttons = Array.from(
        round.querySelectorAll(".kw-choice"),
        (choice, i) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = choice.className;
          button.append(...choice.childNodes);
          choice.replaceWith(button);
          button.addEventListener("click", () => {
            if (hits.length !== index) return;
            const right = i === correct;
            hits.push(right);
            buttons.forEach((b) => {
              b.disabled = true;
            });
            buttons[correct].dataset.state = "correct";
            if (!right) button.dataset.state = "incorrect";
            const answer = buttons[correct].lastChild.textContent.trim();
            status.textContent = right
              ? status.dataset.yes
              : status.dataset.no + " · " + answer;
            response.hidden = false;
            response.querySelector("p").focus();
          });
          return button;
        },
      );
      response
        .querySelector("button")
        .addEventListener("click", () => show(index + 1));
    });
    results.querySelector("button").addEventListener("click", () => {
      hits.length = 0;
      show(0);
    });
    game.classList.add("kw-ready");
    show(0, false);
  }

  const start = () => document.querySelectorAll(".kw-game").forEach(mount);
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();
