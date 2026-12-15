const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.COURSE_URL || "http://127.0.0.1:8000/";
(async () => {
  const browser = await (
    process.env.BROWSER === "webkit" ? webkit : chromium
  ).launch();
  try {
    for (const lang of ["", "es/"]) {
      const p = await browser.newPage({
        viewport: { width: lang ? 320 : 1250, height: 850 },
        reducedMotion: lang ? "reduce" : "no-preference",
      });
      p.setDefaultTimeout(6000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      const url = base + lang + "sessions/3/";
      const fit = async () =>
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
        );
      const q = (s) => p.locator(s);
      for (const route of ["", "playground/"]) {
        await p.goto(url + route);
        await fit();
        const gate = q(".s3-gate"),
          phase = () => gate.getAttribute("data-phase");
        const check = () => q("[data-s3-check]").click();
        await check();
        assert.equal(await phase(), "blocked");
        await q("[data-s3-incident]").click();
        assert.equal(await phase(), "incident");
        await gate.locator("input").nth(1).uncheck();
        await gate.locator("input").nth(2).uncheck();
        await check();
        assert.equal(await phase(), "ok");
        await gate.locator("select").selectOption("public");
        await check();
        assert.equal(await phase(), "blocked");
        await gate.locator("input").first().uncheck();
        await check();
        assert.equal(await phase(), "empty");
        await gate.locator("[data-s3-reset]").click();
        await fit();
      }
      const clause = q(".s3-source span").nth(1);
      assert.match(await clause.innerText(), /§ 8.*(monthly|mensuales)/);
      assert.doesNotMatch(await clause.innerText(), /Friday|viernes/);
      await q("[data-s3-full]").click();
      assert.equal(await q(".s3-grid>div:visible").count(), 3);
      await q("[data-s3-cite]").click();
      assert.equal(await q(".s3-grid code:visible").count(), 3);
      assert.match(await q(".s3-grid").innerText(), /30/);
      assert.equal(await q(".s3-source.s3-cited").count(), 1);
      assert.match(
        await q(".s3-grid>div").nth(1).innerText(),
        /day unspecified|día sin indicar/,
      );
      await q("[data-phrase]").last().click();
      assert.ok(await q(".s3-grid").isHidden());
      assert.equal(await q(".s3-source.s3-cited").count(), 0);
      const answer = q(".s3-verdict button"),
        next = q("[data-s3-next]");
      for (const n of [0, 1, 2, 2, 0, 2, 0, 2]) {
        await answer.nth((n + 1) % 3).click();
        assert.ok(await next.isDisabled());
        await answer.nth(n).click();
        assert.ok(await next.isEnabled());
        await next.click();
      }
      assert.match(await q(".s3-claim").innerText(), /4\.2/);
      await fit();
      await q(".s3-audit-controls [data-s3-reset]").click();
      assert.equal(await q(".s3-done").count(), 0);
      assert.deepEqual(errors, []);
      await p.close();
    }
    console.log(
      "Session 3 data check, briefing, memo audit and revision passed in English and Spanish",
    );
  } finally {
    await browser.close();
  }
})();
