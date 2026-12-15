"""Illustrated lesson sheets and a classroom workbook with solutions at the back."""

import json
from itertools import product
from pathlib import Path
from unicodedata import normalize

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import letter
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase.pdfmetrics import registerFont, stringWidth, getFont
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

from reportlab.graphics.svgpath import SvgPath
from lesson_plots import figure

ASSETS = Path(__file__).parent / "print-assets"
TEXT = json.loads((ASSETS.parent / "site/handouts.json").read_text(encoding="utf-8"))

BASE = "https://kinvecta.github.io/ai-training/"
REG, BOLD = "Inter", "Inter-Bold"
for name, weight in [(REG, 400), (BOLD, 700)]:
    registerFont(TTFont(name, str(ASSETS / f"Inter-{weight}.ttf")))

W, H = letter
L, R = 36, 576
D = R - L
NAVY, INK, BLUE, GRAY, LINE, WHITE = [
    HexColor("#" + x) for x in ("0A1A2F", "1B344F", "1253A1", "465A72", "B9CADE", "FFFFFF")
]
GOLD, CORAL, CREAM, PINK, ICE, LIGHT = [
    HexColor("#" + x) for x in ("FFC400", "FF4D3D", "FFF6D6", "FFF0EC", "EAF2FF", "F4F7FB")
]
ICONS = {
    "idea": "M7 10C7 7 3 7 3 4C3 -1 11 -1 11 4C11 7 9 7 9 10 M6 11H10 M7 13H9",
    "steps": "M1 2H5V6H1Z M8 8H12V12H8Z M5 4H10V6 M2 9H5 M3 7L5 9L3 11",
    "rules": "M1 3L2 4L4 1 M6 3H13 M1 8L2 9L4 6 M6 8H13 M1 13L2 14L4 11 M6 13H13",
    "example": "M2 1H12V13H2Z M5 4H9 M5 7H9 M5 10H7",
    "warn": "M7 1L14 13H0Z M7 5V8 M7 10V10.5",
    "tag": "M1 1H7L13 7L7 13L1 7Z M4 4H4.5",
    "arrow": "M1 7H13 M8 2L13 7L8 12",
    "video": "M1 3H9V11H1Z M9 6L13 3V11L9 8",
    "check": "M1 7L5 11L13 2",
    "pen": "M1 13L2 9L10 1L13 4L5 12Z M8 3L11 6",
}


def draw_path(canvas, data, stroke=True, fill=False):
    shape = SvgPath(data, fillColor=None)
    path = canvas.beginPath()
    offset = 0
    for code in shape.operators:
        method, n = ((path.moveTo, 2), (path.lineTo, 2), (path.curveTo, 6), (path.close, 0))[code]
        method(*shape.points[offset : offset + n])
        offset += n
    canvas.drawPath(path, stroke=int(stroke), fill=int(fill))


def worked_pair(case):
    """Change one input and show opposite outcomes in both web and print."""
    return next(
        (i, i ^ bit)
        for i, bit in product(range(4), (1, 2))
        if case["results"][i][0] == 0 and case["results"][i ^ bit][0] == 1
    )


def document(path, title, es):
    canvas = Canvas(
        str(path),
        pagesize=letter,
        invariant=1,
        pageCompression=1,
        lang="es-MX" if es else "en",
        initialFontName=REG,
    )
    # Pin the edition date so rebuilds keep identical metadata on GitHub Pages.
    canvas.setDateFormatter(lambda *_: "D:20261214")
    canvas.setCreator("Kinvecta AI Training")
    canvas.setAuthor("Mark D. Espinoza / Kinvecta")
    canvas.setTitle(title)
    canvas.setSubject("Capacitación en IA" if es else "AI Training")
    return canvas


def page_ref(number):
    return f"page-{number}"


def load_print(key, es):
    return json.loads((ASSETS / f"lessons/{key}.json").read_text(encoding="utf-8"))["es" if es else "en"]


class Page:
    """All layout measurements are points from the upper left of US Letter paper."""

    def __init__(self, canvas, es, item, total, key_page=5, start=1, summary_page=1, book=None):
        self.c = canvas
        self.es = es
        self.t = lambda en, mx: mx if es else en
        self.item = item
        key = item["key"]
        self.copy = load_print(key, es)
        data = json.loads((ASSETS.parent / f"site/analysis/{key}.json").read_text(encoding="utf-8"))
        self.analysis = data["es" if es else "en"]
        self.correct = data["answer"]
        # Printable versions of equations with symbols outside the embedded subset.
        self.formula = {
            "4": "(9 + 3 × 0) / 6 ≤ m ≤ (9 + 3 × 5) / 6",
            "5": "30 − 7 = 23",
            "7": "2050 − d ≤ 2000    " + self.t("and", "y") + "    2050 − d < 1980",
            "A": "s(0) = s(T)    " + self.t("does not imply", "no implica") + "    W = 0",
            "B": "max(p, q) ≤ P(A " + self.t("or", "o") + " F) ≤ min(1, p + q)",
        }.get(key, self.analysis["method"])
        self.key_page = key_page
        self.total = total
        self.start = start
        self.summary_page = summary_page
        self.book = total > 6 if book is None else book
        self.no = canvas.getPageNumber()
        self.course = BASE + ("es/" if es else "")
        self.url = self.course + "sessions/" + item["key"].lower() + "/"
        self.c.bookmarkPage(page_ref(self.no))
        self.c.setLineCap(1)
        self.c.setLineJoin(1)
        self.c.drawImage(str(ASSETS / "logo.png"), L - 2, H - 49, width=98, height=22.5, mask="auto")
        self.rule(L, 743, R, LINE)
        self.line(self.t("Page", "Página") + f" {self.no} / {total}", R, 754, 8.4, BOLD, align="right")
        self.link(self.t("AI Training", "Capacitación en IA"), self.course, L, 751, 8.5)
        self.line("Kinvecta LLC   ·   CC BY 4.0", L, 765, 7.6, REG, GRAY)
        self.link("kinvecta.ai", "https://kinvecta.ai/", 403, 751, 8)
        self.line("info@kinvecta.ai", 403, 765, 7.7, REG, GRAY)
        if self.book and self.no > 1:
            self.link(self.t("Contents", "Índice"), 1, R, 767, 7.7, right=True)
        if book is None and (not self.book or self.no > 1):
            self.link(item["ref"]["source"], item["ref"]["url"], 185, 751, 8.4)
            self.link(self.url.removeprefix("https://"), self.url, 185, 765, 7.7)

    def frame(self, x, y, w, h, fill=WHITE, stroke=LINE, radius=6):
        self.c.setLineWidth(0.75)
        if fill:
            self.c.setFillColor(fill)
        if stroke:
            self.c.setStrokeColor(stroke)
        self.c.roundRect(x, H - y - h, w, h, radius, fill=int(bool(fill)), stroke=int(bool(stroke)))

    def rule(self, x, y, end, color=LINE, width=0.7):
        self.c.setLineWidth(width)
        self.c.setStrokeColor(color)
        self.c.line(x, H - y, end, H - y)

    def gradient(self, y):
        c = self.c
        c.saveState()
        path = c.beginPath()
        path.rect(L, H - y - 2, D, 2)
        c.clipPath(path, stroke=0)
        c.linearGradient(L, H - y, R, H - y, [GOLD, CORAL], extend=True)
        c.restoreState()

    def icon(self, key, x, y, color=CORAL, s=10):
        c = self.c
        c.saveState()
        c.translate(x, H - y)
        c.scale(s / 14, -s / 14)
        c.setStrokeColor(color)
        c.setLineWidth(1.55)
        draw_path(c, ICONS[key])
        c.restoreState()

    def line(self, value, x, y, size=10, font=REG, color=NAVY, align="left", width=None):
        value = normalize("NFC", value)
        if any(ord(ch) not in getFont(font).face.charWidths for ch in value):
            raise ValueError(f"Missing print glyph in {value!r}")
        w = stringWidth(value, font, size)
        if align == "right":
            x -= w
        if align == "center":
            x -= w / 2
        if x + w > R + 0.1 or x < L - 0.1 or (width and w > width + 0.1):
            raise ValueError(f"Line exceeds print area: {value} ({w}, {width})")
        self.c.setFont(font, size)
        self.c.setFillColor(color)
        self.c.drawString(x, H - y - size, value)
        return w

    def para(self, value, x, y, w, bottom, size=10.3, font=REG, color=INK, leading=1.36, minimum=9):
        while True:
            lines = simpleSplit(normalize("NFC", value), font, size, w)
            if y + size * leading * len(lines) <= bottom + 0.1:
                break
            if size <= minimum:
                raise ValueError(f"Overflow by {y+size*leading*len(lines)-bottom:.1f}: {value}")
            size = max(minimum, size - 0.25)
        for line in lines:
            self.line(line, x, y, size, font, color, width=w)
            y += size * leading
        return y

    def target(self, dest, x, y, w, h):
        rect = (x, H - y - h, x + w, H - y)
        if isinstance(dest, int):
            self.c.linkRect("", page_ref(dest), rect, relative=0, thickness=0)
        else:
            self.c.linkURL(dest, rect, relative=0, thickness=0)

    def link(self, label, url, x, y, size=9, right=False):
        w = self.line(label, x, y, size, REG, BLUE, "right" if right else "left")
        if right:
            x -= w
        self.rule(x, y + size + 1.9, x + w, BLUE, 0.4)
        self.target(url, x, y - 2, w, size + 6)
        return x + w

    def label(self, value, x, y, icon="example", color=CORAL):
        self.icon(icon, x, y, color, 10)
        self.line(value.upper(), x + 16, y, 8.8, BOLD)

    def badge(self, value, x, y, bg=NAVY, ink=WHITE):
        width = stringWidth(value, BOLD, 8.3) + 20
        self.frame(x, y, width, 18, bg, None, 9)
        self.line(value, x + 10, y + 4, 8.3, BOLD, ink)
        return x + width

    def head(self, name, summary=False, start=False):
        t = self.t
        self.badge((self.item["label"] + "   ·   " + name).upper(), 149, 29)
        if start:
            self.line(t("Name", "Nombre"), 388, 33, 8.2, REG, GRAY)
            self.rule(424, 43, 492, GRAY)
            self.line(t("Date", "Fecha"), 501, 33, 8.2, REG, GRAY)
            self.rule(529, 43, R, GRAY)
        else:
            self.line(t("AI Training", "Capacitación en IA"), R, 33, 9, REG, GRAY, "right")
        self.para(
            self.copy["title"],
            L,
            55,
            D,
            84,
            size=20,
            font=BOLD,
            color=NAVY,
            leading=1.12,
            minimum=14,
        )
        links = [
            ("example", t("Lesson", "Lección"), self.url),
            ("video", "Video", "https://youtu.be/" + self.item["video"]),
            ("steps", t("Playground", "Simulador"), self.url + "playground/"),
            (
                (
                    "pen",
                    t("Worksheet", "Hoja de trabajo"),
                    self.start if self.book else self.url + "worksheet.pdf",
                )
                if summary
                else (
                    "rules",
                    t("Summary", "Resumen"),
                    self.summary_page if self.book else self.url + "summary.pdf",
                )
            ),
        ]
        x = L
        for icon, label, url in links:
            self.icon(icon, x, 93, BLUE, 10)
            x = self.link(label, url, x + 14, 92, 9) + 19
        if summary or start:
            other = (
                BASE
                + ("" if self.es else "es/")
                + "sessions/"
                + self.item["key"].lower()
                + "/"
                + ("summary.pdf" if summary else "worksheet.pdf")
            )
            self.link(t("Español", "English"), other, x, 92)
        if not summary:
            link = self.key_page if self.no < self.key_page else self.start
            label = (
                t("Answers", "Respuestas") if self.no < self.key_page else t("Practice", "Ejercicios")
            )
            self.link(f"{label}   ·   p. {link}", link, R, 92, right=True)
        self.gradient(111)

    def figure(self, y):
        figure(self, y)

    def focus(self, y):
        self.frame(L, y, D, 68, CREAM, None)
        self.frame(L, y, 3.5, 68, GOLD, None, 0)
        self.label(self.t("The idea", "La idea central"), L + 14, y + 9, "idea", NAVY)
        self.para(self.copy["takeaway"], L + 14, y + 25, D - 27, y + 64, 11.2, leading=1.3)

    def worked(self, x, y, w, h):
        title, question, solution = self.copy["worked"]
        self.frame(x, y, w, h, WHITE, NAVY)
        self.label(self.t("Worked example", "Ejemplo resuelto"), x + 14, y + 13)
        if w > 400:
            self.line(title, x + 156, y + 11, 11, BOLD, width=w - 170)
            self.para(question, x + 14, y + 34, 223, y + h - 10, 10.3)
            self.frame(x + 245, y + 31, w - 256, h - 41, ICE, None, 4)
            self.para(solution, x + 255, y + 38, w - 277, y + h - 15, 10.2)
        else:
            end = self.para(title, x + 14, y + 32, w - 28, y + 67, 12, BOLD, NAVY, 1.25)
            end = self.para(question, x + 14, end + 5, w - 28, y + 143, 10.1)
            self.rule(x + 14, end + 8, x + w - 14, GOLD, 1.5)
            self.para(solution, x + 14, end + 19, w - 28, y + h - 9, 10.2)

    def summary(self):
        t = self.t
        self.head(t("On one page", "En una página"), summary=True)
        self.focus(124)
        self.figure(203)
        self.frame(L, 357, 266, 258, LIGHT, None)
        self.label(t("Core concepts", "Conceptos clave"), L + 14, 370, "rules")
        y = 391
        for term, detail in self.copy["concepts"]:
            self.line(term, L + 14, y, 10.5, BOLD, BLUE, width=237)
            self.para(detail, L + 14, y + 16, 238, y + 70, 10, leading=1.32)
            y += 74
        self.worked(312, 357, 264, 258)
        self.frame(L, 626, 301, 102, PINK, None)
        self.label(t("A common error", "Un error frecuente"), L + 14, 639, "warn")
        self.para(self.copy["caution"], L + 14, 660, 272, 721, 10.3)
        self.frame(347, 626, 229, 102, WHITE, LINE)
        self.label(t("Check your decision", "Antes de decidir"), 361, 639, "check", BLUE)
        self.para(self.copy["rule"], 361, 659, 201, 705, 10, BOLD, leading=1.3)
        self.link(t("Test yourself online", "Practica en línea"), self.url + "practice/", 361, 708)

    def intro(self):
        t = self.t
        self.head(t("7 practice problems", "7 ejercicios"), start=True)
        self.frame(L, 125, D, 45, LIGHT, None)
        self.para(self.copy["method"], L + 12, 132, D - 24, 166, 10.3)
        self.figure(181)
        self.worked(L, 335, D, 147)
        self.problem(1, 504, 730)

    def problem(self, n, y, end):
        t = self.t
        if n == 7:
            title, question = self.analysis["topic"], self.analysis["question"]
            hint = t(
                "Show your reasoning. Which assumption matters most for the conclusion?",
                "Justifica tu respuesta. ¿Qué supuesto influye más en la conclusión?",
            )
        else:
            title, question, hint, _ = self.copy["problems"][n - 1]
        self.badge(f"{n:02}", L, y, GOLD, NAVY)
        self.line(title, L + 42, y, 12.4, BOLD, width=D - 117)
        self.link(t("Solution", "Solución"), self.key_page + int(n > 4), R, y + 3, right=True)
        top = self.para(question, L, y + 29, D, y + 104, 11.4, leading=1.45)
        if n == 7:
            for i, option in enumerate(self.analysis["options"]):
                self.line("ABC"[i], L + 4, top + 4, 10, BOLD, BLUE)
                top = self.para(option, L + 22, top + 3, D - 25, top + 33, 10.3) + 2
        lines = int((end - 34 - top) // 23)
        if lines < 3:
            raise ValueError(f"Insufficient writing space for {title}")
        for j in range(lines):
            self.rule(L, end - 34 - 23 * j, R)
        self.frame(L, end - 20, D, 24, LIGHT, None, 4)
        self.icon("idea", L + 9, end - 14, BLUE)
        self.line(t("Hint", "Pista"), L + 26, end - 14, 9, BOLD, BLUE)
        self.para(hint, L + 59, end - 14, D - 64, end, 9.5, leading=1.22, minimum=8.7)

    def practice(self, first):
        t = self.t
        names = {
            2: t("Analysis", "Análisis"),
            4: t("Application", "Aplicación"),
            6: t("Challenge", "Reto"),
        }
        self.head(names[first])
        self.problem(first, 139, 408)
        self.problem(first + 1, 443, 730)

    def keys(self, second):
        t = self.t
        self.head(t("Answer key", "Soluciones"))
        self.line(t("Reasoning and evidence", "Razonamiento y evidencia"), L, 128, 15, BOLD)
        self.line(
            t("Return to a problem by its page number", "Vuelve a un ejercicio por su página"),
            R,
            133,
            9,
            REG,
            GRAY,
            "right",
        )
        for j in range(3 if second else 4):
            n = 1 + j + 4 * second
            y = 164 + j * 128
            self.rule(L, y - 8, R)
            self.badge(f"{n:02}", L, y + 4, ICE, BLUE)
            title = self.analysis["topic"] if n == 7 else self.copy["problems"][n - 1][0]
            self.line(title, L + 42, y + 5, 11.6, BOLD, width=D - 92)
            num = self.start + n // 2
            self.link(f"p. {num}", num, R, y + 7, right=True)
            if n < 7:
                self.para(
                    self.copy["problems"][n - 1][-1], L + 42, y + 30, D - 52, y + 115, 11.2, leading=1.47
                )
        if not second:
            self.frame(L, 678, D, 53, CREAM, None)
            self.label(t("Review your reasoning", "Revisa tu razonamiento"), L + 13, 687, "idea", NAVY)
            self.para(self.copy["rule"], L + 13, 703, D - 26, 730, 9.8)
            return
        a = self.analysis
        i = self.correct
        self.frame(L, 452, D, 69, ICE, None)
        self.para("ABC"[i] + "   ·   " + a["options"][i], L + 14, 461, D - 28, 479, 11.1, BOLD, BLUE)
        self.para(a["feedback"][i], L + 14, 481, D - 28, 517, 10.3, leading=1.28)
        self.line(self.formula, L, 535, 12.4, BOLD, width=D)
        self.para(a["interpretation"].replace("μ", "m"), L, 560, D, 623, 10.9, leading=1.45)
        self.frame(L, 635, D, 96, LIGHT, None)
        self.label(t("Scope of the conclusion", "Alcance del resultado"), L + 14, 649, "warn")
        limit = a["limit"]
        if self.item["key"] == "3":
            limit = t(
                "The other 54 answers need individual review. The ratio 36/300 = 12% describes quotation errors among answers with quotes. The group of 90 answers has a different denominator.",
                "Hay que revisar las otras 54 respuestas. El cociente 36/300 = 12 % mide errores de cita entre las respuestas con citas. El grupo de 90 respuestas usa otro denominador.",
            )
        self.para(limit, L + 14, 670, D - 28, 724, 10.7)

    def contents(self, items):
        t = self.t
        self.badge(t("AI TRAINING   ·   WORKBOOK", "CAPACITACIÓN EN IA   ·   CUADERNO"), 149, 29)
        self.line(t("Practice workbook", "Cuaderno de prácticas"), L, 64, 23, BOLD)
        self.gradient(105)
        self.frame(L, 121, D, 88, CREAM, None)
        self.label(t("How to use this book", "Cómo usar el cuaderno"), L + 15, 133, "idea", NAVY)
        self.para(
            t(
                "Follow a page number to read, practice or check your work. For each problem, award one point for the conclusion and one for the reasoning. Add one point for identifying a limit in problem 7. Each lesson totals 15 points.",
                "Elige una página para leer, practicar o revisar. En cada ejercicio, asigna un punto por la conclusión y otro por el razonamiento. Suma un punto si identificas una limitación en el ejercicio 7. Cada lección vale 15 puntos.",
            ),
            L + 15,
            153,
            D - 30,
            202,
            10.8,
        )
        self.frame(L, 225, D, 31, NAVY, None, 0)
        self.line(t("Lesson", "Lección"), L + 10, 235, 9, BOLD, WHITE)
        centers = [370, 447, 531]
        for x, label in zip(
            centers,
            [t("Summary", "Resumen"), t("Practice", "Ejercicios"), t("Answers", "Respuestas")],
        ):
            self.line(label, x, 235, 9, BOLD, WHITE, "center")
        for i, item in enumerate(items):
            y = 256 + 36 * i
            if i % 2 == 0:
                self.frame(L, y, D, 36, LIGHT, None, 0)
            self.badge(item["key"], L + 9, y + 9, GOLD if not item["key"].isdigit() else ICE, NAVY)
            self.para(item["nav"], L + 47, y + 10, 233, y + 34, 10, BOLD, leading=1.15)
            for x, num in zip(centers, page_starts(i, len(items))):
                self.link(str(num), num, x - stringWidth(str(num), REG, 10) / 2, y + 11, 10)
        y = 256 + 36 * len(items)
        self.rule(L, y, R)
        self.label(t("Printing for a class", "Para imprimir en clase"), L, y + 21, "example")
        a, b, k = page_starts(0, len(items))
        self.para(
            t(
                f"Print pages {a}–{b-1} for the summaries and {b}–{k-1} for the exercises. Keep pages {k}–{self.total} separate until everyone has finished.",
                f"Imprime las páginas {a}–{b-1} para los resúmenes y las páginas {b}–{k-1} para los ejercicios. Aparta las páginas {k}–{self.total} hasta que termine el grupo.",
            ),
            L,
            y + 43,
            D,
            y + 87,
            10.6,
        )
        self.link(t("Open the course", "Abre el curso"), self.course, L, y + 94)
        self.link(
            t("Cuaderno en español", "Workbook in English"),
            BASE + ("" if self.es else "es/") + "workbook.pdf",
            R,
            y + 94,
            right=True,
        )


def page_starts(i, count):
    """One contents page, one summary, four exercise pages and two keys per lesson."""
    return (2 + i, 2 + count + 4 * i, 2 + 5 * count + 2 * i)


def write_section(canvas, section, item, es, total, key_page, start, summary_page=1):
    page = Page(canvas, es, item, total, key_page, start, summary_page)
    if section == 0:
        page.summary()
        canvas.showPage()
    elif section == 1:
        page.intro()
        canvas.showPage()
        for first in (2, 4, 6):
            Page(canvas, es, item, total, key_page, start, summary_page).practice(first)
            canvas.showPage()
    else:
        page.keys(False)
        canvas.showPage()
        Page(canvas, es, item, total, key_page, start, summary_page).keys(True)
        canvas.showPage()


def write_handouts(folder, item, es):
    """One-page summary and six-page practice packet with separate reasoning keys."""
    labels = ("Resumen", "Hoja de trabajo", "Respuestas") if es else ("Summary", "Worksheet", "Answers")
    for filename, sections in [("summary.pdf", [0]), ("worksheet.pdf", [1, 2])]:
        title = f"{item['label']} · {item['title']} · {labels[sections[0]]}"
        canvas = document(folder / filename, title, es)
        for section in sections:
            canvas.addOutlineEntry(labels[section], page_ref(canvas.getPageNumber()))
            write_section(canvas, section, item, es, 1 if section == 0 else 6, 5, 1)
        canvas.save()


def write_workbook(folder, items, es):
    """Preserve the writing pages together so instructors can withhold solutions."""
    title = "Cuaderno de prácticas" if es else "AI Training workbook"
    labels = ("Resúmenes", "Ejercicios", "Respuestas") if es else ("Summaries", "Practice", "Answers")
    canvas = document(folder / "workbook.pdf", "Kinvecta · " + title, es)
    total = 1 + 7 * len(items)
    canvas.addOutlineEntry("Índice" if es else "Contents", page_ref(1))
    Page(canvas, es, items[0], total).contents(items)
    canvas.showPage()
    for section, label in enumerate(labels):
        canvas.addOutlineEntry(label, page_ref(canvas.getPageNumber()))
        for i, item in enumerate(items):
            starts = page_starts(i, len(items))
            if canvas.getPageNumber() != starts[section]:
                raise ValueError("Workbook directory is out of date")
            canvas.addOutlineEntry(
                item["label"] + " · " + item["nav"], page_ref(starts[section]), level=1
            )
            write_section(canvas, section, item, es, total, starts[2], starts[1], starts[0])
    canvas.save()
