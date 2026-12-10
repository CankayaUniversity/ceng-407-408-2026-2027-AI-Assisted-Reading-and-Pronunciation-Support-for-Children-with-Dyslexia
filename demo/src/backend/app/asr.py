"""Speech recognition with faster-whisper.

The goal is to hear what the child actually said, not what they meant to
say. So the target text is never passed to the model (no initial_prompt,
no hotwords), decoding is greedy-deterministic (temperature=0), and the
model is not conditioned on previous text. Otherwise Whisper tends to
"fix" mispronounced words and hide reading errors.
"""

from __future__ import annotations

import os
from dataclasses import dataclass, field

from .text_utils import normalize_text

DEFAULT_MODEL_SIZE = os.getenv("WHISPER_MODEL", "small")

# Whisper was trained on subtitled video and, on silence or noise, often
# "hears" subtitle credits or YouTube outros. These phrases are never in
# our reading texts, so segments that contain them are dropped.
_HALLUCINATION_MARKERS = (
    ("altyazı",),
    ("altyazılar",),
    ("izlediğiniz", "için", "teşekkür"),
    ("izlediğiniz", "için", "teşekkürler"),
    ("abone", "olmayı", "unutmayın"),
    ("abone", "ol"),
)


def is_hallucination(segment_text: str) -> bool:
    """Return True if a segment looks like a known Whisper hallucination."""
    words = normalize_text(segment_text)
    for marker in _HALLUCINATION_MARKERS:
        size = len(marker)
        if any(tuple(words[i : i + size]) == marker for i in range(len(words) - size + 1)):
            return True
    return False


@dataclass
class SpokenWord:
    word: str
    start: float
    end: float
    probability: float


@dataclass
class Transcription:
    text: str
    words: list[SpokenWord] = field(default_factory=list)


class WhisperTranscriber:
    """Loads the Whisper model once and transcribes Turkish audio files."""

    def __init__(
        self,
        model_size: str = DEFAULT_MODEL_SIZE,
        device: str = "cpu",
        compute_type: str = "int8",
    ) -> None:
        from faster_whisper import WhisperModel  # heavy import, keep it lazy

        self.model_size = model_size
        try:
            # Prefer the local cache: startup then works offline (e.g. on demo day)
            # and does not fail when the network to Hugging Face is flaky.
            self._model = WhisperModel(
                model_size, device=device, compute_type=compute_type, local_files_only=True
            )
        except Exception:
            # Not cached yet: download it once (~480 MB for "small").
            self._model = WhisperModel(model_size, device=device, compute_type=compute_type)

    def transcribe(self, audio_path: str) -> Transcription:
        segments, _info = self._model.transcribe(
            audio_path,
            language="tr",
            task="transcribe",
            temperature=0,
            word_timestamps=True,
            initial_prompt=None,
            condition_on_previous_text=False,
            beam_size=5,
            # VAD stays off: it can cut short, quiet words of hesitant readers.
            vad_filter=False,
        )

        texts: list[str] = []
        words: list[SpokenWord] = []
        for segment in segments:  # generator: decoding happens here
            if is_hallucination(segment.text):
                continue
            texts.append(segment.text.strip())
            for w in segment.words or []:
                words.append(
                    SpokenWord(
                        word=w.word.strip(),
                        start=round(w.start, 2),
                        end=round(w.end, 2),
                        probability=round(w.probability, 3),
                    )
                )
        return Transcription(text=" ".join(t for t in texts if t), words=words)
