# Kinvecta AI Training website

[Course](https://kinvecta.github.io/ai-training/) · [Curso en español](https://kinvecta.github.io/ai-training/es/)

The static site uses the session READMEs, local PDFs, thumbnails, transcripts and lab notes. The site theme, logo, player and Pages workflow are adapted from [Kinvecta/how-llms-work at 15f41b8](https://github.com/Kinvecta/how-llms-work/tree/15f41b8d39e081bb13c0b80c106b732e171d4243), under the [MIT license](../LICENSE). Lesson material uses [CC BY 4.0](../LICENSE-CONTENT.md).

## Preview locally

From the repository root, use Python 3.12.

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

## Deployment

[Pages](../.github/workflows/pages.yml) builds and checks pull requests. A push to main publishes the generated site using GitHub Actions as the Pages source. The workflow uses the repository name for the path prefix. To reproduce that build locally, run the following command.

~~~sh
python tools/build_site.py --base /ai-training/ --site-url https://kinvecta.github.io/ai-training/
~~~
