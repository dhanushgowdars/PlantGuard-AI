import io
import json
import logging
import os
import warnings
from pathlib import Path

import numpy as np
from flask import Flask, jsonify, request
from flask_cors import CORS
from PIL import Image
from tensorflow.keras.models import load_model
from werkzeug.exceptions import HTTPException, RequestEntityTooLarge

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("plantguard")

# ---------------------------
# Configuration
# ---------------------------
BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "models"
DATA_DIR = BASE_DIR / "data"

MODEL_PATH = Path(os.environ.get("MODEL_PATH", MODEL_DIR / "plant_disease_model_finetuned.h5"))
CLASS_NAMES_PATH = MODEL_DIR / "class_names.txt"

MAX_UPLOAD_MB = int(os.environ.get("MAX_UPLOAD_MB", 10))
# Percentage below which a prediction is flagged. This is a heuristic on the
# softmax score, not a calibrated probability or a non-leaf detector.
CONFIDENCE_THRESHOLD = float(os.environ.get("CONFIDENCE_THRESHOLD", 50))
CORS_ORIGINS = [o.strip() for o in os.environ.get("CORS_ORIGINS", "*").split(",") if o.strip()]

# MPO is the multi-picture JPEG variant produced by some phone cameras.
ALLOWED_FORMATS = {"JPEG", "MPO", "PNG", "WEBP", "BMP"}
MIN_IMAGE_SIDE = 32
MAX_IMAGE_PIXELS = 50_000_000

app = Flask(__name__)
# Allow some room for multipart framing on top of the file size limit.
app.config["MAX_CONTENT_LENGTH"] = MAX_UPLOAD_MB * 1024 * 1024 + 64 * 1024
CORS(app, origins=CORS_ORIGINS)


# ---------------------------
# Startup loading
# ---------------------------
def load_class_names(path=CLASS_NAMES_PATH):
    try:
        lines = Path(path).read_text(encoding="utf-8").splitlines()
        return [line.strip() for line in lines if line.strip()]
    except OSError:
        logger.exception("Could not read class names")
        return []


def load_json(path, default):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        logger.exception("Could not load %s", path)
        return default


def load_classifier(path, num_classes):
    """Return the Keras model, or None if it cannot be used for prediction."""
    try:
        classifier = load_model(path, compile=False)
        if classifier.output_shape[-1] != num_classes:
            logger.error(
                "Model has %s outputs but there are %s class names",
                classifier.output_shape[-1],
                num_classes,
            )
            return None
        logger.info("Model loaded")
        return classifier
    except Exception:
        logger.exception("Could not load model from %s", path)
        return None


class_names = load_class_names()
disease_info_details = load_json(DATA_DIR / "disease_info.json", {})
disease_encyclopedia_data = load_json(DATA_DIR / "diseases.json", [])
model = load_classifier(MODEL_PATH, len(class_names))


# ---------------------------
# Image handling
# ---------------------------
class InvalidImage(ValueError):
    def __init__(self, message, code, status=400):
        super().__init__(message)
        self.code = code
        self.status = status


def open_image(image_bytes):
    """Validate the upload and return it as a fully decoded RGB image."""
    if not image_bytes:
        raise InvalidImage("The uploaded file is empty.", "empty_file")

    unsupported = InvalidImage(
        "Unsupported file type. Please upload a JPG, PNG, WEBP or BMP image.",
        "unsupported_format",
        415,
    )
    corrupted = InvalidImage(
        "The image appears to be corrupted and could not be read.", "corrupted_image"
    )
    too_large = InvalidImage(
        "The image dimensions are too large.", "image_too_large", 413
    )

    try:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", Image.DecompressionBombWarning)
            img = Image.open(io.BytesIO(image_bytes))
    except Image.DecompressionBombError:
        raise too_large
    except Image.UnidentifiedImageError:
        raise unsupported
    except Exception:
        raise corrupted

    # Format and size come from the header, so check them before decoding pixels.
    if img.format not in ALLOWED_FORMATS:
        raise unsupported
    width, height = img.size
    if width * height > MAX_IMAGE_PIXELS:
        raise too_large
    if min(width, height) < MIN_IMAGE_SIDE:
        raise InvalidImage(
            f"The image is too small. Each side must be at least {MIN_IMAGE_SIDE} pixels.",
            "image_too_small",
        )

    try:
        return img.convert("RGB")
    except Exception:
        raise corrupted


def preprocess_image(image_bytes):
    # Keep this in step with how the committed model was served: see
    # docs/MODEL.md before changing the resize or the scaling.
    img = open_image(image_bytes).resize((224, 224))
    img_array = np.array(img) / 255.0
    return np.expand_dims(img_array, axis=0)


# ---------------------------
# Errors
# ---------------------------
def error_response(message, code, status):
    return jsonify({"error": message, "code": code}), status


@app.errorhandler(RequestEntityTooLarge)
def handle_too_large(_):
    return error_response(
        f"The file is too large. The limit is {MAX_UPLOAD_MB} MB.", "file_too_large", 413
    )


@app.errorhandler(Exception)
def handle_unexpected(error):
    if isinstance(error, HTTPException):
        return error
    logger.exception("Unhandled error")
    return error_response("Something went wrong on the server.", "internal_error", 500)


# ---------------------------
# Routes
# ---------------------------
@app.route("/")
def home():
    return "PlantGuard AI Backend Running"


@app.route("/health")
def health():
    ready = model is not None
    return (
        jsonify({"status": "ok" if ready else "model_unavailable", "model_loaded": ready}),
        200 if ready else 503,
    )


@app.route("/predict", methods=["POST"])
def predict():
    if model is None:
        return error_response(
            "The prediction model is currently unavailable. Please try again later.",
            "model_unavailable",
            503,
        )

    file = request.files.get("file")
    if file is None:
        return error_response("No file uploaded", "no_file", 400)
    if file.filename == "":
        return error_response("Empty file", "empty_file", 400)

    try:
        img = preprocess_image(file.read())
    except InvalidImage as e:
        return error_response(str(e), e.code, e.status)

    try:
        scores = np.asarray(model.predict(img, verbose=0))[0]
        if scores.shape != (len(class_names),) or not np.isfinite(scores).all():
            raise ValueError("Model returned an invalid output")
        predicted_index = int(np.argmax(scores))
        confidence = float(scores[predicted_index]) * 100
        predicted_class = class_names[predicted_index]
    except Exception:
        logger.exception("Inference failed")
        return error_response(
            "The image could not be analysed. Please try again.", "inference_failed", 500
        )

    details = disease_info_details.get(
        predicted_class,
        {
            "description": "No information available",
            "precautions": [],
            "treatment": {"chemical": [], "organic": []},
        },
    )

    return jsonify(
        {
            "prediction": predicted_class,
            "confidence": f"{confidence:.2f}%",
            "confidence_score": round(confidence, 2),
            "confidence_threshold": CONFIDENCE_THRESHOLD,
            "low_confidence": confidence < CONFIDENCE_THRESHOLD,
            "details": details,
        }
    )


@app.route("/diseases", methods=["GET"])
def get_diseases():
    return jsonify(disease_encyclopedia_data)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)))
