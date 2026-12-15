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
        viewport: { width: lang ? 320 : 1240, height: 850 },
        reducedMotion: lang ? "reduce" : "no-preference",
      });
      p.setDefaultTimeout(6500);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      const get = (s) => p.locator(s);
      for (const sub of ["", "playground/"]) {
        await p.goto(base + lang + "sessions/2/" + sub + "#lab-start");
        await get(".sw-bench button").last().click();
        assert.match(await get(".sw-config").innerText(), /model-b-2026-09/);
        await get(".sw-bench input").check();
        assert.match(await get(".sw-route").innerText(), /75 USD/);
        await get(".sw-bench button").first().click();
        assert.equal(await get(".sw-route .sw-bad").count(), 1);
        assert.doesNotMatch(await get(".sw-route").innerText(), /USD/);
      }
      await get(".sw-port button").click();
      assert.equal(await get(".sw-hosts .sw-bad").count(), 1);
      await get(".sw-port select").selectOption({ index: 1 });
      await get(".sw-port button").click();
      assert.equal(await get(".sw-hosts .sw-bad").count(), 0);
      for (const [week, n] of [
        [7, 2],
        [21, 2],
        [12, 0],
        [26, 0],
      ]) {
        await get(".sw-drift input").fill(String(week));
        assert.equal(await get("[data-replay-pair]").isEnabled(), !!n);
        if (n) {
          await get("[data-replay-pair]").click();
          assert.equal(await get(".sw-cross .sw-bad").count(), n);
          const samples = await get(".sw-cross span").allTextContents();
          assert.equal(samples[5], week === 7 ? "0.48" : "0.85");
          assert.equal(samples[7], week === 7 ? "0.85" : "0.60");
        }
      }
      const owners = get(".sw-audit select");
      const summary = () => get(".sw-audit .sw-result").innerText();
      assert.equal(await owners.count(), 7);
      const initial = await summary();
      assert.match(initial, /75/);
      assert.match(initial, /Vendor|Proveedor/);
      await owners.last().selectOption("team");
      assert.doesNotMatch(await summary(), /75/);
      for (const owner of await owners.all()) await owner.selectOption("team");
      assert.match(await summary(), /all seven|los siete/);
      await owners.first().selectOption("missing");
      assert.match(await summary(), /Friday|viernes/);
      await get(".sw-restore").click();
      assert.equal(await summary(), initial);
      assert.deepEqual(errors, []);
      await p.close();
    }
    console.log("Session 2 passed in both languages");
  } finally {
    await browser.close();
  }
})();
