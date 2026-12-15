"""Build the teaching guide and one-page checklist from the same sources as the course."""

import re
from handouts import (
    BASE,
    L,
    R,
    D,
    BOLD,
    REG,
    BLUE,
    GRAY,
    NAVY,
    ICE,
    LIGHT,
    WHITE,
    GOLD,
    CREAM,
    Page,
    document,
    load_print,
    page_ref,
)


def index_header(p, quick):
    t = p.t
    p.badge(t("AI TRAINING", "CAPACITACIÓN EN IA"), 149, 29)
    name = "quick-reference.pdf" if quick else "master-guide.pdf"
    p.link(t("Español", "English"), BASE + ("" if p.es else "es/") + name, R, 32, right=True)
    title = (
        t("Ten checks for using AI at work", "Diez controles para usar IA en el trabajo")
        if quick
        else t("Teaching guide", "Guía maestra")
    )
    p.line(title, L, 58, 21, BOLD)
    x = p.link(t("Course", "Curso"), p.course, L, 94)
    x = p.link(t("Workbook", "Cuaderno de prácticas"), p.course + "workbook.pdf", x + 22, 94)
    if quick:
        p.link(t("Teaching guide", "Guía maestra"), p.course + "master-guide.pdf", x + 22, 94)
    else:
        p.link(t("Quick reference", "Guía rápida"), p.course + "quick-reference.pdf", x + 22, 94)
    p.gradient(113)


def quick_reference(folder, items, es):
    title = "Guía rápida" if es else "Quick reference"
    c = document(folder / "quick-reference.pdf", "Kinvecta · " + title, es)
    p = Page(c, es, items[0], 1, book=False)
    c.addOutlineEntry(title, page_ref(1))
    index_header(p, True)
    t = p.t
    p.para(
        t(
            "Follow a topic to open the lesson. Before acting, record the evidence behind your decision.",
            "Abre la lección desde cada tema. Antes de actuar, anota la evidencia que respalda tu decisión.",
        ),
        L,
        130,
        D,
        150,
        10.5,
    )
    for i, item in enumerate(items):
        top = 160 + 55 * i
        data = load_print(item["key"], es)
        if i % 2 == 0:
            p.frame(L, top, D, 55, LIGHT, None, 0)
        p.badge(item["key"], L + 9, top + 18, GOLD if i >= 8 else ICE, NAVY)
        p.para(item["nav"], L + 49, top + 13, 128, top + 43, 10.4, BOLD, BLUE)
        p.target(p.course + "sessions/" + item["key"].lower() + "/", L, top, 180, 55)
        p.para(data["rule"], L + 187, top + 11, D - 199, top + 46, 10.6, leading=1.4)
    p.rule(L, 710, R)
    c.showPage()
    c.save()


def directory(p, items):
    index_header(p, False)
    t = p.t
    p.frame(L, 128, D, 78, CREAM, None)
    p.label(t("Plan a session", "Prepara una sesión"), L + 12, 140, "idea", NAVY)
    p.para(
        t(
            "Choose a lesson below. Show its diagram and ask learners to predict a result. Play the relevant chapter, let pairs defend their decisions on paper, then use the six review questions to surface disagreements.",
            "Elige una lección. Muestra el diagrama y pide al grupo que anticipe un resultado. Reproduce el capítulo, pide a cada pareja que justifique su decisión por escrito y usa las seis preguntas para identificar desacuerdos.",
        ),
        L + 12,
        158,
        D - 24,
        202,
        10.4,
    )
    p.frame(L, 222, D, 29, NAVY, None, 0)
    for x, name in zip(
        [48, 334, 405, 491],
        t(["Lesson", "Video", "Chapters", "Review"], ["Lección", "Video", "Capítulos", "Repaso"]),
    ):
        p.line(name, x, 231, 9.5, BOLD, WHITE)
    for i, item in enumerate(items):
        y = 251 + 34 * i
        if i % 2 == 0:
            p.frame(L, y, D, 34, LIGHT, None, 0)
        p.badge(item["key"], L + 9, y + 8, GOLD if i >= 8 else ICE, NAVY)
        p.line(item["nav"], L + 49, y + 10, 10.3, BOLD, width=242)
        p.link(item["duration"], "https://youtu.be/" + item["video"], 334, y + 11, 9.8)
        for offset in range(2):
            num = 2 + i * 2 + offset
            p.link(f"p. {num}", num, 405 + 86 * offset, y + 11, 9.8)
    p.rule(L, 591, R)
    p.label(t("Suggested timing in minutes", "Distribución sugerida en minutos"), L, 612, "steps")
    groups = t(
        ["Format", "Teach", "Practice", "Review"], ["Modalidad", "Explicación", "Práctica", "Repaso"]
    )
    for n, (field, times) in enumerate(
        zip(
            groups,
            [
                t(
                    ("90 min   /   sessions 1–8", "120 min   /   deep dives"),
                    ("90 min   /   sesiones 1 a 8", "120 min   /   inmersiones"),
                ),
                ("20", "30"),
                ("50", "65"),
                ("20", "25"),
            ],
        )
    ):
        x = [L, 255, 370, 480][n]
        p.line(field, x, 636, 9.5, BOLD, BLUE)
        for i, value in enumerate(times):
            p.line(value, x, 655 + i * 20, 10.3, BOLD if n == 0 else REG)
    p.para(
        t(
            "Print worksheet pages 1–4 for each learner. Keep pages 5–6 for the discussion.",
            "Imprime las páginas 1 a 4 de la hoja de ejercicios. Reserva las páginas 5 y 6 para la discusión.",
        ),
        L,
        708,
        D,
        733,
        10,
    )


def lesson_header(p, review):
    t = p.t
    label = t("Review", "Repaso") if review else t("Chapters", "Capítulos")
    p.badge((p.item["label"] + "   ·   " + label).upper(), 149, 29)
    p.line(t("Teaching guide", "Guía maestra"), R, 33, 9, REG, GRAY, "right")
    p.para(p.item["title"], L, 56, D, 84, 19, BOLD, NAVY, 1.16, minimum=14)
    x = L
    for text, target in [
        (t("Lesson", "Lección"), p.url),
        (t("Slides", "Diapositivas"), p.url + "slides.pdf"),
        (t("Summary", "Resumen"), p.url + "summary.pdf"),
        (t("Exercises", "Ejercicios"), p.url + "worksheet.pdf"),
        (t("Transcript", "Transcripción"), p.url + "transcript.txt"),
    ]:
        x = p.link(text, target, x, 92) + 17
    other = p.no - 1 if review else p.no + 1
    p.link(
        (t("Chapters", "Capítulos") if review else t("Review", "Repaso")) + f"   ·   p. {other}",
        other,
        R,
        92,
        right=True,
    )
    p.gradient(111)
    p.link(p.item["ref"]["source"], p.item["ref"]["url"], 185, 751, 8.4)
    p.link(p.url.removeprefix("https://"), p.url, 185, 765, 7.7)


def chapters(p):
    lesson_header(p, False)
    p.focus(124)
    p.figure(203)
    t = p.t
    p.label(t("Choose a video chapter", "Elige un capítulo del video"), L, 362, "video")
    p.line(p.item["duration"], R, 359, 10, BOLD, GRAY, "right")
    rows = p.item["chapters"]
    height = 350 / len(rows)
    for i, (stamp, name) in enumerate(rows):
        m, s = map(int, stamp.split(":"))
        y = 380 + height * i
        if i % 2 == 0:
            p.frame(L, y, D, height, LIGHT, None, 0)
        top = y + height / 2 - 5.8
        p.line(stamp, L + 11, top, 9.5, BOLD, BLUE)
        p.line(name, L + 67, top, 9.6, REG, width=D - 75)
        p.target(f"https://youtu.be/{p.item['video']}?t={m*60+s}", L, y, D, height)


def review(p):
    lesson_header(p, True)
    t = p.t
    section = p.item["sections"][t("Check your understanding", "Pon a prueba lo aprendido")]
    pairs = re.findall(
        r"(?m)^\d\. (.+)\n\s*<details><summary>[^<]*</summary>(.*)</details>", section.replace("`", "")
    )
    if len(pairs) != 6:
        raise ValueError(f"Expected six review questions for {p.item['label']}")
    p.label(t("Questions and sample answers", "Preguntas y respuestas modelo"), L, 130, "rules")
    for i, (question, answer) in enumerate(pairs):
        y = 158 + 81 * i
        p.rule(L, y - 6, R)
        p.badge(f"{i+1:02}", L, y + 3, ICE, BLUE)
        end = p.para(question, L + 43, y + 2, D - 51, y + 33, 10.6, BOLD, NAVY, 1.31)
        p.para(answer, L + 43, end + 4, D - 51, y + 71, 10.2, leading=1.31)
    p.frame(L, 650, D, 81, CREAM, None)
    p.label(t("Exit question", "Pregunta de cierre"), L + 13, 661, "pen", NAVY)
    p.para(p.copy["problems"][5][1], L + 13, 680, D - 26, 726, 10, leading=1.3)
    p.link(
        t("See solution 6", "Ver solución 6"), p.url + "worksheet.pdf#page=6", R - 13, 660, 9, right=True
    )


def write_guides(folder, items, es):
    quick_reference(folder, items, es)
    title = "Guía maestra" if es else "Teaching guide"
    c = document(folder / "master-guide.pdf", "Kinvecta · " + title, es)
    total = 1 + 2 * len(items)
    c.addOutlineEntry("Índice" if es else "Contents", page_ref(1))
    directory(Page(c, es, items[0], total, book=True), items)
    c.showPage()
    for item in items:
        c.addOutlineEntry(item["label"] + " · " + item["nav"], page_ref(c.getPageNumber()))
        chapters(Page(c, es, item, total, book=True))
        c.showPage()
        c.addOutlineEntry("Repaso" if es else "Review", page_ref(c.getPageNumber()), level=1)
        review(Page(c, es, item, total, book=True))
        c.showPage()
    c.save()
