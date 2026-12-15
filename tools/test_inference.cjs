// Exercise the visible question, all three explanations and the quantitative work.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const root = process.env.COURSE_URL || "http://127.0.0.1:8000/";
const keys = (process.argv.slice(2).join("") || "12345678AB").toLowerCase();
const query = process.env.RELEASE ? "?v=" + process.env.RELEASE : "";

async function assess(page) {
  for (const task of await page.locator(".inquiry").all()) {
    assert.ok(await task.isVisible());
    const responses = task.locator("[data-valid]");
    assert.equal(await task.locator('[data-valid="1"]').count(), 1);
    assert.equal(await responses.count(), 3);
    for (const i of [0, 1, 2]) {
      await task.locator("label").nth(i).click();
      assert.equal(await task.locator("[data-valid]:visible").count(), 0);
      await task.locator('button[type="submit"]').click();
      assert.ok(await responses.nth(i).isVisible());
      assert.ok((await responses.nth(i).innerText()).length > 30);
      if ((await responses.nth(i).getAttribute("data-valid")) === "1") {
        assert.ok(await task.locator("code").isVisible());
      }
    }
  }
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  );
}

(async () => {
  const browser = await (
    process.env.BROWSER === "webkit" ? webkit : chromium
  ).launch();
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    for (const lang of ["", "es/"]) {
      await page.setViewportSize({ width: lang ? 320 : 1280, height: 810 });
      const base = root + lang;
      await page.goto(base + query);
      await page.locator("#risk-scan:enabled").waitFor();
      const price = page.locator('.risk-price input[value="3"]');
      assert.ok(await price.isChecked());
      await page.locator("#risk-scan").fill("10");
      assert.deepEqual(await page.locator("[data-cost]").allTextContents(), ["$15.00", "$15.00"]);
      await page.locator('.risk-price input[value="1"]').check();
      await page.locator(".price-note button").click();
      assert.ok(await price.isChecked());
      assert.ok(await page.locator(".price-note").isHidden());
      await page.evaluate(() => {
        const slider = document.getElementById("risk-scan");
        for (const price of [1, 2, 3]) {
          document
            .querySelector('.risk-price input[value="' + price + '"]')
            .click();
          for (let s = 0; s <= 100; s++) {
            slider.value = s;
            slider.dispatchEvent(new Event("input"));
            for (const [r, digital, paper] of [
              ["A", 0.1, 0.2],
              ["B", 0.05, 0.35],
            ]) {
              const cost = digital * (100 - s) + price * paper * s;
              const actual = document.querySelector(
                '[data-cost="' + r + '"]',
              ).textContent;
              if (actual !== "$" + cost.toFixed(2))
                throw new Error([price, s, r, cost, actual]);
            }
          }
        }
      });
      await assess(page);
      await page.goto(base + "interactive/" + query);
      for (const key of keys) {
        const cards = page.locator(
          '.case-cover[href*="/sessions/' + key + '/playground/"]',
        );
        assert.equal(await cards.count(), key === "1" ? 2 : 1, key);
        assert.ok(await cards.first().locator("svg").first().isVisible());
      }
      for (const key of keys) {
        await page.goto(
          base + "sessions/" + key + "/playground/" + query + "#diagram",
        );
        assert.equal(
          await page.locator(".inquiry").count(),
          key === "1" ? 2 : 1,
        );
        await assess(page);
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      keys,
      "both languages, gallery links, 303 cost settings, all rationales and derivations passed",
    );
  } finally {
    await browser.close();
  }
})();
