"""Word-level alignment between the target text and what the child read.

Strategy:
1. Normalize both sides (Turkish lowercase, no punctuation).
2. Use difflib.SequenceMatcher to find exactly matching anchor runs.
3. Inside each non-matching block, run a small dynamic-programming
   alignment scored with rapidfuzz similarity. This picks the best
   target/spoken pairs when the block sizes differ, and lets one target
   word match up to MAX_MERGE consecutive spoken tokens, which happens
   when a child reads syllable by syllable ("kap lum bağa").
"""

from __future__ import annotations

from dataclasses import dataclass
from difflib import SequenceMatcher

from rapidfuzz import fuzz

from .syllabifier import syllabify
from .text_utils import normalize_word, strip_punctuation, tokenize

DEFAULT_THRESHOLD = 80.0
MAX_MERGE = 3
# Tiny bonus so that pairing two dissimilar words still beats leaving
# both unpaired (one omitted + one inserted) when block sizes allow it.
_PAIR_BONUS = 0.01


@dataclass
class _Token:
    display: str
    norm: str


def _similarity(a: str, b: str) -> float:
    return float(fuzz.ratio(a, b))


def _word_result(target: _Token, spoken: str | None, score: float, threshold: float) -> dict:
    if spoken is None:
        status = "omitted"
    elif score >= threshold:
        status = "correct"
    else:
        status = "substituted"
    return {
        "target": target.display,
        "spoken": spoken,
        "status": status,
        "score": round(score, 1),
        "syllables": syllabify(target.display),
    }


def _dp_align(
    targets: list[_Token],
    spoken: list[_Token],
    threshold: float,
    omit_gain: float = 0.0,
    free_tail: bool = False,
) -> tuple[list[dict], list[str]]:
    """Align targets with spoken tokens by dynamic programming.

    omit_gain: score for skipping a target word. A negative value means a
        word is only treated as skipped when later words clearly match.
    free_tail: the spoken tokens may cover only a prefix of the targets
        (live reading: the rest has simply not been read yet). Unread
        targets are left out of the result instead of counted as omitted.
    """
    n, m = len(targets), len(spoken)
    # best[i][j]: best total score aligning targets[:i] with spoken[:j]
    best = [[0.0] * (m + 1) for _ in range(n + 1)]
    back: list[list[tuple[str, int, float] | None]] = [[None] * (m + 1) for _ in range(n + 1)]

    for i in range(n + 1):
        for j in range(m + 1):
            if i == 0 and j == 0:
                continue
            candidates: list[tuple[float, tuple[str, int, float]]] = []
            if i > 0:
                candidates.append((best[i - 1][j] + omit_gain, ("omit", 0, 0.0)))
            if j > 0:
                candidates.append((best[i][j - 1], ("insert", 0, 0.0)))
            if i > 0:
                for k in range(1, min(MAX_MERGE, j) + 1):
                    joined = "".join(tok.norm for tok in spoken[j - k : j])
                    score = _similarity(targets[i - 1].norm, joined)
                    # Only merge several spoken tokens when they clearly form the word.
                    if k > 1 and score < threshold:
                        continue
                    gain = score / 100.0 + _PAIR_BONUS
                    candidates.append((best[i - 1][j - k] + gain, ("pair", k, score)))
            best[i][j], back[i][j] = max(candidates, key=lambda c: c[0])

    end_i = n
    if free_tail:
        # Smallest prefix with the best score: never consume words without evidence.
        end_i = max(range(n + 1), key=lambda i: (best[i][m], -i))

    words: list[dict] = []
    inserted: list[str] = []
    i, j = end_i, m
    while i > 0 or j > 0:
        op, k, score = back[i][j]  # type: ignore[misc]
        if op == "omit":
            words.append(_word_result(targets[i - 1], None, 0.0, threshold))
            i -= 1
        elif op == "insert":
            inserted.append(spoken[j - 1].display)
            j -= 1
        else:
            spoken_text = " ".join(tok.display for tok in spoken[j - k : j])
            words.append(_word_result(targets[i - 1], spoken_text, score, threshold))
            i -= 1
            j -= k
    words.reverse()
    inserted.reverse()
    return words, inserted


def _to_tokens(text: str) -> list[_Token]:
    return [_Token(display=strip_punctuation(tok), norm=normalize_word(tok)) for tok in tokenize(text)]


def align(target_text: str, transcript: str, threshold: float = DEFAULT_THRESHOLD) -> dict:
    """Compare the target text with the ASR transcript word by word.

    Returns a dict with ``words``, ``inserted`` and ``summary``. ``score``
    is a 0-100 similarity; words scoring at or above ``threshold`` count
    as correct. ``summary.accuracy`` is the percentage of target words
    read correctly.
    """
    targets = [
        _Token(display=tok, norm=normalize_word(tok)) for tok in tokenize(target_text)
    ]
    if not targets:
        raise ValueError("target_text contains no words")
    spoken = _to_tokens(transcript)

    matcher = SequenceMatcher(
        a=[t.norm for t in targets], b=[s.norm for s in spoken], autojunk=False
    )
    words: list[dict] = []
    inserted: list[str] = []
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            for t, s in zip(targets[i1:i2], spoken[j1:j2]):
                words.append(_word_result(t, s.display, 100.0, threshold))
        else:
            block_words, block_inserted = _dp_align(targets[i1:i2], spoken[j1:j2], threshold)
            words.extend(block_words)
            inserted.extend(block_inserted)

    counts = {status: 0 for status in ("correct", "substituted", "omitted")}
    for word in words:
        counts[word["status"]] += 1

    return {
        "words": words,
        "inserted": inserted,
        "summary": {
            "accuracy": round(100.0 * counts["correct"] / len(targets), 1),
            **counts,
            "inserted": len(inserted),
        },
    }


# Skipping a word costs about a third of a good match, so a misread word is
# paired with the current target instead of being explained as a skip.
SEGMENT_OMIT_GAIN = -0.35


def align_segment(
    expected_text: str, transcript: str, threshold: float = DEFAULT_THRESHOLD
) -> dict:
    """Align one spoken segment against the next expected words (live reading).

    ``expected_text`` holds the upcoming words, starting at the child's
    current position. The segment usually covers only the first few of
    them. Returns ``consumed`` (how many expected words this segment
    reached), per-word results with their ``offset`` from the current
    position, and words that were said in addition.
    """
    targets = [_Token(display=tok, norm=normalize_word(tok)) for tok in tokenize(expected_text)]
    if not targets:
        raise ValueError("expected_text contains no words")
    words, inserted = _dp_align(
        targets, _to_tokens(transcript), threshold, omit_gain=SEGMENT_OMIT_GAIN, free_tail=True
    )
    for offset, word in enumerate(words):
        word["offset"] = offset
    return {"consumed": len(words), "words": words, "inserted": inserted}
