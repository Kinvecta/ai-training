const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const root = process.env.COURSE_URL || "http://127.0.0.1:8000/";

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({viewport:{width:360,height:760}});
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    for (const language of ["","es/"]) {
      for (const key of "12345678ab") {
        const lesson = root + language + "sessions/" + key + "/";
        for (const view of ["practice/", "playground/"]) {
          await page.goto(lesson + view + "#missions");
          const panel = page.locator(".missions");
          assert.equal(await panel.locator(".mission").count(), 4);
          await panel.evaluate(host => {
            const assert = ok => {if (!ok) throw new Error(location.href);};
            const click = (box,selector) => box.querySelector(selector).click();
            const tasks = [...host.querySelectorAll(".mission")];
            for (let i=0; i<tasks.length; i++) {
              const task = tasks[i];
              const input = task.querySelector("textarea");
              assert(!task.hidden && !input.value);
              input.value = "Draft " + i;
              input.dispatchEvent(new Event("input"));
              click(task, "details summary");
              click(task, ".solution summary");
              assert(task.querySelector(".solution p").innerText.length > 15);
              assert(document.documentElement.scrollWidth <= innerWidth+1);
              click(task, ".reflection button:first-child");
              assert(document.activeElement === input);
              click(task, ".solution summary");
              click(task, ".reflection button:last-child");
            }
            assert(!host.querySelector(".mission-end").hidden);
            click(host, ".mission-tabs button");
            assert(tasks[0].querySelector("textarea").value === "Draft 0");
          });
        }
      }
    }
    assert.deepEqual(errors,[]);
    console.log("40 practice and playground pages passed hints, answers, revision and review.");
  } finally { await browser.close(); }
})();
