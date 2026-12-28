# PlantGuard AI V2: completion and reliability roadmap

Scope: stabilise the existing application. No retraining, new data, redesign or
infrastructure changes. No audit report was attached to the task, so every
finding below was checked against the code itself.

Status key: [ ] not started, [~] in progress, [x] done, [-] deferred

## Verified problems
- [x] `/predict` returned raw exception text to clients
- [x] No upload size, format or integrity validation
- [x] Missing model returned a generic 500; inference failures were not distinguished
- [x] Frontend hard-coded the production backend URL in two places
- [x] Healthy leaves were reported as "Disease Detected"
- [x] Report showed a made-up default category, "Pathogen / Fungal"
- [x] Report ID and date were regenerated on every re-render
- [x] Home page showed unsupported figures ("98% accuracy", "10k+ scans daily")
- [x] JSON was read with the platform default encoding (garbled "°" in the README screenshot)
- [x] README lists jsPDF and html2canvas, which the app does not use
- [x] No tests and no CI

## Phase 1: existing model
- [x] Load model, confirm 224x224x3 input and 38-class softmax output
- [x] Class names match `disease_info.json` exactly
- [~] Preprocessing compatibility investigation (kept unchanged)
- [~] Record missing training and evaluation evidence

## Phase 2: backend reliability
- [ ] Upload validation, safe errors, model-unavailable state, low-confidence flag
- [ ] Environment configuration and health endpoint

## Phase 3: frontend corrections
- [ ] API configuration, upload and error states, low-confidence view, wording

## Phase 4: testing
- [ ] Backend tests (mocked and real inference), frontend tests, GitHub Actions

## Phase 5: repository completion
- [ ] Dependencies, README, deployment check, limitations
