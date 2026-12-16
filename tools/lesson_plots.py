"""Small analytical figures shared by the reading, guided practice and teaching guide."""

from reportlab.lib.colors import HexColor

NAVY, INK, BLUE, GRAY, LINE, WHITE, GOLD, CORAL, ICE, LIGHT = [
    HexColor("#" + x)
    for x in (
        "0A1A2F",
        "1B344F",
        "1253A1",
        "465A72",
        "B9CADE",
        "FFFFFF",
        "FFC400",
        "FF4D3D",
        "EAF2FF",
        "F4F7FB",
    )
]
REG, BOLD = "Inter", "Inter-Bold"


def figure(p, y):
    key = p.item["key"]
    t = p.t
    p.frame(36, y, 540, 143, WHITE, LINE)
    if key == "1":
        p.label(t("The report is due on…", "El reporte se entrega el…"), 50, y + 12, "steps")
        p.line(
            t("Illustrative next-token probabilities", "Probabilidades ilustrativas"),
            562,
            y + 12,
            9,
            REG,
            GRAY,
            "right",
        )
        for i, (prefix, words, values) in enumerate(
            [
                (
                    t("on", "el"),
                    t(["Friday", "Monday", "the"], ["viernes", "lunes", "día"]),
                    [62, 21, 9],
                ),
                (
                    t("Friday", "viernes"),
                    t(["morning", "at", "by"], ["temprano", "a", "por"]),
                    [44, 23, 11],
                ),
            ]
        ):
            x = 50 + i * 267
            p.line(f"{i+1}    " + t("After", "Después de") + f" “{prefix}”", x, y + 33, 10.4, BOLD)
            for j, (word, n) in enumerate(
                zip(words + [t("Others", "Resto")], values + [100 - sum(values)])
            ):
                top = y + 54 + 18 * j
                p.line(word, x, top, 9.5, BOLD if j == 0 else REG)
                p.frame(x + 61, top + 2, 145, 8, LIGHT, None, 1)
                p.frame(x + 61, top + 2, 1.45 * n, 8, BLUE if j == 0 else LINE, None, 1)
                p.line(str(n) + t("%", " %"), x + 243, top, 9.5, BOLD, BLUE if j == 0 else INK, "right")
        return
    if key == "2":
        p.label(
            t("Warehouse test  /  usable labels", "Prueba de almacén  /  etiquetas válidas"),
            50,
            y + 12,
            "steps",
        )
        for x, head in [
            (50, t("Instruction", "Instrucción")),
            (222, t("Current model", "Modelo actual")),
            (399, t("Candidate", "Candidato")),
        ]:
            p.line(head, x, y + 35, 9.5, BOLD, BLUE)
        for j, (text, values) in enumerate(
            [
                (t("Bin code only", "Solo el código"), (20, 20)),
                (t("Describe location", "Describe la ubicación"), (13, 14)),
            ]
        ):
            top = y + 55 + 26 * j
            p.line(text, 50, top, 10, BOLD, width=160)
            for x, n in zip((222, 399), values):
                for i in range(20):
                    p.frame(x + 6 * i, top + 1, 5, 12, BLUE if i < n else LINE, None, 0.8)
                p.line(f"{n}/20", x + 127, top + 1, 9.5, BOLD)
        p.line(
            t(
                "Each dark mark is a code that matches the order and prints successfully.",
                "Cada marca oscura indica un código correcto que la impresora aceptó.",
            ),
            50,
            y + 113,
            9.7,
            REG,
            GRAY,
        )
        return
    if key == "3":
        p.label(t("Audit a budget claim", "Audita una cifra del presupuesto"), 50, y + 12, "steps")
        table(
            p,
            y + 33,
            [108, 171, 233],
            [
                t(
                    ["Field", "Draft", "What the memo supports"],
                    ["Dato", "Borrador", "Lo que respalda el oficio"],
                ),
                t(
                    ["Amount", "$2.4 million", "$4.2 million in total"],
                    ["Monto", "$2.4 millones", "$4.2 millones en total"],
                ),
                t(
                    ["Status", "Already spent", "Approved budget"],
                    ["Estado", "Presupuesto", "Presupuesto aprobado"],
                ),
                t(
                    ["Fiscal year", "FY27", "No year specified"],
                    ["Año fiscal", "2027", "Sin especificar"],
                ),
            ],
        )
        return
    if key == "4":
        p.label(t("Three turns, three requests", "Tres turnos, tres solicitudes"), 50, y + 12, "steps")
        for x, label, color in [(340, t("Input", "Entrada"), BLUE), (428, t("Output", "Salida"), GOLD)]:
            p.frame(x, y + 14, 10, 8, color, None, 1)
            p.line(label, x + 15, y + 11, 9.5, BOLD)
        for i, count in enumerate([1200, 2600, 4100]):
            top = y + 37 + 23 * i
            p.line(t("Turn", "Turno") + f" {i+1}", 50, top, 10, BOLD)
            p.frame(115, top, count * 0.075, 12, BLUE, None, 0)
            p.frame(115 + count * 0.075, top, 0.075 * 300, 12, GOLD, None, 0)
            p.line(f"{count:,} + 300", 557, top, 10, BOLD, NAVY, "right")
        p.rule(50, y + 106, 560)
        p.line(
            t(
                "All calls    7,900 input tokens    +    900 output tokens    =    8,800 total",
                "Total    7,900 tokens de entrada    +    900 de salida    =    8,800 tokens",
            ),
            50,
            y + 114,
            10.2,
            BOLD,
        )
        return
    if key == "5":
        p.label(
            t("Request log  /  run 0412", "Registro de la solicitud  /  ejecución 0412"),
            50,
            y + 12,
            "steps",
        )
        table(
            p,
            y + 33,
            [119, 183, 210],
            [
                t(["Stage", "Evidence", "Scope of the record"], ["Etapa", "Evidencia", "Qué documenta"]),
                t(
                    ["Preparation", "analyst-07  ·  memo.pdf", "Summary prompt v3"],
                    ["Preparación", "analyst-07  ·  memo.pdf", "Prompt de resumen v3"],
                ),
                t(
                    ["Service", "pinned-2026-09", "2.1k in   /   0.4k out"],
                    ["Servicio", "pinned-2026-09", "2,100 de entrada   /   400 de salida"],
                ),
                t(
                    ["Review", "J. Ortiz", "Approval recorded"],
                    ["Revisión", "J. Ortiz", "Aprobación registrada"],
                ),
            ],
        )
        return
    if key == "6":
        p.label(
            t("Project Alpha  /  validation record", "Proyecto Alpha  /  registro de validación"),
            50,
            y + 12,
            "steps",
        )
        for i, name in enumerate(
            t(
                ["Format", "Required fields", "Links", "Recipients"],
                ["Formato", "Campos", "Enlaces", "Destinatarios"],
            )
        ):
            x = 50 + 129 * i
            p.frame(x, y + 36, 124, 55, LIGHT if i != 2 else HexColor("#FFF0EC"), None, 3)
            p.frame(x, y + 36, 124, 3, BLUE if i != 2 else CORAL, None, 0)
            p.line(name, x + 9, y + 46, 9.6, REG, INK)
            p.line(t("Pass", "Pasa") if i != 2 else t("Fail", "Falla"), x + 9, y + 62, 12, BOLD)
        p.line(t("1 shortened link", "1 enlace acortado"), 50, y + 107, 10.5, BOLD)
        p.line(t("3 of 4 checks passed", "3 de 4 pruebas superadas"), 224, y + 107, 10, REG, INK)
        p.badge(t("HELD   /   0 SENT", "EN PAUSA   /   0 ENVÍOS"), 424, y + 104, GOLD, NAVY)
        return
    if key == "7":
        p.label(
            t("Two independent permission checks", "Dos controles de acceso independientes"),
            50,
            y + 12,
            "steps",
        )
        p.line(t("On success", "Si se ejecuta"), 442, y + 12, 9, BOLD, BLUE)
        for i, (title, op, check, output) in enumerate(
            [
                t(
                    ("Read", "Ticket 4521", "Assigned to this user?", "Ticket status"),
                    ("Leer", "Ticket 4521", "¿Se le asignó el ticket?", "Estado del ticket"),
                ),
                t(
                    ("Send", "Vendor email", "This exact send approved?", "Mail receipt"),
                    ("Enviar", "Aviso al proveedor", "¿Se aprobó este envío exacto?", "Acuse de envío"),
                ),
            ]
        ):
            top = y + 35 + i * 49
            p.frame(50, top, 512, 41, LIGHT, None, 4)
            p.line(title, 59, top + 14, 10, BOLD, BLUE)
            p.line(op, 117, top + 14, 9.6, REG, width=108)
            p.icon("arrow", 228, top + 15, GRAY)
            p.frame(247, top + 6, 163, 29, ICE, LINE, 4)
            p.line(check, 328, top + 14, 9.4, BOLD, INK, "center", 154)
            p.icon("arrow", 420, top + 15, GRAY)
            p.line(output, 442, top + 14, 9.6, BOLD, width=118)
        return
    if key == "8":
        p.label(t("How a skill enters context", "Cómo se carga una skill"), 50, y + 12, "steps")
        p.line(
            t("3,000-token allowance", "Límite de 3,000 tokens"), 562, y + 12, 9.5, BOLD, GRAY, "right"
        )
        labels = t(
            ["6 descriptions", "Instructions", "Template", "Available"],
            ["6 descripciones", "Instrucciones", "Plantilla", "Disponibles"],
        )
        x = 50
        for j, (n, color, label) in enumerate(
            zip([480, 2000, 150, 370], [NAVY, BLUE, GOLD, LINE], labels)
        ):
            w = 512 * n / 3000
            p.frame(x, y + 39, w - 1, 23, color, None, 0)
            x += w
            offset = 50 + 131 * j
            p.frame(offset, y + 80, 8, 8, color, None, 1)
            p.line(label, offset + 14, y + 77, 9.5, BOLD, width=112)
            p.line(
                ["6 × 80 = 480", "+ 2,000", "+ 150", "3,000 − 2,630 = 370"][j],
                offset,
                y + 101,
                10.8,
                BOLD,
                INK,
            )
        return
    if key == "A":
        p.label(
            t("One lookup  /  MCP 2026-07-28", "Una consulta  /  MCP 2026-07-28"), 50, y + 12, "steps"
        )
        p.line(t("Client", "Cliente"), 50, y + 34, 9, BOLD, BLUE)
        p.line(t("Server", "Servidor"), 562, y + 34, 9, BOLD, BLUE, "right")
        for i, msg in enumerate(
            [
                "tools/list",
                "get_ticket   +   close_ticket",
                "tools/call    ·    get_ticket (TCK-1001)",
                "TCK-1001    ·    open    ·    high",
            ]
        ):
            top = y + 55 + 21 * i
            color = BLUE if i % 2 == 0 else NAVY
            p.rule(73, top + 6, 539, color, 1)
            p.frame(189, top - 3, 234, 18, LIGHT if i != 3 else HexColor("#FFF6D6"), None, 3)
            p.line(msg, 306, top, 9.4, BOLD, color, "center", 224)
            p.line("→" if i % 2 == 0 else "←", 539 if i % 2 == 0 else 59, top - 4, 15, BOLD, color)
        return
    if key == "B":
        p.label(
            t("Which build reached production?", "¿Qué versión llegó a producción?"), 50, y + 12, "steps"
        )
        rows = [
            t(("Build A", "Critical finding", "Stop"), ("Versión A", "Falla crítica", "Detener")),
            t(("Build B", "New scan passes", "Publish"), ("Versión B", "Escaneo aprobado", "Publicar")),
            t(("Registry", "Sign digest R", "R"), ("Registro", "Firmar digest R", "R")),
            t(("Staging", "Verify and test", "R"), ("Pruebas", "Verificar y probar", "R")),
            t(("Production", "Deploy by digest", "R"), ("Producción", "Usar el digest", "R")),
        ]
        for i, (name, action, result) in enumerate(rows):
            x = 50 + i * 104
            p.frame(x, y + 36, 96, 90, LIGHT, None, 4)
            p.line(name, x + 48, y + 48, 10.3, BOLD, NAVY, "center", 94)
            p.line(action, x + 48, y + 67, 9.1, REG, INK, "center", 94)
            p.frame(x, y + 90, 96, 36, [HexColor("#FFF0EC"), ICE, NAVY, NAVY, NAVY][i], None, 3)
            p.line(result, x + 48, y + 100, 11.5, BOLD, WHITE if i >= 2 else NAVY, "center")
            if i in (2, 3):
                p.rule(x + 96, y + 108, x + 104, GOLD, 3)
        return
    raise ValueError(f"Missing print diagram for {key}")


def table(p, y, widths, rows):
    for i, row in enumerate(rows):
        x = 50
        top = y + 24 * i
        p.frame(x, top, sum(widths), 24, NAVY if not i else LIGHT if i % 2 else WHITE, None, 0)
        for j, (text, w) in enumerate(zip(row, widths, strict=True)):
            p.line(
                text,
                x + 7,
                top + 6,
                9.5,
                BOLD if not i or not j else REG,
                WHITE if not i else BLUE if j == 0 else INK,
                width=w - 12,
            )
            x += w
