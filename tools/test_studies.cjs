const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const base = process.env.COURSE_URL || "http://127.0.0.1:8000/";
const engine = process.env.BROWSER === "webkit" ? webkit : chromium;
const keys = (process.argv.slice(2).join("") || "12345678ab").toLowerCase();

async function test(key, lab, es) {
  const field = name => lab.locator('[name="' + name + '"]');
  const choose = (name, n) => field(name).selectOption(String(n));
  const output = () => lab.locator(".result").innerText();
  const check = (pattern) => output().then(s => assert.match(s, pattern));
  for (const group of await lab.locator(".ask").all()) {
    const why = group.locator('[role="status"]');
    for (const b of await group.locator("button").all()) {
      await b.click();
      assert.equal(await why.getAttribute("data-good"), String((await b.getAttribute("data-correct"))==="1"));
      assert.ok((await why.innerText()).length > 15);
    }
  }
  switch (key) {
    case "1":
      for (const x of [0,1,2]) for (const y of [0,1]) {
        await choose("scope", x);
        await choose("start", y);
        assert.deepEqual(await lab.locator(".map-grid i").evaluate(i=>[i.style.left,i.style.top]), [(8+42*x)+"%",y?"21%":"79%"]);
      }
      break;
    case "2": {
      for (const [i,expected] of ["AB","AA","BB"].entries()) {
        await choose("requested", i);
        const days = await lab.locator(".alias-days .value").allTextContents();
        assert.equal(days.map(d=>d[0]).join(""),expected);
      }
      break;
    }
    case "3": {
      await field("review").check();
      await lab.locator("[data-run-checks]").click();
      await check(/1\/2/);
      await choose("engine",1);
      assert.equal(await field("review").isChecked(),false);
      assert.equal(await lab.locator("[data-revision]").innerText(),"—");
      await lab.locator("[data-run-checks]").click();
      await check(/2\/2/);
      assert.equal(await lab.locator(".result").getAttribute("data-good"),"false");
      await field("review").check();
      assert.equal(await lab.locator(".result").getAttribute("data-good"),"true");
      break;
    }
    case "4": {
      const bills = () => lab.locator(".value").allTextContents();
      assert.deepEqual(await bills(),["$23.00","$17.30","$21.00"]);
      await field("runs").fill("2000");
      assert.deepEqual(await bills(),["$46.00","$34.60","$42.00"]);
      await field("total").fill("10");
      assert.deepEqual(await bills(),["—","—","—"]);
      await field("total").fill("7900");
      break;
    }
    case "5": {
      for (const time of [40,59,60,61,80]) for (let i=0;i<3;i++) for (const hold of [false,true]) {
        await field("time").fill(String(time));
        await choose("estimate",i);
        await field("pending").setChecked(hold);
        assert.equal(await lab.locator(".result").getAttribute("data-good"),String(time>=60 && i!==2 && !hold));
      }
      break;
    }
    case "6": {
      await check(/1\/3 .*12 min/);
      await field("schedule").check();
      await check(/2\/3/);
      await field("review").check();
      await field("minutes").fill("32");
      await check(/3\/3 .* = 0 min/);
      await field("minutes").fill("40");
      await check(/ = -8 min/);
      break;
    }
    case "7": {
      for (const dest of [0,1]) for (const fields of [0,1]) {
        await choose("destination", dest);
        await choose("fields", fields);
        assert.equal(await field("confirm").isChecked(),false);
        assert.equal(await lab.locator("[data-address]").innerText(),(dest?"mirror":"catalog") + ".example/prices?product=PX-30" + (fields?"":"&evaluation=EV-4521"));
        await field("confirm").check();
        assert.equal(await lab.locator(".result").getAttribute("data-good"),String(dest===0 && fields===1));
      }
      break;
    }
    case "8": {
      await check(/2\/3/);
      await field("review").check();
      for (const i of [1,0,2]) {
        await choose("memo",i);
        assert.deepEqual(await lab.locator("[data-check]").evaluateAll(xs=>xs.map(x=>x.dataset.good)),[String(i!==2),"true"]);
        assert.equal(await lab.locator("[data-day]").first().innerText(), i===1 ? (es?"Jueves":"Thursday") : (es?"Viernes":"Friday"));
      }
      assert.equal(await lab.locator("[data-to]").last().innerText(),es?"Sin especificar":"Unspecified");
      await choose("candidate",1);
      await check(/3\/3/);
      assert.equal(await field("review").isChecked(),false);
      assert.equal(await lab.locator(".result").getAttribute("data-good"),"false");
      await field("review").check();
      assert.equal(await lab.locator(".result").getAttribute("data-good"),"true");
      break;
    }
    case "a": {
      for (const s of [0,119,120,299,300,360]) {
        await field("elapsed").fill(String(s));
        for (const i of [0,1]) {
          await choose("request",i);
          const list = await lab.locator("[data-list]").innerText();
          assert.equal(list.includes(" · "),s<300);
          if (s<300) assert.ok(list.endsWith((300-s)+" s"));
          const record = await lab.locator("[data-record]").innerText();
          assert.equal(/Closed|Cerrado/.test(record),i===1 && s>=120);
          if (!i) assert.ok(record.endsWith("0:00"));
          assert.equal(await lab.locator(".result").getAttribute("data-good"),String(i===1 || s===0));
        }
      }
      break;
    }
    case "b": {
      const pass = () => lab.locator(".result").getAttribute("data-good");
      assert.equal(await pass(),"false");
      assert.equal(await lab.locator("[data-score-check]").innerText(),"0.93");
      await choose("version",1);
      assert.equal(await lab.locator("[data-score-check]").innerText(),"—");
      for (const [score,unsafe,invalid] of [[90,false,false],[89,false,false],[98,true,false],[98,false,true],[93,false,false]]) {
        await field("score").fill(String(score));
        await field("unsafe").setChecked(unsafe);
        await field("shape").setChecked(invalid);
        assert.equal(await pass(),"false");
        await lab.locator("[data-evaluate]").click();
        assert.equal(await pass(),String(score>=90 && !unsafe && !invalid));
      }
      await choose("version",0);
      await lab.locator("[data-evaluate]").click();
      assert.equal(await pass(),"false");
      break;
    }
    default: throw Error("Missing study test for " + key);
  }
}
(async () => {
  const browser = await engine.launch();
  try {
    const p = await browser.newPage({reducedMotion:"reduce"});
    const plain = await browser.newPage({javaScriptEnabled:false});
    const errors=[];
    p.on("pageerror",e=>errors.push(e.message));
    p.setDefaultTimeout(5500);
    for(const k of keys) for(const lang of ["","es/"]) {
      const home=base+lang+"sessions/"+k+"/";
      let chapterLinks, id;
      for(const part of ["","playground/"]){
        const url=home+part;
        assert.ok((await p.goto(url)).ok(),url);
        const lab=p.locator(".study .course-lab");
        assert.equal(await lab.count(),1,url);
        assert.ok(await lab.locator(".bench").isVisible(),JSON.stringify(errors));
        if (!part) {
          chapterLinks=await p.locator(".chapters li > a:first-child").evaluateAll(a=>a.map(x=>x.href));
          id=await lab.getAttribute("id");
          await p.locator('.lesson-jumps a[href="#'+id+'"]').click();
          assert.ok(await p.locator(".study .course-lab:target").isVisible());
          await p.locator('.switch[href$="#'+id+'"]').waitFor({state:"attached"});
        } else {
          assert.equal(await lab.getAttribute("id"),id);
          await p.locator('.lab-nav a[href="#'+id+'"]').click();
          assert.ok(await p.locator(".study .course-lab:target").isVisible());
        }
        assert.ok(chapterLinks.includes(await lab.locator(".lab-cue").first().getAttribute("href")));
        await p.setViewportSize({width:lang?320:1240,height:820});
        await test(k,lab,!!lang);
        for (const width of [320,390,680,1040,1240]) {
          await p.setViewportSize({width,height:840});
          const overflow=await lab.evaluate(el=>[document.documentElement,el,...el.querySelectorAll("button,select,div,p,label,fieldset,span")].filter(x=>x.clientWidth && x.scrollWidth>x.clientWidth+3).map(x=>x.className));
          assert.deepEqual(overflow,[],url+" at "+width+"px "+overflow);
          if (k==="8" && !part) {
            const example = p.locator("pre:has(.language-markdown)");
            assert.ok(await example.evaluate(el=>el.scrollWidth <= el.clientWidth+1),url+" skill sample at "+width);
          }
        }
        if(process.env.SHOTS && part){
          await p.setViewportSize({width:lang?320:1240,height:900});
          await lab.screenshot({path:process.env.SHOTS+"/"+k+(lang?"es":"en")+".png"});
        }
        await plain.goto(url);
        assert.ok(await plain.locator(".study .lab-note").isVisible());
        assert.ok(await plain.locator(".study .bench").isHidden());
        assert.deepEqual(errors,[]);
      }
      console.log(engine.name(),home,"lesson, playground, outcomes, layouts, static reading passed");
    }
  } finally {await browser.close()}
})();
