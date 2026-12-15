const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.COURSE_URL || "http://127.0.0.1:8000/";
(async () => {
  const b = await (
    process.env.BROWSER === "webkit" ? webkit : chromium
  ).launch();
  try {
    for (const lang of ["", "es/"]) {
      const p = await b.newPage({
        viewport: { width: lang ? 320 : 1250, height: 800 },
        reducedMotion: lang ? "reduce" : "no-preference",
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.setDefaultTimeout(6500);
      const q = (s) => p.locator(s);
      const fit = async () =>
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
        );
      for (const route of ["", "playground/"]) {
        await p.goto(base + lang + "sessions/5/" + route);
        for (const input of ["memo", "test"]) {
          await q(".s5-route select").selectOption(input);
          for (let i = 0; i < 3; i++) {
            await q(".s5-doors button").nth(i).click();
            assert.equal(
              await q(".s5-route").getAttribute("data-allowed"),
              String(i === 2 || (i === 1 && input === "test")),
            );
            await fit();
          }
        }
      }
      const inputs = q(".s5-container select");
      for (const file of ["all", "limited", "none"])
        for (const fields of ["everything", "public"])
          for (const to of ["approved", "other"]) {
            await inputs.nth(0).selectOption(file);
            await inputs.nth(1).selectOption(fields);
            await inputs.nth(2).selectOption(to);
            const wanted =
              file === "none"
                ? "empty"
                : to === "other"
                  ? "blocked"
                  : file === "all" && fields === "everything"
                    ? "leak"
                    : "clean";
            assert.equal(
              await q(".s5-container").getAttribute("data-result"),
              wanted,
            );
            assert.equal(
              (await q(".s5-cell").last().getAttribute("data-state")) ===
                "private",
              wanted === "leak",
            );
            await fit();
          }
      assert.match(
        await q(".s5-cell").last().getAttribute("aria-label"),
        lang
          ? /Nota del donante · Destino · Ausente/
          : /Donor note · Received · Absent/,
      );
      const focused = (s) => q(s).evaluate((e) => e === document.activeElement);
      const act = (j, n) =>
        q(".s5-job").nth(j).locator("button").nth(n).click();
      const balances = () => q(".s5-legend b").allTextContents();
      assert.equal(await q(".s5-bill b").innerText(), "$0.0074");
      await act(0, 0);
      assert.ok(await focused(".s5-job:first-child button:nth-child(2)"));
      await act(1, 0);
      await act(0, 2);
      assert.ok(await focused(".s5-job:first-child button:nth-child(2)"));
      await act(1, 0);
      assert.deepEqual(await balances(), ["$0.0000", "$0.0120", "$0.0060"]);
      await q(".s5-tokens input").fill("900");
      assert.equal(await q(".s5-bill b").innerText(), "$0.0104");
      assert.match(
        await q(".s5-job:first-child small").innerText(),
        /\$0\.0074/,
      );
      await act(0, 1);
      assert.deepEqual(await balances(), ["$0.0074", "$0.0000", "$0.0106"]);
      await q(".s5-run [data-s5-reset]").click();
      await q(".s5-tokens input").fill("100");
      await act(1, 0);
      await act(1, 1);
      assert.ok(await focused(".s5-job:first-child button:nth-child(1)"));
      await act(0, 0);
      assert.ok(await q(".s5-tokens input").isDisabled());
      assert.match(
        await q(".s5-run .s5-status").innerText(),
        lang ? /primer cobro/ : /first bill/,
      );
      assert.deepEqual(await balances(), ["$0.0056", "$0.0120", "$0.0004"]);
      await fit();
      await act(0, 1);
      assert.deepEqual(await balances(), ["$0.0112", "$0.0000", "$0.0068"]);
      assert.ok(await focused(".s5-run [data-s5-reset]"));
      await q(".s5-run [data-s5-reset]").click();
      assert.ok(await q(".s5-tokens input").isEnabled());
      assert.deepEqual(errors, []);
      await p.close();
    }
    console.log(
      "Session 5 EN/ES six routes, twelve transfers, pricing, reservation and settlement checks passed",
    );
  } finally {
    await b.close();
  }
})();
