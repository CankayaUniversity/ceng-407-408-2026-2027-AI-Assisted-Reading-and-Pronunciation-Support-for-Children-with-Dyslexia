"""Azure Speech recognition; target text is never sent to the recognizer."""

from __future__ import annotations

import os
from dataclasses import dataclass, field

from .text_utils import normalize_text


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


class AzureTranscriber:
    """Unprompted Turkish recognition using Azure lexical output."""

    def __init__(self) -> None:
        from dotenv import load_dotenv
        from pathlib import Path
        import azure.cognitiveservices.speech as speechsdk
        load_dotenv(Path(__file__).resolve().parents[1] / ".env")
        self.sdk = speechsdk
        key = os.environ.get("AZURE_SPEECH_KEY")
        region = os.environ.get("AZURE_SPEECH_REGION", "northeurope")
        if not key:
            raise RuntimeError("AZURE_SPEECH_KEY missing")
        self.config = speechsdk.SpeechConfig(subscription=key, region=region)
        self.config.speech_recognition_language = "tr-TR"
        self.config.output_format = speechsdk.OutputFormat.Detailed
        self.config.request_word_level_timestamps()
        self.config.set_profanity(speechsdk.ProfanityOption.Raw)

    def transcribe(self, audio_path: str) -> Transcription:
        import av
        import json
        import threading
        sdk = self.sdk
        # Decode browser formats to raw 16 kHz mono PCM, without external ffmpeg.
        pcm = bytearray()
        with av.open(audio_path) as source:
            resampler = av.AudioResampler(format="s16", layout="mono", rate=16000)
            for frame in source.decode(audio=0):
                for out in resampler.resample(frame):
                    pcm.extend(out.to_ndarray().tobytes())
            for out in resampler.resample(None):
                pcm.extend(out.to_ndarray().tobytes())
        if not pcm:
            return Transcription(text="")
        stream = sdk.audio.PushAudioInputStream(stream_format=sdk.audio.AudioStreamFormat(samples_per_second=16000, bits_per_sample=16, channels=1))
        recognizer = sdk.SpeechRecognizer(speech_config=self.config, audio_config=sdk.audio.AudioConfig(stream=stream))
        done = threading.Event()
        texts, words, errors = [], [], []

        def recognized(evt):
            if evt.result.reason != sdk.ResultReason.RecognizedSpeech:
                return
            try:
                data = json.loads(evt.result.json)
                best = (data.get("NBest") or [{}])[0]
                lexical = best.get("Lexical")
                if lexical is None:
                    raise RuntimeError("Azure lexical result missing")
                texts.append(lexical)
                for w in best.get("Words", []):
                    start = w.get("Offset", 0) / 10_000_000
                    end = start + w.get("Duration", 0) / 10_000_000
                    words.append(SpokenWord(w["Word"], start, end, float(w.get("Confidence", best.get("Confidence", 0)))))
            except Exception as exc:
                errors.append(exc)
                done.set()

        def canceled(evt):
            if evt.reason == sdk.CancellationReason.Error:
                errors.append(RuntimeError("Azure speech recognition canceled"))
            done.set()

        recognizer.recognized.connect(recognized)
        recognizer.canceled.connect(canceled)
        recognizer.session_stopped.connect(lambda evt: done.set())
        closed = False
        try:
            recognizer.start_continuous_recognition_async().get()
            stream.write(bytes(pcm))
            stream.close()
            closed = True
            if not done.wait(max(30, len(pcm) / 32000 + 30)):
                raise TimeoutError("Azure speech recognition timed out")
        finally:
            if not closed:
                stream.close()
            recognizer.stop_continuous_recognition_async().get()
        if errors:
            raise errors[0]
        return Transcription(text=" ".join(texts), words=words)
