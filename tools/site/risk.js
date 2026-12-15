(() => {
  const root = document.getElementById("risk-plot");
  if (!root) return;
  const find = selector => root.querySelector(selector);
  const slider = find("#risk-scan");
  const reminder = document.querySelector(".sample-study .price-note");
  const fixedPrice = find('.risk-price input[value="3"]');
  reminder.querySelector("button").onclick = () => {
    fixedPrice.click();
    fixedPrice.focus();
  };
  const chart = find(".risk-chart");
  const ticks = root.querySelectorAll("[data-tick]");
  const percent = document.documentElement.lang.startsWith("es") ? " %" : "%";
  const readers = [
    { id: "A", digital: 10, scanned: 20 },
    { id: "B", digital: 5, scanned: 35 },
  ];
  // Errors per 100 within each format. Only the price of a scan error varies.
  function draw() {
    const scans = Number(slider.value);
    const price = Number(find(".risk-price input:checked").value);
    reminder.hidden = price === 3;
    const ceiling = 40 * price;
    root.style.setProperty("--share", scans + "%");
    find("[data-share]").textContent = scans + percent;
    slider.setAttribute("aria-valuetext", scans + percent);
    for (const tick of ticks) tick.textContent = "$" + Number(tick.dataset.tick) * ceiling / 4;
    const costs = readers.map(({id, digital, scanned}) => {
      // Integer cents keep comparisons exact at and around a crossover.
      const cents = digital * (100 - scans) + scanned * scans * price;
      const line = find("line.risk-" + id);
      line.setAttribute("y1", 100 - 100 * digital / ceiling);
      line.setAttribute("y2", 100 - 100 * scanned * price / ceiling);
      find(".risk-cursor .risk-" + id).style.bottom = cents / ceiling + "%";
      find('[data-cost="' + id + '"]').textContent = "$" + (cents / 100).toFixed(2);
      return cents;
    });
    find(".risk-cursor").classList.toggle("is-tie", costs[0] === costs[1]);
  }
  // Direct manipulation and keyboard input share the same native range.
  function position(event) {
    const {left, width} = chart.getBoundingClientRect();
    slider.value = Math.round((event.clientX - left) * 100 / width);
    draw();
  }
  chart.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    chart.setPointerCapture(event.pointerId);
    position(event);
  });
  chart.addEventListener("pointermove", event => {
    if (chart.hasPointerCapture(event.pointerId)) position(event);
  });
  root.querySelectorAll("input").forEach(input => {
    input.disabled = false;
    input.addEventListener("input", draw);
  });
  draw();
})();
