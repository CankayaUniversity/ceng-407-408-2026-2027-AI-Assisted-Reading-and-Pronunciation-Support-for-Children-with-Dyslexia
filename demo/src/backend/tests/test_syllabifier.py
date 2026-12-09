import pytest

from app.syllabifier import syllabify
from app.text_utils import normalize_text, normalize_word, tokenize, tr_lower


@pytest.mark.parametrize(
    ("word", "expected"),
    [
        ("kalemine", ["ka", "le", "mi", "ne"]),
        ("dolap", ["do", "lap"]),
        ("kitap", ["ki", "tap"]),
        ("kaplumbağa", ["kap", "lum", "ba", "ğa"]),
        ("saat", ["sa", "at"]),
        ("okul", ["o", "kul"]),
        ("ağaç", ["a", "ğaç"]),
        ("korktu", ["kork", "tu"]),
        ("tren", ["tren"]),
        ("türk", ["türk"]),
        ("o", ["o"]),
    ],
)
def test_syllabify_basic_words(word, expected):
    assert syllabify(word) == expected


def test_syllabify_preserves_case_and_drops_punctuation():
    assert syllabify("Kaplumbağa,") == ["Kap", "lum", "ba", "ğa"]
    assert syllabify("İstanbul'a") == ["İs", "tan", "bu", "la"]


def test_syllabify_capital_dotless_i_is_a_vowel():
    assert syllabify("IŞIK") == ["I", "ŞIK"]


def test_syllabify_empty_or_punctuation_only():
    assert syllabify("") == []
    assert syllabify("...") == []


def test_tr_lower_turkish_i_rules():
    assert tr_lower("IŞIK") == "ışık"
    assert tr_lower("İPEK") == "ipek"
    assert tr_lower("Irmak İzmir") == "ırmak izmir"


def test_normalize_word_removes_punctuation_and_circumflex():
    assert normalize_word("Kitap!") == "kitap"
    assert normalize_word("Ali'nin") == "alinin"
    assert normalize_word("Kâğıt") == "kağıt"


def test_tokenize_drops_punctuation_only_tokens():
    assert tokenize("Kedi — dolaba girdi .") == ["Kedi", "dolaba", "girdi"]
    assert normalize_text("Işık, İpek'e GELDİ.") == ["ışık", "ipeke", "geldi"]
