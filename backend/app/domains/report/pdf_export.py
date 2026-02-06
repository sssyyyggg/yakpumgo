from __future__ import annotations

import io
import os
from dataclasses import dataclass
from datetime import datetime, timezone, timedelta
from typing import Any, Iterable

from fastapi import HTTPException
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.units import mm

KST = timezone(timedelta(hours=9))

DEFAULT_KR_FONT_PATHS = [
    os.path.join("app", "assets", "fonts", "NotoSansKR-Regular.ttf"),
]

@dataclass
class PdfTableSpec:
    title: str
    subtitle: str | None
    headers: list[str]
    rows: list[list[Any]]
    landscape: bool = True


def _try_register_korean_font() -> str:
    """
    ReportLab 기본 폰트(Helvetica)는 한글이 깨짐.
    폰트 파일이 있으면 등록해서 사용.
    """
    for path in DEFAULT_KR_FONT_PATHS:
        if os.path.exists(path):
            font_name = "NotoSansKR"
            try:
                pdfmetrics.registerFont(TTFont(font_name, path))
                return font_name
            except Exception:
                continue
    # 폰트가 없으면 기본 폰트 사용
    print(DEFAULT_KR_FONT_PATHS)
    return "Helvetica"


def _coerce_cell(v: Any) -> str:
    if v is None:
        return ""
    if isinstance(v, datetime):
        # tz-aware면 KST로 변환 후 문자열
        if v.tzinfo is not None:
            v = v.astimezone(KST)
        return v.strftime("%Y-%m-%d %H:%M:%S")
    return str(v)


def render_pdf_table(spec: PdfTableSpec) -> bytes:
    """
    표 기반 PDF 생성. (엑셀 유사한 스타일)
    """
    buf = io.BytesIO()

    page_size = landscape(A4) if spec.landscape else A4
    doc = SimpleDocTemplate(
        buf,
        pagesize=page_size,
        leftMargin=12 * mm,
        rightMargin=12 * mm,
        topMargin=12 * mm,
        bottomMargin=12 * mm,
        title=spec.title,
    )

    font_name = _try_register_korean_font()
    styles = getSampleStyleSheet()
    title_style = styles["Title"]
    title_style.fontName = font_name

    normal_style = styles["Normal"]
    normal_style.fontName = font_name
    normal_style.fontSize = 10
    normal_style.leading = 13

    story: list[Any] = []
    story.append(Paragraph(spec.title, title_style))
    if spec.subtitle:
        story.append(Spacer(1, 6))
        story.append(Paragraph(spec.subtitle, normal_style))
    story.append(Spacer(1, 10))

    data = [spec.headers]
    for r in spec.rows:
        data.append([_coerce_cell(x) for x in r])

    # 표 생성
    table = Table(data, repeatRows=1)  # 헤더 반복
    table.setStyle(
        TableStyle(
            [
                ("FONTNAME", (0, 0), (-1, -1), font_name),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1F2937")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("ALIGN", (0, 0), (-1, 0), "CENTER"),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("GRID", (0, 0), (-1, -1), 0.25, colors.HexColor("#D1D5DB")),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F9FAFB")]),
                ("LEFTPADDING", (0, 0), (-1, -1), 4),
                ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                ("TOPPADDING", (0, 0), (-1, -1), 2),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
            ]
        )
    )

    story.append(table)
    doc.build(story)

    return buf.getvalue()
