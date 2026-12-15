"""Check generated print editions against the source lessons using Poppler."""

import json
import re
import subprocess
from pathlib import Path
from unicodedata import normalize

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "_site"
BASE = "https://kinvecta.github.io/ai-training/"


def compact(value):
    return "".join(normalize("NFC", value).split())


def pages(path):
    text = subprocess.check_output(["pdftotext", "-raw", path, "-"], encoding="utf-8")
    return [compact(page) for page in text.split("\f") if page.strip()]


def links(path):
    rows = subprocess.check_output(["pdfinfo", "-url", path], encoding="utf-8")
    return [line.split()[-1] for line in rows.splitlines()[1:] if line.strip()]


def verify(path, size):
    result = pages(path)
    assert len(result) == size, path
    for i, page in enumerate(result, 1):
        assert f"{i}/{size}" in page and "CCBY4.0" in page, (path, i)
        assert not re.search(r"\*\*|##|`|&#|\ufffd|enlaceporagregar", page), (path, i)
    for url in links(path):
        if url.startswith(BASE):
            target = SITE / url[len(BASE) :].split("#")[0]
            assert target.is_file() or (target / "index.html").is_file(), (path, url)
    return result


def course(es):
    prefix = "es" if es else ""
    folder = SITE / prefix
    lang = "es" if es else "en"
    workbook = verify(folder / "workbook.pdf", 71)
    master = verify(folder / "master-guide.pdf", 21)
    quick = verify(folder / "quick-reference.pdf", 1)
    assert master == pages(ROOT / ("es/guia-maestra.pdf" if es else "master-guide.pdf"))
    assert quick == pages(
        ROOT / ("es/guia-rapida.pdf" if es else "docs/kinvecta-ai-training-cheat-sheet.pdf")
    )
    stamps = []
    for i, key in enumerate("12345678AB"):
        session = folder / "sessions" / key.lower()
        summary = verify(session / "summary.pdf", 1)
        worksheet = verify(session / "worksheet.pdf", 6)
        data = json.loads((ROOT / f"tools/print-assets/lessons/{key}.json").read_text(encoding="utf-8"))[
            lang
        ]
        for page in (summary[0], workbook[i + 1], master[1 + 2 * i]):
            assert compact(data["takeaway"]) in page, (lang, key)
        assert compact(data["rule"]) in quick[0], (lang, key)
        assert len(data["problems"]) == 6
        for j, (_, prompt, hint, answer) in enumerate(data["problems"], 1):
            for page in (worksheet[j // 2], workbook[11 + 4 * i + j // 2]):
                assert compact(prompt) in page and compact(hint) in page, (lang, key, j)
            for page in (worksheet[4 + (j > 4)], workbook[51 + 2 * i + (j > 4)]):
                assert compact(answer) in page, (lang, key, j)
        analysis = json.loads((ROOT / f"tools/site/analysis/{key}.json").read_text(encoding="utf-8"))
        assert compact(analysis[lang]["question"]) in worksheet[3]
        assert compact(analysis[lang]["feedback"][analysis["answer"]]) in worksheet[-1]
        (src,) = (ROOT / prefix).glob(f"* {key} - */README.md")
        text = src.read_text(encoding="utf-8")
        video = re.search(r"youtu.be/([\w-]{11})", text)[1]
        for m, s, title in re.findall(r"(?m)^- (\d+):(\d\d) (.+)", text):
            assert compact(title) in master[1 + 2 * i], (src, title)
            stamps.append(f"https://youtu.be/{video}?t={int(m)*60+int(s)}")
        assert (session / "slides.pdf").read_bytes() == (src.parent / "slides.pdf").read_bytes()
    assert stamps == [link for link in links(folder / "master-guide.pdf") if "?t=" in link]
    print(
        f"{lang} · 23 PDFs, 163 pages, {len(stamps)} chapter links and 10 original slide decks verified."
    )


if __name__ == "__main__":
    for spanish in (False, True):
        course(spanish)
