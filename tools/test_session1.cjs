// Run against the normal build or a published course using COURSE_URL.
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const root = process.env.COURSE_URL || "http://127.0.0.1:8000/";
const engine = process.env.BROWSER === "webkit" ? webkit : chromium;

async function run(browser, es) {
  const url = root + (es ? "es/" : "") + "sessions/1/";
  const page = await browser.newPage({
    viewport: { width: es ? 320 : 1280, height: 840 },
    reducedMotion: es ? "reduce" : "no-preference",
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.setDefaultTimeout(8500);
  const get = (s) => page.locator(s);
  const click = (s) => get(s).click();
  const text = (s) => get(s).textContent();
  const fit = async () =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      page.url(),
    );
  assert.ok((await page.goto(url)).ok());
  for (const [save, include] of [
    [true, true],
    [true, false],
    [false, false],
    [false, true],
  ]) {
    await get("[data-save]").setChecked(save);
    await get("[data-add]").setChecked(include);
    assert.equal(
      await text("[data-response]"),
      save && include ? "3.048 m" : es ? "10 pies" : "10 ft",
    );
  }
  for (const allow of [false, true]) {
    await get(".hm-controls input").setChecked(allow);
    for (let i = 0; i < (allow ? 4 : 3); i++)
      await click(".hm-controls button");
    assert.ok((await text(".hm-controls output")).endsWith(allow ? "1" : "0"));
    assert.equal(
      await get(".harness-map [data-state=blocked]").count(),
      +!allow,
    );
    assert.equal(await get(".harness-map p:visible").count(), 1);
    await click(".hm-controls button");
    assert.equal(await get(".harness-map p:visible").count(), 0);
  }
  await fit();
  await click('.reading-lab-link a[href$="#decode"]');
  await page.waitForURL(
    (u) =>
      u.origin + u.pathname === url + "playground/" && u.hash === "#decode",
  );
  assert.deepEqual(
    await get(".course-lab .lab-cue").evaluateAll((a) =>
      a.map((n) => Number(new URL(n.href).searchParams.get("t"))),
    ),
    es ? [91, 91, 146, 229, 339, 518, 438] : [85, 85, 133, 209, 309, 468, 399],
  );
  const tokens = () => get(".dc-context b:visible").allTextContents();
  const first = es ? "viernes" : "Friday";
  await click("[data-auto]");
  await click("[data-auto]");
  assert.deepEqual(await tokens(), []);
  await click("[data-auto]");
  await get(".dc-context b").last().waitFor();
  assert.deepEqual(await tokens(), [first, es ? "temprano" : "morning"]);
  await click("[data-clear]");
  await click("button[data-rule=manual]");
  const draw = get("[data-draw]");
  const selected = () => text(".dc-row.chosen span");
  await draw.fill("63");
  assert.equal(await selected(), es ? "lunes" : "Monday");
  assert.match(await text(".dc-sample span"), /63–83/);
  await draw.fill("62");
  assert.equal(await selected(), first);
  await click("[data-pick]");
  assert.equal(await draw.inputValue(), "44");
  await draw.fill("45");
  assert.equal(await selected(), es ? "a" : "at");
  await click("[data-pick]");
  assert.match(await text(".dc-status"), /14\.26%/);
  await fit();
  await page.evaluate(() => {
    window.savedRandom = Math.random;
    Math.random = () => 0.53;
  });
  await click("button[data-rule=sample]");
  await click("[data-auto]");
  await get(".dc-strip b").waitFor();
  await click("[data-auto]");
  assert.match(await text(".dc-sample span"), /54 \/ 100.*1–62/);
  assert.deepEqual(await tokens(), []);
  await page.evaluate(() => (Math.random = () => 0.99));
  await click("[data-pick]");
  await page.evaluate(() => (Math.random = () => 0.53));
  assert.match(await text(".dc-history"), /54 \/ 100/);
  assert.ok(await get(".dc-strip b").isHidden());
  await click("[data-pick]");
  assert.deepEqual(await tokens(), [first, es ? "a" : "at"]);
  for (const value of [0.7, 0.98]) {
    await click("[data-clear]");
    await page.evaluate((n) => (Math.random = () => n), value);
    await click("[data-pick]");
    assert.deepEqual(
      await tokens(),
      value === 0.7 ? [es ? "lunes" : "Monday"] : [],
    );
    assert.equal(await get("[data-decode]").getAttribute("data-step"), "0");
    assert.ok(await get(".dc-strip b").isVisible());
  }
  await page.evaluate(() => {
    Math.random = window.savedRandom;
  });
  await click('.lab-nav a[href="#trials"]');
  await page.waitForURL(
    (u) =>
      u.origin + u.pathname === url + "playground/" && u.hash === "#trials",
  );
  await get('.topbar a[hreflang][href$="#trials"]')
    .first()
    .waitFor({ state: "attached" });
  await get(".trial-live input").fill("682");
  await click(".lab-sample [data-step]");
  assert.equal(await text(".trial-bars>div:first-child strong"), "100");
  await click("[data-sim]");
  if (!es) {
    await click("[data-sim]");
    const paused = await text(".trial-bars>div:first-child strong");
    await page.waitForTimeout(210);
    assert.equal(await text(".trial-bars>div:first-child strong"), paused);
    await click("[data-sim]");
  }
  await get(".lab-sample[data-finished]").waitFor();
  const counts = (await get(".trial-bars strong").allTextContents()).map((x) =>
    Number(x.replace(/\D/g, "")),
  );
  assert.ok(
    counts[0] === 2500 &&
      counts[1] < counts[0] &&
      counts[2] < counts[1] &&
      counts[2] > 0,
  );
  assert.match(await text(".trial-work strong"), /682/);
  assert.ok((await text(".trial-feedback")).includes(String(counts[2] - 682)));
  await fit();
  await click(".lab-sample [data-reset]");
  assert.ok(await get(".trial-live input").isEnabled());
  const state = () => get(".s1r-lab").getAttribute("data-state");
  const change = () => text("[data-s1r-change]");
  await click("[data-s1r-read]");
  assert.equal(await state(), "denied");
  await click("[data-s1r-skill]");
  assert.equal(await state(), "denied");
  await click("[data-s1r-access]");
  await click("[data-s1r-read]");
  assert.equal(await state(), "open");
  await get("[data-s1r-score]").fill("6.8");
  await click("[data-s1r-apply]");
  assert.equal(await change(), "−0.6");
  assert.equal(
    await get("[data-s1r-score]").getAttribute("aria-invalid"),
    "true",
  );
  await get("[data-s1r-score]").fill(es ? "8,6" : "8.6");
  await click("[data-s1r-apply]");
  assert.equal(await change(), "+1.2");
  await get("[data-s1r-vendor]").selectOption("B");
  assert.equal(await change(), "?");
  await fit();
  await get("[data-s1r-vendor]").selectOption("A");
  assert.equal(await change(), "+1.2");
  await click("[data-s1r-reset]");
  assert.equal(await change(), "−0.6");
  const preset = (name) => get(".s1c-preset").selectOption(name);
  const phase = () => get(".s1c-lab").getAttribute("data-phase");
  assert.equal(await phase(), "waiting");
  await click(".s1c-decline");
  assert.equal(await phase(), "limited");
  await click(".s1c-retry");
  await click(".s1c-allow");
  assert.equal(await phase(), "verified");
  for (const setup of ["gateway", "hosted", "coding"]) {
    await preset(setup);
    assert.equal(await phase(), setup === "coding" ? "verified" : "limited");
    await fit();
  }
  await click(".s1c-ask input");
  assert.equal(await phase(), "waiting");
  await preset("chat");
  await get(".s1c-files button").first().click();
  assert.equal(await phase(), "limited");
  await preset("built-in");
  await get(".s1c-files button").nth(1).click();
  assert.equal(await phase(), "verified");
  for (const id of ["#diagram", "#decisions"]) {
    const movie = get(id);
    await movie.locator("[data-chapter]").last().click();
    assert.equal(await movie.getAttribute("data-variant"), "-1");
    assert.equal(
      await movie.getAttribute("data-step"),
      await movie.getAttribute("data-fork"),
    );
    await movie.locator(".seq-switch button").first().click();
    await movie.locator("[data-chapter]").last().click();
    assert.equal(await movie.getAttribute("data-step"), "4");
    assert.equal(
      await movie
        .locator("[data-chapter][aria-current=step]")
        .getAttribute("data-chapter"),
      "4",
    );
    await movie.locator("[data-reset]").click();
  }
  await fit();
  assert.deepEqual(errors, []);
  await page.close();
  const plain = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 800 },
  });
  await plain.goto(url + "playground/");
  assert.equal(await plain.locator(".lab-page .course-lab:visible").count(), 5);
  assert.equal(
    await plain.locator(".lab-page button:enabled:visible").count(),
    0,
  );
  await plain.locator(".trial-work summary").click();
  assert.ok(await plain.locator(".trial-work strong").isVisible());
  await plain.close();
  console.log(
    engine.name(),
    url,
    "Session 1 lesson, playground, decisions, no-script fallback passed",
  );
}
(async () => {
  const browser = await engine.launch();
  try {
    for (const es of [false, true]) await run(browser, es);
  } finally {
    await browser.close();
  }
})();
