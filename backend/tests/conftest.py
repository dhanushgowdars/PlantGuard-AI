import io
import sys
from pathlib import Path

import numpy as np
import pytest
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import app as backend  # noqa: E402


class FakeModel:
    """Stands in for the Keras model. Tests using it do NOT run real inference."""

    def __init__(self, index=0, confidence=0.9, error=None, output=None):
        self.index, self.confidence, self.error, self.output = index, confidence, error, output
        self.inputs = []

    def predict(self, batch, verbose=0):
        self.inputs.append(batch)
        if self.error:
            raise self.error
        if self.output is not None:
            return self.output
        n = len(backend.class_names)
        scores = np.full((1, n), (1 - self.confidence) / (n - 1))
        scores[0, self.index] = self.confidence
        return scores


def image_bytes(fmt="PNG", size=(64, 64), color=(40, 140, 40)):
    buffer = io.BytesIO()
    Image.new("RGB", size, color).save(buffer, format=fmt)
    return buffer.getvalue()


@pytest.fixture
def client():
    return backend.app.test_client()


@pytest.fixture
def fake_model(monkeypatch):
    def install(**kwargs):
        model = FakeModel(**kwargs)
        monkeypatch.setattr(backend, "model", model)
        return model

    return install
