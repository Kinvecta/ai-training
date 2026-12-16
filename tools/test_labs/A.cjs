const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const root = process.env.COURSE_URL || "http://127.0.0.1:8000/";
(async () => {
  const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
  const browser = await engine.launch();
  try {
    for (const lang of ["", "es/"]) {
      const page = await browser.newPage({
        viewport: { width: lang ? 320 : 1280, height: 900 },
        reducedMotion: lang ? "reduce" : "no-preference",
      });
      page.setDefaultTimeout(6000);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const url = root + lang + "sessions/a/";
      const q = (s) => page.locator(".mca [data-ma-" + s + "]");
      const tx = (s) => q(s).textContent();
      async function fits() {
        assert.ok(
          await page
            .locator(".mca")
            .evaluate(
              (node) =>
                node.scrollWidth <= node.clientWidth + 1 &&
                [...node.querySelectorAll(".mca-panel")].every(
                  (x) => x.scrollWidth <= x.clientWidth + 1,
                ),
            ),
        );
      }
      await page.goto(url);
      await q("op").last().click();
      await q("send").click();
      assert.equal(await tx("priority"), "high");
      await page.goto(url + "playground/");
      for (const width of [1280, 960, 768, 600, 390, 320]) {
        await page.setViewportSize({ width, height: 840 });
        await fits();
      }
      await page.setViewportSize({ width: lang ? 320 : 1280, height: 840 });
      for (const [index, id, expected] of [
        [0, "TCK-1001", "—"],
        [1, "TCK-1001", "—"],
        [2, "TCK-1001", "high"],
        [3, "TCK-1002", "low"],
        [2, "TCK-9999", "—"],
        [3, "TCK-9999", "—"],
      ]) {
        await q("ticket").selectOption(id);
        await q("op").nth(index).click();
        await q("send").click();
        assert.equal(await tx("priority"), expected);
        if (id === "TCK-9999") {
          assert.match(await tx("reply"), index === 2 ? /-32602/ : /isError = true/);
        }
        await fits();
      }
      assert.equal(await tx("saved"), "—");
      const initialNote = await q("note").inputValue();
      assert.ok(initialNote.includes(lang ? "tóner" : "toner"));
      for (const [id, length, forms] of [
        ["TCK-102", 5, 0],
        ["TCK-9999", 5, 0],
        ["TCK-1002", 4, 0],
        ["TCK-1002", 501, 0],
        ["TCK-1002", 500, 1],
        ["TCK-1002", 5, 1],
      ]) {
        await q("id").selectOption(id);
        await q("note").fill("a".repeat(length));
        await q("call").click();
        assert.equal(await tx("forms"), String(forms));
        assert.equal(await tx("read-id"), id);
        if (id === "TCK-9999") {
          assert.equal(await tx("saved"), lang ? "Sin ticket" : "No ticket");
          assert.equal(await tx("resource"), "-32602");
          assert.doesNotMatch(await tx("log"), /TCK-1002/);
        } else {
          assert.equal(await tx("saved"), forms ? "open" : "—");
          assert.equal(await tx("resource"), forms ? "open" : "—");
        }
        await fits();
      }
      await q("reset").click();
      assert.equal(await tx("saved"), "—");
      assert.equal(await q("note").inputValue(), initialNote);
      await q("handler").selectOption("unattended");
      await q("call").click();
      assert.equal(await tx("forms"), "0");
      assert.match(await tx("log"), /-32021/);
      assert.equal(await tx("saved"), "open");
      assert.equal(await tx("resource"), "open");
      assert.ok(await q("box").isHidden());
      await fits();
      for (const mode of ["fixed", "bug"])
        for (const [action, checked] of [
          ["accept", true],
          ["accept", false],
          ["cancel", true],
          ["decline", false],
        ]) {
          await q("handler").selectOption(mode);
          await q("call").click();
          assert.ok(
            await q("box").evaluate((box) => box === document.activeElement),
          );
          assert.ok(
            await page
              .locator(".mca-form")
              .evaluate(
                (form) =>
                  form.getBoundingClientRect().bottom <= innerHeight + 1,
              ),
          );
          assert.equal(await tx("proposal"), initialNote);
          await q("box").setChecked(checked);
          await q("replytype=" + action).click();
          assert.ok(
            await page
              .locator(".mca-test [role=status]")
              .evaluate(
                (result) =>
                  result === document.activeElement &&
                  result.getBoundingClientRect().bottom <= innerHeight + 1,
              ),
          );
          const requests = await q("log")
            .locator("div code:first-child")
            .allTextContents();
          assert.equal(requests.length, 2);
          const args =
            "close_ticket(TCK-1002, " + JSON.stringify(initialNote) + ")";
          assert.equal(requests[0], "→ 41 · " + args);
          assert.ok(
            requests[1].startsWith(
              "→ 42 · " + args + " · inputResponses · " + action,
            ),
          );
          const result = action === "accept" && checked ? "closed" : "open";
          assert.equal(await tx("saved"), result);
          assert.equal(await tx("resource"), result);
          assert.equal(
            await tx("forms"),
            mode === "bug" && action !== "accept" ? "2" : "1",
          );
          await fits();
        }
      for (const edit of [false, true])
        for (const change of [false, true]) {
          await q("meta").setChecked(edit);
          await q("data").setChecked(change);
          await q("run").click();
          assert.deepEqual(
            await q("row").evaluateAll((rows) =>
              rows.map((x) => x.dataset.status),
            ),
            ["ok", edit ? "stop" : "ok", change ? "stop" : "ok"],
          );
          await fits();
        }
      await q("restore").click();
      assert.equal(await q("meta").isChecked(), false);
      assert.deepEqual(errors, []);
      await page.close();
      const plain = await browser.newPage({
        javaScriptEnabled: false,
        viewport: { width: 320, height: 760 },
      });
      await plain.goto(url + "playground/");
      assert.equal(await plain.locator(".mca button:visible").count(), 0);
      assert.equal(await plain.locator(".mca .course-lab:visible").count(), 3);
      await plain.close();
      console.log(
        engine.name(),
        url,
        "MCP definitions, validation boundaries, every consent branch and no-script passed",
      );
    }
  } finally {
    await browser.close();
  }
})();
