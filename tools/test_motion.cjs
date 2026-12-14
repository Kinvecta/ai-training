const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");

const root = process.env.COURSE_URL || "http://127.0.0.1:8000/";
const keys = process.argv.slice(2).join("") || "12345678ab";

async function run(browser, key, prefix) {
  const page = await browser.newPage({
    viewport: { width: prefix ? 375 : 1280, height: 840 },
    reducedMotion: "no-preference",
  });
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  const response = await page.goto(
    root +
      prefix +
      "sessions/" +
      key.toLowerCase() +
      "/playground/" +
      (process.env.RELEASE ? "?v=" + process.env.RELEASE : "") +
      "#diagram",
  );
  assert.ok(!response || response.ok());
  const boxes = page.locator(".film");
  assert.equal(await boxes.count(), key === "1" ? 2 : 1);
  for (const box of await boxes.all()) {
    await box.locator("[data-speed]").selectOption("2");
    const play = box.locator("[data-play]"),
      input = box.locator(".film-seek input");
    await play.click();
    await page.waitForTimeout(450);
    assert.ok(+(await input.inputValue()) > 0);
    await play.click();
    const paused = await input.inputValue();
    await page.waitForTimeout(180);
    assert.equal(await input.inputValue(), paused);
    await play.click();
    await box
      .locator("xpath=self::*[@data-waiting]")
      .waitFor({ timeout: 8500 });
    assert.equal(
      await box.getAttribute("data-fork"),
      await box.getAttribute("data-step"),
    );
    const choices = box.locator(".seq-switch button");
    await choices.first().click();
    await box
      .locator("xpath=self::*[@data-playing]")
      .waitFor({ state: "detached", timeout: 9000 });
    assert.equal(await input.inputValue(), await input.getAttribute("max"));
    const field = box.locator(".seq-field");
    const end = await field.screenshot();
    await choices.last().click();
    assert.ok(
      !end.equals(await field.screenshot()),
      "identical outcomes at " + page.url(),
    );
    const slider = box.locator("[data-adjust]");
    if (await slider.count()) {
      assert.ok(await slider.isVisible());
      const custom = box.locator(".film-note output");
      for (const value of [0, 1, 10, 25, +(await slider.getAttribute("max"))]) {
        await slider.fill(String(value));
        const text = await custom.innerText();
        assert.ok(text.length > 10 && !/NaN|undefined/.test(text), text);
        if (key === "2")
          assert.ok(
            text.includes(
              "A " + (900 - value) / 10 + " · B " + (950 - 3 * value) / 10,
            ),
            text,
          );
        assert.ok(await field.locator("[data-custom]").first().isVisible());
      }
      await choices.first().click();
      assert.ok(await custom.isHidden());
      assert.equal(await box.getAttribute("data-variant"), "0");
      assert.ok(await field.locator("[data-custom]").first().isHidden());
      assert.ok(
        await field
          .locator('[data-route="0"]')
          .first()
          .evaluate((el) => getComputedStyle(el).display !== "none"),
      );
      assert.equal(
        await slider.inputValue(),
        (await slider.getAttribute("data-presets")).split(" ")[0],
      );
    }
    await box.locator("[data-zoom]").click();
    await page.keyboard.press("Escape");
    await box.locator("header + .film-table").waitFor();
    await box.locator("[data-reset]").click();
    assert.equal(await input.inputValue(), "0");
    assert.equal(await box.getAttribute("data-variant"), "-1");
  }
  assert.deepEqual(errors, []);
  console.log(
    prefix + key,
    "passed playback, pause, choice, comparison, expansion and reset",
  );
  await page.close();
}
(async () => {
  const browser = await (
    process.env.BROWSER === "webkit" ? webkit : chromium
  ).launch();
  try {
    for (const key of keys)
      await Promise.all(["", "es/"].map((prefix) => run(browser, key, prefix)));
  } finally {
    await browser.close();
  }
})();
