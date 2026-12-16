"""Build a bilingual course from the checked-in session notes and handouts."""

import argparse
import base64
import hashlib
import json
import re
import shutil
import subprocess
import unicodedata
from html import escape
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit

from bs4 import BeautifulSoup
from jinja2 import Environment, FileSystemLoader, StrictUndefined
from markdown_it import MarkdownIt
from PIL import Image
from figures import figure
from reading import LAB_FIGURES, PLAYGROUNDS, illustrate, reading_data
from guides import write_guides
from handouts import TEXT as GUIDES, worked_pair, write_handouts, write_workbook

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "_site"
THEME = ROOT / "tools/site"
REPO = "https://github.com/Kinvecta/ai-training"
TEMPLATE = Environment(
    loader=FileSystemLoader(THEME), autoescape=True, undefined=StrictUndefined
).get_template("content.html")
MD = MarkdownIt("commonmark", {"html": True}).enable("table")
QUESTIONS = json.loads((THEME / "practice.json").read_text(encoding="utf-8"))
CASES = json.loads((THEME / "cases.json").read_text(encoding="utf-8"))
WORKSHOP = json.loads((THEME / "workshop.json").read_text(encoding="utf-8"))
LANGS = ["en", "es-MX"]
PREFIX = ["", "es/"]


def read(path):
    return path.read_text(encoding="utf-8")


def image_data(path, mime="image/svg+xml"):
    encoded = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{encoded}"


def github(path):
    kind = "tree" if path.is_dir() else "blob"
    return f"{REPO}/{kind}/main/" + quote(
        unicodedata.normalize("NFC", path.relative_to(ROOT).as_posix())
    )


def copy(src, dest):
    file = OUT / dest
    file.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src, file)


def slug(title):
    return re.sub(r"[^\w -]", "", title.lower()).replace(" ", "-")


def markdown(text, source, routes, t, video=None):
    """Turn local Markdown links into course routes or links to the original code."""
    if video:

        def stamp(match):
            m, s = match.groups()
            return f"- [{m}:{s}](https://youtu.be/{video}?t={int(m) * 60 + int(s)}) "

        text = re.sub(r"(?m)^- (\d+):(\d\d) ", stamp, text)
    doc = BeautifulSoup(MD.render(text), "html.parser")
    for a in doc.select("a[href]"):
        url = urlsplit(a["href"])
        if url.scheme or not url.path or url.path.startswith("/"):
            continue
        target = (source.parent / unquote(url.path)).resolve()
        if not target.exists():
            raise ValueError(f"{source}: missing {target}")
        a["href"] = routes.get(target) or github(target)
        if url.fragment:
            a["href"] += "#" + url.fragment
    for block in doc.find_all("pre"):
        block["tabindex"] = "0"
    for table in doc.find_all("table"):
        box = doc.new_tag(
            "div",
            attrs={
                "class": "table-wrap",
                "tabindex": "0",
                "data-hint": t("Scroll for more", "Desliza para ver más"),
            },
        )
        table.wrap(box)
    for heading in doc.select("h2,h3,h4"):
        title = heading.get_text()
        heading["id"] = slug(title)
        if title in ("Check your understanding", "Pon a prueba lo aprendido"):
            heading["id"] = "review"
        if title in ("Chapters", "Capítulos"):
            heading.find_next_sibling("ul")["class"] = "chapters"
        if heading.name == "h2":
            section = doc.new_tag("section", attrs={"class": "sec"})
            heading.insert_before(section)
            section.append(heading.extract())
            while section.next_sibling and section.next_sibling.name != "h2":
                section.append(section.next_sibling.extract())
            if heading["id"] == "review":
                answers = doc.new_tag(
                    "div",
                    attrs={
                        "class": "answers-list",
                        "data-open": t("Show all answers", "Ver todas las respuestas"),
                        "data-close": t(
                            "Hide all answers", "Ocultar todas las respuestas"
                        ),
                    },
                )
                section.append(answers)
                for element in list(heading.next_siblings)[:-1]:
                    answers.append(element.extract())
                for answer in answers.select("details"):
                    answer["class"] = "answer"
    return str(doc)


def load_lessons(es, routes, base):
    folder = ROOT / PREFIX[es]
    items = []
    for key, quiz in QUESTIONS.items():
        prefix = (
            ["Session", "Sesión"]
            if key.isdigit()
            else ["Deep Dive", "Inmersión técnica"]
        )[es]
        # macOS and Linux use different Unicode forms for the Spanish folder names.
        (directory,) = [
            p
            for p in folder.iterdir()
            if unicodedata.normalize("NFC", p.name).startswith(f"{prefix} {key} - ")
        ]
        source = directory / "README.md"
        raw = read(source)
        title, _, _, facts, intro, notes = raw.split("\n\n", 5)
        label, title = title[2:].split(" · ", 1)
        facts = re.findall(r"\*\*(.+?):\*\* ([^·\n]+)", facts)
        facts = [(name.strip(), value.strip()) for name, value in facts]
        path = f"sessions/{key.lower()}/"
        dest = PREFIX[es] + path
        url = base + dest
        (transcript,) = directory.glob("trans*/*.txt")
        for src, name in [
            (transcript, "transcript.txt"),
            (directory / "slides.pdf", "slides.pdf"),
        ]:
            copy(src, dest + name)
            routes[src] = url + name
        with Image.open(directory / "thumbnail.png") as thumb:
            thumb.convert("RGB").save(
                OUT / dest / "thumbnail.jpg", quality=90, optimize=True
            )
        diagrams = [figure(key, CASES[key], LANGS[es], row) for row in range(4)]
        for filename in ("diagram.svg", "diagram-small.svg"):
            (OUT / dest / filename).write_text(diagrams[0], encoding="utf-8")
        routes[directory] = routes[source] = url
        sections = dict(
            part.split("\n", 1) for part in re.split(r"(?m)^## ", notes)[1:]
        )
        sections.pop(["In this folder", "En esta carpeta"][es])
        rule = re.search(
            r"^> \*\*(.+?)\*\*",
            sections[["Rule of thumb", "La regla de oro"][es]],
            re.M,
        )[1]
        chapters = re.findall(
            r"(?m)^- (\d+):(\d\d) (.+)", sections[["Chapters", "Capítulos"][es]]
        )
        narration = [
            " ".join(unit.split())
            for unit in re.split(r"(?m)^\[\d+:\d{2}\][^\n]*", read(transcript))[1:]
        ]
        if len(narration) != len(chapters):
            raise ValueError(f"Transcript search index mismatch in {directory}")
        # Each source slide is one full-page JPEG. Keep the original bytes.
        frames = OUT / dest / "frames"
        frames.mkdir()
        subprocess.run(
            ["pdfimages", "-j", str(directory / "slides.pdf"), str(frames / "slide")],
            check=True,
        )
        if sorted(f.name for f in frames.iterdir()) != [
            f"slide-{n:03d}.jpg" for n in range(len(chapters))
        ]:
            raise ValueError(f"Expected one JPEG per chapter in {directory}")
        minute, second, topic = chapters[CASES[key]["chapter"]]
        items.append(
            dict(
                key=key,
                nav={
                    "1": ("What is an LLM?", "¿Qué es un LLM?"),
                    "2": ("Switching models", "Cambiar de modelo"),
                    "3": ("Checking claims", "Verificar respuestas"),
                    "4": ("Context and search", "Contexto y búsqueda"),
                    "5": ("APIs and containers", "API y contenedores"),
                    "6": ("Building workflows", "Flujos de trabajo"),
                    "7": ("Tools and permissions", "Permisos de acceso"),
                    "8": ("Agents and skills", "Agentes y skills"),
                    "A": ("Build an MCP server", "Crear un servidor MCP"),
                    "B": ("Secure releases", "Publicación segura"),
                }[key][es],
                clip=dict(
                    stamp=f"{minute}:{second}",
                    title=topic,
                    seconds=int(minute) * 60 + int(second),
                ),
                case=CASES[key][LANGS[es]],
                guide=GUIDES[key][LANGS[es]],
                example=" ".join(re.findall(r"(?m)^###? (.+)$", notes)),
                narration=narration,
                chapters=[(f"{m}:{s}", name) for m, s, name in chapters],
                terms=[
                    line.split("|")[1].strip("* ")
                    for line in sections[
                        ["Key terms", "Términos clave"][es]
                    ].splitlines()
                    if line.startswith("|")
                ][2:],
                examples=worked_pair(CASES[key][LANGS[es]]),
                visuals=[
                    "data:image/svg+xml;base64,"
                    + base64.b64encode(svg.encode("utf-8")).decode("ascii")
                    for svg in diagrams
                ],
                preview=dict(zip("12345678AB", [3, 3, 0, 1, 3, 2, 1, 2, 2, 1]))[key],
                thumbnail=image_data(OUT / dest / "thumbnail.jpg", "image/jpeg"),
                ref=CASES[key],
                url=url,
                path=path,
                label=label,
                title=title,
                source=source,
                short=unicodedata.normalize("NFC", directory.name.split(" - ", 1)[1]),
                video=re.search(r"youtu.be/([\w-]{11})", raw)[1],
                facts=facts,
                duration=facts[0][1],
                intro=intro,
                sections=sections,
                quiz=quiz,
                rule=rule,
                transcript=transcript,
            )
        )
        write_handouts(OUT / dest, items[-1], es)
    write_workbook(OUT / PREFIX[es], items, es)
    return items


def paths(t):
    return [
        (
            t("Everyday AI", "Uso diario de la IA"),
            t(
                "Check claims, choose the right tool and understand what the model can see.",
                "Verifica afirmaciones, elige la herramienta adecuada y revisa qué puede ver el modelo.",
            ),
            range(4),
        ),
        (
            t("Automation", "Automatización"),
            t(
                "Turn a recurring task into a workflow with a human review step.",
                "Convierte una tarea recurrente en un flujo de trabajo con revisión humana.",
            ),
            range(8),
        ),
        (
            t("Developers", "Desarrollo"),
            t(
                "Connect a tool to a model, then test and package the service.",
                "Conecta una herramienta a un modelo, prueba el servicio y empaquétalo.",
            ),
            [0, 4, 6, 8, 9],
        ),
        (
            t("Team leads", "Liderazgo"),
            t(
                "Decide what to approve and how to measure a change in quality.",
                "Decide qué autorizar y cómo medir un cambio en la calidad.",
            ),
            [0, 1, 2, 7, 5],
        ),
        (
            t("Trainers", "Capacitación"),
            t(
                "Use the master guide for eight 90-minute sessions and two 120-minute workshops.",
                "Usa la guía maestra para impartir ocho sesiones de 90 minutos y dos talleres de 120 minutos.",
            ),
            range(10),
        ),
    ]


def check_film(doc, key):
    """Catch missing decisions and malformed motion before uploading the site."""
    expected = ["diagram", "decisions"] if key == "1" else ["diagram"]
    if [box["id"] for box in doc.select(".film")] != expected:
        raise ValueError(f"Missing interactive case for {key}")
    for box in doc.select(".film"):
        notes = box.select("[data-note]")
        fork = int(box["data-fork"])
        if not (0 < fork < len(notes) - 1
                and len(box.select(".seq-switch button")) == 2
                and box.select_one('footer a[href^="https://"]')
                and {path["data-route"] for path in box.select("[data-route]")} == {"0", "1"}
                and bool(box.select_one("[data-adjust]")) == (THEME / f"films/{key}.js").exists()):
            raise ValueError(f"Check the decision, adjustment and source in {key}")
        for node in box.select("[data-k],[data-number],[data-trace],[data-fade]"):
            attrs = [a for a in ("data-k", "data-number", "data-trace", "data-fade") if node.has_attr(a)]
            if len(attrs) != 1:
                raise ValueError(f"Use a separate group per motion track in {key}")
            attr = attrs[0]
            rows = [list(map(float, row.split())) for row in node[attr].split(";") if row.strip()]
            if attr == "data-k":
                valid = (rows and all(1 <= len(row) <= 6 for row in rows)
                         and all(a[0] < b[0] for a, b in zip(rows, rows[1:])))
            else:
                sizes = {"data-number": (4,), "data-trace": (2,), "data-fade": (2, 4)}
                valid = (len(rows) == 1 and len(rows[0]) in sizes[attr]
                         and rows[0][0] < rows[0][1]
                         and (attr != "data-fade" or len(rows[0]) == 2 or rows[0][2] < rows[0][3]))
            if not valid:
                raise ValueError(f"Invalid {attr} in {key}: {rows}")


def build_language(es, courses, routes, labs, base, site):
    def t(en, mx):
        return mx if es else en

    lessons = courses[es]
    home = base + PREFIX[es]
    root = ROOT / PREFIX[es] / "README.md"
    raw = read(root)
    warning = MD.renderInline(
        re.search(r"(?m)^> \[!WARNING\]\n> (.+)", raw)[1]
        .split(" See [maintenance")[0]
        .split(" Consulta [")[0]
    )
    menu = dict(
        course=t("Sessions", "Sesiones"),
        start=t("Start here", "Empieza aquí"),
        glossary=t("Glossary", "Glosario"),
        practice=t("Practice", "Práctica"),
        interactive=t("Playgrounds", "Simuladores"),
        labs=t("Labs", "Laboratorios"),
    )
    groups = [
        (t("Everyday AI", "Uso diario de la IA"), lessons[:4]),
        (t("Automation", "Automatización"), lessons[4:8]),
        (t("Technical deep dives", "Inmersiones técnicas"), lessons[8:]),
    ]
    tracks = paths(t)
    path_times = []
    for _, _, sequence in tracks:
        seconds = 0
        for i in sequence:
            minutes, remainder = map(int, lessons[i]["duration"].split(":"))
            seconds += 60 * minutes + remainder
        hours, minutes = divmod((seconds + 59) // 60, 60)
        path_times.append((f"{hours} h " if hours else "") + f"{minutes} min")
    by_key = {item["key"]: item for item in lessons}
    for item in lessons:
        key = item["key"]
        item.update(reading_data(item, THEME, es))
        item["has_lab"] = key in PLAYGROUNDS
        if item["has_lab"]:
            item["lab_title"] = PLAYGROUNDS[key][es]
            item["inline_lab"] = PLAYGROUNDS[key][2]
            # Index the rendered prompts so search and navigation cannot drift
            # from the actual activities in either edition.
            context = dict(lesson=item, t=t, es=es, base=base, home=home)
            study = f"studies/{key}.html"
            if (THEME / study).exists():
                module = TEMPLATE.environment.get_template(study).make_module(context)
                item["study"] = dict(anchor=module.anchor, name=module.name,
                                     chapter=module.chapter, html=str(module))
            template = TEMPLATE.environment.get_template(f"labs/{key}.html")
            item["lab_html"] = template.render(**context)
            if "study" in item:
                item["lab_html"] += item["study"]["html"]
            doc = BeautifulSoup(item["lab_html"], "html.parser")
            sections = doc.select(".course-lab")
            links = doc.select(".lab-nav a:has(b)")
            if not sections or [s["id"] for s in sections] != [a["href"][1:] for a in links]:
                raise ValueError(f"Check playground navigation in {key}")
            item["experiments"] = []
            for section, link in zip(sections, links):
                link.b.decompose()
                item["experiments"].append(dict(
                    anchor=section["id"],
                    label=link.get_text(strip=True),
                    prompt=section.header.h2.get_text(" ", strip=True),
                    intro=section.p.get_text(" ", strip=True),
                ))
        item["analysis"] = {}
        for anchor, suffix in [("diagram", "")] + ([("decisions", "b")] if key == "1" else []):
            task = json.loads(read(THEME / f"analysis/{key}{suffix}.json"))
            lab = task["es" if es else "en"]
            if len(lab["options"]) != 3 or len(lab["feedback"]) != 3 or task["answer"] not in range(3):
                raise ValueError(f"Invalid analysis task for {key}{suffix}")
            item["analysis"][anchor] = dict(lab, answer=task["answer"])
        template = TEMPLATE.environment.get_template(f"films/{key}.html")
        item["film"] = template.render(lesson=item, t=t)
        doc = BeautifulSoup(item["film"], "html.parser")
        check_film(doc, item["key"])
        item["film_title"] = item["analysis"]["diagram"]["topic"]
        item["film_search"] = " ".join(
            node.get_text(" ", strip=True) for node in doc.select("header, .film-script, .task-heading, .prompt")
        )
    workshop = []
    for step in WORKSHOP:
        title, record, fields, question, choices, explanation = step[LANGS[es]]
        if len(choices) != 3 or step["answer"] not in range(3):
            raise ValueError(f"Check the options for {title}")
        workshop.append(
            dict(
                lesson=by_key[step["key"]],
                title=title,
                record=record,
                fields=fields,
                question=question,
                choices=choices,
                answer=step["answer"],
                explanation=explanation,
            )
        )
    if sorted(row["key"] for row in WORKSHOP) != sorted(by_key):
        raise ValueError("The workshop needs one decision per lesson")
    course_name = t("AI Training", "Capacitación en IA")
    description = t(
        "A free course for teams using AI at work. Start with everyday decisions and build up to workflows, tools and agents.",
        "Un curso gratuito para equipos que usan IA en el trabajo. Empieza con decisiones cotidianas y avanza hasta crear flujos de trabajo y usar herramientas y agentes.",
    )

    def render(path, page, title, desc, source=root, body="", index=None):
        lesson = lessons[index] if index is not None else None
        tabs = {}
        if lesson:
            url = lesson["url"]
            tabs = {
                url: t("Lesson", "Lección"),
                url + "playground/": t("Playground", "Simulador"),
                url + "summary/": t("Summary", "Resumen"),
                url + "practice/": t("Worksheet", "Ejercicios"),
                url + "transcript/": t("Transcript", "Transcripción"),
                url + "slides.pdf": t("Slides", "Diapositivas") + " (PDF)",
            }
            if index >= 8:
                tabs[home + "labs/#" + lesson["key"]] = menu["labs"]
        file = PREFIX[es] + path
        paired = page not in ("lab", "notfound")
        other = base + PREFIX[1 - es] + (path if paired else "labs/")
        guide = {"labs/a/": "A", "labs/b/": "B"}.get(path)
        if guide:
            other += "#" + guide
            for name in LAB_FIGURES[guide]:
                marker = f"<!-- lab-figure {name} -->"
                if body.count(marker) != 1:
                    raise ValueError(f"Expected one {marker} in {source}")
                diagram = TEMPLATE.environment.get_template(f"technical/{name}.html")
                body = body.replace(marker, diagram.render(t=t, es=es))
        technical = guide or page == "labs" or (
            page == "lesson" and lesson["key"] in LAB_FIGURES
        )
        alternates = (
            {lang: site + PREFIX[i] + path for i, lang in enumerate(LANGS)}
            if paired
            else {}
        )
        canonical = site + file if site and page != "notfound" else ""
        schema = {
            "@context": "https://schema.org",
            "@type": "Course",
            "name": course_name,
            "description": desc,
            "inLanguage": LANGS[es],
            "provider": {
                "@type": "Organization",
                "name": "Kinvecta",
                "url": "https://kinvecta.ai",
            },
        }
        play = page == "challenge"
        missions = page in ("playground", "exercise")
        interactive = page in ("lesson", "playground")
        practice = page in ("lab", "labs", "glossary", "playground")
        finders = page == "playground" and lesson["key"] == "4"
        studio = interactive or page in ("home", "interactive")

        def reading_assets(extension):
            if page not in ("lesson", "playground"):
                return ""
            files = []
            if page == "lesson":
                if extension == "css":
                    files.append("reading/lesson")
                files.append("reading/tasks")
                if lesson["key"] == "1":
                    files += ["lesson1/tokens", "lesson1/proposals", "lesson1/inside"]
                else:
                    files.append("reading/trace")
            if lesson["has_lab"] and (page == "playground" or lesson["inline_lab"]):
                key = lesson["key"]
                names = [key] + (["1-review", "1-control"] if key == "1" else [])
                if extension == "css":
                    names.insert(0, "lab")
                files.extend(f"labs/{name}" for name in names)
            if "study" in lesson:
                if extension == "css" and "labs/lab" not in files:
                    files.append("labs/lab")
                files.append("studies/common")
                if (THEME / f"studies/{lesson['key']}.{extension}").exists():
                    files.append(f"studies/{lesson['key']}")
            return "".join(
                "\n" + read(THEME / f"{name}.{extension}") for name in files
            )

        player = ""
        if studio:
            exercise = THEME / f"films/{lesson['key']}.js" if interactive else None
            adjust = read(exercise) if exercise and exercise.exists() else "null"
            player = read(THEME / "studio.js").replace("/* exercise */ null", adjust)
        html = TEMPLATE.render(
            style=read(THEME / "site.css"),
            script=read(THEME / "site.js")
            + "\n"
            + read(THEME / "library.js")
            + ("\n" + read(THEME / "video.js") if page == "lesson" else "")
            + reading_assets("js")
            + ("\n" + read(THEME / "workshop.js") if play else "")
            + ("\n" + read(THEME / "benchmark.js") if page == "home" else "")
            + ("\n" + player if studio else "")
            + ("\n" + read(THEME / "risk.js") if page == "home" else "")
            + ("\n" + read(THEME / "missions.js") if missions else "")
            + ("\n" + read(THEME / "practice.js") if practice else "")
            + ("\n" + read(THEME / "technical/figures.js") if technical else "")
            + ("\n" + read(THEME / "finders.js") if finders else ""),
            library_style=read(THEME / "library.css")
            + ("\n" + read(THEME / "replay.css") if page in ("home", "playground") else "")
            + ("\n" + read(THEME / "paths.css") if page == "start" else "")
            + ("\n" + read(THEME / "workshop.css") if play else "")
            + ("\n" + read(THEME / "studio.css") if studio else "")
            + ("\n" + read(THEME / "risk.css") if page == "home" else "")
            + ("\n" + read(THEME / "missions.css") if missions else "")
            + ("\n" + read(THEME / "practice.css") if practice else "")
            + ("\n" + read(THEME / "finders.css") if finders else "")
            + reading_assets("css")
            + ("\n" + read(THEME / "technical/figures.css") if technical else "")
            + ("\n" + read(THEME / "technical/index.css") if page == "labs" else "")
            + ("\n" + read(THEME / "technical/nav.css") if guide else "")
            + ("\n" + read(THEME / "stages.css") if page == "course" else ""),
            workshop=workshop,
            replay=read(THEME / "replay.js"),
            logo=image_data(THEME / "kinvecta.svg"),
            base=base,
            home=home,
            es=es,
            lang=LANGS[es],
            other_lang=LANGS[1 - es],
            page=page,
            path=path,
            t=t,
            title=title,
            description=desc,
            body=body,
            repo=REPO,
            source=github(source),
            menu=menu,
            site=site,
            canonical=canonical,
            alternates=alternates,
            schema=schema,
            other=other,
            lesson=lesson,
            lessons=lessons,
            tabs=tabs,
            warning=warning,
            paths=tracks,
            path_times=path_times,
            groups=groups,
            previous=lessons[index - 1] if lesson and index else None,
            following=lessons[index + 1]
            if lesson and index + 1 < len(lessons)
            else None,
        )
        target = OUT / file
        if path.endswith("/") or not path:
            target /= "index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(html, encoding="utf-8")

    faq = t("FAQ", "Preguntas frecuentes")
    section = "## " + faq + raw.split("## " + faq, 1)[1].split("\n## ", 1)[0]
    render(
        "", "home", course_name, description, body=markdown(section, root, routes, t)
    )
    render("course/", "course", menu["course"], description)
    render(
        "challenge/",
        "challenge",
        t("Ten workplace decisions", "Diez decisiones en el trabajo"),
        t(
            "A sponsor promises $2 for every dollar donated. Can the food bank tell everyone their gift will triple? Check the records and make ten workplace decisions.",
            "Una patrocinadora ofrece dos pesos por cada peso donado. ¿Puede el banco de alimentos prometer que triplicará cada donativo? Revisa la evidencia y toma diez decisiones.",
        ),
        THEME / "workshop.json",
    )
    render(
        "start/",
        "start",
        t("Choose a learning path", "Elige una ruta de aprendizaje"),
        t(
            "Choose a goal to see the lessons, total video time and a practical assignment.",
            "Elige una meta para ver las lecciones, la duración de los videos y una actividad práctica.",
        ),
    )
    render(
        "practice/",
        "practice",
        t("Practice at work", "Casos prácticos"),
        t(
            "Try a workplace decision, then check your understanding with the session questions.",
            "Toma una decisión en un caso de trabajo y repasa lo aprendido con las preguntas de la sesión.",
        ),
    )
    render(
        "labs/",
        "labs",
        menu["labs"],
        t(
            "Build a ticket desk server and follow a container through review and release.",
            "Construye un servidor de soporte y sigue el proceso de revisión y publicación de un contenedor. El código y las guías técnicas están en inglés.",
        ),
    )
    render(
        "interactive/",
        "interactive",
        menu["interactive"],
        t(
            "Start with the experiments from a recording. Then apply the same idea to a new case. All simulations run in your browser.",
            "Empieza con los experimentos del video. Después aplica la misma idea a otro caso. Todas las simulaciones se ejecutan en tu navegador.",
        ),
        THEME / "cases.json",
    )
    glossary = ""
    for index, item in enumerate(lessons):
        title = item["label"] + " · " + item["title"]
        source, video, path = item["source"], item["video"], item["path"]
        notes = ""
        exercises = ""
        review = ""
        for name, text in item["sections"].items():
            part = f"## {name}\n{text}\n\n"
            if name in ("What you'll learn", "Vas a aprender"):
                item["objectives"] = markdown(part, source, routes, t)
                continue
            if name in ("Try it", "Pruébalo"):
                exercises += part
            elif name in ("Check your understanding", "Pon a prueba lo aprendido"):
                review = re.sub(r"<!-- chapter .*? -->", "", part)
                notes += part
            else:
                notes += part
            if name == "Términos clave":
                glossary += f"## {item['label']}\n\n[{item['title']}]({item['url']})\n\n{text}\n\n"
        notes_html = markdown(notes, source, routes, t, video)
        # Keep the video timestamp and offer the exact illustrated passage alongside it.
        chapter_links = iter(range(1, len(item["chapters"]) + 1))
        def chapter_link(match):
            number = next(chapter_links)
            label = t("Read", "Leer")
            return (
                match[1]
                + f' <a class="read-clip" href="{item["url"]}transcript/#clip-{number}">'
                + f'{label}<span class="sr-only"> {number}</span> ↗</a></li>'
            )

        notes_html = re.sub(
            r'(<li><a href="https://youtu.be/[^"]+\?t=\d+">[^<]+</a>.*?)</li>',
            chapter_link,
            notes_html,
        )
        if next(chapter_links, None) is not None:
            raise ValueError(f"Chapter links missing in {source}")
        notes_html = illustrate(notes_html, item, TEMPLATE.environment, t, es)
        notes_html += f'<p class="linkrow"><a class="primary" href="{item["url"]}practice/">{menu["practice"]} · {item["label"]}</a></p>'
        render(path, "lesson", title, item["intro"][:200], source, notes_html, index)
        for mode, label in [
            ("playground", t("Playground", "Simulador")),
            ("summary", t("Summary", "Resumen")),
        ]:
            render(
                path + mode + "/",
                mode,
                label + " · " + (item["lab_title"] if mode == "playground" and item["has_lab"] else item["case"]["title"]),
                item["intro"] if mode == "playground" and item["has_lab"] else item["case"]["plain"],
                THEME / "cases.json",
                index=index,
            )
        practice = markdown(exercises + review, source, routes, t)
        if index >= 8:
            practice = (
                f'<p><a href="{home}labs/#{item["key"]}">{menu["labs"]} · {item["label"]}</a></p>'
                + practice
            )
        render(
            path + "practice/",
            "exercise",
            menu["practice"] + " · " + item["label"],
            item["quiz"][1][es],
            source,
            practice,
            index,
        )
        lines = read(item["transcript"]).splitlines()[1:]
        chapter_names = iter(
            re.findall(
                r"(?m)^- \d+:\d\d (.*)", item["sections"][t("Chapters", "Capítulos")]
            )
        )
        paragraphs = []
        chapter_count = 0
        for line in filter(str.strip, lines):
            match = re.match(r"^\[(\d+):(\d\d)\](.*)", line)
            if match:
                # Keep timestamps aligned with the chapter links and selector.
                stamp, _ = item["chapters"][chapter_count]
                m, s = stamp.split(":")
                seconds = int(m) * 60 + int(s)
                if chapter_count:
                    paragraphs.append("</section>")
                chapter_count += 1
                time_label = f"{m}:{s}"
                chapter_link_html = (
                    f'<a href="https://www.youtube.com/watch?v={video}&amp;t={seconds}" target="_blank" rel="noopener">▶ {time_label} ↗</a>'
                )
                paragraphs.append(
                    f'<section class="transcript-section" id="clip-{chapter_count}"><h2>'
                    f'{chapter_link_html} {escape(next(chapter_names))}</h2>'
                    f'<a class="chapter-art" href="{item["url"]}slides.pdf#page={chapter_count}">'
                    f'<img src="{item["url"]}frames/slide-{chapter_count-1:03d}.jpg" width="1920" height="1080" '
                    f'loading="lazy" decoding="async" alt="{t("Open original slide", "Abrir diapositiva original")} {chapter_count} (PDF)"></a>'
                )
            else:
                paragraphs.append(f"<p>{escape(line)}</p>")
        if chapter_count != len(item["chapters"]):
            raise ValueError(f"Chapter mismatch in {source}")
        paragraphs.append("</section>")
        render(
            path + "transcript/",
            "transcript",
            t("Transcript", "Transcripción") + " · " + title,
            item["intro"][:200],
            item["transcript"],
            "\n".join(paragraphs),
            index,
        )

    reading = t("Further reading", "Para leer más")
    sources = "".join(
        f"## {item['label']} · {item['short']}\n\n{item['sections'][reading]}\n\n"
        for item in lessons
    )
    render(
        "sources/",
        "sources",
        t("Course sources", "Fuentes del curso"),
        description,
        root,
        markdown(sources, root, routes, t),
    )
    glossary_source = root if es else ROOT / "docs/glossary.md"
    if not es:
        glossary = read(glossary_source).split("\n", 1)[1]
    render(
        "glossary/",
        "glossary",
        menu["glossary"],
        description,
        glossary_source,
        markdown(glossary, glossary_source, routes, t),
    )
    if not es:
        for source, path in labs.items():
            title, rest = read(source).split("\n", 1)
            # These links must work on GitHub and stay in the active course build.
            body = markdown(rest, source, routes, t).replace(
                'href="https://kinvecta.github.io/ai-training/', f'href="{base}'
            )
            render(
                path,
                "lab",
                title[2:],
                title[2:],
                source,
                body,
            )
        render("404.html", "notfound", "Page not found", "")


def version_links(base):
    # A browser may still have a successful but empty response for an old URL.
    # Use a stable per-target revision. Leave canonical URLs and fragments intact.
    pages = sorted(OUT.rglob("*.html"))
    revisions = {
        p: hashlib.sha256(p.read_bytes()).hexdigest()[:12]
        for p in OUT.rglob("*")
        if p.is_file()
    }

    def rewrite(match):
        link = match[1]
        url = urlsplit(link)
        if url.scheme or url.netloc or url.query or not url.path.startswith(base):
            return match[0]
        target = OUT / unquote(url.path[len(base) :])
        if target.is_dir():
            target /= "index.html"
        revision = revisions.get(target)
        if not revision:
            return match[0]  # check() reports missing files with their source page.
        return 'href="' + url._replace(query="v=" + revision).geturl() + '"'

    for page in pages:
        html = re.sub(r'\bhref="([^"]+)"', rewrite, read(page))
        page.write_text(html, encoding="utf-8")


def check(base):
    pages = {p: BeautifulSoup(read(p), "html.parser") for p in OUT.rglob("*.html")}
    errors = []
    count = 0
    topic_ids = {}
    for path, doc in pages.items():
        if doc.select_one(".reading"):
            anchors = [tag["id"] for tag in doc.select(".reading-heading")]
            ids = [tag["id"] for tag in doc.select("[id]")]
            key = path.parent.name
            if (
                topic_ids.setdefault(key, anchors) != anchors
                or len(set(ids)) != len(ids)
                or len(doc.select(".answers-list details.answer")) != 6
                or doc.select(".reading details .film, .reading details .walk")
            ):
                errors.append(f"{path}: check topic links, visible figures and review answers")
        if len(doc.select("h1")) != 1:
            errors.append(f"{path}: expected one title")
        if doc.select_one(".page-exercise") and not (
            len(doc.select("#review + .answers-list details.answer")) == 6
            and len(doc.select(".correct")) == 1
        ):
            errors.append(f"{path}: missing answer")
        if doc.select_one(".simulation"):
            rows = doc.select(".trace [data-outcome]")
            if len(rows) != 4 or {r["data-outcome"] for r in rows} != {"0", "1"}:
                errors.append(
                    f"{path}: expected four cases with both possible outcomes"
                )
        for element in doc.select("[href], [src], [srcset]"):
            link = element.get("href") or element.get("src") or element.get("srcset")
            url = urlsplit(link)
            if url.scheme:
                continue
            if url.path and not url.path.startswith(base):
                errors.append(f"{path}: unexpected relative link {link}")
                continue
            target = OUT / unquote(url.path[len(base) :]) if url.path else path
            if target.is_dir():
                target /= "index.html"
            if not target.is_file() or (
                url.fragment
                and target in pages
                and not pages[target].find(id=unquote(url.fragment))
            ):
                errors.append(f"{path}: broken link {link}")
            count += 1
    for readme in (
        ROOT / "README.md",
        ROOT / "es/README.md",
        ROOT / "course/README.md",
        ROOT / "docs/learning-paths.md",
    ):
        for link in re.findall(
            r"https://kinvecta.github.io/ai-training/([a-zA-Z0-9./-]*)", read(readme)
        ):
            if not (OUT / link).exists():
                errors.append(f"{readme}: published path missing {link}")
    if errors:
        raise ValueError("\n".join(errors))
    print(f"Checked {len(pages)} pages and {count} local references.")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", default="/")
    parser.add_argument("--site-url", default="")
    parser.add_argument("--refresh-guides", action="store_true",
                        help="Also update the four repository PDFs linked by the READMEs.")
    args = parser.parse_args()
    base, site = args.base, args.site_url
    if (
        not base.startswith("/")
        or not base.endswith("/")
        or (site and not site.endswith(base))
    ):
        parser.error(
            "Use a base such as /ai-training/ and a site URL ending in the same path."
        )
    if OUT.exists():
        shutil.rmtree(OUT)
    for name in ("site.css", "site.js", "replay.js", "kinvecta.svg", "icon.svg"):
        copy(THEME / name, "static/" + name)
    copy(ROOT / "docs/assets/social-preview.png", "assets/social-preview.png")
    routes = {
        ROOT / "docs/learning-paths.md": base + "start/",
        ROOT / "docs/glossary.md": base + "glossary/",
        ROOT / "course": base + "course/",
    }
    courses = []
    for es in range(2):
        folder = ROOT / PREFIX[es]
        courses.append(load_lessons(es, routes, base))
        write_guides(OUT / PREFIX[es], courses[-1], es)
        routes[folder] = routes[folder / "README.md"] = base + PREFIX[es]
        for src, name in [
            (
                folder / ("guia-maestra.pdf" if es else "master-guide.pdf"),
                "master-guide.pdf",
            ),
            (
                folder
                / (
                    "guia-rapida.pdf"
                    if es
                    else "docs/kinvecta-ai-training-cheat-sheet.pdf"
                ),
                "quick-reference.pdf",
            ),
        ]:
            if args.refresh_guides:
                shutil.copyfile(OUT / PREFIX[es] / name, src)
            routes[src] = base + PREFIX[es] + name
    a, b = [item["source"].parent for item in courses[0][8:]]
    labs = {
        a / "lab/README.md": "labs/a/",
        b / "lab/README.md": "labs/b/",
        a / "lab/exercises.md": "labs/exercises/",
        b / "research-brief.md": "labs/research/",
    }
    for source, route in labs.items():
        routes[source] = base + route
        if source.name == "README.md":
            routes[source.parent] = base + route
    for es in range(2):
        build_language(es, courses, routes, labs, base, site)
    if site:
        urls = sorted(
            p.parent.relative_to(OUT).as_posix() for p in OUT.rglob("index.html")
        )
        entries = [
            f"<url><loc>{escape(site + (path + '/' if path != '.' else ''))}</loc></url>"
            for path in urls
        ]
        (OUT / "sitemap.xml").write_text(
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
            + "\n".join(entries)
            + "\n</urlset>\n",
            encoding="utf-8",
        )
    version_links(base)
    check(base)


if __name__ == "__main__":
    main()
