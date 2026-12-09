"""Simple rule-based Turkish syllabification.

Turkish syllables contain exactly one vowel. Between two vowels, the
last consonant starts the next syllable and any other consonants stay
with the previous one:

    V-V      sa-at
    V-CV     ka-le-mi-ne
    VC-CV    kap-lum-ba-ğa
    VCC-CV   kork-tu

Leading consonant clusters (tren, spor) stay in the first syllable and
trailing consonants stay in the last one. This intentionally does not
handle exceptions in loanwords.
"""

from __future__ import annotations

from .text_utils import strip_punctuation, tr_lower

VOWELS = frozenset("aeıioöuüâîû")


def _is_vowel(ch: str) -> bool:
    return tr_lower(ch) in VOWELS


def syllabify(word: str) -> list[str]:
    """Split a word into syllables, preserving the original letter case.

    >>> syllabify("kalemine")
    ['ka', 'le', 'mi', 'ne']
    """
    letters = strip_punctuation(word)
    if not letters:
        return []

    vowel_positions = [i for i, ch in enumerate(letters) if _is_vowel(ch)]
    if len(vowel_positions) <= 1:
        return [letters]

    boundaries = []
    for prev, nxt in zip(vowel_positions, vowel_positions[1:]):
        consonant_count = nxt - prev - 1
        boundaries.append(nxt if consonant_count == 0 else nxt - 1)

    syllables = []
    start = 0
    for boundary in boundaries:
        syllables.append(letters[start:boundary])
        start = boundary
    syllables.append(letters[start:])
    return syllables
