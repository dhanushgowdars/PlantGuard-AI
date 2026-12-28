<div align="center">

# 🌿 PlantGuard AI

### AI-Powered Plant Disease Detection and Diagnosis Platform

An intelligent full-stack web application that estimates which of 38 leaf conditions a photo shows and presents a printable report with treatment guidance.

![React](https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react)
![Flask](https://img.shields.io/badge/Backend-Flask-000000?style=for-the-badge&logo=flask)
![TensorFlow](https://img.shields.io/badge/AI-TensorFlow-FF6F00?style=for-the-badge&logo=tensorflow)
![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=for-the-badge&logo=python)
![License](https://img.shields.io/badge/License-MIT-success?style=for-the-badge)

</div>

---

<p align="center">
  <img src="docs/screenshots/home.png" width="100%" alt="PlantGuard AI Home Page"/>
</p>

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Application Preview](#️-application-preview)
- [System Architecture](#-system-architecture)
- [Application Workflow](#-application-workflow)
- [Technology Stack](#️-technology-stack)
- [Project Structure](#-project-structure)
- [Project Modules](#-project-modules)
- [Installation & Setup](#️-installation--setup)
- [API Documentation](#-api-documentation)
- [Deep Learning Model](#-deep-learning-model)
- [Prediction Pipeline](#-prediction-pipeline)
- [AI Diagnosis Report](#-ai-diagnosis-report)
- [Project Highlights](#-project-highlights)
- [Future Improvements](#-future-improvements)
- [Contributing](#-contributing)
- [License](#-license)
- [Author](#-author)
- [Acknowledgements](#-acknowledgements)
- [Support](#-support)

---

## 🌿 Overview

PlantGuard AI is an AI-Powered Plant Disease Detection and Diagnosis Platform developed to assist farmers, students, researchers, and agriculture enthusiasts in getting a first indication of what may be wrong with a plant.

The application combines a **React frontend**, a **Flask REST API**, and a **TensorFlow Deep Learning model** to analyze uploaded plant leaf images. After prediction, the system shows a prediction report containing disease information, confidence score, severity level, preventive measures, treatment recommendations, and a print view that can be saved as PDF.

> **Results are estimates, not diagnoses.** No accuracy figure has been measured for this model, and it will also predict a class for images that are not leaves. See [Limitations](#-limitations).

> **Run it locally.** This is a portfolio project with no maintained live demo. See [Installation & Setup](#️-installation--setup) and [Deployment status](#-deployment-status).

---

## 🌿 Key Features

- 🧠 AI-powered plant disease detection using Deep Learning
- 📷 Drag & drop image upload interface
- 🔍 TensorFlow-based disease classification
- 📊 Confidence score visualization
- 📄 Printable prediction report (browser print / save as PDF)
- 📚 Searchable disease encyclopedia
- ⚠️ Disease risk factor breakdown
- ❔ Low-confidence results shown as inconclusive
- 🧾 Upload validation and clear error states
- 🛡️ Prevention guidelines
- 🧪 Chemical treatment recommendations
- 🌱 Organic treatment recommendations
- ✉️ Contact form (EmailJS integration)
- 📱 Responsive, modern user interface

---

## 🖼️ Application Preview

### 🏠 Home Page

The landing page introduces PlantGuard AI with a clean modern interface, project highlights, and quick access to disease detection.

<p align="center">
  <img src="docs/screenshots/home.png" width="100%" alt="PlantGuard AI Home"/>
</p>

---

### 🔍 Detection Tool

**Before Prediction** — Upload or drag-and-drop a plant leaf image for AI analysis.

<p align="center">
  <img src="docs/screenshots/detection-before.png" width="100%" alt="Detection Tool Before Prediction"/>
</p>

**After Prediction** — PlantGuard AI shows the predicted condition, model score, severity, overview, treatment guidance and a print button.

<p align="center">
  <img src="docs/screenshots/detection-after.png" width="100%" alt="Detection Tool After Prediction"/>
</p>

---

### 📚 Disease Encyclopedia

Browse a searchable collection of 69 plant diseases with symptoms, prevention methods, and treatment recommendations.

<p align="center">
  <img src="docs/screenshots/encyclopedia.png" width="100%" alt="Disease Encyclopedia"/>
</p>

---

### ✉️ Contact Page

Users can contact the PlantGuard AI team using the integrated contact form powered by EmailJS.

<p align="center">
  <img src="docs/screenshots/contact.png" width="100%" alt="Contact Page"/>
</p>

---

### 📄 Printed Report

The report printed or saved as PDF from the browser.

<p align="center">
  <img src="docs/screenshots/pdf-result-1.png" width="100%" alt="AI Diagnosis PDF Report - Page 1"/>
</p>

<p align="center">
  <img src="docs/screenshots/pdf-result-2.png" width="100%" alt="AI Diagnosis PDF Report - Page 2"/>
</p>

---

## 🏗️ System Architecture

```mermaid
graph TD
    A["React Frontend (Vite)"] -->|"Axios API Calls"| B["Flask REST API Backend"]
    B --> C["TensorFlow Deep Learning Model"]
    B --> D["Disease Metadata (JSON)"]
    C --> E["AI Prediction Result"]
    D --> E
    E --> F["Prediction Report"]
    F --> G["Browser print / save as PDF"]

    style A fill:#61DAFB,stroke:#20232a,color:#000
    style B fill:#000,stroke:#333,color:#fff
    style C fill:#FF6F00,stroke:#a34c00,color:#fff
    style D fill:#f5f5f5,stroke:#999,color:#000
    style E fill:#e8f5e9,stroke:#2e7d32,color:#000
    style F fill:#e8f5e9,stroke:#2e7d32,color:#000
    style G fill:#e8f5e9,stroke:#2e7d32,color:#000
```

---

## 🔄 Application Workflow

```mermaid
flowchart TD
    A["Upload Plant Leaf Image"] --> B["React Frontend (Vite)"]
    B --> C["Axios HTTP Request"]
    C --> D["Flask REST API Server"]
    D --> E["TensorFlow Deep Learning Model"]
    E --> F["Disease Prediction Generated"]
    F --> G["Disease Information Loaded"]
    F --> H["Confidence Score Calculated"]
    G --> I["Prediction Report"]
    H --> I
    I --> J["Print / Save as PDF"]
```

---

## 🛠️ Technology Stack

### Frontend

| Technology | Purpose |
|------------|---------|
| React | Component-based user interface |
| Vite | Fast frontend development and build tool |
| React Router DOM | Client-side routing |
| Axios | Communication with the Flask REST API |
| React Icons | UI icons |
| CSS3 | Responsive styling and layouts |
| EmailJS | Contact form integration |

### Backend

| Technology | Purpose |
|------------|---------|
| Python | Backend programming language |
| Flask | REST API framework |
| Flask-CORS | Cross-Origin Resource Sharing |
| Pillow | Image preprocessing |
| NumPy | Numerical computations |

### Artificial Intelligence

| Technology | Purpose |
|------------|---------|
| TensorFlow | Deep learning framework |
| Keras | Model loading and inference |
| MobileNetV2 (fine-tuned) | Plant disease classification model |

### Testing

| Technology | Purpose |
|------------|---------|
| pytest | Backend API and model tests |
| Vitest, Testing Library | Frontend workflow tests |
| GitHub Actions | Tests, lint and build on each pull request |

---

## 📁 Project Structure

```text
PlantGuard-AI/
│
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   ├── requirements-dev.txt
│   ├── tests/
│   ├── models/
│   │   └── plant_disease_model_finetuned.h5
│   └── data/
│       ├── diseases.json
│       └── disease_info.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Home.jsx
│   │   │   ├── DetectionTool.jsx
│   │   │   ├── DiseaseEncyclopedia.jsx
│   │   │   ├── Contact.jsx
│   │   │   ├── About.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── PrivacyPolicy.jsx
│   │   │   └── TermsOfService.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── .github/workflows/ci.yml
│
├── docs/
│   ├── MODEL.md
│   ├── V2_ROADMAP.md
│   └── screenshots/
│       ├── home.png
│       ├── detection-before.png
│       ├── detection-after.png
│       ├── encyclopedia.png
│       ├── contact.png
│       ├── pdf-result-1.png
│       └── pdf-result-2.png
│
├── README.md
├── LICENSE
└── .gitignore
```

---

## 📦 Project Modules

**🏠 Home** — Introduces PlantGuard AI with an overview of the platform, project highlights, and quick navigation to disease detection.

**🔍 Detection Tool** — Upload a leaf image, see the predicted condition and model score, and print the report.

**📚 Disease Encyclopedia** — Provides a searchable database of plant diseases, including symptoms, prevention strategies, and treatment recommendations.

**📄 Prediction Report** — Shows prediction, score, severity, overview, prevention, risk factors, chemical treatments and organic remedies.

**✉️ Contact** — A responsive contact page integrated with EmailJS, allowing users to submit inquiries or feedback directly from the application.

---

## ⚙️ Installation & Setup

Requirements: **Python 3.11** and **Node.js 22.22.2 or newer** (24.15+ also works).

```bash
git clone https://github.com/dhanushgowdars/PlantGuard-AI.git
cd PlantGuard-AI
```

### Backend

```bash
cd backend
python3.11 -m venv .venv         # Windows: py -3.11 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

The API starts at `http://localhost:5000`; `GET /health` reports whether the model loaded.

Optional environment variables (see `backend/.env.example`): `PORT`, `MODEL_PATH`, `MAX_UPLOAD_MB` (10), `CONFIDENCE_THRESHOLD` (50), `CORS_ORIGINS` (`*`).

For production: `gunicorn app:app` from the `backend` folder.

### Frontend

```bash
cd frontend
npm ci
cp .env.example .env             # Windows: copy .env.example .env
npm run dev
```

Keep the backend running in its own terminal, then open `http://localhost:5173`. `VITE_API_URL` sets the backend address; without it, development uses `http://localhost:5000` and production builds use the old hosted backend (see [Deployment status](#-deployment-status)). The contact form only sends if the three `VITE_EMAILJS_*` values are your own; everything else works without them.

### Tests

```bash
cd backend
pip install -r requirements-dev.txt
python -m pytest tests
```

```bash
cd frontend
npm run lint
npm test
npm run build
```

`tests/test_api.py` uses a mocked model. `tests/test_model.py` runs real inference with the committed model; it is a smoke test, not an accuracy measurement.

---

## 🔌 API Documentation

### `POST /predict`

`multipart/form-data` with a `file` field: JPG, PNG, WEBP or BMP, up to 10 MB, at least 32 px per side, at most 50 megapixels.

```json
{
  "prediction": "Corn_(maize)___Northern_Leaf_Blight",
  "confidence": "96.24%",
  "confidence_score": 96.24,
  "confidence_threshold": 50.0,
  "low_confidence": false,
  "details": {
    "description": "...",
    "severity": "medium",
    "precautions": [],
    "risk_factors": [],
    "treatment": { "chemical": [], "organic": [] }
  }
}
```

Errors return `{"error": "message", "code": "..."}`:

| Status | `code` |
|---|---|
| 400 | `no_file`, `empty_file`, `corrupted_image`, `image_too_small` |
| 413 | `file_too_large`, `image_too_large` |
| 415 | `unsupported_format` |
| 500 | `inference_failed`, `internal_error` |
| 503 | `model_unavailable` |

### `GET /diseases`

Returns the encyclopedia entries.

### `GET /health`

`200 {"status": "ok", "model_loaded": true}`, or `503` if the model is unavailable.

---

## 🧠 Deep Learning Model

PlantGuard AI uses a fine-tuned **MobileNetV2** convolutional neural network for plant disease classification.

**Model Highlights**
- MobileNetV2 backbone with a custom 38-class head (transfer learning)
- 3.6 million parameters; runs on CPU
- Accuracy has **not** been measured: no test set or evaluation results are in the repository. See [docs/MODEL.md](docs/MODEL.md).

**Model Input**
- RGB plant leaf image
- Converted to RGB, resized to 224x224 and scaled to [0, 1]

**Model Output**

The fine-tuned MobileNetV2 model classifies plant leaf images into **38 disease categories**.

For each uploaded image, the model returns:

- Predicted disease (or healthy class)
- Prediction confidence score

The Flask backend then uses the predicted class to retrieve additional disease information from the metadata database, including:

- Disease description
- Severity level
- Prevention guidelines
- Risk factors
- Chemical treatment recommendations
- Organic treatment recommendations

This information is combined into the prediction report.

**Model File**

```
backend/models/plant_disease_model_finetuned.h5
```


The backend then enriches the prediction using the disease metadata stored in `backend/data/disease_info.json` to generate:
- Disease overview
- Severity
- Prevention guidelines
- Risk factors
- Chemical treatments
- Organic remedies

---


## 🌱 Supported Plants & Diseases

PlantGuard AI currently supports disease detection for the following crops based on the PlantVillage dataset.

| Crop | Diseases |
|------|----------|
| Apple | Apple Scab, Black Rot, Cedar Apple Rust, Healthy |
| Blueberry | Healthy |
| Cherry | Powdery Mildew, Healthy |
| Corn (Maize) | Cercospora Leaf Spot, Common Rust, Northern Leaf Blight, Healthy |
| Grape | Black Rot, Esca (Black Measles), Leaf Blight, Healthy |
| Orange | Citrus Greening |
| Peach | Bacterial Spot, Healthy |
| Pepper (Bell) | Bacterial Spot, Healthy |
| Potato | Early Blight, Late Blight, Healthy |
| Raspberry | Healthy |
| Soybean | Healthy |
| Squash | Powdery Mildew |
| Strawberry | Leaf Scorch, Healthy |
| Tomato | Bacterial Spot, Early Blight, Late Blight, Leaf Mold, Septoria Leaf Spot, Spider Mites, Target Spot, Mosaic Virus, Yellow Leaf Curl Virus, Healthy |

**Total Classes:** 38

---

## 📂 Dataset

The deep learning model was trained using the **PlantVillage Dataset**, a publicly available dataset containing labeled images of healthy and diseased plant leaves.

**Dataset Source:**

https://www.kaggle.com/datasets/abdallahalidev/plantvillage-dataset

The dataset was used for educational and research purposes to train and evaluate the plant disease classification model.

---


## 📊 Prediction Pipeline

```mermaid
flowchart LR
    A["Plant Leaf Image"] --> B["Image Preprocessing"]
    B --> C["TensorFlow Model Inference"]
    C --> D["Disease Prediction"]
    D --> E["Confidence Score"]
    D --> F["Disease Metadata Lookup"]
    E --> G["Prediction Report"]
    F --> G
    G --> H["Browser print / save as PDF"]
```

---

## 🌐 Deployment status

**Production deployment is not supported at present.** When checked on 28 December 2026:

- the old Render backend answered `/` and `/diseases`, but `POST /predict` returned 502;
- the old Vercel frontend returned 404 when `/detect` or `/encyclopedia` was opened directly;
- the Render service is not visible in the maintainer's current workspace, so its logs and settings could not be inspected.

`vercel.json` and `backend/gunicorn.conf.py` contain changes aimed at these two faults. Neither has been verified on a deployment.

---

## ⚠️ Limitations

- No measured accuracy, calibration or per-class performance.
- Non-leaf and unsupported-crop images still receive a prediction, sometimes with a high score.
- The training preprocessing is unknown; see [docs/MODEL.md](docs/MODEL.md).
- Severity is a fixed property of the predicted disease, not measured from the photo.
- Treatment text has not been reviewed by an agronomist. Follow local regulations and product labels.
- The Privacy Policy and Terms pages are placeholder text.

---

## 🚀 Future Improvements

Potential enhancements for future versions include:

- 📷 Live camera-based disease detection
- 🌐 Multi-language support
- 📏 Evaluation on a held-out test set and on field photos
- 📱 Mobile application
- 🌾 Support for additional crops and diseases
- 📈 Continuous model improvement with larger datasets

---

## 🤝 Contributing

Contributions are welcome! If you would like to improve PlantGuard AI:

1. Fork the repository.
2. Create a new feature branch.
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. Commit your changes.
   ```bash
   git commit -m "Add your feature"
   ```
4. Push to your branch.
   ```bash
   git push origin feature/your-feature-name
   ```
5. Open a Pull Request.

---

## 📜 License

This project is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for more information.

---

## 👨‍💻 Author

**Dhanush R S**
Computer Science Engineering (Data Science)

PlantGuard AI was designed and developed as a full-stack AI application to demonstrate practical skills in machine learning, computer vision, backend development, and modern web technologies.

**GitHub:** [https://github.com/dhanushgowdars](https://github.com/dhanushgowdars)

If you have any suggestions or feedback, feel free to open an issue or connect through GitHub.

---

## 🙏 Acknowledgements

Special thanks to the open-source community and the developers behind React, Flask, TensorFlow, Keras, Vite, and EmailJS for providing the tools and frameworks that made this project possible.

---

<div align="center">

## ⭐ Support

If you found this project useful, please consider giving it a ⭐ on GitHub.
It helps others discover the project and supports future improvements.

**Thank you for visiting PlantGuard AI! 🌿**

</div>
