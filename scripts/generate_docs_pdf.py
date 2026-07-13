from __future__ import annotations

import re
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    KeepTogether,
    ListFlowable,
    ListItem,
    PageBreak,
    PageTemplate,
    Paragraph,
    Preformatted,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs" / "project"
OUTPUT = ROOT / "output" / "pdf"

INVENTORY = DOCS / "documentation-inventory.md"
FULL_PACKET = [
    DOCS / "README.md",
    DOCS / "documentation-inventory.md",
    DOCS / "prd.md",
    DOCS / "trd.md",
    DOCS / "mvp-and-deployment-strategy.md",
    DOCS / "architecture.md",
    DOCS / "data-flow-diagrams.md",
    DOCS / "software-inventory-sbom.md",
    DOCS / "api-spec.md",
    DOCS / "data-model.md",
    DOCS / "setup-local-development.md",
    DOCS / "threat-model.md",
    DOCS / "security-controls-matrix.md",
    DOCS / "data-classification-privacy.md",
    DOCS / "llm-safety-prompt-injection-policy.md",
    DOCS / "detection-mapping-methodology.md",
    DOCS / "detection-validation-workflow.md",
    DOCS / "rule-catalog.md",
    DOCS / "prompt-specification.md",
    DOCS / "model-evaluation-plan.md",
    DOCS / "knowledge-update-plan.md",
    ROOT / "docs" / "splunk-integration.md",
    DOCS / "webhook-contract.md",
    DOCS / "attack-navigator-export-spec.md",
    DOCS / "test-strategy.md",
    DOCS / "runbook.md",
    DOCS / "roadmap.md",
    DOCS / "known-limitations-assumptions.md",
    DOCS / "decision-log-adrs.md",
    DOCS / "legacy-tdr-review.md",
    DOCS / "public-private-repo-strategy.md",
    DOCS / "backlog-user-story-map.md",
    DOCS / "user-journey-map.md",
    DOCS / "wireframes-screen-inventory.md",
    DOCS / "success-metrics-plan.md",
]


def build_styles():
    sample = getSampleStyleSheet()
    return {
        "h1": ParagraphStyle(
            "h1",
            parent=sample["Heading1"],
            fontName="Helvetica-Bold",
            fontSize=20,
            leading=24,
            spaceBefore=10,
            spaceAfter=10,
            textColor=colors.HexColor("#172026"),
        ),
        "h2": ParagraphStyle(
            "h2",
            parent=sample["Heading2"],
            fontName="Helvetica-Bold",
            fontSize=15,
            leading=19,
            spaceBefore=12,
            spaceAfter=7,
            textColor=colors.HexColor("#24313a"),
        ),
        "h3": ParagraphStyle(
            "h3",
            parent=sample["Heading3"],
            fontName="Helvetica-Bold",
            fontSize=12,
            leading=15,
            spaceBefore=9,
            spaceAfter=5,
            textColor=colors.HexColor("#0f766e"),
        ),
        "body": ParagraphStyle(
            "body",
            parent=sample["BodyText"],
            fontName="Helvetica",
            fontSize=9,
            leading=12,
            spaceAfter=5,
            alignment=TA_LEFT,
        ),
        "bullet": ParagraphStyle(
            "bullet",
            parent=sample["BodyText"],
            fontName="Helvetica",
            fontSize=9,
            leading=12,
            leftIndent=12,
            bulletIndent=4,
            spaceAfter=3,
        ),
        "code": ParagraphStyle(
            "code",
            parent=sample["Code"],
            fontName="Courier",
            fontSize=7,
            leading=9,
            textColor=colors.HexColor("#20272d"),
            backColor=colors.HexColor("#f4f6f8"),
            borderColor=colors.HexColor("#d9dee2"),
            borderPadding=5,
            borderWidth=0.5,
            spaceBefore=4,
            spaceAfter=7,
        ),
        "coverTitle": ParagraphStyle(
            "coverTitle",
            parent=sample["Title"],
            fontName="Helvetica-Bold",
            fontSize=24,
            leading=29,
            alignment=TA_CENTER,
            textColor=colors.HexColor("#172026"),
            spaceAfter=10,
        ),
        "coverSub": ParagraphStyle(
            "coverSub",
            parent=sample["BodyText"],
            fontName="Helvetica",
            fontSize=11,
            leading=15,
            alignment=TA_CENTER,
            textColor=colors.HexColor("#61707c"),
        ),
        "tableCell": ParagraphStyle(
            "tableCell",
            parent=sample["BodyText"],
            fontName="Helvetica",
            fontSize=7,
            leading=9,
        ),
        "tableHead": ParagraphStyle(
            "tableHead",
            parent=sample["BodyText"],
            fontName="Helvetica-Bold",
            fontSize=7,
            leading=9,
            textColor=colors.white,
        ),
    }


STYLES = build_styles()


def on_page(canvas, doc):
    canvas.saveState()
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(colors.HexColor("#61707c"))
    canvas.drawString(inch * 0.65, 0.45 * inch, "Detection Mapper")
    canvas.drawRightString(LETTER[0] - inch * 0.65, 0.45 * inch, f"Page {doc.page}")
    canvas.restoreState()


def make_doc(path: Path, title: str):
    doc = BaseDocTemplate(
        str(path),
        pagesize=LETTER,
        rightMargin=0.65 * inch,
        leftMargin=0.65 * inch,
        topMargin=0.65 * inch,
        bottomMargin=0.65 * inch,
    )
    frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="normal")
    doc.addPageTemplates([PageTemplate(id="default", frames=[frame], onPage=on_page)])
    return doc


def inline_markup(text: str) -> str:
    text = escape(text)
    text = re.sub(r"`([^`]+)`", r"<font name='Courier'>\1</font>", text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", text)
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    return text


def paragraph(text: str, style_name: str = "body"):
    return Paragraph(inline_markup(text), STYLES[style_name])


def parse_table(lines: list[str]):
    rows = []
    for line in lines:
        cells = [cell.strip() for cell in line.strip().strip("|").split("|")]
        rows.append(cells)

    if len(rows) >= 2 and all(set(cell) <= {"-", ":"} for cell in rows[1]):
        rows.pop(1)

    col_count = max(len(row) for row in rows)
    normalized = [row + [""] * (col_count - len(row)) for row in rows]
    data = []
    for row_index, row in enumerate(normalized):
        style = "tableHead" if row_index == 0 else "tableCell"
        data.append([Paragraph(inline_markup(cell), STYLES[style]) for cell in row])

    table = Table(data, repeatRows=1, hAlign="LEFT")
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#24313a")),
                ("GRID", (0, 0), (-1, -1), 0.25, colors.HexColor("#d9dee2")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 4),
                ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]
        )
    )
    return table


def flush_paragraph(buffer: list[str], story: list):
    if buffer:
        story.append(paragraph(" ".join(buffer)))
        buffer.clear()


def markdown_to_flowables(markdown: str):
    story = []
    paragraph_buffer: list[str] = []
    table_buffer: list[str] = []
    code_buffer: list[str] = []
    bullet_buffer: list[str] = []
    in_code = False

    def flush_table():
        if table_buffer:
            story.append(parse_table(table_buffer))
            story.append(Spacer(1, 7))
            table_buffer.clear()

    def flush_bullets():
        if bullet_buffer:
            items = [ListItem(paragraph(item, "bullet")) for item in bullet_buffer]
            story.append(ListFlowable(items, bulletType="bullet", leftIndent=12, bulletFontSize=6))
            bullet_buffer.clear()

    def flush_code():
        if code_buffer:
            text = "\n".join(code_buffer).strip("\n")
            if text:
                story.append(Preformatted(text, STYLES["code"]))
            code_buffer.clear()

    for raw_line in markdown.splitlines():
        line = raw_line.rstrip()

        if line.startswith("```"):
            if in_code:
                flush_code()
                in_code = False
            else:
                flush_paragraph(paragraph_buffer, story)
                flush_table()
                flush_bullets()
                in_code = True
            continue

        if in_code:
            code_buffer.append(line)
            continue

        if not line.strip():
            flush_paragraph(paragraph_buffer, story)
            flush_table()
            flush_bullets()
            story.append(Spacer(1, 3))
            continue

        if line.startswith("|") and line.endswith("|"):
            flush_paragraph(paragraph_buffer, story)
            flush_bullets()
            table_buffer.append(line)
            continue

        flush_table()

        heading = re.match(r"^(#{1,3})\s+(.*)", line)
        if heading:
            flush_paragraph(paragraph_buffer, story)
            flush_bullets()
            level = len(heading.group(1))
            story.append(paragraph(heading.group(2), f"h{level}"))
            continue

        bullet = re.match(r"^\s*[-*]\s+(.*)", line)
        if bullet:
            flush_paragraph(paragraph_buffer, story)
            bullet_buffer.append(bullet.group(1))
            continue

        numbered = re.match(r"^\s*\d+\.\s+(.*)", line)
        if numbered:
            flush_paragraph(paragraph_buffer, story)
            bullet_buffer.append(numbered.group(1))
            continue

        flush_bullets()
        paragraph_buffer.append(line)

    flush_paragraph(paragraph_buffer, story)
    flush_table()
    flush_bullets()
    flush_code()
    return story


def cover(title: str, subtitle: str):
    return [
        Spacer(1, 2.2 * inch),
        Paragraph(title, STYLES["coverTitle"]),
        Paragraph(subtitle, STYLES["coverSub"]),
        Spacer(1, 0.3 * inch),
        Paragraph("Generated from repository Markdown sources.", STYLES["coverSub"]),
        PageBreak(),
    ]


def build_pdf(sources: list[Path], output_path: Path, title: str, subtitle: str):
    story = cover(title, subtitle)
    for index, source in enumerate(sources):
        if index > 0:
            story.append(PageBreak())
        display_name = source.relative_to(ROOT)
        story.append(KeepTogether([paragraph(str(display_name), "h1"), Spacer(1, 6)]))
        story.extend(markdown_to_flowables(source.read_text(encoding="utf-8")))

    doc = make_doc(output_path, title)
    doc.build(story)


def main():
    if not INVENTORY.exists():
        print("Private docs are not present; skipping private PDF generation.")
        return

    OUTPUT.mkdir(parents=True, exist_ok=True)
    build_pdf(
        [INVENTORY],
        OUTPUT / "detection-mapper-documentation-inventory.pdf",
        "Detection Mapper Documentation Inventory",
        "Recommended rebuild documentation set",
    )
    build_pdf(
        FULL_PACKET,
        OUTPUT / "detection-mapper-project-docs.pdf",
        "Detection Mapper Project Documentation",
        "Initial rebuild packet for local and enterprise POC planning",
    )


if __name__ == "__main__":
    main()
