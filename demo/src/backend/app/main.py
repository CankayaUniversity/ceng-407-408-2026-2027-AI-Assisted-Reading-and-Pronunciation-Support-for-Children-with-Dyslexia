"""FastAPI entry point for the Okuma Dostum demo.

Privacy (KVKK): uploaded recordings are written to a temporary file only
for as long as Whisper needs it and are deleted in a ``finally`` block.
Audio is never stored permanently or logged.
"""

from __future__ import annotations

import logging
import os
import tempfile
from contextlib import asynccontextmanager
from typing import Annotated, Protocol

from fastapi import Depends, FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .alignment import DEFAULT_THRESHOLD, align, align_segment
from .asr import DEFAULT_MODEL_SIZE, Transcription, WhisperTranscriber
from .syllabifier import syllabify
from .text_utils import tokenize

logger = logging.getLogger("uvicorn.error")  # shows up in the uvicorn console

MAX_AUDIO_BYTES = 10 * 1024 * 1024  # 10 MB is several minutes of webm/opus
ALLOWED_CONTENT_TYPES = {
    "audio/webm",
    "video/webm",  # some browsers label audio-only webm this way
    "audio/wav",
    "audio/x-wav",
    "audio/wave",
    "audio/vnd.wave",
    "audio/mp4",  # Safari MediaRecorder
    "audio/x-m4a",
    "application/octet-stream",
}
SUFFIX_BY_TYPE = {
    "audio/webm": ".webm",
    "video/webm": ".webm",
    "audio/mp4": ".m4a",
    "audio/x-m4a": ".m4a",
}

CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]


class Transcriber(Protocol):
    def transcribe(self, audio_path: str) -> Transcription: ...


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Loading Whisper model '%s'...", DEFAULT_MODEL_SIZE)
    app.state.transcriber = WhisperTranscriber()
    logger.info("Whisper model '%s' ready.", app.state.transcriber.model_size)
    yield


app = FastAPI(title="Okuma Dostum API", version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


def get_transcriber(request: Request) -> Transcriber:
    transcriber = getattr(request.app.state, "transcriber", None)
    if transcriber is None:
        raise HTTPException(status_code=503, detail="Konuşma tanıma modeli henüz hazır değil.")
    return transcriber


def _base_content_type(content_type: str | None) -> str:
    # "audio/webm;codecs=opus" -> "audio/webm"
    return (content_type or "application/octet-stream").split(";")[0].strip().lower()


def _suffix_for(upload: UploadFile, content_type: str) -> str:
    ext = os.path.splitext(upload.filename or "")[1].lower()
    if ext in {".webm", ".wav", ".m4a", ".mp4", ".ogg"}:
        return ext
    return SUFFIX_BY_TYPE.get(content_type, ".wav")


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}


def _transcribe_upload(audio: UploadFile, transcriber: Transcriber) -> Transcription:
    """Validate an uploaded recording and transcribe it.

    The audio only exists in a temporary file while Whisper reads it; the
    file is removed in ``finally`` whatever happens (KVKK).
    """
    content_type = _base_content_type(audio.content_type)
    if content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=415, detail="Desteklenmeyen ses biçimi.")

    data = audio.file.read(MAX_AUDIO_BYTES + 1)
    if not data:
        raise HTTPException(status_code=400, detail="Ses kaydı boş.")
    if len(data) > MAX_AUDIO_BYTES:
        raise HTTPException(status_code=413, detail="Ses kaydı çok uzun.")

    tmp_path: str | None = None
    try:
        with tempfile.NamedTemporaryFile(
            delete=False, suffix=_suffix_for(audio, content_type)
        ) as tmp:
            tmp_path = tmp.name
            tmp.write(data)
        del data

        try:
            return transcriber.transcribe(tmp_path)
        except Exception as exc:  # decoding errors from PyAV, corrupt files, ...
            logger.warning("Transcription failed: %s", type(exc).__name__)
            raise HTTPException(status_code=400, detail="Ses kaydı işlenemedi.") from exc
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)


@app.post("/api/analyze")
def analyze(
    audio: Annotated[UploadFile, File(description="Recording (webm or wav)")],
    target_text: Annotated[str, Form(description="Text the child was asked to read")],
    transcriber: Annotated[Transcriber, Depends(get_transcriber)],
    threshold: Annotated[float, Form(ge=0, le=100)] = DEFAULT_THRESHOLD,
) -> dict:
    """Whole-text mode: compare one full recording with the whole text."""
    if not target_text.strip():
        raise HTTPException(status_code=422, detail="Hedef metin boş olamaz.")
    transcription = _transcribe_upload(audio, transcriber)
    try:
        result = align(target_text, transcription.text, threshold=threshold)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail="Hedef metinde kelime bulunamadı.") from exc
    return {"transcript": transcription.text, **result}


@app.post("/api/check")
def check(
    audio: Annotated[UploadFile, File(description="One spoken segment (wav)")],
    expected_text: Annotated[
        str, Form(description="Upcoming words, starting at the child's current word")
    ],
    transcriber: Annotated[Transcriber, Depends(get_transcriber)],
    threshold: Annotated[float, Form(ge=0, le=100)] = DEFAULT_THRESHOLD,
) -> dict:
    """Live reading mode: check one short segment against the next words."""
    if not expected_text.strip():
        raise HTTPException(status_code=422, detail="Beklenen kelimeler boş olamaz.")
    transcription = _transcribe_upload(audio, transcriber)
    try:
        result = align_segment(expected_text, transcription.text, threshold=threshold)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail="Beklenen kelime bulunamadı.") from exc
    return {"transcript": transcription.text, **result}


class SyllabifyRequest(BaseModel):
    text: str = Field(min_length=1, max_length=5000)


@app.post("/api/syllabify")
def syllabify_text(body: SyllabifyRequest) -> dict:
    """Split a text into display words and their syllables.

    The frontend uses this word list as the canonical tokenization of a
    reading text, so live-reading offsets match the backend exactly.
    """
    words = [{"target": tok, "syllables": syllabify(tok)} for tok in tokenize(body.text)]
    if not words:
        raise HTTPException(status_code=422, detail="Metinde kelime bulunamadı.")
    return {"words": words}
