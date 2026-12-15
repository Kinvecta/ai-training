// Run against a local course build. Stub the external player so the checks
// don't require a network connection or depend on Google's autoplay policy.
const {chromium} = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.COURSE_URL || "http://127.0.0.1:8000/";
(async () => {
  const browser = await chromium.launch();
  try {
    for (const prefix of ["", "es/"]) {
      const page = await browser.newPage({viewport:{width:prefix ? 360 : 1200,height:800}});
      const errors = [];
      page.on("pageerror",e=>errors.push(e.message));
      page.setDefaultTimeout(5000);
      // The first session uses native chapter links, covered in test_reading.cjs.
      const url = base + prefix + "sessions/2/";
      const frame = page.locator(".yt-facade iframe");
      const chapter = page.locator(".chapters li > a:first-child");
      const cue = page.locator(".video-cue a").first();
      const pick = page.locator(".watch-controls select");
      const fallback = page.locator(".film-links a").first();
      await page.route("https://www.youtube-nocookie.com/**",
        route=>route.fulfill({contentType:"text/html", body:"External playback blocked"}));
      async function checkPlayer(href, expectedPage) {
        const original = new URL(href);
        const embedded = new URL(await frame.getAttribute("src"));
        assert.equal(embedded.origin, "https://www.youtube-nocookie.com");
        assert.equal(embedded.pathname, "/embed" + original.pathname);
        assert.equal(embedded.searchParams.get("start"), original.searchParams.get("t") || "0");
        assert.equal(page.url(), expectedPage);
        assert.equal(await fallback.getAttribute("href"), href);
        assert.equal(await fallback.getAttribute("target"), "_blank");
        assert.ok(await fallback.isVisible());
        assert.ok(await frame.evaluate(el=>el.getBoundingClientRect().top >= 0 &&
          el.getBoundingClientRect().bottom <= innerHeight));
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      }
      await page.goto(url);
      assert.equal(await frame.count(),0);
      assert.equal(await pick.locator("option").count(),await chapter.count());
      const poster = page.locator(".yt-link");
      const original = await poster.getAttribute("href");
      await poster.click();
      await checkPlayer(original,url);
      await pick.selectOption({index:3});
      await page.locator(".watch-controls button").click();
      await checkPlayer(await chapter.nth(3).getAttribute("href"),url);
      await cue.click();
      await checkPlayer(await cue.getAttribute("href"),url);
      await chapter.last().click();
      await checkPlayer(await chapter.last().getAttribute("href"),url);
      assert.equal(await pick.inputValue(),new URL(await fallback.getAttribute("href")).searchParams.get("t"));
      const stamps = await chapter.evaluateAll(links=>links.map(a=>a.href));
      await page.goto(url+"transcript/");
      const clips = page.locator(".transcript-section h2 a");
      assert.deepEqual(await clips.evaluateAll(links=>links.map(a=>a.href)),stamps);
      for (const index of [1,3]) {
        await clips.nth(index).click();
        await checkPlayer(stamps[index],url+"transcript/");
      }
      await page.locator(".inline-video button").click();
      assert.equal(await frame.count(),0);
      assert.ok(await clips.nth(3).evaluate(a=>a===document.activeElement));
      await clips.nth(2).click();
      await page.locator(".finder input").fill("zzzznotinyourtranscript");
      assert.equal(await frame.count(),0);
      await page.goto(url+"playground/");
      await cue.click();
      await checkPlayer(await cue.getAttribute("href"),url+"playground/");
      assert.deepEqual(errors,[]);
      await page.close();

      const plain = await browser.newPage({javaScriptEnabled:false});
      await plain.goto(url);
      assert.equal(await plain.locator(".chapters li > a:first-child").nth(1).getAttribute("href"),stamps[1]);
      await plain.close();
    }
    console.log("Bilingual video controls, timestamp alignment, inline playback requests and direct fallbacks passed.");
  } finally {await browser.close();}
})();
