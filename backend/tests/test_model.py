"""Tests against the committed model file (REAL inference, nothing mocked).

These are compatibility smoke tests. They do not measure accuracy.
"""
from pathlib import Path

from conftest import backend

# A leaf cropped from the original README screenshot, for which the deployed app
# had recorded "Northern Leaf Blight, 96.81%". It is a re-captured image.
EXAMPLE = Path(__file__).parent / "fixtures" / "corn_leaf.png"


def test_class_mapping_consistency():
    assert len(backend.class_names) == 38
    assert len(set(backend.class_names)) == 38
    assert set(backend.class_names) == set(backend.disease_info_details)
    assert backend.class_names == sorted(backend.class_names)


def test_committed_model_loads_with_expected_shapes():
    assert backend.model is not None
    assert backend.model.input_shape == (None, 224, 224, 3)
    assert backend.model.output_shape == (None, 38)


def test_missing_and_invalid_model_files(tmp_path):
    assert backend.load_classifier(tmp_path / "absent.h5", 38) is None
    broken = tmp_path / "broken.h5"
    broken.write_bytes(b"not a model")
    assert backend.load_classifier(broken, 38) is None


def test_class_count_mismatch_is_rejected():
    assert backend.load_classifier(backend.MODEL_PATH, 37) is None


def test_real_inference_on_recorded_example(client):
    with EXAMPLE.open("rb") as f:
        response = client.post(
            "/predict", data={"file": (f, "leaf.png")}, content_type="multipart/form-data"
        )

    body = response.get_json()
    assert response.status_code == 200
    assert body["prediction"] == "Corn_(maize)___Northern_Leaf_Blight"
    assert body["confidence_score"] > 80
