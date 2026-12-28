"""
PDF letter generator — warm cream paper aesthetic.
Style: cute illustrated notepad (like the Snoopy stationery reference).
- Cream/beige paper background
- Decorative SVG character at top (sleeping bear with glasses)
- Thin rule line below header illustration
- Typewriter-style body font
- Handwritten signature at bottom
- Decorative bottom character
"""

import io
import re
from datetime import datetime
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm, mm
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer,
    HRFlowable, Table, TableStyle
)
from reportlab.platypus.flowables import Flowable
from reportlab.graphics.shapes import (
    Drawing, Circle, Ellipse, Rect, Line,
    Path, String, Group
)
from reportlab.graphics import renderPDF

# ── Colours ──────────────────────────────────────────────────────────────────
CREAM       = colors.HexColor("#F5EDD8")
CREAM_DARK  = colors.HexColor("#EDE0C4")
BROWN_DARK  = colors.HexColor("#3E2723")
BROWN_MED   = colors.HexColor("#6D4C41")
BROWN_LIGHT = colors.HexColor("#A1887F")
ROSE        = colors.HexColor("#8D555B")
SAGE        = colors.HexColor("#465747")
INK         = colors.HexColor("#2C1810")
RULE_COLOR  = colors.HexColor("#C5B49A")


def _strip_html(html: str) -> list[str]:
    """Strip HTML and split into paragraphs."""
    text = re.sub(r"<br\s*/?>", "\n", html)
    text = re.sub(r"</p>|</div>|</li>", "\n\n", text)
    text = re.sub(r"<[^>]+>", "", text)
    text = re.sub(r"&nbsp;", " ", text)
    text = re.sub(r"&amp;", "&", text)
    text = re.sub(r"&lt;", "<", text)
    text = re.sub(r"&gt;", ">", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return [p.strip() for p in text.split("\n\n") if p.strip()]


# ── Illustrated header flowable ───────────────────────────────────────────────

class IllustratedHeader(Flowable):
    """
    Draws a cute sleeping bear/character at the top of the letter,
    similar to the Snoopy stationery style.
    """
    def __init__(self, width, height=110):
        super().__init__()
        self.width = width
        self.height = height

    def draw(self):
        c = self.canv
        w, h = self.width, self.height

        # ── Background strip (slightly darker cream) ──────────────────────────
        c.setFillColor(CREAM_DARK)
        c.roundRect(0, 0, w, h, 8, fill=1, stroke=0)

        # ── Thin rule line at bottom of header ────────────────────────────────
        c.setStrokeColor(RULE_COLOR)
        c.setLineWidth(0.8)
        c.line(0, 1, w, 1)

        # ── Cute sleeping bear illustration (SVG-style paths in ReportLab) ────
        # Bear is positioned top-left, sleeping with paws forward (like Snoopy)
        bear_x, bear_y = 30, 20

        # Body (elongated, sleeping)
        c.setFillColor(colors.HexColor("#F5DEB3"))  # wheat/cream fur
        c.setStrokeColor(BROWN_MED)
        c.setLineWidth(1.2)
        c.ellipse(bear_x, bear_y + 10, bear_x + 70, bear_y + 42, fill=1, stroke=1)

        # Head (resting on paws, slightly to the left)
        c.ellipse(bear_x - 5, bear_y + 28, bear_x + 38, bear_y + 62, fill=1, stroke=1)

        # Ear left
        c.circle(bear_x + 3, bear_y + 60, 8, fill=1, stroke=1)
        c.setFillColor(colors.HexColor("#FFCCBC"))
        c.circle(bear_x + 3, bear_y + 60, 5, fill=1, stroke=0)

        # Ear right
        c.setFillColor(colors.HexColor("#F5DEB3"))
        c.setStrokeColor(BROWN_MED)
        c.circle(bear_x + 25, bear_y + 62, 8, fill=1, stroke=1)
        c.setFillColor(colors.HexColor("#FFCCBC"))
        c.circle(bear_x + 25, bear_y + 62, 5, fill=1, stroke=0)

        # Snout
        c.setFillColor(colors.HexColor("#FFCCBC"))
        c.setStrokeColor(BROWN_MED)
        c.ellipse(bear_x + 5, bear_y + 32, bear_x + 28, bear_y + 46, fill=1, stroke=1)

        # Nose
        c.setFillColor(BROWN_DARK)
        c.ellipse(bear_x + 12, bear_y + 42, bear_x + 22, bear_y + 48, fill=1, stroke=0)

        # Closed sleepy eye (curve)
        c.setStrokeColor(BROWN_DARK)
        c.setLineWidth(1.5)
        c.setFillColor(colors.white)
        c.arc(bear_x + 8, bear_y + 50, bear_x + 20, bear_y + 58, 0, 180)

        # Glasses (round, sitting on snout)
        c.setStrokeColor(colors.HexColor("#5D4037"))
        c.setLineWidth(1.2)
        c.circle(bear_x + 9, bear_y + 50, 6, fill=0, stroke=1)
        c.circle(bear_x + 21, bear_y + 50, 6, fill=0, stroke=1)
        c.line(bear_x + 15, bear_y + 50, bear_x + 15, bear_y + 50)
        # Bridge
        c.line(bear_x + 15, bear_y + 50, bear_x + 15, bear_y + 50)

        # Paws (forward, sleeping position)
        c.setFillColor(colors.HexColor("#F5DEB3"))
        c.setStrokeColor(BROWN_MED)
        c.setLineWidth(1)
        c.ellipse(bear_x + 32, bear_y + 8, bear_x + 60, bear_y + 24, fill=1, stroke=1)
        c.ellipse(bear_x + 42, bear_y + 2, bear_x + 72, bear_y + 18, fill=1, stroke=1)

        # Paw toes (little dots)
        c.setFillColor(BROWN_MED)
        for ox in [36, 42, 48]:
            c.circle(bear_x + ox, bear_y + 8, 2, fill=1, stroke=0)
        for ox in [46, 52, 58]:
            c.circle(bear_x + ox, bear_y + 3, 2, fill=1, stroke=0)

        # Spots on body
        c.setFillColor(colors.HexColor("#D7B899"))
        c.setStrokeColor(colors.HexColor("#C8A882"))
        c.setLineWidth(0.5)
        c.ellipse(bear_x + 42, bear_y + 20, bear_x + 56, bear_y + 36, fill=1, stroke=1)

        # ── Small text: "A Little Something ♡" top right ───────────────────
        c.setFillColor(BROWN_MED)
        c.setFont("Times-Italic", 9)
        c.drawRightString(w - 10, h - 16, "A Little Something  ♡")

        # ── Small decorative stars ─────────────────────────────────────────────
        c.setFillColor(ROSE)
        c.setFont("Times-Roman", 11)
        c.drawString(w - 50, 20, "✦")
        c.drawString(w - 36, 30, "✦")

        # ── Bottom-right corner character (small bear holding flowers) ─────────
        bx, by = w - 55, 2

        # Tiny standing bear body
        c.setFillColor(colors.HexColor("#F5DEB3"))
        c.setStrokeColor(BROWN_MED)
        c.setLineWidth(0.8)
        c.ellipse(bx + 8, by + 2, bx + 28, by + 24, fill=1, stroke=1)

        # Head
        c.ellipse(bx + 10, by + 22, bx + 26, by + 38, fill=1, stroke=1)

        # Ears
        c.circle(bx + 11, by + 37, 4, fill=1, stroke=1)
        c.circle(bx + 25, by + 37, 4, fill=1, stroke=1)

        # Eyes (small dots)
        c.setFillColor(BROWN_DARK)
        c.circle(bx + 15, by + 32, 1.5, fill=1, stroke=0)
        c.circle(bx + 21, by + 32, 1.5, fill=1, stroke=0)

        # Nose
        c.ellipse(bx + 16, by + 27, bx + 20, by + 30, fill=1, stroke=0)

        # Smile
        c.setStrokeColor(BROWN_MED)
        c.setLineWidth(0.8)
        c.arc(bx + 15, by + 24, bx + 21, by + 28, 200, 140)

        # Arm holding flowers
        c.setFillColor(colors.HexColor("#F5DEB3"))
        c.line(bx + 25, by + 16, bx + 36, by + 22)

        # Flower
        c.setFillColor(colors.HexColor("#E53935"))
        c.circle(bx + 36, by + 24, 4, fill=1, stroke=0)
        c.circle(bx + 40, by + 20, 3, fill=1, stroke=0)
        c.circle(bx + 39, by + 27, 3, fill=1, stroke=0)
        c.setFillColor(colors.HexColor("#FFEE58"))
        c.circle(bx + 37, by + 23, 2, fill=1, stroke=0)


class PaperBackground(Flowable):
    """Full-page cream paper background."""
    def __init__(self, width, height):
        super().__init__()
        self.width = width
        self.height = height

    def draw(self):
        c = self.canv
        c.setFillColor(CREAM)
        c.rect(0, 0, self.width, self.height, fill=1, stroke=0)


# ── Main PDF generator ────────────────────────────────────────────────────────

def generate_letter_pdf(
    recipient_name: str,
    title: str,
    content: str,
    released_at: datetime | None,
) -> bytes:
    buffer = io.BytesIO()

    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        topMargin=0.8 * cm,
        bottomMargin=1.5 * cm,
        leftMargin=2 * cm,
        rightMargin=2 * cm,
    )

    page_w = A4[0] - 4 * cm  # usable width
    story = []

    # ── Cream paper background (via canvas callback) ──────────────────────────
    # We'll set it via the page template instead
    def cream_background(canvas, doc):
        canvas.saveState()
        canvas.setFillColor(CREAM)
        canvas.rect(0, 0, A4[0], A4[1], fill=1, stroke=0)
        canvas.restoreState()

    doc.build(
        story,
        onFirstPage=cream_background,
        onLaterPages=cream_background,
    )

    # Restart with real content
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        topMargin=0.5 * cm,
        bottomMargin=1.5 * cm,
        leftMargin=2 * cm,
        rightMargin=2 * cm,
    )

    story = []

    # ── Header illustration ───────────────────────────────────────────────────
    story.append(IllustratedHeader(page_w, height=110))
    story.append(Spacer(1, 0.4 * cm))

    # ── Thin rule ─────────────────────────────────────────────────────────────
    story.append(HRFlowable(width="100%", thickness=0.6, color=RULE_COLOR, spaceAfter=12))

    # ── Date ─────────────────────────────────────────────────────────────────
    if released_at:
        day = released_at.day
        month = released_at.strftime('%B')
        year = released_at.year
        date_str = f"{day} {month} {year}"
        story.append(Paragraph(date_str, ParagraphStyle(
            "Date", fontName="Times-Italic", fontSize=9,
            textColor=BROWN_LIGHT, alignment=TA_RIGHT, spaceAfter=4,
        )))

    # ── Recipient name + title ────────────────────────────────────────────────
    story.append(Paragraph(f"For {recipient_name},", ParagraphStyle(
        "ForLine", fontName="Times-Italic", fontSize=12,
        textColor=BROWN_MED, spaceAfter=4,
    )))
    story.append(Paragraph(title, ParagraphStyle(
        "LetterTitle", fontName="Times-BoldItalic", fontSize=18,
        textColor=ROSE, spaceAfter=16,
    )))

    # ── Letter body ───────────────────────────────────────────────────────────
    body_style = ParagraphStyle(
        "Body",
        fontName="Times-Roman",
        fontSize=11,
        textColor=INK,
        leading=19,
        spaceAfter=10,
        firstLineIndent=0,
    )

    paragraphs = _strip_html(content)
    for para in paragraphs:
        lines = para.split("\n")
        for line in lines:
            line = line.strip()
            if line:
                story.append(Paragraph(line, body_style))

    story.append(Spacer(1, 0.8 * cm))

    # ── Signature ─────────────────────────────────────────────────────────────
    story.append(HRFlowable(width="40%", thickness=0.5, color=RULE_COLOR, spaceAfter=8, hAlign="RIGHT"))
    story.append(Paragraph("With lots of love,", ParagraphStyle(
        "Sig1", fontName="Times-Italic", fontSize=12,
        textColor=ROSE, alignment=TA_RIGHT, spaceAfter=2,
    )))
    story.append(Paragraph("Saniya ♡", ParagraphStyle(
        "Sig2", fontName="Times-BoldItalic", fontSize=14,
        textColor=ROSE, alignment=TA_RIGHT, spaceAfter=4,
    )))

    # ── Footer rule ────────────────────────────────────────────────────────────
    story.append(Spacer(1, 0.4 * cm))
    story.append(HRFlowable(width="100%", thickness=0.6, color=RULE_COLOR, spaceAfter=6))
    story.append(Paragraph("A Little Something  ♡", ParagraphStyle(
        "Footer", fontName="Times-Italic", fontSize=8,
        textColor=BROWN_LIGHT, alignment=TA_LEFT, spaceAfter=2,
    )))
    story.append(Paragraph(f"a letter for {recipient_name}  ·  kept forever", ParagraphStyle(
        "Footer2", fontName="Times-Roman", fontSize=8,
        textColor=RULE_COLOR, alignment=TA_LEFT,
    )))

    doc.build(
        story,
        onFirstPage=cream_background,
        onLaterPages=cream_background,
    )
    return buffer.getvalue()
