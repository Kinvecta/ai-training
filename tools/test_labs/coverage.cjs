// Shared rendering, navigation and language checks for the video exercises.
const { chromium, webkit } = require("playwright"),
  assert = require("node:assert/strict");
const base = process.env.COURSE_URL || "http://127.0.0.1:8000/";
const keys = (process.argv.slice(2).join("") || "2345678ab").toLowerCase();
(async () => {
  const browser = await (
    process.env.BROWSER === "webkit" ? webkit : chromium
  ).launch();
  try {
    const p = await browser.newPage({ reducedMotion: "reduce" });
    const no = await browser.newPage({
      javaScriptEnabled: false,
      viewport: { width: 320, height: 680 },
    });
    const errors = [];
    p.setDefaultTimeout(6500);
    p.on("pageerror", (e) => errors.push([p.url(), e.message]));
    for (const k of keys)
      for (const lang of ["", "es/"]) {
        const home = base + lang,
          url = home + "sessions/" + k + "/";
        const nav = await p.goto(home + "interactive/");
        assert.ok(nav.ok());
        assert.equal(
          await p
            .locator(
              '.experiment-index a[href*="sessions/' + k + '/playground/"]',
            )
            .count(),
          1,
        );
        assert.ok((await p.goto(url)).ok());
        const chapters = await p
          .locator(".chapters li > a:first-child")
          .evaluateAll((links) => links.map((a) => a.href));
        const first = await p.locator(".course-lab").first().getAttribute("id");
        assert.equal(first, "lab-start");
        for (const part of ["", "playground/"]) {
          if (part) assert.ok((await p.goto(url + part)).ok());
          const labs = p.locator(".course-lab");
          assert.ok((await labs.count()) >= (part ? 3 : 1));
          const ids = await p
            .locator("[id]")
            .evaluateAll((els) => els.map((e) => e.id));
          assert.deepEqual(ids, [...new Set(ids)], url + part);
          for (const lab of await labs.all()) {
            assert.ok(await lab.isVisible());
            assert.ok(
              chapters.includes(
                await lab.locator(".lab-cue").first().getAttribute("href"),
              ),
              url,
            );
          }
          const dest = await labs.last().getAttribute("id");
          await p.evaluate((id) => (location.hash = id), dest);
          await p
            .locator('.switch[href$="#' + dest + '"]')
            .first()
            .waitFor({ state: "attached" });
          for (const width of [1240, 980, 768, 600, 390, 320]) {
            await p.setViewportSize({ width, height: 850 });
            const overflow = await p.evaluate(() =>
              [
                document.documentElement,
                ...document.querySelectorAll(
                  ".lab-page, .lab-page :is(button,label,select,section,header,.lab-toggle),.film-chapters",
                ),
              ]
                .filter(
                  (el) =>
                    el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 3,
                )
                .map((el) => [
                  el.tagName,
                  el.className,
                  el.scrollWidth - el.clientWidth,
                ]),
            );
            assert.deepEqual(
              overflow,
              [],
              url + part + " " + width + " " + JSON.stringify(overflow),
            );
            if (
              process.env.LAB_SHOTS &&
              ((width === 1240 && !lang) || (width === 320 && lang))
            ) {
              for (const lab of await labs.all()) {
                const id = await lab.getAttribute("id");
                await lab.screenshot({
                  path:
                    process.env.LAB_SHOTS +
                    "/" +
                    k +
                    "-" +
                    width +
                    "-" +
                    (part ? "pg" : "lesson") +
                    "-" +
                    id +
                    ".png",
                });
              }
            }
          }
          const movie = p.locator("#diagram");
          await movie.locator("[data-chapter]").last().click();
          assert.equal(await movie.getAttribute("data-variant"), "-1");
          assert.equal(
            await movie.getAttribute("data-step"),
            await movie.getAttribute("data-fork"),
          );
          await movie.locator(".seq-switch button").first().click();
          await movie.locator("[data-chapter]").last().click();
          assert.equal(
            await movie.getAttribute("data-step"),
            await movie.locator(".film-seek input").getAttribute("max"),
          );
        }
        await no.goto(url + "playground/");
        assert.ok((await no.locator(".course-lab:visible").count()) >= 3);
        assert.ok(
          await no.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
        );
        assert.deepEqual(errors, []);
        console.log(
          url,
          "lesson, chapter links, language, controls, layouts and no-script passed",
        );
      }
  } finally {
    await browser.close();
  }
})();
