from app.main import cosine_similarity, lexical_score, split_text


def test_split_text_preserves_content_and_overlap():
    source = ("procurement supplier invoice delivery " * 200).strip()
    chunks = split_text(source, chunk_size=420, overlap=60)

    assert len(chunks) > 1
    assert all(chunks)
    assert chunks[-1][-60:] in source


def test_split_text_handles_empty_and_short_values():
    assert split_text("") == []
    assert split_text("  one short paragraph  ") == ["one short paragraph"]


def test_split_text_rejects_invalid_overlap():
    try:
        split_text("example", chunk_size=100, overlap=100)
    except ValueError as error:
        assert "invalid" in str(error).lower()
    else:
        raise AssertionError("Expected invalid overlap to raise ValueError")


def test_similarity_and_lexical_rankers():
    assert cosine_similarity([1.0, 0.0], [1.0, 0.0]) == 1.0
    assert cosine_similarity([1.0, 0.0], [0.0, 1.0]) == 0.0
    assert lexical_score("supplier delivery risk", "supplier delivery performance") > 0
    assert lexical_score("supplier delivery risk", "employee wellbeing") == 0
