(() => {
  function mount(game) {
    if (game.classList.contains("kw-ready")) return;
    const rounds = Array.from(game.querySelectorAll(".kw-round"));
    const results = game.querySelector(".kw-result");
    const links = results.querySelector(".kw-links");
    const retry = results.querySelector(".kw-retry");
    const all = rounds.map((_, i) => i);
    const correct = rounds.map((round) => Number(round.dataset.key));
    const next = game.querySelector("[data-next-label]").textContent;
    const missing = () => all.filter((i) => answers[i] !== correct[i]);
    const format = (n) => n + " / " + rounds.length;
    let answers = [],
      queue = all,
      position = 0,
      originalScore = null;

    // The browser history entry is scoped to this visit. No URL parameters,
    // local storage or server-side record are needed to survive Back or reload.
    const version = "fieldwork-2:" + document.documentElement.lang + ":" + correct.join("");
    function remember(review) {
      try {
        history.replaceState({ ...history.state, workshop: review }, "");
      } catch {
        // Restricted previews can still run the complete exercise in memory.
      }
    }
    function checkpoint(feedback) {
      remember({
        version, answers, originalScore, position, feedback,
        retryQueue: queue === all ? null : queue,
      });
    }
    function review() {
      const missed = missing();
      const score = rounds.length - missed.length;
      const first = results.querySelector(".kw-first");
      first.hidden = originalScore === null;
      first.querySelector("span").textContent = format(originalScore ?? score);
      results.querySelector("h2 span").textContent = format(score);
      results.querySelector(".kw-review").hidden = !missed.length;
      results.querySelector(".kw-perfect").hidden = !!missed.length;
      retry.hidden = !missed.length;
      links.replaceChildren();
      for (const i of missed) {
        const round = rounds[i];
        const choices = round.querySelectorAll(".kw-choice");
        const item = results.querySelector("template").content.firstElementChild.cloneNode(true);
        const link = round.querySelector(".kw-key a").cloneNode(true);
        item.querySelector("h3").append(link);
        item.querySelector(".kw-prompt").textContent =
          round.querySelector(".kw-question").textContent;
        item.querySelector(".kw-picked").textContent = choices[answers[i]].textContent.trim();
        item.querySelector(".kw-correct").textContent = choices[correct[i]].textContent.trim();
        item.querySelector("details p").textContent = round.querySelector(".kw-why").textContent;
        links.append(item);
      }
      remember({ version, answers, originalScore });
    }

    function show(focus = true) {
      const index = queue[position];
      rounds.forEach((round, i) => {
        round.hidden = i !== index;
      });
      const round = rounds[index];
      results.hidden = !!round;
      if (!round) review();
      else {
        round.querySelector(".kw-response").hidden = true;
        round.classList.remove("kw-answered");
        const correction = round.querySelector(".kw-draft ins");
        if (correction) correction.hidden = true;
        const counter = round.querySelector(".kw-index");
        counter.textContent =
          (queue === all ? "" : links.dataset.retry + " · ") +
          (position + 1) +
          " " +
          counter.dataset.of +
          " " +
          queue.length;
        round.querySelector("[data-next-label]").textContent =
          position + 1 === queue.length ? links.dataset.end : next;
        round.querySelectorAll(".kw-choice").forEach((button) => {
          button.disabled = false;
          button.removeAttribute("data-state");
        });
        round.querySelectorAll(".kw-meter i").forEach((tick, i) => {
          tick.hidden = i >= queue.length;
          tick.className =
            i === position
              ? "kw-active"
              : i < position
                ? answers[queue[i]] === correct[queue[i]]
                  ? "kw-hit"
                  : "kw-miss"
                : "";
        });
      }
      if (focus && round && (position || queue !== all)) checkpoint(false);
      if (focus) {
        (round || results).querySelector("h2").focus({ preventScroll: true });
        game.scrollIntoView({ block: "start", behavior: "instant" });
      }
    }

    const reveal = [];
    rounds.forEach((round, index) => {
      const response = round.querySelector(".kw-response");
      const status = response.querySelector("strong");
      const buttons = Array.from(round.querySelectorAll(".kw-choice"), (choice, i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = choice.className;
        button.dataset.feedback = choice.dataset.feedback || "";
        button.append(...choice.childNodes);
        choice.replaceWith(button);
        button.addEventListener("click", () => {
          if (queue[position] !== index || !response.hidden) return;
          answers[index] = i;
          checkpoint(true);
          reveal[index](i);
          response.querySelector("p").focus({ preventScroll: true });
          // Scroll the explanation and the next action together on small screens.
          response.scrollIntoView({ block: "nearest", behavior: "instant" });
        });
        return button;
      });
      // Restoring feedback must not click a button, advance or steal focus.
      reveal[index] = (i) => {
        const button = buttons[i];
        const feedback = button.dataset.feedback;
        const right = i === correct[index];
        buttons.forEach((b) => {
          b.disabled = true;
        });
        const best = buttons[correct[index]];
        best.dataset.state = "correct";
        if (!right) button.dataset.state = "incorrect";
        const answer = best.textContent.trim();
        const heading = right ? status.dataset.yes : status.dataset.no;
        const correction = round.querySelector(".kw-draft ins");
        if (correction) {
          correction.hidden = false;
          status.textContent = feedback || heading;
          const revised = document.createElement("span");
          revised.className = "sr-only";
          revised.textContent = " " + answer;
          status.append(revised);
        } else status.textContent = right ? heading : heading + " · " + answer;
        round.classList.add("kw-answered");
        round.querySelectorAll(".kw-meter i")[position].className = right ? "kw-hit" : "kw-miss";
        response.hidden = false;
      };
      response.querySelector("button").addEventListener("click", () => {
        if (queue[position] !== index || response.hidden) return;
        position++;
        show();
      });
    });
    retry.addEventListener("click", () => {
      queue = missing();
      originalScore ??= rounds.length - queue.length;
      position = 0;
      show();
    });
    results.querySelector(".kw-restart").addEventListener("click", () => {
      queue = all;
      answers = [];
      position = 0;
      originalScore = null;
      remember(null);
      show();
    });
    const saved = history.state?.workshop;
    function restore() {
      if (saved?.version !== version || !Array.isArray(saved.answers)) return;
      const first = saved.originalScore;
      if (first !== null && (!Number.isInteger(first) || first < 0 || first >= rounds.length)) return;
      // Completed reviews, including earlier versions, have no position.
      const inProgress = saved.position !== undefined;
      const retrying = inProgress && first !== null;
      const order = retrying ? saved.retryQueue : all;
      const at = inProgress ? saved.position : all.length;
      if (retrying) {
        if (!Array.isArray(order) || !order.length || order.length > all.length - first) return;
        for (let n = 0; n < order.length; n++) {
          if (!all.includes(order[n]) || (n && order[n] <= order[n - 1])) return;
        }
      }
      if (inProgress && (!Number.isInteger(at) || at < 0 || at >= order.length ||
          typeof saved.feedback !== "boolean")) return;
      // A retry retains the full set of answers until each missed choice is replaced.
      const count = retrying || !inProgress ? all.length : at + Number(saved.feedback);
      if (saved.answers.length !== count) return;
      for (let i = 0; i < count; i++) {
        const choice = saved.answers[i];
        if (!Number.isInteger(choice) || choice < 0 ||
            choice >= rounds[i].querySelectorAll(".kw-choice").length) return;
      }
      answers = saved.answers.slice();
      position = at;
      originalScore = first;
      queue = order;
      return inProgress && saved.feedback;
    }
    game.classList.add("kw-ready");
    const feedback = restore();
    show(false);
    if (feedback) {
      const index = queue[position];
      reveal[index](answers[index]);
    }
  }
  const start = () => document.querySelectorAll(".kw-game").forEach(mount);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
