"""Illustrated lesson sheets and a classroom workbook with solutions at the back."""

import json
from itertools import product
from pathlib import Path
from string import ascii_uppercase
from unicodedata import normalize

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import letter
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase.pdfmetrics import registerFont, stringWidth, getFont
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

from print_figure import draw_case, draw_path

ASSETS = Path(__file__).parent / "print-assets"
TEXT = json.loads((ASSETS.parent / "site/handouts.json").read_text(encoding="utf-8"))
HINTS = json.loads((ASSETS / "hints.json").read_text(encoding="utf-8"))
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
    canvas.setAuthor("Mark D. Espinoza / Kinvecta")
    canvas.setTitle(title)
    canvas.setSubject("Capacitación en IA" if es else "AI Training")
    return canvas


def page_ref(number):
    return f"page-{number}"


class Page:
    """All layout measurements are points from the upper left of US Letter paper."""

    def __init__(self, canvas, es, item, total, key_page=5, start=1, summary_page=1):
        self.c = canvas
        self.es = es
        self.t = lambda en, mx: mx if es else en
        self.item = item
        self.case = item["case"]
        self.copy = TEXT[item["key"]][("en", "es-MX")[es]]
        self.hints = HINTS[item["key"]][("en", "es-MX")[es]]
        self.quiz = item["quiz"]
        self.key_page = key_page
        self.total = total
        self.start = start
        self.summary_page = summary_page
        self.book = total > 6
        self.no = canvas.getPageNumber()
        self.course = BASE + ("es/" if es else "")
        self.url = self.course + "sessions/" + item["key"].lower() + "/"
        self.c.bookmarkPage(page_ref(self.no))
        self.c.setLineCap(1)
        self.c.setLineJoin(1)
        self.c.drawImage(
            str(ASSETS / "logo.png"), L - 2, H - 49, width=98, height=22.5, mask="auto"
        )
        self.rule(L, 743, R, LINE)
        self.line(
            self.t("Page", "Página") + f" {self.no} / {total}", R, 754, 8.4, BOLD, align="right"
        )
        self.link(self.t("AI Training", "Capacitación en IA"), self.course, L, 751, 8.5)
        self.line("Kinvecta LLC   ·   CC BY 4.0", L, 765, 7.6, REG, GRAY)
        if self.book and self.no > 1:
            self.link(self.t("Contents", "Índice"), 1, R, 767, 7.7, right=True)
        if not self.book or self.no > 1:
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
            self.item["title"],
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
                t("Answers", "Respuestas")
                if self.no < self.key_page
                else t("Practice", "Ejercicios")
            )
            self.link(f"{label}   ·   p. {link}", link, R, 92, right=True)
        self.gradient(111)

    def idea(self):
        self.frame(L, 123, D, 76, CREAM, None)
        self.frame(L, 123, 4, 76, GOLD, None, 0)
        self.label(self.t("The big idea", "Idea central"), 51, 132, "idea", NAVY)
        self.para(self.copy["idea"], 51, 148, 508, 192, 11, color=NAVY, leading=1.31)

    def steps(self):
        for i, (title, explanation) in enumerate(self.copy["steps"]):
            x = L + i * 181
            c = self.c
            c.saveState()
            c.translate(x, H - 211)
            c.scale(1, -1)
            c.setFillColor(CREAM if i == 2 else ICE)
            draw_path(c, "M0 0H167L178 38L167 76H0L11 38Z", False, True)
            c.restoreState()
            self.line(self.t("STEP ", "PASO ") + str(i + 1), x + 19, 220, 8.2, BOLD, BLUE)
            self.para(title, x + 19, 234, 146, 249, 10.5, BOLD, NAVY, 1.15)
            self.para(explanation, x + 19, 250, 145, 282, 9.5, REG, INK, 1.23, 8.5)

    def result(self, i):
        a, b = self.case["controls"]
        answer, why = self.case["results"][i]
        return a[1 + i // 2], b[1 + i % 2], self.case["labels"][answer], why

    def summary(self):
        c, t, d = self.case, self.t, self.copy
        self.head(t("On one page", "En una página"), summary=True)
        self.idea()
        self.steps()
        first, second = worked_pair(c)
        self.frame(L, 299, 262, 291, WHITE, NAVY)
        self.label(t("Three checks", "Tres puntos clave"), 49, 312, "rules")
        y = 332
        for msg in d["rules"]:
            self.frame(49, y + 4, 5, 5, GOLD, None, 1)
            y = self.para(msg, 62, y, 224, 451, 9.9, leading=1.27) + 6
        self.line(t("First run", "Primera prueba"), 49, 450, 8.4, BOLD, GRAY)
        draw_case(self.c, self.item, self.es, first, 49, H - 465, 236, BOLD)
        self.frame(309, 299, 267, 291)
        self.label(t("Worked example", "Ejemplo resuelto"), 322, 312, "example")
        y = self.para(c["scenario"], 322, 332, 241, 415, 9.8, leading=1.26)
        y = self.para(c["question"], 322, y + 7, 241, 440, 9.8, BOLD, NAVY, 1.25) + 9
        a, b = c["controls"]
        formula = a[0] + "  +  " + b[0] + "  →  " + t("Outcome", "Resultado")
        y = self.para(formula, 322, y, 241, 466, 8.85, BOLD, GRAY, 1.16, 8.5) + 4
        for j, i in enumerate((first, second)):
            a, b, label, why = self.result(i)
            self.rule(322, y, 563)
            y = (
                self.para(
                    f"{j + 1}.  {a}  +  {b}  →  {label}",
                    322,
                    y + 6,
                    241,
                    579,
                    9.35,
                    BOLD,
                    BLUE,
                    1.22,
                )
                + 3
            )
            y = self.para(why, 322, y, 241, 583, 9.55, leading=1.24) + 7
        self.frame(L, 602, 188, 127, PINK, None)
        self.label(t("Avoid this mistake", "Evita este error"), 48, 614, "warn")
        self.para(d["mistake"], 48, 636, 164, 721, 9.85)
        self.frame(234, 602, 137, 127)
        self.label(t("Key terms", "Términos clave"), 244, 614, "tag")
        y = 636
        for term in d["terms"]:
            self.frame(244, y + 4, 4, 4, BLUE, None, 2)
            y = self.para(term, 254, y, 109, 723, 9.2, BOLD, INK, 1.22, 8.3) + 6
        self.frame(381, 602, 195, 127, ICE, None)
        self.label(t("Use it at work", "En tu trabajo"), 393, 614, "arrow", BLUE)
        self.para(c["lesson"], 393, 636, 171, 721, 9.8)

    def space(self, top, bottom):
        """Allocate handwriting lines without splitting the prompt from its response."""
        count = int((bottom - top) / 21)
        if count < 2:
            raise ValueError("Insufficient handwriting space")
        for i in range(count):
            self.rule(L + 15, bottom - 21 * i, R - 15)

    def hint(self, value, y):
        self.frame(L + 13, y, D - 26, 39, CREAM, None)
        self.icon("idea", L + 23, y + 12, NAVY, 13)
        self.line(self.t("Hint", "Pista"), L + 42, y + 14, 9.3, BOLD)
        self.para(
            value,
            L + 77,
            y + (14 if stringWidth(value, REG, 9.5) <= D - 104 else 7),
            D - 104,
            y + 34,
            9.5,
            leading=1.28,
        )

    def grid(self, top, answers=False):
        a, b = self.case["controls"]
        sample = worked_pair(self.case)[0]
        order = [sample] + [i for i in range(4) if i != sample]
        cols = [L, L + 26, L + 169, L + 297]
        widths = [26, 143, 128, 243]
        t = self.t
        for n, i in enumerate([-1] + order):
            y = top + (0 if not n else 32 + (n - 1) * (61 if answers else 35))
            row_h = 32 if not n else (61 if answers else 35)
            self.frame(
                L,
                y,
                D,
                row_h,
                NAVY if not n else ICE if n == 1 else LIGHT if n % 2 else WHITE,
                None,
                0,
            )
            if not n:
                row = [
                    "",
                    a[0],
                    b[0],
                    (
                        t("Outcome and reason", "Resultado y motivo")
                        if answers
                        else t("Write the outcome", "Escribe el resultado")
                    ),
                ]
            else:
                u, v, label, why = self.result(i)
                row = [
                    str(n - 1),
                    u,
                    v,
                    (label + "   ·   " + why) if answers else label if n == 1 else "",
                ]
            for col, (x, w, text) in enumerate(zip(cols, widths, row)):
                font = BOLD if not n or not col or n == 1 and not answers else REG
                color = WHITE if not n else BLUE if not col or n == 1 and not answers else INK
                size = 9.2 if not n else 9.6 if answers else 9.8
                leading = 1.23
                lines = simpleSplit(text, font, size, w - 15)
                offset = max(3, (row_h - size * leading * len(lines)) / 2)
                self.para(
                    text, x + 8, y + offset, w - 15, y + row_h - 2, size, font, color, leading, 8.7
                )
            self.rule(L, y + row_h, R)
        return y + row_h

    def intro(self):
        t, c = self.t, self.case
        self.head(t("Practice", "Práctica"), start=True)
        x = self.badge(t("5 core problems", "5 ejercicios básicos"), L, 125, ICE, NAVY)
        x = self.badge(t("2 challenges", "2 retos"), x + 7, 125, CREAM, NAVY)
        self.badge(t("15 points", "15 puntos"), x + 7, 125)
        self.line(
            t("Name a reason for every answer.", "Justifica cada respuesta."),
            R,
            128,
            9.2,
            REG,
            GRAY,
            "right",
        )
        self.para(
            t(
                "Work on paper. Read the solved case first. Try each problem before checking its hint. Compare your reasoning with the key at the back, then note one thing you learned.",
                "Trabaja en papel. Lee el ejemplo resuelto y prueba cada ejercicio antes de consultar la pista. Compara tu razonamiento con la guía de respuestas al final y anota algo que aprendiste.",
            ),
            L,
            155,
            D,
            199,
            10.5,
        )
        self.frame(L, 204, D, 196, ICE, None)
        self.label(
            t("Problem 0   ·   Worked example", "Ejercicio 0   ·   Ejemplo resuelto"),
            L + 14,
            217,
            "example",
        )
        self.line(t("Fictional case", "Caso ficticio"), R - 14, 217, 8.7, REG, GRAY, "right")
        first = worked_pair(c)[0]
        draw_case(self.c, self.item, self.es, first, L + 14, H - 244, 209, BOLD)
        self.para(c["question"], L + 14, 355, 209, 396, 9.55, BOLD, NAVY, 1.21)
        a, b, label, why = self.result(first)
        y = self.para(c["scenario"], L + 238, 238, 288, 306, 9.85, leading=1.28)
        y = self.para(f"{a}  +  {b}  →  {label}", L + 238, y + 6, 288, 337, 9.8, BOLD, BLUE, 1.23)
        self.para(why, L + 238, y + 5, 288, 395, 9.9, leading=1.25)
        self.label(
            t(
                "Problem 1   ·   Predict three outcomes",
                "Ejercicio 1   ·   Predice tres resultados",
            ),
            L,
            416,
            "pen",
        )
        self.line(t("3 points", "3 puntos"), R, 416, 9, BOLD, BLUE, "right")
        labels = "  /  ".join(c["labels"])
        self.para(
            t(
                f"Use the same case. Row 0 is solved. For rows 1–3, choose one label per row ({labels}).",
                f"Usa el mismo caso. La fila 0 está resuelta. Elige una opción por fila de la 1 a la 3 ({labels}).",
            ),
            L,
            435,
            D,
            467,
            10.3,
        )
        y = self.grid(475)
        self.para(
            t(
                "Hint   ·   Compare each row to row 0. Which change affects the result? Explain one below.",
                "Pista   ·   Compara cada fila con la 0. ¿Qué cambio afecta el resultado? Explica uno abajo.",
            ),
            L,
            y + 10,
            D,
            686,
            9.7,
            BOLD,
            BLUE,
        )
        self.space(684, 731)

    def problem(self, index, y, bottom):
        t = self.t
        titles = [
            t("Choose and explain", "Elige y explica"),
            t("Apply the rule", "Aplica la regla"),
            t("Try another case", "Prueba otro caso"),
            t("Show your reasoning", "Explica tu razonamiento"),
            t("Challenge 1", "Reto 1"),
            t("Challenge 2", "Reto 2"),
        ]
        self.frame(L, y, D, bottom - y, WHITE, NAVY if index >= 6 else LINE)
        self.badge(
            f"{index:02}",
            L + 14,
            y + 13,
            GOLD if index >= 6 else NAVY,
            NAVY if index >= 6 else WHITE,
        )
        self.line(titles[index - 2], L + 59, y + 14, 11.7, BOLD)
        self.line(t("2 points", "2 puntos"), R - 15, y + 16, 9, BOLD, BLUE, "right")
        if index == 2:
            question = self.quiz[1][self.es]
            hint = self.hints["choice"]
        elif index == 3:
            question = self.case["task"]
            hint = self.hints["application"]
        else:
            question, hint, _ = self.copy["practice"][index - 4]
        y = self.para(question, L + 15, y + 44, D - 30, y + 119, 11.4, color=NAVY, leading=1.4) + 9
        if index == 2:
            for letter, option in zip(ascii_uppercase, self.quiz[2:]):
                self.line(letter, L + 15, y, 10.4, BOLD, BLUE)
                y = self.para(option[self.es], L + 34, y, D - 50, y + 31, 10.5, leading=1.26) + 4
        self.space(y, bottom - 70)
        self.hint(hint, bottom - 52)

    def practice(self, first):
        t = self.t
        challenge = first == 6
        self.head(t("Challenge", "Reto") if challenge else t("Core practice", "Práctica básica"))
        tips = {
            2: t(
                "Circle one option and explain your choice. Then apply the lesson to a new situation.",
                "Encierra una opción y explica por qué la elegiste. Después aplica la lección a otra situación.",
            ),
            4: t(
                "Write your answer and the evidence behind it. State any assumptions you make.",
                "Escribe tu respuesta y la evidencia que la sustenta. Indica qué supuestos hiciste.",
            ),
            6: t(
                "Explain how you reached each answer. What would you check before acting on it?",
                "Explica cómo llegaste a cada respuesta. ¿Qué verificarías antes de actuar?",
            ),
        }
        self.para(tips[first], L, 126, D, 153, 10.5, BOLD, BLUE, 1.23)
        middle = 455 if first == 2 else 434
        self.problem(first, 158, middle)
        self.problem(first + 1, middle + 14, 730)

    def keys(self, second):
        t = self.t
        self.head(t("Answer key", "Respuestas"))
        if not second:
            self.label(
                t("1   ·   Check the predictions", "1   ·   Revisa las predicciones"),
                L,
                126,
                "check",
            )
            self.line(
                t("1 point per row, 1–3", "1 punto por fila de la 1 a la 3"),
                R,
                126,
                9,
                BOLD,
                BLUE,
                "right",
            )
            self.para(self.case["question"], L, 145, D, 169, 10.4, BOLD)
            y = self.grid(171, True) + 19
            self.label(
                t("2   ·   Compare the options", "2   ·   Compara las opciones"), L, y, "rules"
            )
            self.line(
                t("1 for the choice, 1 for the reason", "1 por elegir y 1 por justificar"),
                R,
                y,
                9,
                BOLD,
                BLUE,
                "right",
            )
            y = self.para(self.quiz[1][self.es], L, y + 20, D, y + 50, 9.7, BOLD, NAVY, 1.24) + 8
            for letter, option in zip(ascii_uppercase, self.quiz[2:]):
                ok = bool(len(option) > 4 and option[4])
                self.badge(
                    letter + "   " + (t("Correct", "Correcta") if ok else t("Review", "Revisa")),
                    L,
                    y,
                    CREAM if ok else LIGHT,
                    NAVY,
                )
                y = (
                    max(
                        y + 19,
                        self.para(
                            option[2 + self.es], L + 85, y + 1, D - 85, 623, 10.1, leading=1.26
                        ),
                    )
                    + 7
                )
            self.frame(L, 628, D, 101, ICE, None)
            self.label(
                t("3   ·   A possible answer", "3   ·   Una respuesta posible"), L + 14, 642, "pen"
            )
            self.line(
                t("1 for the answer, 1 for the reason", "1 por responder y 1 por justificar"),
                R - 14,
                642,
                9,
                BOLD,
                BLUE,
                "right",
            )
            y = self.para(self.case["task"], L + 14, 659, D - 28, 687, 9.4, BOLD, NAVY, 1.21) + 4
            self.para(self.case["answer"], L + 14, y, D - 28, 724, 10.2, leading=1.22)
        else:
            self.para(
                t(
                    "For each answer, give 1 point for the conclusion and 1 for a sound explanation. Other wording can earn full credit.",
                    "En cada respuesta, suma 1 punto por la conclusión y 1 por una explicación válida. Puedes obtener ambos puntos aunque uses otras palabras.",
                ),
                L,
                126,
                D,
                166,
                10.5,
            )
            for j, (question, _, answer) in enumerate(self.copy["practice"]):
                y = 175 + j * 114
                self.rule(L, y, R)
                self.badge(
                    f"0{4+j}", L, y + 13, GOLD if j >= 2 else NAVY, NAVY if j >= 2 else WHITE
                )
                top = (
                    self.para(question, L + 46, y + 12, D - 46, y + 54, 9.45, BOLD, NAVY, 1.26) + 6
                )
                self.para(answer, L + 46, top, D - 46, y + 111, 10.3, leading=1.29)
            self.frame(L, 636, D, 93, CREAM, None)
            self.label(t("Self-check", "Autoevaluación"), L + 14, 647, "check", NAVY)
            self.line(
                t(
                    "Core   ____ / 11      Challenges   ____ / 4      Total   ____ / 15",
                    "Básicos   ____ / 11      Retos   ____ / 4      Total   ____ / 15",
                ),
                R - 14,
                647,
                9.2,
                BOLD,
                align="right",
            )
            self.line(
                t(
                    "Which check will you use on your next task?",
                    "¿Qué vas a verificar en tu próxima tarea?",
                ),
                L + 14,
                668,
                10.5,
            )
            self.space(680, 715 + 7)

    def contents(self, items):
        t = self.t
        self.badge(t("AI TRAINING   ·   WORKBOOK", "CAPACITACIÓN EN IA   ·   CUADERNO"), 149, 29)
        self.line(t("Practice workbook", "Cuaderno de prácticas"), L, 64, 23, BOLD)
        self.gradient(105)
        self.frame(L, 121, D, 88, CREAM, None)
        self.label(t("How to use this book", "Cómo usar el cuaderno"), L + 15, 133, "idea", NAVY)
        self.para(
            t(
                "Choose a lesson and follow a page number below. Read the summary and worked example. Solve five core problems, try two challenges, then turn to the answer key. Each lesson is worth 15 points.",
                "Elige una lección y sigue el número de página. Lee el resumen y el ejemplo resuelto. Resuelve cinco ejercicios básicos, intenta dos retos y revisa las respuestas al final. Cada lección vale 15 puntos.",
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
    labels = (
        ("Resumen", "Hoja de trabajo", "Respuestas") if es else ("Summary", "Worksheet", "Answers")
    )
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
    labels = (
        ("Resúmenes", "Ejercicios", "Respuestas") if es else ("Summaries", "Practice", "Answers")
    )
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
