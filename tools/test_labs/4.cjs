const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
(async () => {
  const browser = await (
    process.env.BROWSER === "webkit" ? webkit : chromium
  ).launch();
  try {
    for (const lang of ["", "es/"]) {
      const p = await browser.newPage({
        viewport: { width: lang ? 320 : 1300, height: 850 },
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      const get = (q) => p.locator(q);
      const base =
        (process.env.COURSE_URL || "http://127.0.0.1:8000/") +
        lang +
        "sessions/4/";
      p.setDefaultTimeout(5500);
      for (const part of ["", "playground/"]) {
        await p.goto(base + part);
        await get("[data-token-play]").click();
        await get("[data-token-play]").click();
        assert.ok(+(await get(".tx-split input").inputValue()) >= 8);
        for (let n = 1; n <= 14; n++) {
          await get(".tx-split input").fill(String(n));
          assert.equal(
            await get(".tx-ribbon .tx-out").count(),
            22 - Math.min(8, n) - n,
          );
        }
        assert.match(await get(".tx-split .tx-answer").textContent(), /3,000/);
      }
      for (let mask = 0; mask < 8; mask++) {
        let sum = 900;
        for (const [i, v] of [700, 350, 300].entries()) {
          const active = !!(mask & (1 << i));
          if (active) sum += v;
          await get(".tx-checks input").nth(i).setChecked(active);
        }
        assert.equal(
          await get(".tx-pack .tx-legend b").textContent(),
          sum.toLocaleString("en-US") + " / 2,000",
        );
        assert.equal(await get(".tx-over").count(), +(sum > 2000));
      }
      for (const [on, prices, increments] of [
        [false, ["4.80", "12.40", "23.00"], ["4.80", "7.60", "10.60"]],
        [true, ["4.80", "10.60", "17.30"], ["4.80", "5.80", "6.70"]],
      ]) {
        await get(".tx-turns input").setChecked(on);
        for (const [i, price] of prices.entries()) {
          await get(".tx-turns button").nth(i).click();
          assert.equal(
            await get("[data-turn-price]").innerText(),
            "$" + increments[i],
          );
          assert.equal(
            await get(".tx-total strong").textContent(),
            "$" + price,
          );
        }
      }
      await get(".tx-rank .lab-go").click();
      assert.equal(await get(".tx-lanes .tx-pending").count(), 0);
      const results = new Set();
      for (let i = 0; i <= 3; i++) {
        await get(".tx-rank select").selectOption({ index: i });
        results.add(await get(".tx-rank .tx-answer").innerText());
      }
      assert.equal(results.size, 4);
      await get(".tx-lanes button").nth(2).click();
      assert.ok(await get(".tx-rank select").isDisabled());
      assert.deepEqual(errors, []);
      await p.close();
    }
    console.log("Session 4 both languages passed");
  } finally {
    await browser.close();
  }
})();
