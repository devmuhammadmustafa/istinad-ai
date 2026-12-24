import json

import httpx

from app import config


def post(url: str, payload: dict):
    headers = {}
    if config.PROVIDER == "openai":
        headers["Authorization"] = "Bearer " + config.OPENAI_KEY

    response = httpx.post(
        url, headers=headers, json=payload, timeout=180, trust_env=False
    )
    response.raise_for_status()
    return response.json()


def embed(texts: list[str]) -> list[list[float]]:
    if config.PROVIDER == "ollama":
        payload = {"model": config.EMBEDDING_MODEL, "input": texts}
        result = post(config.OLLAMA_URL + "/api/embed", payload)
        vectors = result["embeddings"]
    else:
        payload = {
            "model": config.EMBEDDING_MODEL,
            "input": texts,
            "dimensions": config.DIMENSIONS,
        }
        result = post("https://api.openai.com/v1/embeddings", payload)
        vectors = []
        for item in result["data"]:
            vectors.append(item["embedding"])

    if len(vectors) != len(texts):
        raise ValueError("Vektorların sayı uyğun gəlmir.")
    for vector in vectors:
        if len(vector) != config.DIMENSIONS:
            raise ValueError("Vektorun ölçüsü uyğun gəlmir.")
    return vectors


def ask_json(instructions: str, data: dict) -> dict:
    messages = [
        {"role": "system", "content": instructions},
        {"role": "user", "content": json.dumps(data, ensure_ascii=False)},
    ]
    if config.PROVIDER == "ollama":
        payload = {
            "model": config.CHAT_MODEL,
            "messages": messages,
            "format": "json",
            "stream": False,
            "options": {"temperature": 0, "num_ctx": 8192, "num_predict": 650},
        }
        result = post(config.OLLAMA_URL + "/api/chat", payload)
        content = result["message"]["content"]
    else:
        payload = {
            "model": config.CHAT_MODEL,
            "messages": messages,
            "response_format": {"type": "json_object"},
            "temperature": 0,
            "max_completion_tokens": 650,
        }
        result = post("https://api.openai.com/v1/chat/completions", payload)
        content = result["choices"][0]["message"]["content"]

    parsed = json.loads(content)
    if not isinstance(parsed, dict):
        raise TypeError("Model JSON obyekti qaytarmadı.")
    return parsed
