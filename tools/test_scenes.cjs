// Run against a preview or the deployed site using COURSE_URL.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const root = process.env.COURSE_URL || "http://127.0.0.1:8000/";
(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({reducedMotion:"reduce"});
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    let count = 0;
    for (const prefix of ["","es/"]) {
      for (const key of "12345678ab") {
        for (const mode of ["","playground/"]) {
          await page.setViewportSize({width:mode ? 320 : 1200,height:600});
          const url = root + prefix + "sessions/" + key + "/" + mode;
          await page.goto(url);
          const figures = page.locator(".sequence");
          assert.equal(await figures.count(), key==="1"?2:1, url);
          assert.equal(await page.locator("details .sequence, img[src*='.gif']").count(),0);
          for (const el of await figures.all()) {
            assert.ok(await el.isVisible());
            await el.evaluate(box => {
              const click = selector => box.querySelector(selector).click();
              const note = () => box.querySelector("[data-note]:not([hidden])").innerText;
              const max = +box.querySelector("input").max;
              const expect = x => {if(!x) throw new Error(location.pathname + ": " + note())};
              for(let v=0;v<2;v++){
                box.querySelectorAll(".seq-switch button")[v].click();
                expect(+box.dataset.variant === v);
                for(let i=0;i<max;i++){
                  expect(+box.dataset.step === i && note().length>15);
                  expect(document.documentElement.scrollWidth<=innerWidth+1);
                  click("[data-next]");
                }
                click("[data-prev]");
                expect(+box.dataset.step === max-2);
                click("[data-reset]");
                expect(+box.dataset.step===0 && +box.dataset.variant===0);
                click("[data-play]");
                expect(box.hasAttribute("data-playing"));
                click("[data-play]");
                expect(!box.hasAttribute("data-playing"));
              }
            });
            count++;
          }
        }
      }
    }
    assert.deepEqual(errors,[]);
    console.log(count, "visible interactive diagrams, both branches, every step, reset, playback controls");
  } finally {await browser.close();}
})();
