# Model notes

Findings from inspecting `backend/models/plant_disease_model_finetuned.h5`.
The model was not retrained or modified.

## What the file contains

| Item | Value |
|------|-------|
| Architecture | MobileNetV2 (1.0, 224) backbone, global average pooling, Dense 1024 ReLU, Dropout 0.5, Dense 38 softmax |
| Input / output | 224x224x3 / 38 classes |
| Parameters | 3,608,680 |
| Saved with | Keras 3.10.0 (TensorFlow backend); loads on CPU with TensorFlow 2.20.0 and Keras 3.16.0 |
| Stored training config | Adam, learning rate 1e-5, categorical cross-entropy, accuracy metric |

The class order in `class_names.txt` is alphabetical and its 38 names match the
keys of `disease_info.json` exactly. Alphabetical order is the Keras default for
directory datasets, but without the training code this cannot be proven.

## Preprocessing

The backend converts to RGB, resizes to 224x224 (Pillow default, bicubic) and
divides by 255.

The saved graph has no rescaling layer, and the training code is not in the
repository, so the scaling used in training is **unknown**. MobileNetV2's
standard `preprocess_input` scales to [-1, 1], which differs from what is served.

A comparison on two leaf images cropped from the original README screenshots
(re-captured, not original files), top class and score:

| Resize, scaling | Corn example (app recorded NLB 96.81%) | Tomato example (app recorded Early blight 56.50%) |
|---|---|---|
| bicubic, /255 | NLB 96.2 | Early blight 86.0 |
| bicubic, [-1, 1] | NLB 99.7 | Early blight 83.6 |
| bilinear, /255 | NLB 98.0 | Early blight 90.3 |
| bilinear, [-1, 1] | NLB 99.7 | Early blight 81.9 |
| nearest, /255 | NLB 97.5 | Squash powdery mildew 82.4 |
| nearest, [-1, 1] | NLB 99.6 | NLB 25.0 |
| any resize, no scaling | wrong | wrong |

Both `/255` and `[-1, 1]` give the expected class with bicubic and bilinear
resizing. Two images cannot decide between them, so **preprocessing was left
unchanged**. The tomato rows also show that a change as small as the resize
filter can flip a prediction.

## Uncertainty and non-leaf images

A prediction below `CONFIDENCE_THRESHOLD` (default 50%) is marked
`low_confidence`. The threshold is inherited from the original frontend; it has
not been calibrated, and it **does not reject non-leaf images**. Measured with
the committed model:

| Input | Top class | Score | Flagged |
|---|---|---|---|
| Plain black square | Corn healthy | 82.12% | no |
| Plain red square | Corn healthy | 88.64% | no |
| Plain green square | Corn healthy | 65.06% | no |
| Random noise | Peach bacterial spot | 51.28% | no |
| Plain white square | Corn healthy | 19.10% | yes |
| Site hero photo (field of plants) | Tomato yellow leaf curl virus | 94.42% | no |
| Site about-page photo | Tomato late blight | 73.93% | no |

## Missing artifacts

Not found in the repository or its history:

- training notebook or script, including augmentation and preprocessing
- dataset split, seeds and the held-out test set
- training curves, evaluation report, confusion matrix or per-class metrics

**Measured model accuracy is therefore unavailable.** The dataset named in the
README (PlantVillage) consists largely of single leaves on plain backgrounds, so
performance on field photos should not be assumed.

To evaluate later: recover the original test split, run both scalings through
`preprocess_image`, and report per-class precision, recall and calibration.
