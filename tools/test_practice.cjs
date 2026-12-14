// Use COURSE_URL to check a build deployed under a path prefix.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const base = process.env.COURSE_URL || "http://127.0.0.1:8000/";

async function fits(page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), page.url());
}

async function verifyRuns(page, url) {
  await page.goto(url);
  const lab = page.locator(".simulation");
  const prediction = lab.locator("input[name=prediction]");
  const next = lab.locator(".next-run");
  const visited = new Set();
  for (let run = 1; run <= 4; run++) {
    const row = await lab.locator(".viz img:visible").getAttribute("data-row");
    assert(!visited.has(row), "Setup repeated " + url);
    visited.add(row);
    assert.equal(await lab.locator("input[name=prediction]:checked").count(), 0);
    await prediction.last().check();
    await lab.locator(".run").click();
    assert.equal(await lab.locator("[data-tested]").count(), run);
    assert(await lab.locator(".counter").innerText().then(s => s.startsWith(run + " ")));
    for (const el of [lab.locator("output"), next]) {
      const pos = await el.boundingBox();
      assert(pos.y >= 0 && pos.y + pos.height <= page.viewportSize().height + 1, url);
    }
    if (run === 1) {
      await prediction.first().check();
      assert(await next.isHidden());
      await lab.locator(".run").click();
      assert.equal(await lab.locator("[data-tested]").count(), 1);
    }
    await next.press("Enter");
    if (run < 4) {
      assert(await lab.locator("output").isHidden());
      assert(await lab.locator(".settings input:focus:checked").count());
    }
  }
  assert.equal(await lab.locator(".trace[open] .prediction-status:visible").count(), 4);
  assert(await lab.locator(".trace summary:focus").count());
  await lab.locator(".restart").click();
  assert.equal(await lab.locator("[data-tested], .prediction-status, .trace[open]").count(), 0);
  assert(await next.isHidden());
  await fits(page);
}

(async () => {
  const browser = await chromium.launch();
  const viewport = { width: 320, height: 640 };
  const errors = [];
  try {
    const page = await browser.newPage({ viewport });
    page.setDefaultTimeout(6000);
    page.on("pageerror", error => errors.push(error.message));
    // Exercise success and denial without touching the user's clipboard.
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {value: {
        async writeText(value) {
          if (window.denyCopy) throw new Error("Clipboard blocked");
          window.copiedCode = value;
        }
      }});
    });
    for (const language of ["", "es/"]) {
      await page.goto(base + language + "glossary/");
      await page.locator("article input[type=search]").fill("EPSS");
      const row = page.locator("article tbody tr:visible").first();
      assert.match(await row.innerText(), /EPSS/i);
      assert((await row.locator("td").first().boundingBox()).width > 200);
      await fits(page);
      for (const key of "12345678ab")
        await verifyRuns(page, base + language + "sessions/" + key + "/playground/#run-2");
    }
    for (const path of ["a", "b", "exercises", "research"]) {
      await page.goto(base + "labs/" + path + "/");
      const toolbar = page.locator(".code-tools").first();
      const code = page.locator("article pre code").first();
      const button = toolbar.locator("button");
      await button.press("Enter");
      assert.equal(await page.evaluate(() => window.copiedCode), (await code.textContent()).replace(/\n$/, ""));
      await page.evaluate(() => window.denyCopy = true);
      await button.click();
      assert.equal(await page.evaluate(() => getSelection().toString().trim()), (await code.textContent()).trim());
      assert(await page.locator("article pre").evaluateAll(list => list.every(pre => pre.scrollWidth <= pre.clientWidth + 1)));
      if (path !== "exercises") assert(await page.locator(".study-field:visible").count());
      await fits(page);
    }
    await page.setViewportSize({width:1280, height:850});
    assert(await page.locator(".study-field").first().isHidden());
    assert(await page.locator("article thead").first().isVisible());
    await verifyRuns(page, base + "sessions/a/playground/");
    const plain = await browser.newPage({viewport, javaScriptEnabled:false});
    await plain.goto(base + "es/glossary/");
    assert((await plain.locator("article td").first().boundingBox()).width > 200);
    await plain.goto(base + "sessions/2/playground/");
    await plain.locator(".simulation .trace summary").click();
    assert.equal(await plain.locator(".trace [data-outcome]:visible").count(), 4);
    assert.deepEqual(errors, []);
    console.log("20 playgrounds, both glossaries, four labs, clipboard fallback and no-script checks passed.");
  } finally {
    await browser.close();
  }
})();
