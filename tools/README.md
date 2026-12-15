# Kinvecta AI Training website

[Course](https://kinvecta.github.io/ai-training/) · [Curso en español](https://kinvecta.github.io/ai-training/es/)

The static site uses the session READMEs, local PDFs, thumbnails, transcripts and lab notes. The site theme, logo, player and Pages workflow are adapted from [Kinvecta/how-llms-work at 15f41b8](https://github.com/Kinvecta/how-llms-work/tree/15f41b8d39e081bb13c0b80c106b732e171d4243), under the [MIT license](../LICENSE). Lesson material uses [CC BY 4.0](../LICENSE-CONTENT.md).

## Preview locally

From the repository root, use Python 3.12 and Poppler (the `pdfimages` command). Install Poppler with `brew install poppler` on macOS or `sudo apt install poppler-utils` on Ubuntu. Each chapter uses the original JPEG from the corresponding PDF page.

~~~sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-site.txt
python tools/build_site.py
python -m http.server 8000 --bind 127.0.0.1 --directory _site
~~~

Open [the local site](http://127.0.0.1:8000/). Each build replaces the generated root-level _site directory and checks page titles, local links, fragments, files and practice answers. It does not check external services. Site dependencies are independent of the MCP lab.

## Edit the course

- Keep the lesson title, badge line, thumbnail, facts, introduction and section headings in their existing order in each language. Match chapter order to the timestamped transcript. Each recording has its own timing.
- Update the paired scenarios in [practice.json](site/practice.json). Each key matches a session number or deep dive letter. The first two rows are the title and prompt in English and Spanish. The other rows give both labels followed by both explanations. Add a final boolean true to the single correct choice. The choices use native HTML disclosures and work without JavaScript.
- Edit [content.html](site/content.html) for page layouts and [base.html](site/base.html) for shared navigation. The Spanish glossary uses the key terms from each Spanish session. Lab instructions and the research brief are available in English.
- Before merging, check the English and Spanish home pages, session navigation, video fallback links, practice feedback, file downloads and narrow screens.

### Session 1 reading

The English and Spanish session READMEs supply the teaching text. Keep each `<!-- chapter 4 generation -->` marker immediately after the relevant heading. The number selects a chapter from the local recording. The name gives that topic a shared link in both languages. Chapters 1–3 introduce the lesson and its objectives. Chapters 4–18 have individual links beside their headings.

A `<!-- figure tokens -->` marker followed by a Markdown link gives GitHub readers a route to the figure. [The reading builder](reading.py) replaces the link on the website with [the interactive figure](site/lesson1/tokens.html). The two probability distributions come from figure 1 of the recording. The scores in the proposal exercise are illustrative. The two dispatch simulations use the same artwork as the playground, with the statistical exercises available there.

Run `node tools/test_reading.cjs` against the preview to check both languages, with and without JavaScript. Set `BROWSER=webkit` to repeat the check in WebKit. The full recording plays in the lesson. Timestamp links open YouTube in a separate tab so readers keep their place. The test intercepts external video requests, checks all 18 timestamps and verifies the full player’s close control.

## Deployment

[Pages](../.github/workflows/pages.yml) builds and checks pull requests. A push to main publishes the generated site using GitHub Actions as the Pages source. The workflow uses the repository name for the path prefix. To reproduce that build locally, run the following command.

~~~sh
python tools/build_site.py --base /ai-training/ --site-url https://kinvecta.github.io/ai-training/
~~~

## Check the playgrounds

[The case data](site/cases.json) pairs each exercise with its video chapter, sources and four outcomes in both languages. The builder uses those outcomes for the no-script table, interactive feedback, summaries and answer keys. The chapter index is zero-based. The worked examples use fictional data.

[The chart code](site/replay.js) computes totals at each step. To test both predictions for every combination, start the preview above and run the following commands in a second terminal from the checkout. Playwright is a development-only dependency.

~~~sh
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node tools/test_playgrounds.cjs
node tools/test_scenes.cjs
node tools/test_missions.cjs
node tools/test_library.cjs
node tools/test_paths.cjs
node tools/test_examples.cjs
node tools/test_practice.cjs
node tools/test_workshop.cjs
node tools/test_video.cjs
~~~

Set COURSE_URL to a URL ending in a slash to run the same tests against a deployed site.

[The handout generator](handouts.py) produces two PDFs per session and a workbook per language. Edit the bilingual practice problems, hints, rules and solutions in [handouts.json](site/handouts.json). Each workbook starts with a linked index. Summaries occupy pages 2–11, practice 12–51, and worked answers 52–71. The original slide decks, transcripts and guides remain available as companions to the recordings.

The container CI check resolves the Python base digest for each run, builds the lab image, and checks its local listener and numeric user with a read-only filesystem and no external network. It never publishes or signs an image.

The five-stage case on the course page and the six retrieval tasks in Session 4 adapt the original course README and exercises. The planning prompts in [transfer.html](site/transfer.html) use fictional examples and export with the four written responses. Only the question number appears in a shared question link. The video test uses a local substitute to verify chapter timestamps and fallback URLs. Check actual streaming separately.

## Check a deployment

The Pages workflow compares every public page and asset against the SHA-256 hashes of the uploaded files. A successful status code with an empty body fails this check. The check runs **after** publication and retries delayed files. It cannot roll back a deployment. To compare a matching local build with the live site, run `python tools/check_published.py https://kinvecta.github.io/ai-training/`. Use the same build environment for byte comparisons, particularly for generated JPEGs and PDFs.

## Check the library and workshop

The [library](site/library.html) searches lesson names, worked examples, key terms and chapter transcripts in the browser. Path totals round the combined video duration up to the nearest minute. The saved path, last resource, chapter link and manually marked completions share a browser-local record across languages. Practice responses stay in the current page. Learners can download a plain-text copy. Each lesson needs one worked example under a level-three heading. Clearing progress removes only that record.

The [workshop](site/workshop.json) has one decision per lesson. Each language contains a heading, source label, evidence rows, question, three options and a rationale. The zero-based answer index is shared between languages. Completed answers and the original score stay in the current browser history entry for review after Back or reload. Restart clears that review. Change the version key in [workshop.js](site/workshop.js) when replacing scenarios. Test both languages of the first round’s answer-specific feedback in [workshop.html](site/workshop.html). The [illustrations](figures.py) use the same four input combinations as the playgrounds. Keep the labels and numerical examples in sync with [cases.json](site/cases.json).

With the local preview and Playwright set up as above, run the browser checks. The library check exercises search, navigation, progress, language switching, scoring and replay. The playground check covers all four visual states, the predictions, the step controls and the final values.

~~~sh
node tools/test_playgrounds.cjs
node tools/test_scenes.cjs
node tools/test_missions.cjs
node tools/test_library.cjs
node tools/test_paths.cjs
node tools/test_examples.cjs
node tools/test_practice.cjs
node tools/test_workshop.cjs
node tools/test_video.cjs
~~~

To exercise chart resizing in WebKit, install that Playwright browser with `npx playwright install webkit` and run `BROWSER=webkit node tools/test_scenes.cjs`. The test switches between 320 and 920 pixels and checks that each SVG follows its container.
