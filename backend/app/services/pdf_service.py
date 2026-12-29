"""Generate printable letter PDFs on the site's stationery background."""

import io
import os
import re
from datetime import datetime
from html import unescape
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate, Spacer

ASSETS_DIR = Path(__file__).parent.parent / "assets"
SNOOPY_PATH = str(ASSETS_DIR / "snoopy_letterhead.jpg")

CREAM = colors.HexColor("#F5EDD8")
BROWN = colors.HexColor("#6D4C41")
ROSE = colors.HexColor("#8D555B")
INK = colors.HexColor("#2C1810")
RULE = colors.HexColor("#C5B49A")

PAGE_WIDTH, PAGE_HEIGHT = A4
LEFT = 55
RIGHT = PAGE_WIDTH - 55
TOP_MARGIN = 158
BOTTOM_MARGIN = 215


def _strip_html(html: str) -> list[str]:
    text = re.sub(r"<br\s*/?>", "\n", html, flags=re.IGNORECASE)
    text = re.sub(r"</p>|</div>|</li>", "\n\n", text, flags=re.IGNORECASE)
    text = re.sub(r"<[^>]+>", "", text)
    text = unescape(text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return [paragraph.strip() for paragraph in text.split("\n\n") if paragraph.strip()]


def generate_letter_pdf(
    recipient_name: str,
    title: str,
    content: str,
    released_at: datetime | None,
) -> bytes:
    buffer = io.BytesIO()
    document = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=LEFT,
        rightMargin=PAGE_WIDTH - RIGHT,
        topMargin=TOP_MARGIN,
        bottomMargin=BOTTOM_MARGIN,
        title=title,
    )

    date_style = ParagraphStyle(
        "LetterDate",
        fontName="Times-Italic",
        fontSize=8,
        leading=12,
        textColor=BROWN,
        alignment=TA_RIGHT,
    )
    greeting_style = ParagraphStyle(
        "LetterGreeting",
        fontName="Times-Italic",
        fontSize=11,
        leading=16,
        textColor=BROWN,
    )
    title_style = ParagraphStyle(
        "LetterTitle",
        fontName="Times-BoldItalic",
        fontSize=16,
        leading=20,
        textColor=ROSE,
        splitLongWords=1,
    )
    body_style = ParagraphStyle(
        "LetterBody",
        fontName="Times-Roman",
        fontSize=11,
        leading=17,
        textColor=INK,
        spaceAfter=10,
        splitLongWords=1,
    )
    signature_style = ParagraphStyle(
        "LetterSignature",
        fontName="Times-Italic",
        fontSize=11,
        leading=16,
        textColor=ROSE,
        alignment=TA_RIGHT,
    )

    def safe_paragraph(text: str, style: ParagraphStyle) -> Paragraph:
        return Paragraph(escape(text).replace("\n", "<br/>"), style)

    story = []
    if released_at:
        date_text = f"{released_at.day} {released_at.strftime('%B %Y')}"
        story.extend([safe_paragraph(date_text, date_style), Spacer(1, 8)])

    story.extend([
        safe_paragraph(f"For {recipient_name},", greeting_style),
        Spacer(1, 10),
        safe_paragraph(title, title_style),
        Spacer(1, 4),
        HRFlowable(width="100%", thickness=0.5, color=RULE, spaceAfter=14),
    ])
    story.extend(safe_paragraph(paragraph, body_style) for paragraph in _strip_html(content))
    story.extend([
        Spacer(1, 14),
        HRFlowable(width=120, hAlign="RIGHT", thickness=0.4, color=RULE, spaceAfter=6),
        safe_paragraph("With lots of love,<br/>Saniya ♡", signature_style),
    ])

    def draw_stationery(canvas, _document):
        if os.path.exists(SNOOPY_PATH):
            canvas.drawImage(
                SNOOPY_PATH,
                0,
                0,
                width=PAGE_WIDTH,
                height=PAGE_HEIGHT,
                preserveAspectRatio=False,
            )
        else:
            canvas.setFillColor(CREAM)
            canvas.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, fill=1, stroke=0)

    document.build(story, onFirstPage=draw_stationery, onLaterPages=draw_stationery)
    return buffer.getvalue()
