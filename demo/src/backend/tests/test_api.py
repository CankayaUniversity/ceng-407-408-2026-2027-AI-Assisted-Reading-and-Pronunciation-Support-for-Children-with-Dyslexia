"""API tests. Whisper is replaced by a fake transcriber, so no model is loaded.

TestClient is used without a ``with`` block on purpose: that skips the
lifespan hook which would load the real model.
"""

import os

import pytest
from fastapi.testclient import TestClient

from app.asr import Transcription
from app.main import app, get_transcriber

TARGET = "Kedi dolabın üstüne çıktı."
FAKE_AUDIO = b"RIFF....WAVEfmt fake-audio-bytes"


class FakeTranscriber:
    def __init__(self, text: str = "", error: Exception | None = None):
        self.text = text
        self.error = error
        self.seen_path: str | None = None
        self.file_existed_during_call = False

    def transcribe(self, audio_path: str) -> Transcription:
        self.seen_path = audio_path
        self.file_existed_during_call = os.path.exists(audio_path)
        if self.error:
            raise self.error
        return Transcription(text=self.text)


@pytest.fixture
def use_transcriber():
    def _install(fake: FakeTranscriber) -> FakeTranscriber:
        app.dependency_overrides[get_transcriber] = lambda: fake
        return fake

    yield _install
    app.dependency_overrides.clear()


client = TestClient(app)


def post_audio(target=TARGET, audio=FAKE_AUDIO, content_type="audio/wav", **extra):
    return client.post(
        "/api/analyze",
        data={"target_text": target, **extra},
        files={"audio": ("kayit.wav", audio, content_type)},
    )


def test_health():
    assert client.get("/api/health").json() == {"status": "ok"}


def test_analyze_returns_expected_shape(use_transcriber):
    use_transcriber(FakeTranscriber("Kedi kalabın üstüne çıktı."))
    response = post_audio()

    assert response.status_code == 200
    body = response.json()
    assert body["transcript"] == "Kedi kalabın üstüne çıktı."
    assert set(body) == {"transcript", "words", "inserted", "summary"}
    assert set(body["words"][0]) == {"target", "spoken", "status", "score", "syllables"}
    assert [w["status"] for w in body["words"]] == [
        "correct",
        "substituted",
        "correct",
        "correct",
    ]
    assert body["words"][1]["syllables"] == ["do", "la", "bın"]
    assert body["summary"]["accuracy"] == 75.0


def test_temp_file_is_deleted_after_success(use_transcriber):
    fake = use_transcriber(FakeTranscriber("kedi dolabın üstüne çıktı"))
    assert post_audio().status_code == 200
    assert fake.file_existed_during_call
    assert not os.path.exists(fake.seen_path)


def test_temp_file_is_deleted_when_transcription_fails(use_transcriber):
    fake = use_transcriber(FakeTranscriber(error=RuntimeError("corrupt audio")))
    response = post_audio()
    assert response.status_code == 400
    assert fake.file_existed_during_call
    assert not os.path.exists(fake.seen_path)


def test_webm_with_codec_parameter_is_accepted(use_transcriber):
    fake = use_transcriber(FakeTranscriber("kedi"))
    response = client.post(
        "/api/analyze",
        data={"target_text": "Kedi"},
        files={"audio": ("kayit.webm", FAKE_AUDIO, "audio/webm;codecs=opus")},
    )
    assert response.status_code == 200
    assert fake.seen_path.endswith(".webm")


def test_threshold_form_field(use_transcriber):
    use_transcriber(FakeTranscriber("kaplumbaa yürüdü"))
    default = post_audio(target="Kaplumbağa yürüdü.").json()
    strict = post_audio(target="Kaplumbağa yürüdü.", threshold="95").json()
    assert default["words"][0]["status"] == "correct"
    assert strict["words"][0]["status"] == "substituted"


def test_rejects_unsupported_content_type(use_transcriber):
    use_transcriber(FakeTranscriber("kedi"))
    assert post_audio(content_type="text/plain").status_code == 415


def test_rejects_empty_audio(use_transcriber):
    use_transcriber(FakeTranscriber("kedi"))
    assert post_audio(audio=b"").status_code == 400


def test_rejects_blank_target(use_transcriber):
    use_transcriber(FakeTranscriber("kedi"))
    assert post_audio(target="   ").status_code == 422
    assert post_audio(target="...").status_code == 422


def test_missing_audio_field(use_transcriber):
    use_transcriber(FakeTranscriber("kedi"))
    response = client.post("/api/analyze", data={"target_text": TARGET})
    assert response.status_code == 422


def test_model_not_loaded_returns_503():
    assert post_audio().status_code == 503


def test_cors_allows_vite_dev_server():
    response = client.options(
        "/api/analyze",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"


@pytest.mark.parametrize(
    ("text", "expected"),
    [
        ("Altyazı M.K.", True),
        ("İzlediğiniz için teşekkürler!", True),
        ("Abone olmayı unutmayın.", True),
        ("Kedi dolabın üstüne çıktı.", False),
        ("Ali kitabını aldı.", False),
    ],
)
def test_hallucination_filter(text, expected):
    from app.asr import is_hallucination

    assert is_hallucination(text) is expected


# ---------- Live reading endpoints ----------

STORY = "Kaplumbağa Tosbik bahçede yavaşça yürüdü."


def post_segment(expected=STORY, audio=FAKE_AUDIO, **extra):
    return client.post(
        "/api/check",
        data={"expected_text": expected, **extra},
        files={"audio": ("parca.wav", audio, "audio/wav")},
    )


def test_check_returns_consumed_words_with_offsets(use_transcriber):
    use_transcriber(FakeTranscriber("Tosbik bahçede"))
    body = post_segment().json()
    assert body["transcript"] == "Tosbik bahçede"
    assert body["consumed"] == 3
    assert [(w["offset"], w["status"]) for w in body["words"]] == [
        (0, "omitted"),
        (1, "correct"),
        (2, "correct"),
    ]
    assert set(body["words"][0]) == {"offset", "target", "spoken", "status", "score", "syllables"}


def test_check_deletes_temp_file(use_transcriber):
    fake = use_transcriber(FakeTranscriber("kaplumbağa"))
    assert post_segment().status_code == 200
    assert fake.file_existed_during_call
    assert not os.path.exists(fake.seen_path)


def test_check_silence_consumes_nothing(use_transcriber):
    use_transcriber(FakeTranscriber(""))
    body = post_segment().json()
    assert body["consumed"] == 0 and body["words"] == []


def test_check_rejects_blank_expected_text(use_transcriber):
    use_transcriber(FakeTranscriber("kedi"))
    assert post_segment(expected="  ").status_code == 422


def test_syllabify_matches_backend_tokenization():
    body = client.post("/api/syllabify", json={"text": "Kaplumbağa — yürüdü."}).json()
    assert body["words"] == [
        {"target": "Kaplumbağa", "syllables": ["Kap", "lum", "ba", "ğa"]},
        {"target": "yürüdü.", "syllables": ["yü", "rü", "dü"]},
    ]


def test_syllabify_rejects_empty_text():
    assert client.post("/api/syllabify", json={"text": ""}).status_code == 422
    assert client.post("/api/syllabify", json={"text": "..."}).status_code == 422
