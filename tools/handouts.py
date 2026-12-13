"""Printable, deterministic course handouts. All lesson text comes from the site data."""

from itertools import product
from string import ascii_uppercase
from unicodedata import normalize

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import letter
from reportlab.lib.utils import simpleSplit
from reportlab.pdfgen.canvas import Canvas

W, H = letter
LEFT = 42
WIDTH = W - 2 * LEFT
NAVY, INK, BLUE, GRAY = map(HexColor, ("#0A1A2F", "#1B344F", "#15578C", "#455A70"))
GOLD, LIGHT, LINE, WHITE = map(HexColor, ("#FFC400", "#EEF4F9", "#A0B2C3", "#FFFFFF"))
REG, BOLD = "Helvetica", "Helvetica-Bold"


def worked_pair(case):
    """Change one input and show opposite outcomes in both web and print."""
    return next(
        (i, i ^ bit)
        for i, bit in product(range(4), (1, 2))
        if case["results"][i][0] == 0 and case["results"][i ^ bit][0] == 1
    )


class Page:
    """Layout is measured from the top left in printer points."""

    def __init__(self, canvas, item, es, label, count):
        self.c = canvas
        self.case = item["case"]
        self.es = es
        self.t = lambda en, mx: mx if es else en
        self.y = 35
        self.text("Kinvecta", size=18, font=BOLD)
        self.text(self.t("AI Training", "Capacitación en IA"), x=135, y=40, size=12)
        self.text(label, y=40, size=11, font=BOLD, right=True)
        self.box(LEFT, 63, WIDTH, 2.5, GOLD)
        self.text(
            item["label"] + "   /   " + item["short"],
            y=79,
            size=10.5,
            color=BLUE,
            font=BOLD,
        )
        self.y = 98
        self.paragraph(self.case["title"], 23, BOLD, NAVY, gap=11)

        self.box(LEFT, 713, WIDTH, 0.65, LINE)
        ref = item["ref"]
        self.link(
            self.t("Background reading", "Lectura de referencia")
            + "   /   "
            + ref["source"],
            ref["url"],
            724,
        )
        url = f"kinvecta.github.io/ai-training/{'es/' if es else ''}sessions/{item['key'].lower()}/"
        self.link(url, "https://" + url, 741)
        self.text("© Kinvecta   ·   CC BY 4.0", y=724, size=9, color=GRAY, right=True)
        self.text(count, y=741, size=9, color=GRAY, right=True)

    def box(self, x, y, width, height, color):
        self.c.setFillColor(color)
        self.c.rect(x, H - y - height, width, height, fill=1, stroke=0)

    def text(self, value, x=LEFT, y=None, size=11, font=REG, color=NAVY, right=False):
        value = normalize("NFC", value)
        value.encode("cp1252")  # Reject characters unsupported by the built-in fonts.
        if right:
            x = W - LEFT - self.c.stringWidth(value, font, size)
        if x + self.c.stringWidth(value, font, size) > W - LEFT + 0.1:
            raise ValueError(f"Handout line too wide: {value}")
        self.c.setFillColor(color)
        self.c.setFont(font, size)
        self.c.drawString(x, H - (self.y if y is None else y) - size, value)

    def link(self, label, url, y):
        width = self.c.stringWidth(label, REG, 9.5)
        if width > WIDTH - 150:
            raise ValueError(f"Handout link too wide: {label}")
        self.text(label, y=y, size=9.5, color=BLUE)
        self.box(LEFT, y + 11, width, 0.45, BLUE)
        self.c.linkURL(url, (LEFT, H - y - 13, LEFT + width, H - y + 1), relative=0)

    def paragraph(self, value, size=11.5, font=REG, color=INK, gap=10, indent=0):
        for line in simpleSplit(value, font, size, WIDTH - indent):
            self.text(line, LEFT + indent, size=size, font=font, color=color)
            self.y += size * 1.32
        self.y += gap

    def heading(self, label):
        self.paragraph(label, 14, BOLD, NAVY, gap=6)

    def lines(self, count):
        for _ in range(count):
            self.y += 18
            self.box(LEFT, self.y, WIDTH, 0.6, LINE)
        self.y += 12

    def finish(self):
        if self.y > 709:
            raise ValueError(
                f"Handout overflows at {self.y:.1f} pt: {self.case['title']}"
            )
        self.c.showPage()

    def diagram(self):
        """Follow three steps from the same case as the online simulation."""
        for i, label in enumerate(self.case["steps"]):
            x = LEFT + 185 * i
            self.box(x, self.y, 158, 48, NAVY if i == 2 else LIGHT)
            self.c.setFillColor(GOLD)
            self.c.circle(x + 20, H - self.y - 24, 11, fill=1, stroke=0)
            self.text(str(i + 1), x + 16.6, self.y + 17, 11.5, BOLD)
            lines = simpleSplit(label, BOLD, 11, 112)
            if len(lines) > 2:
                raise ValueError(f"Too many lines in diagram: {label}")
            for j, line in enumerate(lines):
                top = self.y + 25 - 7 * len(lines) + 14 * j
                self.text(line, x + 38, top, 11, BOLD, WHITE if i == 2 else NAVY)
            if i < 2:
                tx, ty = x + 179, H - self.y - 24
                self.c.setStrokeColor(BLUE)
                self.c.setLineWidth(1.4)
                self.c.lines(
                    [
                        (tx - 15, ty, tx, ty),
                        (tx - 5, ty + 5, tx, ty),
                        (tx - 5, ty - 5, tx, ty),
                    ]
                )
        self.y += 70

    def table(self, indices, mode):
        """Show the same combinations as solved examples, blanks or an answer key."""
        a, b = self.case["controls"]
        key = mode == "key"
        widths = (120, 132, 276) if key else (169, 179, 180)
        heads = (
            a[0],
            b[0],
            self.t("Result and reasoning", "Resultado y explicación")
            if key
            else self.t("Your prediction", "Tu predicción")
            if mode == "blank"
            else self.t("Result", "Resultado"),
        )
        self.row(heads, widths, 10, 29, header=True)
        for row, idx in enumerate(indices):
            outcome, reason = self.case["results"][idx]
            result = self.case["labels"][outcome]
            if key:
                result += "  ·  " + reason
            elif mode == "blank":
                result = ""
            self.row(
                (a[1 + idx // 2], b[1 + idx % 2], result),
                widths,
                10.5 if key else 11,
                32 if mode != "worked" else 35,
                shade=row % 2 == 0,
                emphasize=mode == "worked",
            )
        self.y += 12

    def row(
        self, cells, widths, size, minimum, header=False, shade=False, emphasize=False
    ):
        styles = [BOLD if header else REG] * 2 + [BOLD if header or emphasize else REG]
        wrapped = [
            simpleSplit(text, font, size, width - 20)
            for text, width, font in zip(cells, widths, styles)
        ]
        step = size * 1.22
        height = max(minimum, max(map(len, wrapped)) * step + 11)
        if header or shade:
            self.box(LEFT, self.y, WIDTH, height, NAVY if header else LIGHT)
        x = LEFT
        for lines, width, font in zip(wrapped, widths, styles):
            top = self.y + (height - len(lines) * step) / 2
            for line in lines:
                self.text(line, x + 10, top, size, font, WHITE if header else INK)
                top += step
            x += width
        self.y += height
        self.box(LEFT, self.y, WIDTH, 0.55, LINE)

    def summary(self):
        c, t = self.case, self.t
        self.paragraph(c["plain"], 12.5, gap=20)
        self.diagram()
        self.heading(
            t(
                "Worked example with fictional data",
                "Ejemplo resuelto con datos ficticios",
            )
        )
        self.paragraph(c["scenario"], 12.5, gap=15)
        self.paragraph(c["question"], 12, BOLD, NAVY, gap=13)
        first, second = worked_pair(c)
        self.table([first, second], "worked")
        self.y += 6
        for row, i in enumerate((first, second), 1):
            self.text(t("Row ", "Fila ") + str(row), size=11.5, font=BOLD, color=BLUE)
            self.paragraph(c["results"][i][1], 12, indent=49)
        self.y += 17
        anchor = self.y
        self.paragraph(t("What to remember", "Qué recordar"), 13, BOLD, NAVY, 6, 15)
        self.paragraph(c["lesson"], 12.5, indent=15)
        self.box(LEFT, anchor, 3, self.y - anchor - 7, GOLD)
        self.finish()

    def worksheet(self, quiz):
        c, t, es = self.case, self.t, self.es
        self.heading(
            t(
                "1   Predict each result in this fictional case",
                "1   Predice cada resultado en este caso ficticio",
            )
        )
        self.paragraph(c["scenario"], 11, gap=7)
        self.paragraph(c["question"], 11, BOLD, gap=5)
        self.paragraph(
            t("Write one label in each row", "Escribe una opción en cada fila")
            + "    /    "
            + "    ·    ".join(c["labels"]),
            10.5,
            color=BLUE,
            gap=9,
        )
        self.table(range(4), "blank")
        self.heading(t("2   Apply the idea", "2   Aplica lo aprendido"))
        self.paragraph(c["task"], 11, gap=0)
        self.lines(3)
        self.heading(
            t(
                "3   Choose an answer and explain why",
                "3   Elige una respuesta y explica por qué",
            )
        )
        self.paragraph(quiz[1][es], 11, gap=7)
        for letter_code, option in zip(ascii_uppercase, quiz[2:]):
            self.text(letter_code, size=11, font=BOLD, color=BLUE)
            self.paragraph(option[es], 11, indent=20, gap=3)
        self.lines(2)
        self.finish()

    def answers(self, quiz):
        c, t, es = self.case, self.t, self.es
        self.heading(t("1   Check your predictions", "1   Comprueba tus predicciones"))
        self.paragraph(c["question"], 11)
        self.table(range(4), "key")
        self.paragraph(c["lesson"], 11, gap=17)
        self.heading(t("2   Sample response", "2   Ejemplo de respuesta"))
        self.paragraph(c["task"], 11, BOLD, gap=5)
        self.paragraph(c["answer"], 11.5, gap=17)
        self.heading(t("3   Review the choices", "3   Revisa las opciones"))
        self.paragraph(quiz[1][es], 11, BOLD, gap=10)
        options = list(zip(ascii_uppercase, quiz[2:]))
        for letter_code, option in sorted(
            options, key=lambda pair: len(pair[1]), reverse=True
        ):
            correct = len(option) == 5 and option[4]
            title = (
                letter_code
                + "   "
                + (t("Correct", "Correcta") if correct else t("Reconsider", "Revisa"))
            )
            self.text(title, size=10.5, font=BOLD, color=BLUE if correct else GRAY)
            self.paragraph(option[2 + es], 11, gap=8, indent=93)
        self.finish()


def write_handouts(folder, item, es):
    """Write one summary and a two-page worksheet alongside the lesson."""
    summary, worksheet, key = (
        ("Resumen", "Hoja de trabajo", "Respuestas")
        if es
        else ("Summary", "Worksheet", "Answer key")
    )
    for filename, label in (("summary.pdf", summary), ("worksheet.pdf", worksheet)):
        canvas = Canvas(
            str(folder / filename),
            pagesize=letter,
            invariant=1,
            pageCompression=1,
            lang="es-MX" if es else "en",
        )
        canvas.setTitle(f"{item['label']} · {item['case']['title']} · {label}")
        canvas.setAuthor("Mark D. Espinoza / Kinvecta")
        canvas.setSubject(item["title"])
        if label == summary:
            Page(canvas, item, es, summary, "1 / 1").summary()
        else:
            Page(canvas, item, es, worksheet, "1 / 2").worksheet(item["quiz"])
            Page(canvas, item, es, key, "2 / 2").answers(item["quiz"])
        canvas.save()


def write_workbook(folder, items, es):
    """Collect the printable set with answer keys at the back for classroom use."""
    canvas = Canvas(
        str(folder / "workbook.pdf"),
        pagesize=letter,
        invariant=1,
        pageCompression=1,
        lang="es-MX" if es else "en",
    )
    canvas.setTitle(
        "Kinvecta · " + ("Cuaderno de prácticas" if es else "AI Training workbook")
    )
    canvas.setAuthor("Mark D. Espinoza / Kinvecta")
    labels = (
        ("Resúmenes", "Ejercicios", "Respuestas")
        if es
        else ("Summaries", "Worksheets", "Answer keys")
    )
    for section, label in enumerate(labels):
        for i, item in enumerate(items):
            marker = f"part-{section}-{i}"
            canvas.bookmarkPage(marker)
            if not i:
                canvas.addOutlineEntry(label, marker, level=0)
            canvas.addOutlineEntry(
                item["label"] + " · " + item["case"]["title"], marker, level=1
            )
            page = Page(
                canvas,
                item,
                es,
                label,
                f"{section * len(items) + i + 1} / {3 * len(items)}",
            )
            if section == 0:
                page.summary()
            elif section == 1:
                page.worksheet(item["quiz"])
            else:
                page.answers(item["quiz"])
    canvas.save()
