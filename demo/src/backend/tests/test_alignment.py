import pytest

from app.alignment import align

TARGET = "Kedi dolabın üstüne çıktı."


def statuses(result):
    return [w["status"] for w in result["words"]]


def test_perfect_reading_ignores_case_and_punctuation():
    result = align(TARGET, "kedi dolabın üstüne çıktı")
    assert statuses(result) == ["correct"] * 4
    assert result["inserted"] == []
    assert result["summary"] == {
        "accuracy": 100.0,
        "correct": 4,
        "substituted": 0,
        "omitted": 0,
        "inserted": 0,
    }


def test_target_keeps_original_spelling_and_has_syllables():
    word = align(TARGET, "kedi dolabın üstüne çıktı")["words"][1]
    assert word["target"] == "dolabın"
    assert word["spoken"] == "dolabın"
    assert word["syllables"] == ["do", "la", "bın"]


def test_substituted_word_has_low_score():
    result = align(TARGET, "kedi kalabın üstüne çıktı")
    word = result["words"][1]
    assert word["status"] == "substituted"
    assert word["spoken"] == "kalabın"
    assert 0 < word["score"] < 80
    assert result["summary"]["substituted"] == 1
    assert result["summary"]["accuracy"] == 75.0


def test_omitted_word():
    result = align(TARGET, "kedi üstüne çıktı")
    assert statuses(result) == ["correct", "omitted", "correct", "correct"]
    omitted = result["words"][1]
    assert omitted["spoken"] is None
    assert omitted["score"] == 0.0


def test_inserted_word_is_reported_separately():
    result = align(TARGET, "kedi kedi dolabın üstüne hemen çıktı")
    assert statuses(result) == ["correct"] * 4
    assert sorted(result["inserted"]) == ["hemen", "kedi"]
    assert result["summary"]["inserted"] == 2


def test_close_pronunciation_counts_as_correct():
    # "kaplumbağa" vs "kaplumbaa": small slip, above the 80 threshold
    result = align("Kaplumbağa yürüdü.", "kaplumbaa yürüdü")
    assert result["words"][0]["status"] == "correct"
    assert 80 <= result["words"][0]["score"] < 100


def test_threshold_is_configurable():
    strict = align("Kaplumbağa yürüdü.", "kaplumbaa yürüdü", threshold=95)
    assert strict["words"][0]["status"] == "substituted"


def test_syllable_by_syllable_reading_is_merged():
    result = align("Kaplumbağa yürüdü.", "kap lum bağa yürüdü")
    first = result["words"][0]
    assert first["status"] == "correct"
    assert first["spoken"] == "kap lum bağa"
    assert result["inserted"] == []


def test_uneven_block_pairs_most_similar_word():
    # Two target words, one spoken word in between anchors: the spoken word
    # should pair with the target it resembles, the other is omitted.
    result = align("Ali kırmızı kalemine baktı.", "ali kalemne baktı")
    assert statuses(result) == ["correct", "omitted", "correct", "correct"]
    assert result["words"][1]["target"] == "kırmızı"
    assert result["words"][2]["spoken"] == "kalemne"


def test_turkish_capital_i_matches():
    result = align("IŞIK İPEK", "ışık ipek")
    assert statuses(result) == ["correct", "correct"]


def test_empty_transcript_means_everything_omitted():
    result = align(TARGET, "")
    assert statuses(result) == ["omitted"] * 4
    assert result["summary"]["accuracy"] == 0.0


def test_empty_target_is_rejected():
    with pytest.raises(ValueError):
        align("  ...  ", "kedi")


# ---------- Live reading: one spoken segment against the upcoming words ----------

from app.alignment import align_segment  # noqa: E402

STORY = "Kaplumbağa Tosbik bahçede yavaşça yürüdü."


def seg(transcript, text=STORY, **kw):
    r = align_segment(text, transcript, **kw)
    return r["consumed"], [(w["offset"], w["status"]) for w in r["words"]], r


def test_segment_single_word_advances_one():
    assert seg("kaplumbağa")[:2] == (1, [(0, "correct")])


def test_segment_fluent_reading_advances_several():
    consumed, words, _ = seg("kaplumbağa tosbik bahçede")
    assert consumed == 3
    assert all(status == "correct" for _, status in words)


def test_segment_unread_tail_is_not_omitted():
    _, words, r = seg("kaplumbağa tosbik")
    assert len(r["words"]) == 2  # yavaşça, yürüdü are simply not read yet


def test_segment_misread_word_stays_on_current_word():
    consumed, words, r = seg("masa")
    assert (consumed, words) == (1, [(0, "substituted")])
    assert r["words"][0]["spoken"] == "masa"


def test_segment_partial_word_is_substituted():
    _, words, r = seg("kaplum")
    assert words == [(0, "substituted")]
    assert r["words"][0]["syllables"] == ["Kap", "lum", "ba", "ğa"]


def test_segment_skipped_word_is_omitted_when_next_words_match():
    consumed, words, _ = seg("tosbik bahçede")
    assert consumed == 3
    assert words == [(0, "omitted"), (1, "correct"), (2, "correct")]


def test_segment_syllable_reading_and_fillers():
    _, words, r = seg("ııı kap lum bağa")
    assert words == [(0, "correct")]
    assert r["inserted"] == ["ııı"]


def test_segment_silence_consumes_nothing():
    assert seg("")[:2] == (0, [])


def test_segment_rejects_empty_expected_text():
    with pytest.raises(ValueError):
        align_segment("...", "kedi")
