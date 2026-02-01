from enum import Enum

class ReportType(str, Enum):
    DAILY = "DAILY"
    WEEKLY = "WEEKLY"
    MONTHLY = "MONTHLY"

class ReportCode(str, Enum):
    INVENTORY = "INVENTORY" # 재고
    EXPIRY = "EXPIRY" # 유효기한
    TEMPERATURE = "TEMPERATURE" # 온도
    CONTROLLED = "CONTROLLED" # 향정
    HANDOVER = "HANDOVER" # 인수인계
    ACTIVITY = "ACTIVITY" # 활동로그
