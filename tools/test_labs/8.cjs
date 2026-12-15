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
      page.setDefaultTimeout(7000);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const url = base + lang + "sessions/8/";
      const q = (s) => page.locator(".sk8 [data-sk8-" + s + "]");
      const text = (s) => q(s).textContent();
      const act = (s) => q("act=" + s).click();
      const stage = () =>
        page.locator(".sk8-agent").getAttribute("data-status");
      async function fit() {
        assert.ok(
          await page
            .locator(".sk8")
            .evaluate(
              (el) =>
                el.scrollWidth <= el.clientWidth + 1 &&
                [...el.querySelectorAll(".sk8-card")].every(
                  (x) => x.scrollWidth <= x.clientWidth + 1,
                ),
            ),
        );
      }
      for (const path of ["", "playground/"]) {
        await page.goto(url + path);
        await q("task").selectOption("draft");
        assert.match(await text("usage"), /2,480/);
        await q("file").last().check();
        assert.match(await text("usage"), /2,900/);
        assert.match(
          await page.locator(".sk8-loading [role=status]").innerText(),
          /100.*150/,
        );
        await q("file").last().uncheck();
        await q("file").first().check();
        assert.match(await text("usage"), /2,630/);
        assert.match(await text("share"), /1\.32%/);
        await q("file").last().check();
        assert.match(await text("usage"), /3,050/);
        assert.match(await text("balance"), /^50 /);
        await fit();
        await q("task").selectOption("translate");
        assert.match(await text("usage"), /^480/);
        assert.ok(await q("file").first().isDisabled());
      }
      for (const width of [1280, 960, 768, 660, 390, 320]) {
        await page.setViewportSize({ width, height: 840 });
        await fit();
      }
      await page.setViewportSize({ width: lang ? 320 : 1280, height: 840 });
      for (const conflict of [false, true]) {
        await q("mismatch").setChecked(conflict);
        await q("join").click();
        assert.equal(await text("cite"), "—");
        for (const button of await q("tool").all()) {
          assert.ok(await button.evaluate((b) => b === document.activeElement));
          await page.keyboard.press("Enter");
        }
        assert.ok(
          await q("join").evaluate((b) => b === document.activeElement),
        );
        await q("join").click();
        assert.ok(
          await q("reset").evaluate((b) => b === document.activeElement),
        );
        assert.match(await text("cite"), /\$1,200,000.*C-17/);
        assert.ok((await text("gap")).endsWith(conflict ? "$180,000" : "$0"));
        await fit();
      }
      await q("log").locator("button").first().click();
      assert.equal(await stage(), "review");
      await act("approve");
      await act("close");
      assert.equal(await stage(), "changed");
      assert.ok(await q("act=send").isHidden());
      assert.ok(!(await text("to")).includes("Max"));
      await q("log").locator("button").nth(5).click();
      assert.match(
        await page.locator(".sk8-agent [role=status]").innerText(),
        lang
          ? /^Paso anterior .*Ana, Leo, Luz, Max/
          : /^Earlier step .*Ana, Leo, Luz, Max/,
      );
      assert.match(
        await text("current"),
        lang ? /otra aprobación/ : /New approval/,
      );
      assert.ok(await q("act=send").isHidden());
      await act("decline");
      assert.match(await text("count"), /0$/);
      await act("reset");
      await act("approve");
      await act("send");
      assert.equal(await stage(), "sent");
      assert.match(await text("count"), /1$/);
      await act("reset");
      await act("approve");
      await act("close");
      await act("approve");
      await q("lost").check();
      await act("send");
      assert.equal(await stage(), "unknown");
      assert.ok(await q("act=send").isHidden());
      await act("inspect");
      assert.equal(await stage(), "sent");
      assert.match(await text("count"), /1$/);
      await fit();
      await q("after").click();
      const feedback = new Set();
      for (const short of [true, false])
        for (const reviewer of [true, false]) {
          await q("easier").setChecked(short);
          await q("reviewer").setChecked(reviewer);
          feedback.add(
            await page.locator(".sk8-pilot [role=status]").textContent(),
          );
        }
      assert.equal(feedback.size, 4);
      await q("after").click();
      assert.ok(await q("easier").isDisabled());
      assert.deepEqual(errors, []);
      await page.close();
      const plain = await browser.newPage({
        javaScriptEnabled: false,
        viewport: { width: 320, height: 760 },
      });
      await plain.goto(url + "playground/");
      assert.equal(await plain.locator(".sk8 button:visible").count(), 0);
      assert.equal(await plain.locator(".sk8 .course-lab:visible").count(), 4);
      await plain.close();
      console.log(
        engine.name(),
        url,
        "Skills, contract evidence, approval changes, timeout, pilot and no-script passed",
      );
    }
  } finally {
    await browser.close();
  }
})();
