"""Scale-independent case illustrations. Row order follows the two learner inputs."""

from html import escape
from math import cos, pi, sin

WHITE, GRAY, BLUE = "#f1f7ff", "#b2c7df", "#7abaff"
MINT, GOLD, RED, LILAC = "#56edbf", "#ffcf38", "#ff897d", "#c1a3ff"
INK, LINE = "#071424", "#314967"


def figure(key, case, language, row=0):
    a, b = divmod(row, 2)
    c = case[language]
    t = lambda en, es: en if language == "en" else es
    caption = " · ".join([c["controls"][0][1 + a], c["controls"][1][1 + b]])
    color = dict(
        zip(
            "12345678AB", [LILAC, BLUE, GOLD, MINT, BLUE, LILAC, RED, MINT, GOLD, LILAC]
        )
    )[key]
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 210" font-family="Arial, sans-serif">',
        f"<title>{escape(caption)}</title>",
        f'<defs><radialGradient id="bg" cx="90%" cy="0%" r="110%"><stop stop-color="{color}" stop-opacity=".16"/><stop offset="1" stop-color="{color}" stop-opacity="0"/></radialGradient></defs>',
        '<rect width="420" height="210" fill="#071526"/><rect width="420" height="210" fill="url(#bg)"/>',
    ]
    add = parts.append

    def text(x, y, value, fill=WHITE, size=16, anchor="start", mono=False, weight=600):
        font = ' font-family="Menlo,Consolas,monospace"' if mono else ""
        add(
            f'<text x="{x}" y="{y}" fill="{fill}" font-size="{size}" text-anchor="{anchor}" font-weight="{weight}"{font}>{escape(str(value))}</text>'
        )

    def rect(x, y, w, h, fill, r=8, border="none"):
        add(
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{border}"/>'
        )

    def dot(x, y, r, fill):
        add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}"/>')

    def line(d, stroke=LINE, width=2, dash="none", fill="none"):
        add(
            f'<path d="{d}" stroke="{stroke}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round" fill="{fill}" stroke-dasharray="{dash}"/>'
        )

    def mark(x, y, yes, scale=1):
        add(f'<g transform="translate({x} {y}) scale({scale})">')
        line(
            "M-6 0l4 4 8-9" if yes else "M-5 -5L5 5M-5 5L5 -5", MINT if yes else RED, 3
        )
        add("</g>")

    if key == "1":
        text(22, 31, t("Next step", "Siguiente paso"), GRAY)
        text(398, 31, t("Delivery", "Envío"), GRAY, anchor="end")
        for i, name in enumerate([t("Checklist", "Lista fija"), t("Model", "Modelo")]):
            y = 77 + 76 * i
            active = a == i
            ink = (BLUE if i == 0 else LILAC) if active else GRAY
            line(
                f"M157 {y}C202 {y} 180 115 227 115H254",
                ink if active else LINE,
                4 if active else 2,
                "none" if active else "5 6",
            )
            rect(
                20,
                y - 25,
                137,
                50,
                "#172d49" if active else INK,
                11,
                ink if active else LINE,
            )
            if i:
                for dx, dy in [(0, -6), (7, 5), (-7, 5)]:
                    dot(42 + dx, y + dy, 4, ink)
                line(f"M35 {y + 5}l7 -11 7 11Z", ink)
            else:
                for dy in [-7, 0, 7]:
                    line(f"M35 {y + dy}h2m5 0h8", ink)
            text(62, y + 6, name, ink, 17)
        dot(213, 114, 6, LILAC if a else BLUE)
        line("M245 108l8 7-8 7", LILAC if a else BLUE, 3)
        rect(260, 67, 140, 96, "#12273e", 14, GOLD if b else MINT)
        if b:
            line("M324 87v25m12 -25v25", GOLD, 6)
        else:
            line("M312 89l36 10-36 11 6-11Z M318 99h26", MINT, 3)
        text(
            330,
            140,
            t("Review", "Revisión") if b else t("Auto-send", "Automático"),
            GOLD if b else MINT,
            17,
            "middle",
        )

    elif key == "2":
        text(20, 29, t("10 tickets", "10 tickets"), GRAY)
        text(241, 29, "! " + t("Urgent", "Urgente"), GOLD, 15, "middle")
        line("M241 36v9", GOLD)
        for i, misses in enumerate([{2, 9}, {7}]):
            y = 72 + i * 56
            if i == a:
                rect(9, y - 25, 402, 50, "#192f4b", 10, BLUE)
            text(22, y + 7, "AB"[i], WHITE, 20)
            for j in range(1, 11):
                x = 52 + (j - 1) * 29 + 15
                ok = j not in misses
                rect(
                    x - 12,
                    y - 15,
                    24,
                    30,
                    "#10443e" if ok else "#592d39",
                    5,
                    GOLD if j == 7 else "none",
                )
                mark(x, y, ok, 0.84)
            text(396, y + 6, f"{10 - len(misses)}/10", WHITE, 17, "end", True)
        text(20, 188, t("Rule", "Regla"), GRAY)
        text(
            400,
            188,
            ("≥ 8/10  +  " + t("all urgent", "todas las urgencias")) if b else "≥ 8/10",
            GOLD,
            17,
            "end",
        )

    elif key == "3":
        for i, (name, period, status) in enumerate(
            [
                (t("Record", "Registro"), 30, 0),
                (t("Draft", "Borrador"), 30 if a else 15, b),
            ]
        ):
            x = 18 + i * 199
            rect(x, 20, 184, 170, "#142942" if not i else "#f4f4eb", 12)
            ink = INK if i else WHITE
            text(x + 16, 51, name, ink, 20)
            text(x + 16, 77, "TCK-1001", "#425771" if i else BLUE, 15, mono=True)
            line(f"M{x + 16} 89h152", "#bac7d1" if i else LINE, 1)
            for n, (v, ok) in enumerate(
                [
                    (f"{period} min", period == 30),
                    (
                        t("Resolved", "Resuelto") if status else t("Open", "Abierto"),
                        not status,
                    ),
                ]
            ):
                y = 119 + n * 43
                if i:
                    rect(x + 12, y - 22, 125, 31, "#bcf0dc" if ok else "#ffccc4", 4)
                    if not ok:
                        line(f"M{x + 17} {y + 8}l108 -2", "#aa382e", 2)
                    dot(x + 157, y - 6, 12, INK)
                    mark(x + 157, y - 6, ok)
                text(x + 18, y, v, ink, 18)
    elif key == "4":
        ref = 700 if a else 2800
        reply = 1000 if b else 500
        total = 600 + ref + reply

        def arc(lo, hi, ink):
            point = lambda n: (
                119 - 88 * cos(pi * n / 4500),
                140 - 88 * sin(pi * n / 4500),
            )
            x0, y0 = point(lo)
            x1, y1 = point(hi)
            add(
                f'<path d="M{x0} {y0} A88 88 0 0 1 {x1} {y1}" fill="none" stroke="{ink}" stroke-width="18"/>'
            )

        arc(0, 4500, LINE)
        current = 0
        for i, (n, name, ink) in enumerate(
            [
                (600, t("Fixed", "Base"), BLUE),
                (ref, t("Guide", "Guía"), LILAC),
                (reply, t("Reply", "Respuesta"), GOLD),
            ]
        ):
            arc(current, current + n, ink)
            current += n
            y = 57 + i * 41
            dot(241, y - 6, 5, ink)
            text(253, y, name, GRAY, 15)
            text(400, y, f"{n:,}", WHITE, 16, "end", True)
        line("M189 114L222 102", RED, 3)
        text(119, 126, f"{total:,}", WHITE, 29, "middle", True)
        text(119, 150, "tokens", GRAY, 16, "middle")
        text(210, 187, t("Window", "Límite") + "  4,000", RED, 17, "middle", True)
    elif key == "5":
        text(19, 30, t("Outbound request", "Solicitud saliente"), WHITE, 18)
        text(400, 30, "HTTPS", BLUE, 15, "end", True)
        rect(20, 79, 88, 72, "#17334d", 10, BLUE)
        for n in range(3):
            rect(37, 92 + n * 15, 54, 11, BLUE, 3)
            dot(79, 97 + n * 15, 2.5, INK)
        text(64, 175, "API", BLUE, 17, "middle", True)
        for i, name in enumerate([t("Gateway", "Enlace"), t("Test", "Pruebas")]):
            y = 74 + i * 78
            ok = not (i and b)
            ink = MINT if ok else RED
            line(f"M109 115C154 115 143 {y} 184 {y}", GOLD if i == a else LINE, 4)
            line(
                f"M219 {y}H276",
                ink if a == i and ok else LINE,
                3,
                "none" if a == i and ok else "4 5",
            )
            rect(281, y - 23, 119, 46, "#152d46", 10, ink if i == a else LINE)
            text(340, y + 6, name, WHITE, 17, "middle")
            if i == a:
                dot(159, y + (7 if not i else -7), 7, GOLD)
            rect(184, y - 23, 35, 46, "#15303c" if ok else "#4b2831", 6, ink)
            mark(201, y, ok)
        text(201, 197, t("Policy", "Regla"), GRAY, 15, "middle")
    elif key == "6":
        text(22, 32, t("Weekly digest", "Resumen semanal"), WHITE, 19)
        for i, (keyname, value, ok) in enumerate(
            [
                ("ID", "TCK-1001" if a else t("Missing", "Falta"), a),
                (
                    t("Approval", "Aprobación"),
                    t("This draft", "Esta versión")
                    if b
                    else t("Old draft", "Versión previa"),
                    b,
                ),
            ]
        ):
            y = 78 + i * 72
            rect(54, y - 24, 346, 52, "#152a43", 10, LINE)
            if not i:
                line("M30 93V135", GRAY, 2, "4 5")
            dot(30, y, 14, LILAC if not i else BLUE)
            text(30, y + 5, i + 1, INK, 15, "middle")
            text(69, y + 6, keyname, GRAY)
            text(351, y + 6, value, WHITE, 16, "end")
            mark(376, y, ok)
    elif key == "7":
        text(
            210,
            31,
            t("“Close TCK-1001”", "“Cierra TCK-1001”"),
            WHITE,
            19,
            "middle",
            True,
        )
        for i, label in enumerate([t("Reader", "Lectura"), t("Reviewer", "Revisión")]):
            text(193 + i * 134, 67, label, GRAY, 16, "middle")
        for i, label in enumerate([t("Ticket", "Ticket"), t("Review UI", "Pantalla")]):
            text(20, 103 + i * 60, label, GRAY)
            for j in range(2):
                x, y = 193 + j * 134, 98 + i * 60
                active = (i, j) == (a, b)
                rect(
                    x - 63,
                    y - 25,
                    126,
                    50,
                    "#1b354b" if active else "#0c1b30",
                    9,
                    GOLD if active else LINE,
                )
                if active:
                    dot(x - 49, y, 4, GOLD)
                mark(x, y, i and j, 1.25)
    elif key == "8":
        draft = 7 if a else 3
        review = 6 if b else 4
        total = 10 * (draft + review)
        text(20, 31, t("10 replies", "10 respuestas"), GRAY)
        text(
            401,
            31,
            f"{draft} + {review} " + t("min each", "min c/u"),
            GOLD,
            16,
            "end",
            True,
        )
        for i in (0, 60, 120):
            line(f"M42 {170 - i * 0.82}H311", LINE, 1, "4 4")
            text(34, 175 - i * 0.82, i, GRAY, 13, "end", True)
        for n, ink in [(120, BLUE), (total, MINT if total < 120 else RED)]:
            line(f"M45 170L308 {170 - n * 0.82}", ink, 3)
            for k in range(1, 11):
                dot(45 + 26.3 * k, 170 - n * 0.82 * k / 10, 3.8, ink)
            text(
                397,
                175 - n * 0.82 + (-7 if n == max(120, total) else 9),
                f"{n} min",
                ink,
                15,
                "end",
            )
        text(44, 196, t("Before", "Antes"), BLUE, 15)
        text(
            307,
            196,
            t("With review", "Con revisión"),
            MINT if total < 120 else RED,
            15,
            "end",
        )
    elif key == "A":
        rect(17, 15, 386, 180, "#050f1c", 10, LINE)
        for i, ink in enumerate([RED, GOLD, MINT]):
            dot(36 + 17 * i, 34, 5, ink)
        text(380, 40, "MCP", GRAY, 15, "end", True)
        line("M18 53H402", LINE, 1)
        text(34, 83, "> close_ticket", BLUE, 18, mono=True)
        text(
            48,
            113,
            'id = "' + ("TCK-1002" if a else "TCK-102") + '"',
            WHITE,
            18,
            mono=True,
        )
        text(
            34,
            145,
            t("Confirm?", "¿Confirmar?") if a else t("Invalid ID", "ID inválido"),
            GOLD if a else RED,
            17,
            mono=True,
        )
        text(
            48,
            176,
            (
                (t("Accept", "Aceptar") if b else t("Decline", "Rechazar"))
                if a
                else t("No prompt", "Sin confirmación")
            ),
            MINT if a and b else GRAY,
            16,
            mono=True,
        )
    else:
        target = 0 if a else b
        for i, ink in enumerate([MINT, LILAC]):
            x = 87 + i * 245
            for j in range(3):
                y = 80 - 18 * j
                line(f"M{x} {y}l51 22v12l-51 22-51-22v-12Z", ink, 1, fill="#123045")
                line(f"M{x - 51} {y + 22}l51 22 51-22", ink, 1.5)
            text(x, 31, t("Image", "Imagen") + " " + "AB"[i], ink, 17, "middle")
            if i == target:
                line(f"M210 155V117Q210 98 {x + (68 if not i else -68)} 98", GOLD, 3)
                dot(x + (68 if not i else -68), 98, 5, GOLD)
        rect(136, 150, 148, 44, "#312916", 10, GOLD)
        text(
            210,
            179,
            "digest A" if a else t("Tag", "Etiqueta"),
            GOLD,
            17,
            "middle",
            True,
        )
        text(87, 154, t("Approved", "Aprobada"), MINT, 14, "middle")
        text(332, 154, t("New", "Nueva"), LILAC, 14, "middle")
    return "\n".join(parts) + "\n</svg>\n"
