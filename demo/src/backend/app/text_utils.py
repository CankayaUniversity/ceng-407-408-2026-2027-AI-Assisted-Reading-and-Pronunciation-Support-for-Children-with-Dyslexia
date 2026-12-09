"""Turkish-aware text normalization helpers."""

from __future__ import annotations

import unicodedata

# Circumflex vowels are compared as their plain forms (kâr == kar),
# since ASR output and children's texts are inconsistent about them.
_CIRCUMFLEX_MAP = str.maketrans({"â": "a", "î": "i", "û": "u"})
_COMBINING_DOT = "̇"


def tr_lower(text: str) -> str:
    """Lowercase text using Turkish rules: I -> ı and İ -> i.

    Python's default str.lower() maps "I" to "i" and "İ" to "i̇"
    (with a combining dot), both of which are wrong for Turkish.
    """
    text = unicodedata.normalize("NFC", text)
    text = text.replace("I", "ı").replace("İ", "i")
    return text.lower().replace(_COMBINING_DOT, "")


def strip_punctuation(text: str) -> str:
    """Keep only letters and digits (drops punctuation, apostrophes, symbols)."""
    return "".join(ch for ch in text if unicodedata.category(ch)[0] in ("L", "N"))


def normalize_word(word: str) -> str:
    """Normalize a single word for comparison: Turkish lowercase, no punctuation."""
    return strip_punctuation(tr_lower(word)).translate(_CIRCUMFLEX_MAP)


def tokenize(text: str) -> list[str]:
    """Split text into display tokens, dropping tokens that are only punctuation.

    The returned tokens keep their original spelling (case, punctuation)
    so the UI can show the text exactly as written.
    """
    return [tok for tok in text.split() if normalize_word(tok)]


def normalize_text(text: str) -> list[str]:
    """Return the normalized word list for a piece of text."""
    return [normalize_word(tok) for tok in tokenize(text)]
