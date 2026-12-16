"""Pair each lesson with its recording, worked examples and in-place demonstrations."""

import json
import re

from bs4 import BeautifulSoup, Comment

# English and Mexican Spanish titles, followed by the chapter just after
# the first experiment. The lesson and playground share its implementation.
PLAYGROUNDS = {
    "1": ("From tokens to actions", "De los tokens a las acciones", None),
    "2": ("Testing a model switch", "Cómo probar un cambio de modelo", "skills"),
    "3": ("From brief to sign-off", "Del encargo a la aprobación", "disclosure"),
    "4": ("What fits in a request?", "¿Qué cabe en una solicitud?", "usage"),
    "5": ("What crossed the API boundary?", "¿Qué recibió la API?", "settings"),
    "6": ("When can the report go out?", "¿Cuándo se puede enviar el reporte?", "validation"),
    "7": ("Who can run the tool?", "¿Quién puede ejecutar la herramienta?", "design"),
    "8": ("From skill to pilot", "De la skill al piloto", "inspection"),
    "A": ("Inside the ticket server", "Dentro del servidor de tickets", "definition"),
    "B": ("Which image can ship?", "¿Qué imagen se puede publicar?", "hosting"),
}

FIRST_NAV = [
    ["generation", "Tokens", "Tokens"],
    ["training", "Training", "Entrenamiento"],
    ["pipeline", "Model pipeline", "Modelos"],
    ["harness", "Harness", "Arnés"],
    ["control", "Who decides?", "¿Quién decide?"],
]


def reading_data(lesson, theme, es):
    key = lesson["key"]
    if key == "1":
        data = dict(nav=FIRST_NAV)
        activity = None
    else:
        data = json.loads((theme / f"reading/{key}.json").read_text(encoding="utf-8"))
        en, mx = data["en"], data["es"]
        if not (
            len(en["steps"]) == len(mx["steps"]) >= 3
            and len(en["items"]) == len(mx["items"]) >= 3
            and bool(en.get("third")) == bool(mx.get("third"))
            and [row[3] for row in en["items"]] == [row[3] for row in mx["items"]]
        ):
            raise ValueError(f"Check bilingual decision and step alignment in {key}")
        activity = mx if es else en
        for row in activity["items"]:
            choices = row[1:3] + ([activity["third"]] if activity.get("third") else [])
            if (
                len(row) != 5
                or row[3] not in range(len(choices))
                or len(set(choices)) != len(choices)
            ):
                raise ValueError(f"Invalid decision in {key}")
        if not activity["title"].strip() or any(
            len(row) != 3 or not all(row) for row in activity["steps"]
        ):
            raise ValueError(f"Missing figure title or step in {key}")
    jumps = [(anchor, (en, mx)[es]) for anchor, en, mx in data["nav"]]
    return dict(jumps=jumps, activity=activity, worked=data.get("worked"))


LAB_FIGURES = {"A": ("state", "errors"), "B": ("layers", "evidence")}


def illustrate(html, lesson, env, t, es):
    # Replace GitHub links with live figures last so HTML parsing won't change SVG case.
    doc = BeautifulSoup(html, "html.parser")
    assets = {}
    seen = []
    key = lesson["key"]
    first = key == "1"
    figures = (
        {"tokens", "memory", "proposals", "harness", "diagram", "decisions", "tasks"}
        if first
        else {"trace", "diagram", "tasks"}
    )
    figures.update(LAB_FIGURES.get(key, ()))
    for marker in doc.find_all(string=lambda n: isinstance(n, Comment)):
        words = marker.strip().split()
        if not words:
            continue
        if words[0] == "chapter":
            _, number, anchor = words
            i = int(number)
            seen.append(i)
            time, title = lesson["chapters"][i - 1]
            m, s = map(int, time.split(":"))
            heading = marker.find_previous(["h2", "h3"])
            if heading["id"] == anchor:
                del heading["id"]
            wrap = doc.new_tag("div", id=anchor, attrs={"class": "reading-heading"})
            heading.wrap(wrap)
            cue = doc.new_tag("span", attrs={"class": "video-cue"})
            link = doc.new_tag(
                "a",
                href=f"https://youtu.be/{lesson['video']}?t={60 * m + s}",
                attrs={"aria-label": t("Play", "Reproducir") + f" {time} · {title}"},
            )
            link.string = "▶ " + time + " ↗"
            cue.append(link)
            wrap.append(cue)
            marker.extract()
        elif words[0] == "figure":
            _, name = words
            if name not in figures or name in assets:
                raise ValueError(f"Unexpected or repeated figure {name} in {key}")
            fallback = marker.find_next_sibling("p")
            target = f"/sessions/{key.lower()}/#"
            if not fallback or not fallback.select_one(f'a[href*="{target}"]'):
                raise ValueError(f"Missing GitHub link for {name} in {key}")
            fallback.decompose()
            if name in LAB_FIGURES.get(key, ()):
                template = f"technical/{name}.html"
            elif name in ("diagram", "decisions"):
                template = f"films/{key}.html"
            else:
                template = ("lesson1/" if first else "reading/") + name + ".html"
            assets[name] = env.get_template(template).render(
                lesson=lesson, t=t, es=es, reading_case=name
            )
    for link in doc.select(".video-cue a, .chapters li > a:first-child"):
        seconds = link["href"].split("?t=")[-1]
        link["href"] = f"https://www.youtube.com/watch?v={lesson['video']}&t={seconds}"
        link["target"] = "_blank"
        link["rel"] = "noopener"
        link["title"] = t(
            "Watch on YouTube in a new tab", "Ver en YouTube en otra pestaña"
        )
        if link.get("aria-label"):
            link["aria-label"] += " · " + link["title"]
    for table in doc.select("table"):
        labels = [th.get_text(strip=True) for th in table.select("th")]
        for row in table.select("tbody tr"):
            for cell, label in zip(row.select("td"), labels, strict=True):
                cell["data-label"] = label
    if (
        seen != list(range(4 if first else 3, len(lesson["chapters"]) + 1))
        or assets.keys() != figures
    ):
        raise ValueError(f"Incomplete recording coverage in {lesson['source']}")
    worked = doc.find("h3") if first else doc.find(id=lesson["worked"])
    if not worked:
        raise ValueError(f"Missing worked example in {key}")
    if lesson.get("inline_lab"):
        anchor = lesson["inline_lab"]
        following = doc.find(id=anchor)
        marker = Comment(" figure experiment ")
        # A chapter that opens a new section belongs after the experiment.
        if following.find_previous_sibling() is None:
            following.parent.find_previous_sibling(class_="sec").append(marker)
        else:
            following.insert_before(marker)
        assets["experiment"] = env.get_template(f"labs/{key}.html").render(
            lesson=lesson, t=t, es=es, lesson_inline=True
        )
    if study := lesson.get("study"):
        # Put the exercise at the end of the concept it tests. The same HTML
        # also appears in the playground, with a localized video timestamp.
        heading = doc.select(".reading-heading")[seen.index(study["chapter"])]
        following = heading.find_next_sibling(class_="reading-heading")
        if key == "4":  # The bill is part A. Part B starts a new retrieval exercise.
            following = heading.find_next_siblings("h3")[1]
        marker = Comment(" figure study ")
        if following:
            following.insert_before(marker)
        else:
            heading.parent.append(marker)
        assets["study"] = study["html"]
    worked.insert_before(doc.new_tag("div", id="worked"))
    return re.sub(r"<!-- figure (\w+) -->", lambda m: assets[m[1]], str(doc))
