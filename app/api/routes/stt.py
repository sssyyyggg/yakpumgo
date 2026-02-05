import os
import httpx
from typing import Optional
from fastapi import APIRouter, File, Form, UploadFile, HTTPException
from starlette.responses import JSONResponse

router = APIRouter(prefix="/stt", tags=["stt"])

GMS_API_KEY = os.getenv("GMS_API_KEY")
GMS_STT_URL = os.getenv("GMS_STT_URL")

@router.post("/memo")
async def stt_memo(
    file: UploadFile = File(...),
    language: str = Form(default="ko"),
    session_id: Optional[str] = Form(default=None),
    user_id: Optional[str] = Form(default=None),
):
    if not GMS_API_KEY:
        raise HTTPException(status_code=500, detail="GMS_API_KEY is not configured")

    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Empty file")

    filename = file.filename or "audio.webm"
    content_type = file.content_type or "application/octet-stream"

    form = {
        "model": "whisper-1",
        "language": language,
    }

    files = {
        "file": (filename, data, content_type),
    }

    headers = {
        "Authorization": f"Bearer {GMS_API_KEY}",
        "Accept": "application/json",
    }

    async with httpx.AsyncClient(timeout=60.0) as client:
        resp = await client.post(GMS_STT_URL, data=form, files=files, headers=headers)

    if resp.status_code >= 400:
        raise HTTPException(status_code=502, detail=f"GMS STT error: {resp.status_code} {resp.text}")

    payload = resp.json()
    text = payload.get("text")
    if not isinstance(text, str):
        raise HTTPException(status_code=502, detail="GMS response missing 'text'")

    return JSONResponse({"text": text})
