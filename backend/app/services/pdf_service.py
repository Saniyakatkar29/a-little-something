"""
Generate a styled PDF letter using ReportLab.
"""

import io
import re
from datetime import datetime
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT


# Brand colours
PAPER_CREAM = colors.HexColor("#F3E9DD")
VINTAGE_ROSE = colors.HexColor("#8D555B")
DARK_BROWN = colors.HexColor("#583D3C")
SAGE_GREEN = colors.HexColor("#465747")
INK = colors.HexColor("#2C1810")


def _strip_html(html: str) -> list[str]:
    """Strip HTML tags and split into paragraphs."""
    text = re.sub(r"<br\s*/?>", "\n", html)
    text = re.sub(r"</p>", "\n\n", text)
    text = re.sub(r"<[^>]+>", "", text)
    text = re.sub(r"&nbsp;", " ", text)
    text = re.sub(r"&amp;", "&", text)
    text = re.sub(r"&lt;", "<", text)
    text = re.sub(r"&gt;", ">", text)
    paragraphs = [p.strip() for p in text.split("\n\n") if p.strip()]
    return paragraphs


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
        topMargin=2.5 * cm,
        bottomMargin=2.5 * cm,
        leftMargin=3 * cm,
        rightMargin=3 * cm,
    )

    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        "LetterTitle",
        fontName="Times-BoldItalic",
        fontSize=22,
        textColor=VINTAGE_ROSE,
        alignment=TA_CENTER,
        spaceAfter=6,
    )

    recipient_style = ParagraphStyle(
        "RecipientName",
        fontName="Times-Italic",
        fontSize=14,
        textColor=DARK_BROWN,
        alignment=TA_CENTER,
        spaceAfter=4,
    )

    date_style = ParagraphStyle(
        "DateStyle",
        fontName="Helvetica",
        fontSize=10,
        textColor=SAGE_GREEN,
        alignment=TA_CENTER,
        spaceAfter=20,
    )

    body_style = ParagraphStyle(
        "LetterBody",
        fontName="Times-Roman",
        fontSize=12,
        textColor=INK,
        leading=20,
        spaceAfter=12,
        alignment=TA_LEFT,
    )

    signature_style = ParagraphStyle(
        "Signature",
        fontName="Times-Italic",
        fontSize=13,
        textColor=VINTAGE_ROSE,
        alignment=TA_RIGHT,
        spaceBefore=24,
    )

    story = []

    # Decorative header
    story.append(Spacer(1, 0.5 * cm))
    story.append(Paragraph("A Little Something \u2661", title_style))
    story.append(HRFlowable(width="100%", thickness=1, color=VINTAGE_ROSE, spaceAfter=12))

    # Title
    story.append(Paragraph(title, title_style))
    story.append(Spacer(1, 0.3 * cm))

    # For
    story.append(Paragraph(f"For {recipient_name}", recipient_style))

    # Date
    if released_at and hasattr(released_at, "strftime"):
        date_str = f"{released_at.day} {released_at.strftime('%B %Y')}"
    else:
        date_str = ""
    if date_str:
        story.append(Paragraph(date_str, date_style))

    story.append(HRFlowable(width="80%", thickness=0.5, color=DARK_BROWN, spaceAfter=20))

    # Body paragraphs
    paragraphs = _strip_html(content)
    for para in paragraphs:
        lines = para.split("\n")
        for line in lines:
            if line.strip():
                story.append(Paragraph(line, body_style))

    # Signature
    story.append(Spacer(1, 1 * cm))
    story.append(HRFlowable(width="40%", thickness=0.5, color=VINTAGE_ROSE, spaceAfter=12, hAlign="RIGHT"))
    story.append(Paragraph("With lots of love,", signature_style))
    story.append(Paragraph("Saniya \u2661", signature_style))

    doc.build(story)
    return buffer.getvalue()
