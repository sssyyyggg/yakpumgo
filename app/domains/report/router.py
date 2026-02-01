from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.db import get_db
from .schemas import ReportCode, ReportType
from .service import export_report_xlsx

router = APIRouter(prefix="/reports", tags=["reports"])

@router.get("/export")
def export(
    code: ReportCode = Query(...),
    type: ReportType = Query(ReportType.DAILY),
    start: str | None = Query(None, description="YYYY-MM-DD (optional)"),
    end: str | None = Query(None, description="YYYY-MM-DD (optional, exclusive)"),
    db: Session = Depends(get_db),
):
    return export_report_xlsx(db, code=code, type=type, start=start, end=end)
