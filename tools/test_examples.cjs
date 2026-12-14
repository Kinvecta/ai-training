// Navigation, real control changes and reasoning at the boundaries of the examples.
const {chromium,webkit} = require("playwright");
const assert = require("node:assert/strict");
const root = process.env.COURSE_URL || "http://127.0.0.1:8000/";
(async () => {
  const browser = await (process.env.BROWSER === "webkit" ? webkit : chromium).launch();
  try {
    const p = await browser.newPage({viewport:{width:320,height:640}});
    const errors = [];
    p.on("pageerror",e=>errors.push(e.message));
    p.setDefaultTimeout(6500);
    for (const lang of ["","es/"]) {
      const url = root + lang;
      await p.goto(url + "course/#stages");
      const choices = p.locator(".ks-options label");
      assert.equal(await choices.count(),5);
      for(let n=0;n<5;n++){
        await choices.nth(n).click();
        assert.equal(await p.locator(".ks-panel:visible").getAttribute("id"),"stage-"+(n+1));
      }
      await p.goto(url+"sessions/4/playground/#finders");
      const methods = p.locator(".finder-options button");
      const correct = await p.locator(".finder-review li").evaluateAll(rows=>rows.map(r=>+r.dataset.method));
      assert.equal(correct.length,6);
      assert.equal(new Set(correct).size,6);
      await methods.nth((correct[0]+1)%6).click();
      assert.ok(await p.locator(".finder-next").isHidden());
      for (const i of correct) {
        await methods.nth(i).click();
        assert.ok(await p.locator(".finder-next").isVisible());
        await p.locator(".finder-next").click();
      }
      assert.match(await p.locator(".finder-feedback").innerText(),/5 \/ 6/);
      await p.locator(".finder-reset").click();
      assert.ok(await methods.first().isVisible());
      for (const id of ["2","4","8"]) {
        await p.goto(url+"sessions/"+id+"/playground/#compare");
        const box=p.locator("#compare");
        await box.locator(".play").click();
        assert.equal(await box.locator(".timeline input").inputValue(),"1");
        await p.locator(".seq-player [data-play]").first().click();
        assert.equal(await box.locator(".play").innerText(),lang?"▶ Iniciar":"▶ Play");
        await box.locator(".play").click();
        assert.equal(await p.locator(".sequence[data-playing]").count(),0);
        await box.locator("[data-action=end]").click();
        await box.locator("[data-action=challenge]").click();
        const explanation = await box.locator(".takeaway p").innerText();
        assert.match(explanation,id==="2"?/9/:id==="4"?/80/:/30/);
        await box.locator("summary").click();
        assert.equal(await box.locator("thead th").nth(1).innerText(),lang?"Tú":"You");
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      }
    }
    assert.deepEqual(errors,[]);
    console.log("Five stages, six retrieval tasks, coordinated playback and three comparison challenges passed in both languages.");
  } finally { await browser.close(); }
})();
