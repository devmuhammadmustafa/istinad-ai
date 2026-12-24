import os

import psycopg
from pgvector import Vector
from pgvector.psycopg import register_vector
from psycopg.rows import dict_row

from app import config, models


def connect():
    return psycopg.connect(
        host=os.getenv("DB_HOST", "127.0.0.1"),
        port=int(os.getenv("DB_PORT", "5447")),
        dbname="istinad",
        user="istinad",
        password=os.environ["POSTGRES_PASSWORD"],
        connect_timeout=5,
        row_factory=dict_row,
    )


def prepare_index(document_id: str, chunks: list[dict]):
    if not chunks:
        raise ValueError("PDF-də oxuna bilən mətn tapılmadı.")

    with connect() as db:
        db.execute("CREATE EXTENSION IF NOT EXISTS vector")
        db.execute("""
            CREATE TABLE IF NOT EXISTS chunks (
                document_id text NOT NULL,
                id integer NOT NULL,
                page integer NOT NULL,
                content text NOT NULL,
                embedding vector(1024) NOT NULL,
                PRIMARY KEY (document_id, id)
            )
        """)
        row = db.execute(
            "SELECT count(*) AS total FROM chunks WHERE document_id = %s",
            (document_id,),
        ).fetchone()
        if row["total"] == len(chunks):
            return

    # Modeli gözləyərkən DB bağlantısını açıq saxlamırıq.
    texts = []
    for chunk in chunks:
        texts.append(chunk["text"])
    vectors = models.embed(texts)

    with connect() as db:
        register_vector(db)
        for position, chunk in enumerate(chunks):
            db.execute(
                """
                INSERT INTO chunks (document_id, id, page, content, embedding)
                VALUES (%s, %s, %s, %s, %s)
                ON CONFLICT (document_id, id) DO NOTHING
                """,
                (
                    document_id,
                    chunk["id"],
                    chunk["page"],
                    chunk["text"],
                    Vector(vectors[position]),
                ),
            )


def search(document_id: str, vector: list[float]):
    with connect() as db:
        register_vector(db)
        query = Vector(vector)
        result = db.execute(
            """
            SELECT id, page, content AS text, 1 - (embedding <=> %s) AS score
            FROM chunks
            WHERE document_id = %s
            ORDER BY embedding <=> %s, id
            LIMIT %s
            """,
            (query, document_id, query, config.TOP_K),
        )
        return result.fetchall()
