// Mobile review, browser history and retry checks against COURSE_URL.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const root = process.env.COURSE_URL || "http://127.0.0.1:8000/";
const answers = [1, 2, 0, 2, 1, 0, 2, 1, 0, 1];

(async () => {
  const browser = await (process.env.BROWSER === "webkit" ? webkit : chromium).launch();
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 680 }, hasTouch: true });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const round = page.locator(".kw-round:visible");
    const result = page.locator(".kw-result");
    async function resumeRound(answered) {
      const snapshot = () => round.evaluate((el) => ({
        title: el.querySelector("h2").textContent,
        question: el.querySelector(".kw-question").textContent,
        counter: el.querySelector(".kw-index").textContent,
        ticks: [...el.querySelectorAll(".kw-meter i")].map((i) => [i.hidden, i.className]),
        state: [...el.querySelectorAll(".kw-choice")].map((b) => [b.disabled, b.dataset.state]),
        feedback: el.querySelector(".kw-response").hidden ? null : el.querySelector(".kw-response").textContent,
      }));
      const before = await snapshot();
      assert.equal(!!before.feedback, answered);
      await page.reload();
      assert.deepEqual(await snapshot(), before);
      assert.equal(await result.isVisible(), false);
    }
    async function choose(id, pass) {
      assert.equal(await round.getAttribute("data-key"), String(answers[id]));
      const chosen = pass ? answers[id] : (answers[id] + 1) % 3;
      const button = round.locator("button.kw-choice").nth(chosen);
      const value = (await button.textContent()).trim();
      await button.tap();
      const next = round.locator(".kw-go");
      await next.waitFor();
      assert.ok(
        await next.evaluate((el) => {
          const box = el.getBoundingClientRect();
          return box.top >= 0 && box.bottom <= window.innerHeight + 1;
        }),
        "Next decision offscreen in " + page.url() + " at decision " + (id + 1),
      );
      assert.ok(
        await round.locator(".kw-response p").evaluate((el) => el === document.activeElement),
      );
      if (id === 0 || id === answers.length - 1) await resumeRound(true);
      await next.tap();
      return value;
    }
    for (const prefix of ["", "es/"]) {
      await page.goto(root + prefix + "challenge/");
      const misses = [0, 2, 3, 4, 6, 8, 9],
        picked = [];
      for (const i of answers.keys()) {
        if (i === 3) await resumeRound(false);
        const hit = !misses.includes(i);
        const value = await choose(i, hit);
        if (!hit) picked.push(value);
      }
      async function checkReview() {
        assert.equal(await result.locator("h2 span").innerText(), "3 / 10");
        assert.equal(await result.locator(".kw-links a").count(), 7);
        assert.deepEqual(await result.locator(".kw-picked").allTextContents(), picked);
        assert.equal(await result.locator(".kw-correct").count(), 7);
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        );
      }
      await checkReview();
      const link = result.locator(".kw-links a").nth(3);
      await link.click();
      await page.waitForURL(url => url.pathname.endsWith("/sessions/5/"));
      await page.goBack();
      await checkReview();
      await page.reload();
      await checkReview();
      await result.locator(".kw-retry").click();
      await resumeRound(false);
      for (const id of misses) {
        if (id === 3) await resumeRound(false);
        await choose(id, true);
      }
      assert.equal(await result.locator("h2 span").innerText(), "10 / 10");
      assert.equal(await result.locator(".kw-first span").innerText(), "3 / 10");
      assert.equal(await result.locator(".kw-links a").count(), 0);
      assert.ok(await result.locator(".kw-retry").isHidden());
      await result.locator(".kw-restart").click();
      await page.reload();
      assert.ok(await page.locator(".kw-round").first().isVisible());
      assert.equal(await round.locator("button.kw-choice:disabled").count(), 0);
      assert.equal(await page.evaluate(() => history.state?.workshop), null);
    }
    assert.deepEqual(errors, []);
    console.log("EN/ES mobile feedback, missed choices, Back, interrupted rounds, retry and restart passed");
  } finally {
    await browser.close();
  }
})();
