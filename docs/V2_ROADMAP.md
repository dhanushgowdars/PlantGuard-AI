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
- [x] No navigation at widths of 960px and below (menu hidden, no toggle button)
- [x] Printed report was clipped on the right
- [x] A late response could appear after the user had reset the form
- [x] Healthy leaves were reported as "Disease Detected"
- [x] Report showed a made-up default category, "Pathogen / Fungal"
- [x] Report ID and date were regenerated on every re-render
- [x] Unsupported claims on the site ("98% accuracy", "10k+ scans daily", expert community)
- [x] JSON was read with the platform default encoding (garbled "°" in the old screenshot)
- [x] README listed jsPDF and html2canvas, which the app does not use
- [x] npm audit reported vulnerable packages (now 0)
- [x] No tests and no CI

## Phase 1: existing model
- [x] Load model, confirm 224x224x3 input and 38-class softmax output, run CPU inference
- [x] Class names match `disease_info.json`
- [x] Preprocessing investigated; unchanged because the training pipeline is unknown ([MODEL.md](MODEL.md))
- [x] Missing training and evaluation artifacts recorded

## Phase 2: backend reliability
- [x] Upload validation, safe errors, model-unavailable state, low-confidence flag
- [x] Environment configuration and `/health`; existing response fields kept

## Phase 3: frontend corrections
- [x] API configuration, loading, upload and error states, low-confidence view, wording, responsive fixes

## Phase 4: testing
- [x] Backend tests (mocked and real inference), frontend tests, GitHub Actions workflow
- [-] Accuracy evaluation: no held-out dataset available

## Phase 5: repository completion
- [x] Dependencies, README, screenshots, limitations
- [x] Deployment status checked and documented
- [x] Local setup verified from a fresh clone on Linux (Windows steps not run)

**V2 status: complete as a locally runnable project.**

## Deployment status (old code, checked 28 Dec 2026)
| Check | Result |
|---|---|
| Render `/` and `/diseases` | 200; the first request took 106 s |
| Render `POST /predict` | 502 after about 32 s, three times out of three |
| Vercel `/` | 200, calls the Render URL |
| Vercel `/detect`, `/encyclopedia` opened directly | 404 |

- [-] Production deployment: out of scope. The Render service is not in the current
      workspace. Old accounts will not be investigated, and no new hosting will be created.
- [-] The Vercel rewrite and gunicorn timeout are in the code but unverified on a deployment.

## Deferred
- [-] Evaluate both preprocessing scalings and calibrate the threshold on a real test set
- [-] Non-leaf rejection (needs data and evaluation)
- [-] Apply EXIF orientation before inference (changes model input; evaluate first)
- [-] Replace placeholder policy pages and unverified `@plantguard.ai` contact addresses
- [-] Agronomic review of treatment text
- [-] If hosting is set up again: set `PYTHON_VERSION=3.11.9` (Render does not read `runtime.txt`),
      and point `VITE_API_URL` at the new backend
