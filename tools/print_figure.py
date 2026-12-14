"""Draw a trusted figures.py illustration as vectors using the print fonts."""

from re import fullmatch
from xml.etree import ElementTree as ET

from reportlab.graphics.svgpath import SvgPath
from reportlab.lib.colors import HexColor

from figures import figure


def draw_path(canvas, data, stroke=True, fill=False):
    shape = SvgPath(data, fillColor=None)
    path = canvas.beginPath()
    offset = 0
    for code in shape.operators:
        method, n = ((path.moveTo, 2), (path.lineTo, 2), (path.curveTo, 6), (path.close, 0))[code]
        method(*shape.points[offset : offset + n])
        offset += n
    canvas.drawPath(path, stroke=int(stroke), fill=int(fill))


def draw_case(canvas, item, es, row, x, y, width, font):
    """The diagram uses SVG's downward y-axis. Keep the text upright."""
    xml = figure(item["key"], item["ref"], "es-MX" if es else "en", row)
    root = ET.fromstring(xml)

    def draw(element):
        tag = element.tag.split("}")[-1]
        attr = element.attrib

        def num(k):
            return float(attr.get(k, 0))

        if tag in ("defs", "title") or attr.get("fill") == "url(#bg)":
            return  # Use the flat background for print.
        canvas.saveState()
        if tag == "g":
            x, y, s = fullmatch(
                r"translate\((\S+) (\S+)\) scale\((\S+)\)", attr["transform"]
            ).groups()
            canvas.translate(float(x), float(y))
            canvas.scale(float(s), float(s))
            for node in element:
                draw(node)
        else:
            fill = attr.get("fill", "none") != "none"
            stroke = attr.get("stroke", "none") != "none"
            if stroke:
                canvas.setStrokeColor(HexColor(attr["stroke"]))
                canvas.setLineWidth(num("stroke-width") or 1)
            if fill:
                canvas.setFillColor(HexColor(attr["fill"]))
            if attr.get("stroke-dasharray", "none") != "none":
                canvas.setDash(list(map(float, attr["stroke-dasharray"].split())))
            if tag == "rect":
                canvas.roundRect(
                    num("x"),
                    num("y"),
                    num("width"),
                    num("height"),
                    num("rx"),
                    fill=int(fill),
                    stroke=int(stroke),
                )
            elif tag == "circle":
                canvas.circle(num("cx"), num("cy"), num("r"), fill=int(fill), stroke=int(stroke))
            elif tag == "text":
                canvas.setFont(font, num("font-size") * 0.95)
                canvas.scale(1, -1)
                align = {
                    "start": canvas.drawString,
                    "middle": canvas.drawCentredString,
                    "end": canvas.drawRightString,
                }
                align[attr["text-anchor"]](num("x"), -num("y"), element.text)
            elif tag == "path":
                draw_path(canvas, attr["d"], stroke, fill)
            else:
                raise ValueError(f"Unknown figure element: {tag}")
        canvas.restoreState()

    canvas.saveState()
    canvas.translate(x, y)
    canvas.scale(width / 420, -width / 420)
    canvas.setLineCap(1)
    canvas.setLineJoin(1)
    for node in root:
        draw(node)
    canvas.restoreState()
