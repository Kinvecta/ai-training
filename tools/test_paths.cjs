// Paths are shared between languages and only completed by an explicit action.
const {chromium} = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.COURSE_URL || "http://127.0.0.1:8000/";
(async () => {
  const browser = await chromium.launch();
  try {
    const p = await browser.newPage({viewport:{width:360,height:800}});
    p.setDefaultTimeout(5500);
    const errors = [];
    p.on("pageerror",e=>errors.push(e.message));
    for (const prefix of ["","es/"]) {
      await p.goto(base + prefix + "start/");
      for (const [index, expected] of ["1234","12345678","157AB","12386","12345678AB"].entries()) {
        const option = p.locator(".path-options a").nth(index);
        await option.click();
        const route = p.locator(".route:visible");
        assert.equal(await route.count(),1);
        assert.equal(await route.locator("li").evaluateAll(items=>items.map(item=>item.dataset.id).join("")),expected);
        assert.equal(await option.getAttribute("aria-current"),"true");
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
      }
    }
    await p.goto(base+"start/#route-3");
    // Starting a path must be enough. No separate Save click is required.
    await p.locator(".route:visible .route-start").click();
    for (const id of "157ab") {
      assert.equal(new URL(p.url()).pathname.endsWith("/sessions/"+id+"/"),true);
      assert.equal(await p.locator("[data-complete]").isChecked(),false);
      if (id === "1") {
        assert.match(await p.locator(".prevnext .next").getAttribute("href"),/sessions\/5\//);
        assert.match(await p.locator(".course-neighbors .next").getAttribute("href"),/sessions\/2\//);
      }
      if (id === "5") {
        assert.match(await p.locator(".prevnext a").first().getAttribute("href"),/sessions\/1\//);
        assert.match(await p.locator(".prevnext .next").getAttribute("href"),/sessions\/7\//);
      }
      await p.locator("[data-finish]").click();
      assert.ok(await p.locator("[data-complete]").isChecked());
      assert.equal(await p.locator(".path-continue").getAttribute("href"),
        await p.locator(".next-in-path").getAttribute("href"));
      await p.locator(".next-in-path").click();
    }
    assert.equal(await p.locator(".route:visible .done").count(),5);
    await p.goto(base+"es/");
    await p.locator(".path-continue").click();
    assert.equal(await p.locator(".route:visible .done").count(),5);
    assert.match(await p.locator(".route:visible .route-start").getAttribute("href"),/es\/labs\//);
    await p.locator(".route:visible button").click();
    await p.goto(base);
    assert.ok(await p.locator(".saved-path").isHidden());
    assert.equal(await p.locator("[data-complete]:checked").count(),5);
    // Choosing an individual session also follows the path, even when it
    // reverses the course order. The language switch retains that decision.
    await p.goto(base+"es/start/#route-4");
    await p.locator(".route:visible [data-id='8'] a").click();
    assert.match(await p.locator(".prevnext .next").getAttribute("href"),/es\/sessions\/6\//);
    await p.locator(".switch").click();
    assert.match(await p.locator(".prevnext .next").getAttribute("href"),/sessions\/6\//);
    assert.match(await p.locator(".prevnext a").first().getAttribute("href"),/sessions\/3\//);
    await p.goto(base+"start/#route-3");
    const pin = p.locator(".route:visible button");
    assert.equal(await pin.getAttribute("aria-pressed"), "false");
    await pin.click();
    assert.equal(await pin.getAttribute("aria-pressed"), "true");
    await pin.click();
    await p.goto(base+"sessions/1/");
    assert.match(await p.locator(".prevnext .next").getAttribute("href"),/sessions\/2\//);
    await p.goto(base+"course/");
    const find = p.locator(".shelf-tools input");
    await find.fill("safely");
    assert.ok(await p.locator(".chapter-hits mark:visible").count() > 0);
    await find.fill("model");
    await p.locator(".more-hits:visible").first().click();
    assert.ok(await p.locator(".more-hits[aria-expanded=true]:visible").count()>0);
    await p.goto(base+"sessions/1/transcript/");
    await p.locator("#chapter-id").selectOption("clip-4");
    await p.locator(".chapter-select button").click();
    await p.locator(".switch").click();
    assert.match(p.url(),/es\/sessions\/1\/transcript\/.*#clip-4$/);
    assert.equal(await p.locator("#chapter-id").inputValue(),"clip-4");
    const plain = await browser.newPage({javaScriptEnabled:false});
    await plain.goto(base+"start/");
    assert.equal(await plain.locator(".route:visible").count(),5);
    assert.deepEqual(errors,[]);
    console.log("Five paths in both languages, ordered navigation, completion, shared progress and script-free reading passed.");
  } finally {await browser.close();}
})();
