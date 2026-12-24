from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

import main
from app import assistant, config, database, document, models


def test_chunk_overlap_and_pages():
    chunks = document.split_pages(["abcdef", "", "gh"], size=4, overlap=2)
    assert chunks == [
        {"id": 1, "page": 1, "text": "abcd"},
        {"id": 2, "page": 1, "text": "cdef"},
        {"id": 3, "page": 3, "text": "gh"},
    ]
    with pytest.raises(ValueError):
        document.split_pages(["abc"], size=2, overlap=2)


def test_document():
    assert len(main.pages) == 8
    assert len(main.chunks) == 27
    assert main.chunks[12]["page"] == 4
    assert "Maddə 131" in main.chunks[12]["text"]


def test_memory_is_per_conversation():
    history = [{"question": "Mənim adım Əlidir", "answer": "Salam"}]
    assert assistant.remember_name("Adım nədir?", history) != assistant.remember_name(
        "Adım nədir?", []
    )
    assert (
        assistant.remember_name("Adım nədir?", [])
        == "Bu söhbətdə adınızı hələ deməmisiniz."
    )


def test_two_queries_and_best_score():
    first = [{"id": 2, "score": 0.6}, {"id": 1, "score": 0.7}]
    second = [{"id": 2, "score": 0.8}]
    with (
        patch.object(models, "embed", return_value=[[1], [2]]) as embed,
        patch.object(database, "search", side_effect=[first, second]),
    ):
        results = assistant.search_document("sample", "original", "rewritten")
    embed.assert_called_once_with(["original", "rewritten"])
    assert results == [{"id": 2, "score": 0.8}, {"id": 1, "score": 0.7}]


@pytest.mark.parametrize("sources", [[], [999], [1, 999], ["1"], [True]])
def test_reject_unknown_sources(sources):
    response = {"answer": "Unsupported", "sources": sources}
    with patch.object(models, "ask_json", return_value=response):
        answer, ids = assistant.grounded_answer("q", "q", main.chunks[:1])
    assert answer == assistant.NO_EVIDENCE
    assert ids == []


def test_page_action_and_input_validation():
    route = {"action": "page", "page": 4}
    answer = {"answer": "Cavab", "sources": [13, 13]}
    with patch.object(database, "prepare_index"), TestClient(main.app) as client:
        assert client.post("/api/chat", json={"question": " "}).status_code == 422
        with patch.object(models, "ask_json", side_effect=[route, answer]):
            result = client.post(
                "/api/chat", json={"question": "4-cü səhifəni izah et"}
            )
    assert result.status_code == 200
    assert result.json()["sources"] == [13]
    for hit in result.json()["results"]:
        assert hit["page"] == 4


def test_provider_indexes_are_separate(monkeypatch):
    monkeypatch.setattr(config, "PROVIDER", "ollama")
    local_id = document.index_id()
    monkeypatch.setattr(config, "PROVIDER", "openai")
    assert local_id != document.index_id()


def test_openai_requests_are_mocked(monkeypatch):
    monkeypatch.setattr(config, "PROVIDER", "openai")
    vector = [0.1] * 1024
    embedding = {"data": [{"embedding": vector}]}
    response = {"choices": [{"message": {"content": '{"action":"search"}'}}]}
    with patch.object(models, "post", side_effect=[embedding, response]) as post:
        assert models.embed(["test"]) == [vector]
        assert models.ask_json("JSON", {}) == {"action": "search"}
    assert post.call_args_list[0].args[1]["dimensions"] == 1024


def test_keep_article_continuation_without_weak_unrelated_hits():
    heading = {"id": 5, "page": 2, "score": 0.715}
    continuation = {"id": 6, "page": 2, "score": 0.508}
    unrelated = {"id": 2, "page": 1, "score": 0.506}
    selected = assistant.select_context([heading, continuation, unrelated])
    assert selected == [heading, continuation]


def test_named_history():
    history = [{"question": "Mənim adım Əlidir", "answer": "Salam"}]
    assert assistant.remember_name("Adım nədir?", history) == "Sizin adınız Əli."


def test_out_of_scope_does_not_search():
    with patch.object(models, "ask_json", return_value={"action": "unrelated"}):
        result = assistant.reply("Hava necədir?", [], "sample", [])
    assert result["action"] == "unrelated"
    assert result["results"] == []
