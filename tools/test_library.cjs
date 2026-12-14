// Exercise the bilingual learner journey against a local or deployed site.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const base = process.env.COURSE_URL || "http://127.0.0.1:8000/";

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
    });
    page.setDefaultTimeout(5500);
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    const visit = async (route) => {
      const res = await page.goto(base + route);
      assert.equal(res.status(), 200);
      await page.locator("h1").waitFor();
    };
    for (const language of ["", "es/"]) {
      await visit(language);
      const slider = page.locator(".benchmark input");
      const cost = page.locator(".benchmark select");
      const effect = page.locator(".benchmark output");
      assert.match(await effect.innerText(),/A 20 min . B 60 min/);
      await cost.selectOption("10");
      assert.match(await effect.innerText(),/A 20 min . B 10 min/);
      assert.equal(await page.locator(".bench-model .miss").count(),1);
      for(let n=1;n<=10;n++){
        await slider.fill(String(n));
        assert.equal(await page.locator(".bench-strip .urgent").count(),2);
        const failed = n===7 ? 1 : [2,9].includes(n) ? 0 : -1;
        assert.equal(await page.locator(".bench-model .miss").count(), Number(failed!==-1));
        if(failed!==-1) assert.equal(await page.locator(".bench-model").nth(failed).locator(".miss").count(),1);
      }
      await page.locator(".benchmark a").click();
      assert.ok(await page.locator("#compare:target").isVisible());
      assert.equal(new URL(page.url()).searchParams.get("urgent"),"10");
      assert.equal(await page.locator(".tracks > div:first-child .urgent:nth-child(10)").count(),1);
      await visit(language + "challenge/");
      for (const success of [false, true]) {
        for (const right of [1, 2, 0, 2, 1, 0, 2, 1, 0, 1]) {
          const round = page.locator(".kw-round:visible");
          const button = round
            .locator("button.kw-choice")
            .nth(success ? right : (right + 1) % 3);
          await button.click();
          assert.equal(
            await button.getAttribute("data-state"),
            success ? "correct" : "incorrect",
          );
          assert.ok(await round.locator(".kw-response").isVisible());
          await round.locator(".kw-go").click();
        }
        assert.equal(
          await page.locator(".kw-result h2 span").innerText(),
          (success ? "10" : "0") + " / 10",
        );
        assert.equal(
          await page.locator(".kw-links a").count(),
          success ? 0 : 10,
        );
        await page.locator(".kw-result button").click();
      }
      await visit(language + "course/");
      const q = page.locator(".shelf input[type=search]");
      const select = page.locator(".shelf select");
      const rows = page.locator(".entry:visible");
      assert.equal(await rows.count(), 10);
      await q.fill("qzzzz");
      assert.equal(await rows.count(), 0);
      await page.locator(".no-match button").click();
      await select.selectOption("3");
      assert.equal(await rows.count(), 2);
      await select.selectOption("");
      await q.fill(language ? "camara" : "camera");
      assert.ok(await page.locator('.entry[data-key="4"]').isVisible());
      await q.fill("MCP");
      assert.ok(await page.locator(".chapter-hits a:visible").count());
      await page.locator(".chapter-hits a:visible").first().click();
      assert.ok(await page.locator(".transcript-section:target").isVisible());
      for (const path of ["glossary/", "sources/", "sessions/4/transcript/"]) {
        await visit(language + path);
        const finder = page.locator(".finder input");
        const results = page.locator(
          ".sec:visible, .transcript-section:visible",
        );
        const before = await results.count();
        await finder.fill("qzzzz");
        assert.equal(await results.count(), 0);
        await finder.fill(path === "sessions/4/transcript/" ? "token" : "MCP");
        assert.ok((await results.count()) > 0);
        await finder.fill("");
        assert.equal(await results.count(), before);
      }
    }
    await visit("sessions/4/");
    await page.locator("[data-complete]").check();
    await visit("es/");
    assert.ok(await page.locator('[data-complete="4"]').isChecked());
    assert.match(
      await page.locator(".continue-link").getAttribute("href"),
      /sessions\/4\//,
    );
    await page.locator(".menu-toggle").click();
    assert.ok(await page.locator("#site-nav").isVisible());
    await page.keyboard.press("Escape");
    assert.ok(await page.locator("#site-nav").isHidden());
    await visit("sessions/4/transcript/#clip-3");
    await visit("es/course/");
    await page.locator(".resume").click();
    assert.match(page.url(), /es\/sessions\/4\/transcript\/.*#clip-3$/);
    await visit("sessions/4/practice/");
    await visit("es/");
    assert.match(await page.locator(".continue-link").getAttribute("href"), /sessions\/4\/practice\//);
    await page.locator(".shelf select").selectOption("todo");
    assert.equal(await page.locator(".entry:visible").count(), 9);
    page.once("dialog", (dialog) => dialog.accept());
    await page.locator(".local-note button").click();
    assert.equal(await page.locator(".entry:visible").count(), 10);
    await page.reload();
    assert.equal(await page.locator("[data-complete]:checked").count(), 0);
    assert.deepEqual(errors, []);
    console.log(
      "Both languages passed all ten decisions, review and replay, search, chapter links, filters and progress.",
    );
  } finally {
    await browser.close();
  }
})();
