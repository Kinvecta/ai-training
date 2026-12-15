"""Pair a session's Markdown with its recording and in-place demonstrations."""

import re

from bs4 import BeautifulSoup, Comment


def illustrate(html, lesson, env, t, es):
    # Keep GitHub's readable links in the source. Replace them with live figures
    # in the site. Render SVG last so an HTML parser never changes its case.
    doc = BeautifulSoup(html, "html.parser")
    assets = {}
    seen = []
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
            case = name in ("diagram", "decisions")
            if not case and name not in ("tokens", "proposals", "harness", "tasks"):
                raise ValueError(f"Unknown lesson figure {name}")
            fallback = marker.find_next_sibling("p")
            if not fallback or not fallback.select_one('a[href*="/sessions/1/#"]'):
                raise ValueError(f"Missing GitHub link for {name}")
            fallback.decompose()
            template = env.get_template(
                "films/1.html" if case else f"lesson1/{name}.html"
            )
            assets[name] = template.render(lesson=lesson, t=t, es=es, reading_case=name)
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
    if seen != list(range(4, len(lesson["chapters"]) + 1)) or len(assets) != 6:
        raise ValueError(f"Incomplete recording coverage in {lesson['source']}")
    return re.sub(r"<!-- figure (\w+) -->", lambda m: assets[m[1]], str(doc))
