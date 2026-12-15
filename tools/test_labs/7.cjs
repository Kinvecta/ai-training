const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.COURSE_URL || "http://127.0.0.1:8000/";
const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
(async () => {
  const browser = await engine.launch();
  try {
    for (const lang of ["", "es/"]) {
      const p = await browser.newPage({
        reducedMotion: "reduce",
        viewport: { width: lang ? 320 : 1320, height: 860 },
      });
      p.setDefaultTimeout(6000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      const url = base + lang + "sessions/7/";
      const get = (s) => p.locator(s);
      const find = (s) => get("[data-s7-" + s + "]");
      const click = (s) => find(s).click();
      const phase = () => find("call").getAttribute("data-phase");
      const fit = async () =>
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          p.url(),
        );
      for (const part of ["", "playground/"]) {
        assert.ok((await p.goto(url + part)).ok());
        for (let i = 1; i <= 5; i++) {
          await click("step");
          assert.equal(await phase(), String(i));
          assert.equal(await find("reads").textContent(), i < 5 ? "0" : "1");
        }
        await click("step");
        assert.equal(await phase(), "confirm");
        await click("back");
        assert.equal(await phase(), "5");
        assert.ok(await find("confirm").isHidden());
        assert.ok(await get(".s7-envelope").isHidden());
        await click("step");
        await fit();
        await click("decline");
        assert.equal(await phase(), "declined");
        assert.equal(await find("writes").textContent(), "0");
        await click("reset");
        await click("play");
        await click("confirm");
        assert.equal(await phase(), "accepted");
        assert.ok(await find("back").isHidden());
        assert.equal(await find("writes").textContent(), "1");
        assert.match(await find("status").textContent(), /M17/);
        await find("policy").selectOption("read");
        await click("play");
        assert.equal(await phase(), "restricted");
        assert.ok(await find("confirm").isHidden());
        await find("policy").selectOption("other");
        await click("play");
        assert.equal(await phase(), "denied");
        assert.equal(await find("reads").textContent(), "0");
        await click("back");
        assert.equal(await phase(), "3");
        await click("step");
        assert.equal(await phase(), "denied");
      }
      for (let value = 0; value < 8; value++) {
        for (const [i, name] of ["email", "score", "view"].entries())
          await find(name).setChecked(Boolean(value & (1 << i)));
        assert.equal(
          await get(".s7-routes>div").first().getAttribute("data-s7"),
          value & 2 ? "ok" : "stop",
        );
        assert.equal(
          await get(".s7-routes>div").last().getAttribute("data-s7"),
          value & 1 ? "held" : "ok",
        );
        assert.equal(await get(".s7-inset").isVisible(), Boolean(value & 4));
      }
      const lists = get(".s7-paired span");
      for (const test of ["one", "two"]) {
        await find("trial").selectOption(test);
        await find("hard").uncheck();
        await find("length").fill("40");
        await click("run");
        assert.deepEqual(await lists.allTextContents(), [
          test === "one" ? "River" : "River + Orchard",
          "River + Orchard",
        ]);
        await find("length").fill("30");
        assert.deepEqual(await lists.allTextContents(), [
          "River + Orchard",
          "River + Orchard",
        ]);
        await find("length").fill("31");
        await find("hard").check();
        assert.deepEqual(await lists.allTextContents(), ["River", "River"]);
        await fit();
      }
      await p.emulateMedia({ reducedMotion: "no-preference" });
      await find("policy").selectOption("both");
      await click("play");
      await click("play");
      assert.equal(await phase(), "1");
      await click("back");
      assert.equal(await phase(), "0");
      assert.ok(await find("back").isDisabled());
      await click("again");
      await click("run");
      await get('.s7-pair[data-shown="2"]').waitFor();
      assert.deepEqual(await lists.allTextContents(), [
        "River",
        "River + Orchard",
      ]);
      assert.deepEqual(errors, []);
      await p.close();
    }
    console.log(
      "Session 7",
      engine.name(),
      "both languages, host/record/confirmation outcomes, proposal combinations and paired trials passed.",
    );
  } finally {
    await browser.close();
  }
})();
