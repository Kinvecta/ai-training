const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const env = process.env.COURSE_URL || "http://127.0.0.1:8000/";
const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
(async () => {
  const b = await engine.launch();
  try {
    for (const lang of ["", "es/"]) {
      const url = env + lang + "sessions/6/";
      const p = await b.newPage({
        viewport: { width: lang ? 320 : 1320, height: 800 },
        reducedMotion: "reduce",
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.setDefaultTimeout(6000);
      const get = (s) => p.locator(s);
      const go = (s) => get("[data-w6-" + s + "]").click();
      const check = async () =>
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          p.url(),
        );
      for (const part of ["", "playground/"]) {
        assert.ok((await p.goto(url + part)).ok());
        await check();
        await go("step");
        assert.equal(await get("[data-w6]").getAttribute("data-phase"), "1");
        await go("run");
        assert.ok(await get("[data-w6-approve]").isVisible());
        await go("back");
        assert.equal(await get("[data-w6]").getAttribute("data-phase"), "4");
        assert.ok(await get("[data-w6-approve]").isHidden());
        await go("step");
        assert.equal(await get("[data-w6-mail]").textContent(), "0");
        await go("approve");
        assert.equal(await get("[data-w6-mail]").textContent(), "1");
        assert.ok(await get("[data-w6-back]").isHidden());
        await get("[data-w6-draft]").selectOption("B");
        await go("run");
        assert.equal(await get("[data-w6]").getAttribute("data-phase"), "held");
        assert.equal(await get(".w6-checks span[data-log=ok]").count(), 3);
        assert.ok(await get("[data-w6-approve]").isHidden());
        await go("back");
        assert.equal(await get(".w6-checks span[data-log]").count(), 0);
        await go("step");
        assert.equal(await get("[data-w6]").getAttribute("data-phase"), "held");
        await check();
        await get("[data-w6-draft]").selectOption("C");
        await go("run");
        assert.equal(await get(".w6-checks span[data-log=ok]").count(), 4);
        await go("return");
        assert.equal(
          await get("[data-w6]").getAttribute("data-phase"),
          "returned",
        );
        assert.equal(await get("[data-w6-mail]").textContent(), "0");
        await go("reset");
        await go("run");
        await go("approve");
        assert.equal(
          await get("[data-w6] [role=status]").getAttribute("data-log"),
          "stop",
        );
      }
      const boxes = get(".w6-fixes input");
      for (let mask = 0; mask < 8; mask++) {
        for (let i = 0; i < 3; i++)
          await boxes.nth(i).setChecked(Boolean(mask & (1 << i)));
        assert.equal(
          await get("[data-w6-roster]").getAttribute("data-ready"),
          String(mask === 7),
        );
        assert.equal(
          await get("[data-w6-count]").getAttribute("data-log"),
          Boolean(mask & 1) === Boolean(mask & 4) ? "ok" : "stop",
        );
      }
      await go("undo");
      for (const name of ["pass", "omit", "route"]) {
        await get("[data-w6-version]").selectOption(name);
        await get(".w6-case").first().click();
        assert.equal(await get(".w6-case [data-log]").count(), 2);
        await go("all");
        assert.equal(await get(".w6-case [data-log]").count(), 12);
        assert.equal(
          await get(".w6-case [data-log=stop]").count(),
          name === "pass" ? 0 : 1,
        );
        if (name !== "pass") {
          assert.equal(
            await get(".w6-case[aria-pressed=true] [data-log=stop]").count(),
            1,
          );
          if (name === "omit")
            assert.match(
              await get(".w6-observed").innerText(),
              lang ? /Solo Díaz/ : /Diaz only/,
            );
        }
        await go("release");
        await check();
      }
      await p.emulateMedia({ reducedMotion: "no-preference" });
      await go("reset");
      await go("run");
      await go("run");
      assert.equal(await get("[data-w6]").getAttribute("data-phase"), "1");
      await go("step");
      assert.equal(await get("[data-w6]").getAttribute("data-phase"), "2");
      assert.deepEqual(errors, []);
      await p.close();
    }
    console.log(
      "Session 6",
      engine.name(),
      "both languages, all gates, 8 file sets and 3 prompt suites passed",
    );
  } finally {
    await b.close();
  }
})();
