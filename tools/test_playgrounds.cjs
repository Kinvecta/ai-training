// Run after building and serving _site. Set COURSE_URL to test a deployed build.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.COURSE_URL || "http://127.0.0.1:8000/";

// Row order is 00, 01, 10, 11. Outcomes index the two prediction labels.
const outcomes = {
  1: "0010",
  2: "1110",
  3: "0010",
  4: "1011",
  5: "1110",
  6: "0001",
  7: "0001",
  8: "1110",
  a: "0001",
  b: "1011",
};
async function verify(page, key, lang) {
  const response = await page.goto(
    base + lang + "sessions/" + key + "/playground/",
  );
  assert.equal(response.status(), 200);
  const lab = page.locator(".simulation");
  for (let i = 0; i < 4; i++) {
    const expected = Number(outcomes[key][i]);
    for (const [name, value] of [
      ["setting-0", i >> 1],
      ["setting-1", i % 2],
      ["prediction", 1 - expected],
    ]) {
      await lab
        .locator('input[name="' + name + '"][value="' + value + '"]')
        .check();
    }
    assert.equal(await lab.locator(".viz img:visible").getAttribute("data-row"), String(i));
    await lab.locator(".run").click();
    assert.equal(
      await lab.locator("output:not([hidden]):not(.hit)").count(),
      1,
    );
    await lab
      .locator('input[name="prediction"][value="' + expected + '"]')
      .check();
    await lab.locator(".run").click();
    assert.equal(await lab.locator("output.hit:not([hidden])").count(), 1);
    assert.ok(
      (await lab.locator("output").innerText()).includes(
        await lab.locator(".trace p span").nth(i).innerText(),
      ),
    );
  }
  await lab.locator(".restart").click();
  assert.equal(await lab.locator("output").isVisible(), false);
  if (!["2", "4", "8"].includes(key)) return;
  const box = page.locator("[data-replay]");
  const click = (action) =>
    box.locator('[data-action="' + action + '"]').click();
  const position = () => box.locator(".timeline input").inputValue();
  assert.equal(await position(), "0");
  await box.locator("select").selectOption("2");
  await click("play");
  assert.equal(await position(), "1");
  await click("back");
  assert.equal(await position(), "0");
  await click("reset");
  assert.equal(await box.locator("select").inputValue(), "1");
  await click("step");
  if (lang && key === "2") {
    assert.equal(await box.locator(".tracks > div:last-child b").innerText(), "1 acierto");
    assert.match(await box.locator(".equation").innerText(), /1 acierto ·/);
  }
  assert.equal(await box.locator(".timeline input").inputValue(), "1");
  await click("play");
  await page.waitForFunction(
    () => Number(document.querySelector(".timeline input").value) > 1,
  );
  await click("play");
  assert.equal(
    await box.locator(".play").innerText(),
    lang ? "▶ Iniciar" : "▶ Play",
  );
  await click("end");
  const total = async () =>
    await box.locator(".tracks > div:last-child b").innerText();
  assert.equal(
    await total(),
    key === "8"
      ? "90 min"
      : key === "4"
        ? "4,000 tokens"
        : lang
          ? "8 aciertos"
          : "8 correct",
  );
  if (key === "2") {
    await box.locator("input[value='7']").check();
    assert.equal(await total(), lang ? "7 aciertos" : "7 correct");
    assert.match(await box.locator(".equation").innerText(), /7\.$/);
  } else {
    await box.locator(".dials input").press("ArrowRight");
    assert.equal(await total(), key === "4" ? "4,080 tokens" : "100 min");
  }
  await click("reset");
  await click("end");
  await click("challenge");
  assert.equal(await total(), key === "4" ? "4,080 tokens" : key === "8" ? "120 min" : lang ? "9 aciertos" : "9 correct");
  await click("play");
  assert.equal(await position(), "1");
  await box.locator(".timeline input").press("ArrowRight");
  assert.equal(await position(), "2");
  assert.equal(await box.locator(".play").innerText(), lang ? "▶ Iniciar" : "▶ Play");
}
(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(6500);
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    for (const lang of ["", "es/"]) {
      await page.setViewportSize({ width: lang ? 375 : 1280, height: 820 });
      await page.goto(base + lang + "interactive/");
      assert.equal(await page.locator(".gallery li").count(), 10);
      for (const card of await page.locator(".gallery li").all()) {
        const seen = new Set();
        for (let i = 0; i < 4; i++) {
          const preview = card.locator("img:visible");
          await preview.evaluate(img => img.decode());
          const row = await preview.getAttribute("data-row");
          seen.add(row);
          assert.ok((await card.locator(".enter").getAttribute("href")).endsWith("#run-" + row));
          await card.locator(".cycle").click();
        }
        assert.equal(seen.size, 4);
      }
      const selected = await page.locator(".gallery img:visible").first().getAttribute("data-row");
      await page.locator(".enter").first().click();
      assert.equal(await page.locator(".simulation img:visible").getAttribute("data-row"), selected);
      for (const key of Object.keys(outcomes)) await verify(page, key, lang);
    }
    assert.deepEqual(errors, []);
    console.log(
      "20 playgrounds, 80 combinations, both predictions and six chart runs passed.",
    );
  } finally {
    await browser.close();
  }
})();
