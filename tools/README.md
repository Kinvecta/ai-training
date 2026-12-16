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

### Illustrated readings

Each English and Spanish lesson README supplies the teaching text. The introduction and objectives share a row with the recording. Add a marker such as `<!-- chapter 4 generation -->` immediately after a topic heading. Match the number to the recording and use the same anchor in both languages. Each recording has its own timestamps. The first linked topic is chapter 4 in Session 1 and chapter 3 elsewhere.

A figure marker followed by a Markdown link gives GitHub readers a route to the figure. [The reading builder](reading.py) replaces that link on the website. Session 1 has a [next-token figure](site/lesson1/tokens.html), a proposal comparison, a harness diagram, two dispatch simulations and ten classification tasks. The token probabilities follow figure 1 of the recording. The proposal scores are illustrative.

The other readings use three markers in the order the topic requires.

- `<!-- figure trace -->` introduces an example from the recording. The [diagram template](site/reading/visuals.html) shows each step. The same step labels, values and explanations form an ordered list when JavaScript is off.
- `<!-- figure diagram -->` embeds the same simulation as the playground, with [reading prompts](site/reading/evidence.html). The linked playground contains the extended analysis.
- `<!-- figure tasks -->` supplies the decisions in the recorded exercise. Each row contains the case, two possible answers, a zero-based correct index and a rationale. Keep the reasoning useful on a second attempt.

The [reading files](site/reading/) use the session number or uppercase deep dive letter. For example, [Session 2](site/reading/2.json) gives the topic links, the target of `#worked` and the content of each step and decision in both languages. The build checks chapter coverage, paired answer indices, figure markers and local links.

Against a preview, run `node tools/test_reading.cjs` for Session 1, `node tools/test_lessons.cjs` for the remaining lessons and `node tools/test_video.cjs` for playback links across the series. Set `BROWSER=webkit` to repeat the checks in WebKit. The full recording plays inline. Chapter links open YouTube in a separate tab so readers keep their place. The tests intercept external requests. Verify actual streaming separately.

## Deployment

[Pages](../.github/workflows/pages.yml) builds and checks pull requests. A push to main publishes the generated site using GitHub Actions as the Pages source. The workflow uses the repository name for the path prefix. To reproduce that build locally, run the following command.

~~~sh
python tools/build_site.py --base /ai-training/ --site-url https://kinvecta.github.io/ai-training/
~~~

## Check the playgrounds

Each [playground](site/labs/) has a bilingual template, a stylesheet and a script. The `block` macro takes a **one-based** chapter number. It looks up the time in the matching recording. In Sessions 2–8 and the deep dives the first block also appears in the lesson. [PLAYGROUNDS](reading.py) sets the heading and the chapter that follows the embedded activity. The template’s `experiments` list supplies links to each remaining activity from both pages.

Each session also has a [chapter exercise](site/studies/) shared between the reading and the playground. The template sets its anchor, bilingual name and one-based recording chapter. The build adds it to the lesson, chapter navigation, search results and experiment index. Keep a worked example outside the hidden controls so learners can still follow the reasoning without JavaScript.

[The case data](site/cases.json) pairs each exercise with its video chapter, sources and four outcomes in both languages. The builder uses those outcomes for the no-script table, interactive feedback, summaries and answer keys. The chapter index is zero-based. The worked examples use fictional data.

[The chart code](site/replay.js) computes totals at each step. To test both predictions for every combination, start the preview above and run the following commands in a second terminal from the checkout. Playwright is a development-only dependency.

~~~sh
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node tools/test_session1.cjs
node tools/test_studies.cjs
node tools/test_labs/coverage.cjs
node tools/test_labs/guides.cjs
for key in 2 3 4 5 6 7 8 A B; do node "tools/test_labs/$key.cjs" || break; done
node tools/test_playgrounds.cjs
node tools/test_scenes.cjs
node tools/test_missions.cjs
node tools/test_library.cjs
node tools/test_navigation.cjs
node tools/test_paths.cjs
node tools/test_examples.cjs
node tools/test_practice.cjs
node tools/test_workshop.cjs
node tools/test_video.cjs
~~~

Set COURSE_URL to a URL ending in a slash to run the same tests against a deployed site.

## Printed course materials

The site build generates 23 companion PDFs per language. [Bilingual lesson files](print-assets/lessons/) supply the concepts, worked case, six problems, hints, answers and checklist entry. Problem 7 uses the corresponding [analysis exercise](site/analysis/). The [diagrams](lesson_plots.py) appear in the summary, worksheet and teaching guide. The classroom workbook groups summaries on pages 2–11, practice on 12–51 and answers on 52–71. The original slide decks and transcripts stay unchanged.

[Teaching guides](guides.py) use the actual chapter times, video IDs and six review questions from each language’s lesson README. After editing print content or review questions, regenerate the four repository copies linked by the READMEs and check the result.

~~~sh
python tools/build_site.py --base /ai-training/ --site-url https://kinvecta.github.io/ai-training/ --refresh-guides
pdftoppm -singlefile -scale-to 1440 -png _site/quick-reference.pdf docs/assets/cheat-sheet
python tools/test_print.py
~~~

Open both workbooks to check page breaks, charts and writing space. The online practice cases still use [handouts.json](site/handouts.json).

The container CI check resolves the Python base digest for each run, builds the lab image, and checks its local listener and numeric user with a read-only filesystem and no external network. The same job runs the Python lab’s `check_http.py` inside the container to verify a modern tool list, an unapproved Origin and an unapproved Host. It never publishes or signs an image.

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
node tools/test_navigation.cjs
node tools/test_paths.cjs
node tools/test_examples.cjs
node tools/test_practice.cjs
node tools/test_workshop.cjs
node tools/test_video.cjs
~~~

To exercise chart resizing in WebKit, install that Playwright browser with `npx playwright install webkit` and run `BROWSER=webkit node tools/test_scenes.cjs`. The test switches between 320 and 920 pixels and checks that each SVG follows its container.
