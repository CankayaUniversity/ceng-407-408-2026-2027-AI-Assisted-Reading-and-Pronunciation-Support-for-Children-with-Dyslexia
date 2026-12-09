"""Manual check without the web server: transcribe a file and align it.

Usage:
    python dene.py path/to/recording.wav "Kedi dolabın üstüne çıktı."
    python dene.py kayit.webm "Kedi dolabın üstüne çıktı." --threshold 85 --model tiny

The audio file is only read, never copied or modified.
"""

from __future__ import annotations

import argparse
import json
import sys
import time

from app.alignment import DEFAULT_THRESHOLD, align
from app.asr import DEFAULT_MODEL_SIZE, WhisperTranscriber


def main() -> None:
    # Windows consoles default to cp1252, which cannot print ı, ş, ğ.
    sys.stdout.reconfigure(encoding="utf-8")

    parser = argparse.ArgumentParser(description="Okuma Dostum ASR + alignment check")
    parser.add_argument("audio", help="Path to a webm/wav recording")
    parser.add_argument("target_text", help="Text that should have been read")
    parser.add_argument("--threshold", type=float, default=DEFAULT_THRESHOLD)
    parser.add_argument("--model", default=DEFAULT_MODEL_SIZE, help="Whisper model size")
    args = parser.parse_args()

    started = time.perf_counter()
    transcriber = WhisperTranscriber(model_size=args.model)
    loaded = time.perf_counter()
    transcription = transcriber.transcribe(args.audio)
    done = time.perf_counter()

    result = {"transcript": transcription.text, **align(args.target_text, transcription.text, args.threshold)}
    print(json.dumps(result, ensure_ascii=False, indent=2))
    print(
        f"\nmodel load: {loaded - started:.1f}s, transcription: {done - loaded:.1f}s",
        file=sys.stderr,
    )


if __name__ == "__main__":
    main()
