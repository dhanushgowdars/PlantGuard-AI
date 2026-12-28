"""API behaviour with a mocked model (no real inference)."""
import io

import numpy as np
import pytest

from conftest import backend, image_bytes


def upload(client, data, filename="leaf.png"):
    return client.post(
        "/predict",
        data={"file": (io.BytesIO(data), filename)},
        content_type="multipart/form-data",
    )


@pytest.mark.parametrize("fmt", ["PNG", "JPEG", "WEBP", "BMP"])
def test_valid_upload_response_contract(client, fake_model, fmt):
    model = fake_model(index=0, confidence=0.9)
    response = upload(client, image_bytes(fmt))

    assert response.status_code == 200
    body = response.get_json()
    assert body["prediction"] == "Apple___Apple_scab"
    assert body["confidence"] == "90.00%"
    assert body["confidence_score"] == 90.0
    assert body["low_confidence"] is False
    assert body["details"]["treatment"].keys() == {"chemical", "organic"}
    batch = model.inputs[0]
    assert batch.shape == (1, 224, 224, 3)
    assert 0 <= batch.min() and batch.max() <= 1


def test_low_confidence_is_flagged(client, fake_model):
    fake_model(confidence=0.3)
    body = upload(client, image_bytes()).get_json()
    assert body["low_confidence"] is True
    assert body["confidence_threshold"] == 50


def test_missing_file(client, fake_model):
    fake_model()
    response = client.post("/predict", data={}, content_type="multipart/form-data")
    assert response.status_code == 400
    assert response.get_json()["code"] == "no_file"


@pytest.mark.parametrize(
    "data,status,code",
    [
        (b"", 400, "empty_file"),
        (b"this is not an image", 415, "unsupported_format"),
        (image_bytes("GIF"), 415, "unsupported_format"),
        (image_bytes("PNG", size=(200, 200))[:80], 400, "corrupted_image"),
        (image_bytes("JPEG", size=(200, 200))[:-200], 400, "corrupted_image"),
        (image_bytes(size=(8, 8)), 400, "image_too_small"),
    ],
)
def test_invalid_uploads(client, fake_model, data, status, code):
    model = fake_model()
    response = upload(client, data)
    assert response.status_code == status
    assert response.get_json()["code"] == code
    assert model.inputs == []


def test_oversized_file(client, fake_model):
    fake_model()
    response = upload(client, b"0" * (backend.app.config["MAX_CONTENT_LENGTH"] + 1))
    assert response.status_code == 413
    assert response.get_json()["code"] == "file_too_large"


def test_too_many_pixels(client, fake_model, monkeypatch):
    fake_model()
    monkeypatch.setattr(backend, "MAX_IMAGE_PIXELS", 1000)
    response = upload(client, image_bytes())
    assert response.status_code == 413
    assert response.get_json()["code"] == "image_too_large"


def test_model_unavailable(client, monkeypatch):
    monkeypatch.setattr(backend, "model", None)
    response = upload(client, image_bytes())
    assert response.status_code == 503
    assert response.get_json()["code"] == "model_unavailable"
    assert client.get("/health").status_code == 503


@pytest.mark.parametrize(
    "kwargs",
    [
        {"error": RuntimeError("secret /srv/path")},
        {"output": np.full((1, 38), np.nan)},
        {"output": np.zeros((1, 3))},
    ],
)
def test_inference_failure_hides_details(client, fake_model, kwargs):
    fake_model(**kwargs)
    response = upload(client, image_bytes())
    assert response.status_code == 500
    assert response.get_json()["code"] == "inference_failed"
    assert "secret" not in response.get_data(as_text=True)


def test_health_ok(client, fake_model):
    fake_model()
    assert client.get("/health").get_json() == {"status": "ok", "model_loaded": True}


def test_encyclopedia(client):
    entries = client.get("/diseases").get_json()
    assert len(entries) == len(backend.disease_encyclopedia_data) > 0
    assert len({entry["id"] for entry in entries}) == len(entries)
    for entry in entries:
        assert entry["name"] and entry["category"]
        assert entry["severity"] in {"low", "medium", "high"}
        for key in ("symptoms", "prevention", "treatment"):
            assert isinstance(entry[key], list)
