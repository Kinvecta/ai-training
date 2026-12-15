// Check the full inline recording and the native links for every localized chapter.
// Keep YouTube out of CI. Real playback is a separate smoke test.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.COURSE_URL || "http://127.0.0.1:8000/";
const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
(async () => {
  const browser = await engine.launch();
  let chapters = 0;
  try {
    const errors = [];
    for (const prefix of ["", "es/"]) {
      const page = await browser.newPage({ viewport:{width:prefix ? 360 : 1200, height:850} });
      page.on("pageerror", e => errors.push(e.message));
      page.setDefaultTimeout(8000);
      await page.route("https://www.youtube-nocookie.com/**",
        route => route.fulfill({contentType:"text/html", body:"Player test"}));
      for (const key of "12345678ab") {
        const url = base + prefix + "sessions/" + key + "/";
        await page.goto(url);
        const poster = page.locator(".yt-link");
        const video = new URL(await poster.getAttribute("href")).pathname.slice(1);
        assert.match(video, /^[\w-]{11}$/);
        const frame = page.locator(".yt-facade iframe");
        assert.equal(await frame.count(), 0);
        const walk = page.locator("[data-walk-play]");
        if (key !== "1") await walk.click();
        await poster.click();
        if (key !== "1") assert.equal(await walk.getAttribute("data-running"), "false");
        const embedded = new URL(await frame.getAttribute("src"));
        assert.equal(embedded.origin, "https://www.youtube-nocookie.com");
        assert.equal(embedded.pathname, "/embed/" + video);
        assert.equal(embedded.searchParams.get("start"), "0");
        assert.equal(page.url(), url);
        assert.ok(await page.locator(".watch-controls a").isVisible());
        await page.locator("[data-return]").click();
        assert.equal(await frame.count(), 0);
        assert.ok(await poster.evaluate(node => node === document.activeElement));

        const stamps = await page.evaluate(() => {
          const entries = [...document.querySelectorAll(".chapters li > a:first-child")];
          const select = document.querySelector(".watch-controls select");
          const jump = document.querySelector(".watch-controls a");
          if (entries.length !== select.length) throw Error("Missing selector entry");
          return entries.map((link,i) => {
            select.selectedIndex = i;
            select.dispatchEvent(new Event("change"));
            if (link.href !== jump.href || link.target !== "_blank" || jump.target !== "_blank")
              throw Error("Incorrect destination at " + link.textContent);
            const [m,s] = link.textContent.trim().split(":").map(Number);
            if (Number(new URL(link.href).searchParams.get("t")) !== 60*m+s)
              throw Error("Incorrect timestamp");
            return link.href;
          });
        });
        assert.ok(stamps.length >= 14);
        chapters += stamps.length;
        for (const link of stamps) assert.equal(new URL(link).searchParams.get("v"), video);
        const cues = await page.locator(".reading-heading .video-cue a").evaluateAll(a => a.map(x => x.href));
        assert.deepEqual(cues, stamps.slice(key === "1" ? 3 : 2));
        await page.goto(url + "transcript/");
        const clips = page.locator('.transcript-section h2 a[target="_blank"]');
        assert.deepEqual(await clips.evaluateAll(links => links.map(a => a.href)), stamps);
        await page.goto(url + "playground/");
        const watch = page.locator('.video-cue a[target="_blank"]');
        assert.ok(stamps.includes(await watch.getAttribute("href")));
      }
      await page.close();
    }
    assert.deepEqual(errors, []);
    console.log(engine.name(), chapters, "chapter times, transcripts, playback and playground links passed.");
  } finally {
    await browser.close();
  }
})();
