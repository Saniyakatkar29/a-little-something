"""
PDF letter generator.

Uses the Snoopy stationery image as a full-page background.
The letter content (title, body, signature) is overlaid in
the cream paper area of the stationery using a canvas callback.

The image is 736 × 1308 px. On A4 (595 × 842 pt):
- The paper area starts roughly 160pt from the top (below Snoopy's head)
- Left margin: ~50pt, right margin: ~50pt
- Bottom content area ends ~200pt from bottom (above typewriter)
"""

import io
import os
import re
from datetime import datetime
from pathlib import Path

from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import cm
from reportlab.lib.enums import TA_CENTER, TA_RIGHT, TA_LEFT
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable
from reportlab.pdfgen import canvas as pdf_canvas

ASSETS_DIR = Path(__file__).parent.parent / "assets"
SNOOPY_PATH = str(ASSETS_DIR / "snoopy_letterhead.jpg")

# Colours matching the stationery
CREAM  = colors.HexColor("#F5EDD8")
BROWN  = colors.HexColor("#6D4C41")
ROSE   = colors.HexColor("#8D555B")
INK    = colors.HexColor("#2C1810")
RULE   = colors.HexColor("#C5B49A")


def _strip_html(html: str) -> list[str]:
    text = re.sub(r"<br\s*/?>", "\n", html)
    text = re.sub(r"</p>|</div>|</li>", "\n\n", text)
    text = re.sub(r"<[^>]+>", "", text)
    for ent, rep in [("&nbsp;", " "), ("&amp;", "&"), ("&lt;", "<"), ("&gt;", ">")]:
        text = text.replace(ent, rep)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return [p.strip() for p in text.split("\n\n") if p.strip()]


def generate_letter_pdf(
    recipient_name: str,
    title: str,
    content: str,
    released_at: datetime | None,
) -> bytes:
    buffer = io.BytesIO()
    W, H = A4  # 595 × 842 pt

    # ── Content area geometry (tuned to the stationery image) ────────────────
    # The white paper area in the stationery image occupies roughly:
    #   top:    H - 158  (below Snoopy)
    #   bottom: 215      (above typewriter roller visible in image)
    #   left:   52
    #   right:  W - 52
    CONTENT_TOP    = H - 158   # ~684
    CONTENT_BOTTOM = 215       # bottom y of writable area
    LEFT           = 55
    RIGHT          = W - 55
    TEXT_WIDTH     = RIGHT - LEFT

    c = pdf_canvas.Canvas(buffer, pagesize=A4)

    # ── Page 1 ────────────────────────────────────────────────────────────────
    def draw_page(canvas, paragraphs, page_num=1):
        # Background stationery image
        if os.path.exists(SNOOPY_PATH):
            canvas.drawImage(SNOOPY_PATH, 0, 0, width=W, height=H,
                             preserveAspectRatio=False)
        else:
            # Fallback: cream background
            canvas.setFillColor(CREAM)
            canvas.rect(0, 0, W, H, fill=1, stroke=0)

        # ── Date (top right of paper area) ───────────────────────────────────
        y = CONTENT_TOP - 4
        if released_at:
            date_str = f"{released_at.day} {released_at.strftime('%B %Y')}"
            canvas.setFont("Times-Italic", 8)
            canvas.setFillColor(BROWN)
            canvas.drawRightString(RIGHT, y, date_str)
        y -= 18

        # ── "For <name>," ─────────────────────────────────────────────────────
        canvas.setFont("Times-Italic", 11)
        canvas.setFillColor(BROWN)
        canvas.drawString(LEFT, y, f"For {recipient_name},")
        y -= 20

        # ── Title ─────────────────────────────────────────────────────────────
        canvas.setFont("Times-BoldItalic", 16)
        canvas.setFillColor(ROSE)
        # Wrap title if it's long
        if canvas.stringWidth(title, "Times-BoldItalic", 16) > TEXT_WIDTH:
            canvas.setFont("Times-BoldItalic", 13)
        canvas.drawString(LEFT, y, title)
        y -= 10

        # ── Thin rule ─────────────────────────────────────────────────────────
        canvas.setStrokeColor(RULE)
        canvas.setLineWidth(0.5)
        canvas.line(LEFT, y, RIGHT, y)
        y -= 16

        # ── Body paragraphs ───────────────────────────────────────────────────
        canvas.setFont("Times-Roman", 11)
        canvas.setFillColor(INK)
        line_height = 17
        para_gap    = 10

        def draw_wrapped_text(text, x, start_y, max_w, font, size, lh):
            """Draw text with word-wrap. Returns final y."""
            words = text.split()
            line = ""
            cy = start_y
            canvas.setFont(font, size)
            for word in words:
                test = (line + " " + word).strip()
                if canvas.stringWidth(test, font, size) <= max_w:
                    line = test
                else:
                    if cy < CONTENT_BOTTOM + 20:
                        return cy  # stop if we hit bottom
                    canvas.drawString(x, cy, line)
                    cy -= lh
                    line = word
            if line:
                if cy >= CONTENT_BOTTOM + 20:
                    canvas.drawString(x, cy, line)
                    cy -= lh
            return cy

        for para in paragraphs:
            if y < CONTENT_BOTTOM + 40:
                break
            lines = para.split("\n")
            for line in lines:
                line = line.strip()
                if not line:
                    y -= para_gap // 2
                    continue
                y = draw_wrapped_text(line, LEFT, y, TEXT_WIDTH,
                                      "Times-Roman", 11, line_height)
                if y < CONTENT_BOTTOM + 40:
                    break
            y -= para_gap

        # ── Signature ─────────────────────────────────────────────────────────
        sig_y = CONTENT_BOTTOM + 90
        canvas.setStrokeColor(RULE)
        canvas.setLineWidth(0.4)
        canvas.line(RIGHT - 120, sig_y + 4, RIGHT, sig_y + 4)
        canvas.setFont("Times-Italic", 11)
        canvas.setFillColor(ROSE)
        canvas.drawRightString(RIGHT, sig_y - 10, "With lots of love,")
        canvas.setFont("Times-BoldItalic", 13)
        canvas.drawRightString(RIGHT, sig_y - 26, "Saniya \u2661")

    # Parse content
    paragraphs = _strip_html(content)

    draw_page(c, paragraphs)
    c.showPage()
    c.save()

    return buffer.getvalue()
