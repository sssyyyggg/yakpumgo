# app/domains/handover/utils_gs1.py
from __future__ import annotations

import re
from datetime import datetime
from typing import Optional

GS1_RE = re.compile(r"\((\d{2})\)([^()]+)")


def parse_gs1(raw: str) -> dict:
    raw = (raw or "").strip()
    out: dict[str, str] = {}

    for m in GS1_RE.finditer(raw):
        ai = m.group(1)
        val = m.group(2)
        if ai and val:
            out[ai] = val

    gtin = out.get("01") or raw
    exp_raw = out.get("17")  # YYMMDD
    expires_at: Optional[datetime] = None
    if exp_raw and re.fullmatch(r"\d{6}", exp_raw):
        yy = int(exp_raw[:2])
        mm = int(exp_raw[2:4])
        dd = int(exp_raw[4:6])
        expires_at = datetime(2000 + yy, mm, dd)

    return {
        "raw": raw,
        "gtin": gtin,
        "expires_at": expires_at,
        "lot": out.get("10"),
        "serial": out.get("21"),
    }
