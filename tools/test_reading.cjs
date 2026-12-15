// Confirm the lesson works as a reading, with the recording and cases in context.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.COURSE_URL || "http://127.0.0.1:8000/";
const topicOrder = [
  "generation",
  "training",
  "beliefs",
  "pipeline",
  "rule",
  "harness",
  "same-model",
  "types",
  "reach",
  "api",
  "control",
  "stages",
  "exercise",
  "check",
  "bridge",
];

(async () => {
  const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
  const browser = await engine.launch();
  const errors = [];
  try {
    for (const lang of ["", "es/"]) {
      const url = base + lang;
      const page = await browser.newPage({
        reducedMotion: "reduce",
        viewport: { width: lang ? 320 : 1280, height: 850 },
      });
      page.setDefaultTimeout(8000);
      page.on("pageerror", (error) => errors.push(error.message));
      await page.route("https://www.youtube-nocookie.com/**", (route) =>
        route.fulfill({ contentType: "text/html", body: "Player test" }),
      );
      await page.goto(url + "course/");
      await page
        .locator('.entry[data-key="1"] nav a[href$="#generation"]')
        .click();
      await page.locator("#generation:target").waitFor();
      const cue = page.locator(".reading-heading .video-cue a");
      const chapter = page.locator(".chapters li > a:first-child");
      assert.equal(await chapter.count(), 18);
      assert.deepEqual(
        await page
          .locator(".reading-heading")
          .evaluateAll((nodes) => nodes.map((n) => n.id)),
        topicOrder,
      );
      assert.deepEqual(
        await cue.evaluateAll((nodes) => nodes.map((n) => n.href)),
        (await chapter.evaluateAll((nodes) => nodes.map((n) => n.href))).slice(
          3,
        ),
      );
      assert.equal(
        await page.locator(".reading details :is(figure,.film)").count(),
        0,
      );
      assert.equal(await page.locator("#types + .table-wrap tr").count(), 7);
      assert.equal(await page.locator(".answer").count(), 6);
      await page.locator(".open-all").click();
      assert.equal(await page.locator(".answer[open]").count(), 6);
      assert.ok(
        await page.evaluate(() => {
          const order = [
            ".reading-open",
            "#generation",
            "#worked",
            ".prediction",
            "#pipeline",
            ".s1-proposals",
            "#harness",
            ".harness-map",
            "#reach",
            "#diagram",
            "#control",
            "#decisions",
            "#exercise",
            ".s1-tasks",
            "#check",
          ];
          return order.every(
            (q, i) =>
              !i ||
              !!(
                document
                  .querySelector(order[i - 1])
                  .compareDocumentPosition(document.querySelector(q)) &
                Node.DOCUMENT_POSITION_FOLLOWING
              ),
          );
        }),
      );
      const first = page.locator(".prediction");
      for (const dist of await first.locator(".distribution").all()) {
        const total = await dist
          .locator(".candidate span:last-child")
          .evaluateAll((nodes) =>
            nodes.reduce((n, x) => n + parseInt(x.textContent, 10), 0),
          );
        assert.equal(total, 100);
      }
      for (let i = 0; i < 4; i++) {
        assert.equal(await first.locator(".prefix b:visible").count(), i % 3);
        await first.locator("button").click();
      }
      const proposal = page.locator(".s1-proposals");
      for (const target of ["+1.2", "−0.6"]) {
        await proposal.locator("button").click();
        assert.equal(
          await proposal.locator("[data-change]").textContent(),
          target,
        );
      }
      for (const film of await page.locator(".film").all()) {
        assert.ok(await film.locator(".seq-field").isVisible());
        await film.locator("[data-end]").click();
        // A chapter jump must never silently decide for the learner.
        assert.equal(
          await film.getAttribute("data-step"),
          await film.getAttribute("data-fork"),
        );
        assert.equal(await film.getAttribute("data-variant"), "-1");
        await film.locator(".seq-switch button").last().click();
        await film.locator("[data-end]").click();
        assert.equal(await film.getAttribute("data-variant"), "1");
        assert.equal(await film.getAttribute("data-step"), "4");
        await film.locator("[data-zoom]").click();
        await film.locator("dialog[open]").waitFor();
        await page.keyboard.press("Escape");
        await film.locator("header + .film-table").waitFor();
      }
      // Match the ten answers from the video independently of the HTML answer attributes.
      const answers = [
        "chat",
        "flow",
        "agent",
        "chat",
        "flow",
        "agent",
        "chat",
        "flow",
        "agent",
        "chat",
      ];
      const tasks = page.locator(".s1-tasks");
      const rows = tasks.locator(".task-row");
      assert.equal(await rows.count(), answers.length);
      await rows.first().locator("label").last().click();
      assert.equal(await rows.first().getAttribute("data-match"), "false");
      for (const [i, answer] of answers.entries()) {
        const row = rows.nth(i);
        await row.locator('label:has(input[value="' + answer + '"])').click();
        assert.equal(await row.getAttribute("data-match"), "true");
        assert.ok(
          (await row.locator(".task-feedback").innerText()).length > 20,
        );
      }
      assert.equal(await tasks.locator("[data-score]").innerText(), "10");
      await tasks.locator("button[type=reset]").click();
      assert.equal(await tasks.locator("input:checked").count(), 0);
      const poster = page.locator(".yt-link");
      await poster.click();
      assert.equal(
        new URL(
          await page.locator("iframe").getAttribute("src"),
        ).searchParams.get("start"),
        "0",
      );
      await page.locator("[data-return]").click();
      assert.equal(await page.locator("iframe").count(), 0);
      assert.ok(
        await poster.evaluate((node) => node === document.activeElement),
      );
      const times = await chapter.evaluateAll((nodes) =>
        nodes.map((n) => n.href),
      );
      const selector = page.locator(".watch-controls select");
      const jump = page.locator(".watch-controls a");
      for (const [i, href] of times.entries()) {
        await selector.selectOption({ index: i });
        assert.equal(await jump.getAttribute("href"), href);
        assert.equal(await chapter.nth(i).getAttribute("target"), "_blank");
        assert.equal(
          new URL(href).searchParams.get("v"),
          lang ? "1XE9o6zsyS4" : "b2TARTHX9MI",
        );
      }
      await page
        .context()
        .route("https://www.youtube.com/watch**", (r) =>
          r.fulfill({ contentType: "text/html", body: "Chapter test" }),
        );
      await selector.selectOption({ index: 8 });
      for (const link of [
        jump,
        page.locator("#harness .video-cue a"),
        chapter.nth(8),
      ]) {
        const urlBefore = page.url();
        const [popup] = await Promise.all([
          page.waitForEvent("popup"),
          link.click(),
        ]);
        await popup.waitForLoadState("domcontentloaded");
        assert.equal(popup.url(), times[8]);
        assert.equal(
          new URL(popup.url()).searchParams.get("t"),
          lang ? "288" : "263",
        );
        await popup.close();
        assert.equal(page.url(), urlBefore);
        assert.equal(await page.locator("iframe").count(), 0);
      }
      for (const width of [320, 390, 605, 768, 1024, 1320]) {
        await page.setViewportSize({ width, height: 820 });
        assert.ok(
          await page.evaluate(
            () =>
              document.documentElement.scrollWidth <= innerWidth + 1 &&
              [
                ...document.querySelectorAll(
                  "article .film-tools, .prediction,.s1-tasks, .s1-proposals",
                ),
              ].every((e) => e.scrollWidth <= e.clientWidth + 1),
          ),
          lang + width,
        );
      }
      await page.locator('.lesson-jumps a[href="#training"]').click();
      await page.waitForFunction(
        () => document.querySelector(".topnav [hreflang]").hash === "#training",
      );
      await page.goto(url + "sessions/1/transcript/");
      const stamps = page.locator('.transcript-section h2 a[target="_blank"]');
      assert.deepEqual(
        await stamps.evaluateAll((nodes) => nodes.map((a) => a.href)),
        times,
      );
      await page.goto(url + "sessions/1/playground/");
      assert.ok(
        times.includes(
          await page
            .locator('.video-cue a[target="_blank"]')
            .getAttribute("href"),
        ),
      );
      await page.close();

      const plain = await browser.newPage({
        javaScriptEnabled: false,
        viewport: { width: 320, height: 740 },
      });
      await plain.goto(url + "sessions/1/");
      for (const selector of [
        "#generation",
        ".prefix b",
        ".s1-proposals [data-solution]",
        ".harness-map",
        ".film-script[open] li",
        ".s1-tasks .task-row",
        "#check",
      ]) {
        assert.ok(await plain.locator(selector).first().isVisible(), selector);
      }
      await plain.locator(".s1-tasks summary").click();
      assert.equal(await plain.locator(".s1-tasks li:visible").count(), 10);
      await plain.close();
    }
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      "Session 1 EN and ES. Reading order, chapter links, figures, exercises, mobile widths and no-script answers passed.",
    );
  } finally {
    await browser.close();
  }
})();
