// Run against a built course or the Pages URL. No external services or Docker needed.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const root = process.env.COURSE_URL || "http://127.0.0.1:8000/";
const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
const hub = { "#A .lab-sample": 3, "#B .lab-sample": 3 };
const topics = {
  a: { "#ticket-state": 4, "#lookup-errors": 2 },
  b: { "#build-boundary": 3, "#release-evidence": 3 },
};
(async () => {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const plain = await browser.newPage({ javaScriptEnabled: false });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.setDefaultTimeout(8000);
    let states = 0;
    const hash = el => el.evaluate(a => a.hash);
    async function exercise(path, diagrams) {
      const url = root + path;
      assert.ok((await page.goto(url)).ok(), url);
      assert.ok((await plain.goto(url)).ok(), url);
      for (const width of [1320, 820, 390, 360, 320]) {
        await page.setViewportSize({ width, height: 880 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), url);
        const overflow = await page.locator(".lab-guide, .lab-sample, .guide-jumps, .lab-setup pre, .lab-options button")
          .evaluateAll(items => items.filter(el => el.scrollWidth > el.clientWidth + 2)
            .map(el => el.className || el.innerText));
        assert.deepEqual(overflow, [], url + " width " + width + " " + overflow);
      }
      for (const [selector, count] of Object.entries(diagrams)) {
        const f = page.locator(selector);
        const buttons = f.locator(".lab-options button");
        assert.equal(await buttons.count(), count);
        assert.equal(await plain.locator(selector).locator("button:visible").count(), 0);
        assert.equal(await plain.locator(selector).locator(".lab-findings p:visible, noscript p:visible").count(), count);
        const unique = new Set();
        for (let i = 0; i < count; i++) {
          const button = buttons.nth(i);
          await button.press("Space");
          assert.equal(await f.getAttribute("data-lab-view"), String(i));
          assert.equal(await f.locator('[aria-pressed="true"]').count(), 1);
          assert.equal(await button.getAttribute("aria-pressed"), "true");
          const outcome = await f.locator(".lab-findings p:visible").innerText();
          assert.ok(outcome.length > 50);
          unique.add(outcome);
          for (const node of await f.locator("[data-values]").all()) {
            const values = (await node.getAttribute("data-values")).split("|");
            assert.equal(values.length, count);
            assert.equal(await node.textContent(), values[i]);
          }
          if (selector === "#ticket-state") {
            const status = ["open", "closed", "closed", "open"][i];
            assert.deepEqual(await f.locator(".read-paths strong").allTextContents(), [status, status]);
          }
          if (selector === "#lookup-errors" && i === 1) {
            assert.deepEqual(await f.locator(".lookup-pair strong").allTextContents(), ["true", "-32602"]);
          }
          if (selector === "#release-evidence" && i === 1)
            assert.match(await f.locator(".review-row:last-child strong").innerText(), /^S · /);
          states++;
        }
        assert.equal(unique.size, count);
      }
    }
    for (const lang of ["", "es/"]) {
      await exercise(lang + "labs/", hub);
      for (const [key, diagrams] of Object.entries(topics)) {
        const id = "#" + key.toUpperCase();
        await page.goto(root + lang + "labs/" + id);
        assert.equal(await hash(page.locator(".switch")), id);
        await page.locator(id + " .linkrow a.primary").click();
        assert.equal(new URL(page.url()).pathname, new URL(root + "labs/" + key + "/").pathname);
        assert.equal(await hash(page.locator(".switch")), id);
        for (const selector of Object.keys(diagrams)) {
          await page.locator('.guide-jumps a[href="' + selector + '"]').click();
          await page.locator(selector + ":target").waitFor();
        }
        if (!lang) await exercise("labs/" + key + "/", diagrams);
        await exercise(lang + "sessions/" + key + "/", diagrams);
        for (const selector of Object.keys(diagrams)) {
          await page.evaluate(fragment => { location.hash = fragment; }, selector);
          await page.waitForFunction(fragment => document.querySelector(".switch").hash === fragment, selector);
        }
      }
    }
    assert.deepEqual(errors, []);
    console.log(engine.name(), states, "diagram states, guide links, language anchors, five widths, keyboard and static content passed.");
  } finally {
    await browser.close();
  }
})();
