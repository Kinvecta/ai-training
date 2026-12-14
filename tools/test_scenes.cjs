// Run against a preview or the deployed site using COURSE_URL.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const root = process.env.COURSE_URL || "http://127.0.0.1:8000/";
(async () => {
  const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    let count = 0;
    for (const prefix of ["", "es/"]) {
      for (const key of "12345678ab") {
        for (const mode of ["", "playground/"]) {
          await page.setViewportSize({ width: mode ? 320 : 1200, height: 600 });
          const url = root + prefix + "sessions/" + key + "/" + mode;
          await page.goto(url);
          if (mode && "248".includes(key)) {
            const plot = page.locator(".plot");
            for (const width of [920, 320]) {
              await page.setViewportSize({ width, height: 660 });
              await page.waitForFunction(
                () => {
                  const el = document.querySelector(".plot");
                  return el?.querySelector("svg")?.viewBox.baseVal.width === Math.max(265, el.clientWidth);
                },
                null,
                { timeout: 4000 },
              );
              assert.ok(await plot.isVisible());
            }
          }
          const figures = page.locator(".sequence");
          assert.equal(await figures.count(), key === "1" ? 2 : 1, url);
          assert.equal(await page.locator("details .sequence, img[src*='.gif']").count(), 0);
          for (const el of await figures.all()) {
            assert.ok(await el.isVisible());
            await el.evaluate((box) => {
              const click = (selector) => box.querySelector(selector).click();
              const note = () => box.querySelector("[data-note]:not([hidden])").innerText;
              const max = +box.querySelector("input").max;
              const expect = (x) => {
                if (!x) throw new Error(location.pathname + ": " + note());
              };
              for (let v = 0; v < 2; v++) {
                box.querySelectorAll(".seq-switch button")[v].click();
                expect(+box.dataset.variant === v);
                for (let i = 0; i < max; i++) {
                  expect(+box.dataset.step === i && note().length > 15);
                  expect(document.documentElement.scrollWidth <= innerWidth + 1);
                  click("[data-next]");
                }
                click("[data-prev]");
                expect(+box.dataset.step === max - 2);
                click("[data-reset]");
                expect(+box.dataset.step === 0 && +box.dataset.variant === 0);
                const range = box.querySelector("input[type=range]");
                const speed = box.querySelector("[data-speed]");
                speed.value = "1.5";
                speed.dispatchEvent(new Event("change"));
                click("[data-play]");
                expect(box.hasAttribute("data-playing") && +box.dataset.step === 1);
                click("[data-play]");
                expect(!box.hasAttribute("data-playing") && +box.dataset.step === 1);
                click("[data-play]");
                expect(box.hasAttribute("data-playing") && +box.dataset.step === 1);
                document.dispatchEvent(new CustomEvent("kin-play", { detail: document.body }));
                expect(!box.hasAttribute("data-playing"));
                click("[data-end]");
                expect(+box.dataset.step === max - 1 && +range.value === max);
                click("[data-play]");
                expect(box.hasAttribute("data-playing") && +box.dataset.step === 0);
                range.value = 3;
                range.dispatchEvent(new Event("input"));
                expect(+box.dataset.step === 2 && !box.hasAttribute("data-playing"));
                expect(range.getAttribute("aria-valuetext").includes("3 / " + max));
                expect(!box.querySelector(".seq-field").getAnimations({ subtree: true }).length);
                click("[data-reset]");
              }
            });
            count++;
          }
        }
      }
    }
    assert.deepEqual(errors, []);
    console.log(count, "visible interactive diagrams, both branches, every step, reset, playback controls");
  } finally {
    await browser.close();
  }
})();
