// Follow the links a reader actually sees, including a language change mid-exercise.
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const base = process.env.COURSE_URL || "http://127.0.0.1:8000/";
const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
(async () => {
  const browser = await engine.launch();
  try {
    const p = await browser.newPage({
      viewport: { width: 320, height: 740 },
      reducedMotion: "reduce",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(8000);
    const get = (s) => p.locator(s);
    const hash = (el) => el.evaluate((a) => a.hash);
    for (const lang of ["", "es/"]) {
      const home = base + lang;
      const other = base + (lang ? "" : "es/");
      const visit = async (path) => {
        const r = await p.goto(home + path);
        assert.ok(r.ok(), r.url());
      };
      await visit("interactive/");
      const links = await get(".experiment-links a").evaluateAll((nodes) =>
        nodes.map((a) => a.pathname + a.hash),
      );
      assert.equal(links.length, 44);
      assert.equal(new Set(links).size, links.length);
      const ticket = get(".gallery li").first();
      await ticket.locator(".cycle").click();
      assert.equal(await hash(ticket.locator("h2 a")), await hash(ticket.locator(".enter")));

      await visit("course/");
      const indexed = await get(".activity-hits a").evaluateAll((nodes) =>
        nodes.map((a) => a.pathname + a.hash),
      );
      assert.deepEqual(indexed, links);
      const query = get(".shelf input[type=search]");
      const rank = get('.activity-hits a[href$="#rank"]');
      await query.fill(await rank.textContent());
      assert.ok(await rank.isVisible());
      await rank.click();
      await get("#rank:target").waitFor();
      await p.goto(other + "course/");
      assert.equal(await hash(get(".resume")), "#rank");
      await get(".resume").click();
      await get("#rank:target").waitFor();

      await visit("sessions/2/playground/");
      await get(".sw-drift input").focus();
      assert.equal(await hash(get(".switch")), "#score-log");
      await p.goto(other);
      assert.equal(await hash(get(".continue-link")), "#score-log");

      await visit("sessions/2/playground/#run-2");
      await get('[name="setting-1"][value="1"]').check();
      assert.equal(await hash(get(".switch")), "#run-3");
      await get(".switch").click();
      await get("#run-3:target").waitFor({ state: "attached" });
      assert.equal(await get(".simulation img:visible").getAttribute("data-row"), "3");
      await get(".simulation .restart").click();
      assert.equal(await hash(get(".switch")), "#run-0");

      await visit("sessions/2/practice/#task-3");
      await get("#pick-4").click();
      assert.equal(await hash(get(".switch")), "#task-4");
      await get(".switch").click();
      await get("#task-4:target").waitFor();
      await visit("sessions/2/");
      await get(".lesson-jumps a").last().click();
      await p.waitForFunction(() => document.querySelector(".switch").hash);
      await get(".switch").click();
      await get(".reading h2:target").waitFor();
      assert.equal(decodeURIComponent(new URL(p.url()).hash), lang ? "#chapters" : "#capítulos");

      await visit("labs/");
      assert.equal(await hash(get('a[href$="#ticket-form"]')), "#ticket-form");
      assert.equal(await hash(get('a[href$="#lab-start"]')), "#lab-start");
      for (const route of ["summary", "practice"]) {
        await visit("sessions/2/" + route + "/");
        assert.ok(await get('.content a[href$="#predict"]').count());
      }

      await visit("course/");
      await get(".shelf select").selectOption("todo");
      const checks = get(".entry:visible input[data-complete]");
      // Test both directions of language transfer with the same browser.
      if (await checks.count() === 0) {
        p.once("dialog", (d) => d.accept());
        await get(".local-note button").click();
      }
      const n = await checks.count();
      await checks.first().focus();
      for (let i = n; i > 0; i--) {
        await p.keyboard.press("Space");
        await p.waitForFunction((count) =>
          document.querySelectorAll(".entry:not([hidden])").length === count, i - 1);
        assert.ok(await get(i > 1 ? "[data-complete]:focus" : ".shelf select:focus").count());
      }
    }
    assert.deepEqual(errors, []);
    console.log(engine.name(), "Exercise links, search, resume, run settings, question tabs, chapters and keyboard progress passed in both languages.");
  } finally {
    await browser.close();
  }
})();
