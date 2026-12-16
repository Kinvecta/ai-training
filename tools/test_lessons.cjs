// The first session's unique diagrams have their own checks in test_reading.cjs.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.COURSE_URL || "http://127.0.0.1:8000/";
const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
(async () => {
  const browser = await engine.launch();
  let steps = 0, tasks = 0;
  try {
    const errors = [];
    const page = await browser.newPage({ reducedMotion:"reduce" });
    const plain = await browser.newPage({ javaScriptEnabled:false });
    page.setDefaultTimeout(8000);
    page.on("pageerror", e => errors.push(e.message));
    for (const prefix of ["","es/"]) {
      await page.goto(base + prefix + "course/");
      const nav = await page.locator(".entry").evaluateAll(groups => groups.map(group =>
        [...group.querySelectorAll("nav a")].filter(a => a.hash).map(a => a.href)));
      assert.equal(nav.length, 10);
      for (const [index,key] of [..."2345678ab"].entries()) {
        const url = base + prefix + "sessions/" + key + "/";
        if (process.env.DEBUG_LESSONS) console.log(url);
        const data = require("./site/reading/" + key.toUpperCase() + ".json");
        const activity = data[prefix ? "es" : "en"];
        for (const [anchor] of data.nav)
          assert.ok(nav[index+1].some(x => x.endsWith("#" + anchor)), url + anchor);
        await page.goto(url + "#" + data.nav[0][0]);
        assert.ok((await page.locator(".switch").getAttribute("href")).endsWith("#" + data.nav[0][0]));
        const overview = await page.evaluate(() => {
          const find = query => document.querySelector(query);
          const before = (a,b) => !!(find(a).compareDocumentPosition(find(b)) & 4);
          const ids = [...document.querySelectorAll("[id]")].map(node => node.id);
          return {
            unique: new Set(ids).size === ids.length,
            visible: ["#trace","#diagram","#tasks"].every(id => !find(id).closest("details")),
            order: before(".reading-open",".reading-heading") && before(".reading-heading","#trace")
              && before(".reading-heading","#diagram") && before("#exercise","#tasks") && before("#tasks","#check"),
            answers: document.querySelectorAll(".answers-list .answer").length,
          };
        });
        assert.deepEqual(overview, {unique:true,visible:true,order:true,answers:6}, url);
        const trace = page.locator("#trace");
        const forward = trace.locator("[data-forward]");
        const back = trace.locator("[data-back]");
        for (const width of [320,390,768,1280]) {
          await page.setViewportSize({width, height:850});
          const bad = await page.evaluate(() => {
            const boxes = [document.documentElement,...document.querySelectorAll(
              ".walk,.walk-pick button,.walk-drawing,.walk-actions,.task-options,.reading-heading,.table-wrap")];
            return boxes.filter(x=>x.scrollWidth>x.clientWidth+2).map(x=>x.className);
          });
          assert.deepEqual(bad, [], url + width + " " + bad.join(", "));
        }
        await page.setViewportSize({width:prefix ? 360 : 1120,height:870});
        assert.ok(await back.isDisabled());
        for (const [i,row] of activity.steps.entries()) {
          assert.equal(await trace.locator(".walk-active strong").innerText(), row[1]);
          assert.equal(await trace.locator(".walk-active span").innerText(), row[2]);
          assert.equal(await trace.locator('[aria-pressed=true]').count(),1);
          assert.ok(await trace.locator(".walk-pick button").nth(i).getAttribute("aria-pressed") === "true");
          await forward.click();
          steps++;
        }
        assert.ok(await back.isDisabled());
        await trace.locator(".walk-pick button").nth(1).click();
        await back.click();
        assert.equal(await trace.getAttribute("data-frame"),"0");
        const rows = page.locator("#tasks .task-row");
        assert.equal(await rows.count(),activity.items.length);
        for (const [i, [, , , valid, why]] of activity.items.entries()) {
          const row = rows.nth(i);
          const choices = activity.third ? [0,1,2] : [0,1];
          assert.equal(await row.locator("label").count(),choices.length);
          for (const choice of [...choices.filter(n=>n!==valid),valid]) {
            await row.locator("label").nth(choice).click();
            assert.equal(await row.getAttribute("data-match"),String(choice===valid));
            assert.ok((await row.locator("[role=status]").innerText()).includes(why));
          }
          tasks++;
        }
        assert.equal(await page.locator("#tasks [data-score]").innerText(),String(activity.items.length));
        await page.locator("#tasks button[type=reset]").click();
        assert.equal(await page.locator("#tasks :checked").count(),0);
        await plain.goto(url);
        assert.equal(await plain.locator(".walk-text li:visible").count(),activity.steps.length);
        assert.ok(await plain.locator(".film-script ol").first().isVisible());
        await plain.locator("#tasks summary").click();
        assert.equal(await plain.locator("#tasks li:visible").count(),activity.items.length);
      }
    }
    assert.deepEqual(errors,[]);
    console.log(engine.name(), steps, "figure steps and",tasks,"decisions in both languages, navigation, four widths and no-script answers passed.");
  } finally { await browser.close(); }
})();
