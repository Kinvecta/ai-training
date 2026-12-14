const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const root = process.env.COURSE_URL || "http://127.0.0.1:8000/";

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 360, height: 760 } });
    const plain = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 720 } });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const probe = "Draft-4567 <b>acción</b>";
    page.on("request", request => {
      if ((request.postData() || "").includes("Draft-4567") || request.url().includes("Draft-4567"))
        errors.push("Typed answer sent over the network");
    });
    for (const language of ["", "es/"]) {
      for (const key of "12345678ab") {
        const lesson = root + language + "sessions/" + key + "/";
        for (const view of ["practice/", "playground/"]) {
          const url = lesson + view + "#missions";
          await Promise.all([page.goto(url), plain.goto(url)]);
          const panel = page.locator(".missions");
          const staticPanel = plain.locator(".missions");
          assert.equal(await staticPanel.locator(".mission textarea:visible").count(), 4);
          assert.equal(await staticPanel.locator("button:visible").count(), 0);
          await staticPanel.locator(".solution summary").last().click();
          assert(await staticPanel.locator(".solution > p").last().isVisible());
          assert.equal(await panel.locator(".mission:visible").count(), 1);
          const tabs = panel.getByRole("tab");
          assert.equal(await tabs.count(), 4);
          const download = panel.locator("[data-download]");
          assert(await download.isDisabled());
          await panel.evaluate((host, probe) => {
            const check = (ok, msg) => { if (!ok) throw new Error(location.href + " " + msg); };
            const tasks = [...host.querySelectorAll(".mission")];
            const tabs = [...host.querySelectorAll('[role="tab"]')];
            for (let i = 0; i < tasks.length; i++) {
              const task = tasks[i];
              const input = task.querySelector("textarea");
              const rate = task.querySelector('[data-rate="' + (i === 1 ? "retry" : "ready") + '"]');
              check(!task.hidden && !input.value && rate.disabled, "empty task");
              input.value = "  ";
              input.dispatchEvent(new Event("input"));
              check(rate.disabled, "blank review");
              input.value = probe + " " + i;
              input.dispatchEvent(new Event("input"));
              task.querySelector(".hint summary").click();
              task.querySelector(".solution summary").click();
              check(task.querySelector(".solution > p").innerText.length > 15, "worked answer");
              check(document.documentElement.scrollWidth <= innerWidth + 1, "overflow");
              task.querySelector("[data-revise]").click();
              check(document.activeElement === input, "revision focus");
              task.querySelector(".solution summary").click();
              rate.click();
              check(tabs[i].dataset.state === rate.dataset.rate, "review");
            }
            check(!host.querySelector(".mission-end").hidden, "complete");
            host.querySelector("[data-retry]").click();
            const input = tasks[1].querySelector("textarea");
            check(document.activeElement === input && input.value === probe + " 1", "revisit");
            input.value += "!";
            input.dispatchEvent(new Event("input"));
            check(host.querySelector(".mission-end").hidden && tabs[1].dataset.state === "draft", "edit");
            check(!JSON.stringify([localStorage, sessionStorage]).includes("Draft-4567"), "answer persisted");
          }, probe);
          // Exercise native keyboard behavior and file downloads with real user activation.
          await tabs.nth(1).press("End");
          await page.keyboard.press("ArrowRight");
          assert(await tabs.first().evaluate(tab => tab === document.activeElement));
          await page.keyboard.press("ArrowLeft");
          assert.equal(await tabs.last().getAttribute("aria-selected"), "true");
          await page.keyboard.press("Home");
          await page.keyboard.press("Tab");
          assert(await panel.locator("textarea").first().evaluate(input => input === document.activeElement));
          const fields = panel.locator(".transfer textarea");
          assert.equal(await fields.count(),view === "practice/" ? 3 : 0);
          if (view === "practice/") {
            await fields.first().fill("Plan 7820");
            assert(!await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]).includes("Plan 7820")));
          }
          const file = page.waitForEvent("download");
          await download.click();
          const result = await file;
          const notes = await require("node:fs/promises").readFile(await result.path(), "utf8");
          assert(result.suggestedFilename().endsWith(language ? "-es-MX.txt" : "-en.txt"));
          if (view === "practice/") assert(notes.includes("Plan 7820"));
          assert(notes.includes(probe + " 1!"));
          assert(notes.includes(language ? "Respuesta razonada" : "Worked answer"));
          assert(notes.includes(await panel.locator(".solution > p").first().textContent()));
          await result.delete();
          await page.goto(lesson + view + "#task-3");
          assert.equal(await panel.locator(".mission:visible").getAttribute("id"), "task-3");
          await page.evaluate(() => Object.defineProperty(navigator, "clipboard", {configurable:true, value:{writeText: value => window.copied = value}}));
          await panel.locator("[data-share]").click();
          assert.equal(await page.evaluate(() => window.copied), lesson + view + "#task-3");
          await tabs.last().click();
          await panel.locator("[data-share]").click();
          assert.equal(await page.evaluate(() => window.copied), lesson + view + "#task-4");
          await tabs.first().click();
          assert.deepEqual(errors, []);
        }
      }
    }
    await page.emulateMedia({media:"print"});
    assert.equal(await page.locator(".mission:visible").count(), 4);
    await page.emulateMedia({media:"screen"});
    const input = page.locator(".mission textarea").first();
    await input.click();
    await input.fill("Unsaved revision");
    const dialog = page.waitForEvent("dialog", {timeout:5000});
    // Chromium can leave a dismissed reload pending. Bound the navigation wait.
    const attempt = page.reload({ timeout: 2000 }).catch(() => {});
    const warning = await dialog;
    assert.equal(warning.type(), "beforeunload");
    await warning.dismiss();
    await attempt;
    assert.equal(await input.inputValue(), "Unsaved revision");
    console.log("40 pages passed with and without JavaScript, including mobile layout, keyboard, review, revision, downloads and exit protection.");
  } finally { await browser.close(); }
})();
