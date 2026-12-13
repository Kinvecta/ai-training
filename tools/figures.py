"""Small, self-contained SVG schematics for GitHub, the course and print."""

from html import escape

# Paths share a 48-unit grid. The surrounding circles mark the three stages.
ICONS = {
    "ticket": "M4 10H44V19A5 5 0 0 0 44 29V38H4V29A5 5 0 0 0 4 19Z M30 10V15M30 21V27M30 33V38M12 20H23M12 27H20",
    "brain": "M24 39C21 46 11 42 11 36C2 34 2 23 8 20C4 14 11 8 14 10C17 2 24 5 24 10V39C28 45 37 42 37 36C46 34 46 23 40 20C44 14 37 8 34 10C31 2 24 5 24 10 M14 10Q13 17 19 18M34 10Q35 17 29 18M8 20Q16 20 15 27M40 20Q32 20 33 27M11 36Q13 30 18 33M37 36Q35 30 30 33",
    "branch": "M8 24H16C26 24 19 10 29 10H41M35 4L41 10L35 16M14 24C25 24 20 38 29 38H41M35 32L41 38L35 44M4 20H11V28H4Z",
    "stack": "M4 14L24 4L44 14L24 24Z M4 23L24 33L44 23M4 32L24 42L44 32",
    "compare": "M6 16H39M31 8L39 16L31 24M42 32H9M17 24L9 32L17 40",
    "chart": "M5 6V42H44M12 34V26H18V34ZM24 34V17H30V34ZM36 34V8H42V34Z",
    "pen": "M6 42L9 30L34 5Q36 3 38 5L43 10Q45 12 43 14L18 39Z M9 30L18 39M29 10L38 19M26 42H44",
    "check": "M24 4A20 20 0 1 0 44 24A20 20 0 0 0 24 4 M13 24L21 32L36 16",
    "filter": "M4 8H44L29 26V38L19 43V26Z M15 15H33",
    "meter": "M5 35A20 20 0 1 1 43 35H5Z M24 29L36 17M10 26H13M24 12V16M17 19L14 16",
    "box": "M5 13L24 4L43 13V35L24 44L5 35Z M5 13L24 23L43 13M24 23V44M14 9L33 18V25",
    "route": "M10 8H32C44 8 44 24 32 24H16C4 24 4 40 16 40H41 M35 34L41 40L35 46 M3 4H11V12H3Z",
    "shield": "M24 3L41 10V21Q41 36 24 45Q7 36 7 21V10Z M16 23L22 29L33 17",
    "send": "M4 20L44 4L27 44L21 27Z M21 27L44 4",
    "lock": "M9 20H39V42H9Z M15 20V13A9 9 0 0 1 33 13V20 M24 28V34",
    "book": "M24 12Q14 6 4 9V37Q14 34 24 40Q34 34 44 37V9Q34 6 24 12V40 M10 17L18 19M10 25L18 27M30 19L38 17M30 27L38 25",
    "timer": "M24 9A17 17 0 1 1 7 26A17 17 0 0 1 24 9 M24 9V3M18 3H30 M36 14L40 10 M24 16V26L32 30",
    "terminal": "M4 7H44V41H4Z M4 15H44M10 11H11M17 11H18M12 22L18 28L12 34M24 33H34",
    "fingerprint": "M6 28V21A18 18 0 0 1 42 21V28 M9 38Q13 30 13 21A11 11 0 0 1 35 21Q35 35 41 37M16 42Q21 31 20 21A4 4 0 0 1 28 21Q27 35 33 42M24 44L25 39",
}


def figure(case, language, compact=False):
    data = case[language]
    w, h = (288, 246) if compact else (750, 182)
    s = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img">',
        "<title>" + escape(" → ".join(data["steps"])) + "</title>",
        '<defs><pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r=".85" fill="#34516f"/></pattern></defs>',
        f'<rect width="{w}" height="{h}" rx="16" fill="#07192f"/><rect width="{w}" height="{h}" rx="16" fill="url(#grid)" opacity=".65"/>',
    ]
    for i, (name, label, color) in enumerate(
        zip(
            case["icons"], data["steps"], ("#8fc6ff", "#ffc400", "#56e5bc"), strict=True
        )
    ):
        x, y, scale = (42, 42 + 81 * i, 0.69) if compact else (124 + 251 * i, 74, 1)
        tx, ty, anchor, size = (
            (85, y + 5, "start", 15) if compact else (x, 151, "middle", 18)
        )
        if i < 2:
            connector = (
                f"M{x} {y + 30}v20m-4 -5 4 5 4 -5"
                if compact
                else f"M{x + 55} {y}h141m-9 -8 9 8 -9 8"
            )
            s.append(
                f'<path d="{connector}" stroke="#87a7c9" stroke-width="2" fill="none"/>'
            )
            if not compact:
                s.append(
                    f'<circle cx="{x + 125}" cy="{y}" r="5" fill="{color}" stroke="#07192f" stroke-width="2"/>'
                )
        s.append(
            f'<g transform="translate({x} {y}) scale({scale})" stroke="{color}" fill="none">'
            '<circle r="43" fill="#0b213e" stroke-width="1.5"/><circle r="38" opacity=".35" stroke-dasharray="2 5"/>'
            f'<path transform="translate(-24 -24)" d="{ICONS[name]}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></g>'
            f'<text x="{tx}" y="{ty}" text-anchor="{anchor}" fill="#f3f8ff" font-family="Arial, sans-serif" font-size="{size}" font-weight="bold">{escape(label)}</text>'
        )
    return "\n".join(s) + "\n</svg>\n"
