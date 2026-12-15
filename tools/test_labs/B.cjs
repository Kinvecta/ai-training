const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const base = process.env.COURSE_URL || "http://127.0.0.1:8000/";
(async () => {
  const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
  const browser = await engine.launch();
  try {
    for (const lang of ["", "es/"]) {
      const page = await browser.newPage({
        viewport: { width: lang ? 320 : 1280, height: 820 },
        reducedMotion: lang ? "reduce" : "no-preference",
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.setDefaultTimeout(6500);
      const url = base + lang + "sessions/b/";
      const el = (s) => page.locator(".ddb [data-db-" + s + "]");
      async function fits() {
        assert.ok(
          await page
            .locator(".ddb")
            .evaluate(
              (n) =>
                n.scrollWidth <= n.clientWidth + 1 &&
                [...n.querySelectorAll(".ddb-card")].every(
                  (card) => card.scrollWidth <= card.clientWidth + 1,
                ),
            ),
        );
      }
      for (const path of ["", "playground/"]) {
        await page.goto(url + path);
        assert.equal(await el("selected").textContent(), "R");
        await el("move").click();
        assert.equal(await el("selected").textContent(), "S");
        await el("ref").selectOption("pin");
        assert.equal(await el("selected").textContent(), "R");
        await el("move").click();
        assert.equal(await el("selected").textContent(), "R");
        await el("reset").click();
        await fits();
      }
      for (const size of [1280, 900, 768, 640, 390, 320]) {
        await page.setViewportSize({ width: size, height: 820 });
        await fits();
      }
      await page.setViewportSize({ width: lang ? 320 : 1280, height: 820 });
      for (const [mode, expected] of [
        ["copy", "FFF"],
        ["delete", "TFF"],
        ["runtime", "TTT"],
      ]) {
        await el("entry=" + mode).click();
        assert.equal(await el("sign").isChecked(), false);
        await el("sign").check();
        assert.equal(
          await el("loc").evaluateAll((all) =>
            all.map((a) => (a.dataset.safe === "true" ? "T" : "F")).join(""),
          ),
          expected,
        );
        await fits();
      }
      const checkD = el("key=D").locator("input");
      const description = () =>
        checkD.evaluate((input) =>
          input
            .getAttribute("aria-describedby")
            .split(" ")
            .map((id) => document.getElementById(id).textContent)
            .join(" "),
        );
      assert.match(await description(), /CVSS 8.1, EPSS 0.02, KEV no/);
      for (const [policy, blocked] of [
        ["manual", "ABF"],
        ["slide", "ABDF"],
        ["ci", "ABCDF"],
      ]) {
        await el("policy").selectOption(policy);
        await el("clear").click();
        assert.doesNotMatch(await description(), /✓|×/);
        await el("check").click();
        assert.equal(
          await page
            .locator(".ddb [data-result=wrong]")
            .evaluateAll((rows) => rows.map((r) => r.dataset.dbKey).join("")),
          blocked,
        );
        for (const id of blocked)
          await el("key=" + id)
            .locator("input")
            .check();
        await el("check").click();
        assert.equal(await page.locator(".ddb [data-result=ok]").count(), 6);
        assert.ok(
          await page
            .locator(".ddb-gate [role=status]")
            .evaluate(
              (note) => note.getBoundingClientRect().bottom <= innerHeight + 1,
            ),
        );
        assert.match(await description(), /✓/);
        if (policy === "manual") {
          assert.match(await description(), /VEX/);
          assert.match(
            await el("key=C").locator("small").textContent(),
            /expiry|vencimiento/,
          );
          assert.match(
            await el("key=E").locator("small").textContent(),
            /routine|rutina/,
          );
        } else {
          assert.match(await description(), /HIGH/);
        }
        await checkD.setChecked(!blocked.includes("D"));
        assert.doesNotMatch(await description(), /✓|×/);
        await fits();
      }
      assert.deepEqual(errors, []);
      await page.close();
      const plain = await browser.newPage({
        javaScriptEnabled: false,
        viewport: { width: 320, height: 760 },
      });
      await plain.goto(url + "playground/");
      assert.equal(await plain.locator(".ddb button:visible").count(), 0);
      assert.equal(await plain.locator(".ddb .course-lab:visible").count(), 3);
      await plain.close();
      console.log(
        engine.name(),
        url,
        "Registry, layers, three release policies and no-script passed",
      );
    }
  } finally {
    await browser.close();
  }
})();
