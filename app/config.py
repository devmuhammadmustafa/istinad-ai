import os
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / ".env")

PDF_PATH = ROOT / "data" / "labor-code.pdf"
PROVIDER = os.getenv("AI_PROVIDER", "ollama")
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
OPENAI_KEY = os.getenv("OPENAI_API_KEY", "")

if PROVIDER == "ollama":
    CHAT_MODEL = os.getenv("OLLAMA_MODEL", "qwen3:4b-instruct-2507-q4_K_M")
    EMBEDDING_MODEL = "bge-m3"
elif PROVIDER == "openai":
    CHAT_MODEL = os.getenv("OPENAI_MODEL", "gpt-4.1-mini")
    EMBEDDING_MODEL = "text-embedding-3-small"
    if not OPENAI_KEY:
        raise ValueError("OpenAI rejimi üçün OPENAI_API_KEY lazımdır.")
else:
    raise ValueError("AI_PROVIDER yalnız ollama və ya openai ola bilər.")

DIMENSIONS = 1024
TOP_K = 6
