import re
from dataclasses import dataclass
from typing import Optional


def is_valid(text: str) -> bool:
    # gs-128 형식이 맞는지 검사(단, 여러 정보가 아닌 GTIN이라도 정보 있으면 일단 True)
    pattern = re.compile(r"\((\d{2})\)\s*([0-9]+)")
    matches = pattern.findall(text)
    if not matches:
        return False
    return True


@dataclass(frozen=True)
class DrugIdentifier:
    GTIN: str               # 상품식별코드
    LOT: Optional[str]      # 제조번호
    ID: Optional[str]       # 고유식별자
    exp: Optional[str]      # 유효기한 YYMMDD

    _pattern = re.compile(r"\((\d{2})\)\s*([0-9]+)")

    @classmethod
    def from_string(cls, text: str) -> "CodeValue":
        matches = cls._pattern.findall(text)
        if not matches:
            raise ValueError("Invalid format")
        GTIN, LOT, ID, exp = None, None, None, None
        for match in matches:
            if match[0] == '01':
                GTIN = match[1]
            elif match[0] == '10':
                LOT = match[1]
            elif match[0] == '17':
                exp = match[1]
            elif match [0] == '21':
                ID = match[1]

        return cls(GTIN=GTIN, LOT=LOT, ID=ID, exp=exp)