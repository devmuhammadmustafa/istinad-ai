import logging
from contextlib import asynccontextmanager
from time import perf_counter

import httpx
import psycopg
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, Field

from app import assistant, config, database, document

logger = logging.getLogger(__name__)

pages = document.read_pages()
chunks = document.split_pages(pages)
document_id = document.index_id()


@asynccontextmanager
async def lifespan(app: FastAPI):
    database.prepare_index(document_id, chunks)
    yield


app = FastAPI(title="İstinad AI", lifespan=lifespan)


class Turn(BaseModel):
    question: str = Field(max_length=800)
    answer: str = Field(max_length=4000)


class Question(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    question: str = Field(min_length=1, max_length=800)
    history: list[Turn] = Field(default_factory=list, max_length=20)


@app.get("/api/document")
def get_document():
    return {
        "title": "Əmək Məcəlləsindən çıxarış",
        "pages": pages,
        "chunks": len(chunks),
        "provider": config.PROVIDER,
        "model": config.CHAT_MODEL,
        "embedding": config.EMBEDDING_MODEL,
    }


@app.get("/api/document/pdf")
def get_pdf():
    return FileResponse(config.PDF_PATH, media_type="application/pdf")


@app.post("/api/chat")
def chat(request: Question):
    start = perf_counter()
    history = []
    for turn in request.history:
        history.append(turn.model_dump())
    try:
        result = assistant.reply(request.question, history, document_id, chunks)
    except (
        httpx.HTTPError,
        psycopg.Error,
        ValueError,
        KeyError,
        IndexError,
        TypeError,
    ) as error:
        logger.warning("Chat error: %s", type(error).__name__)
        raise HTTPException(
            status_code=503,
            detail="Model və ya baza cavab vermədi. Bağlantını yoxlayıb yenidən cəhd edin.",
        ) from error
    result["elapsed_ms"] = round((perf_counter() - start) * 1000)
    return result


dist = config.ROOT / "web" / "dist"
if dist.is_dir():
    app.mount("/", StaticFiles(directory=dist, html=True), name="web")
