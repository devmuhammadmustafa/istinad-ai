import hashlib

from pypdf import PdfReader

from app import config


def read_pages():
    reader = PdfReader(config.PDF_PATH)
    pages = []
    for page in reader.pages:
        text = page.extract_text()
        pages.append(text)
    return pages


def split_pages(pages: list[str], size=1000, overlap=200):
    if size <= 0 or overlap < 0 or overlap >= size:
        raise ValueError("Mətn parçasının ölçüsü və ya üst-üstə düşən hissə yanlışdır.")

    chunks = []
    for page_number, text in enumerate(pages, start=1):
        start = 0
        while start < len(text):
            end = start + size
            part = text[start:end]
            if part.strip():
                chunk = {
                    "id": len(chunks) + 1,
                    "page": page_number,
                    "text": part,
                }
                chunks.append(chunk)
            if end >= len(text):
                break
            start = end - overlap
    return chunks


def index_id():
    # Model və ya PDF dəyişdikdə köhnə vektorları istifadə etmirik.
    version = "v1:1000:200:" + config.PROVIDER + ":" + config.EMBEDDING_MODEL
    digest = hashlib.sha256(config.PDF_PATH.read_bytes())
    digest.update(version.encode())
    return digest.hexdigest()
