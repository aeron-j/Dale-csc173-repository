
# Flood-Aware Dynamic Delivery Routing via Vision Transformers

**CSC173 Project — Group 12 (Ajman, Johann, Dale)**

Stage 1 of the flood-aware delivery routing pipeline: a Vision Transformer (`vit_base_patch16_224_imagenet`, KerasHub) fine-tuned to classify road images into three passability categories (**`clear`**, **`passable`**, and **`impassable`**) for delivery vehicles.

> **Note:** On the balanced held-out test set (`N = 57`), the model achieves **77.2% accuracy** (`0.772` macro-F1), cleanly separating `clear` roads (`1.000` F1) from flooded roads with **0%** of `impassable` roads misclassified as `clear`. All remaining errors occur on the boundary between `passable` and `impassable` flood depths.

---

## 1. Project Overview

Urban flash flooding disrupts last-mile delivery routes, and binary "dry vs. flooded" detection is often insufficient for logistics planning: high-clearance delivery vehicles can still traverse shallow water (`passable`), whereas deeper floodwater (`impassable`) requires rerouting. This stage fine-tunes an ImageNet-pretrained Vision Transformer (`keras_hub.models.ViTImageClassifier`) on labeled roadway and flood imagery—including local street photos from Iligan City (`mahayahay_*`, `san_miguel_*`)—and provides an interactive Google Colab inference demo that outputs predicted passability labels with per-class softmax probabilities.

---

## 2. Problem Statement and Objectives

Classifying road passability from street-level imagery is challenging due to class imbalance in public flood datasets, varying camera perspectives and resolutions, potential duplicate/augmented filenames from source datasets, and the subtle visual boundary between shallow (`passable`) and deep (`impassable`) water.

The project objectives (as implemented in [`flood_vit_classifier.ipynb`](flood_vit_classifier.ipynb) and [`image_classifier.py`](image_classifier.py)) are:

1. **Automate preliminary flood-severity sorting** from segmentation masks using pixel-level water coverage thresholds (`image_classifier.py`).
2. **Inspect and split the combined dataset without leakage**, grouping related images by filename stem via `StratifiedGroupKFold` and balancing training/evaluation classes via per-split downsampling.
3. **Fine-tune an ImageNet-pretrained Vision Transformer** (`vit_base_patch16_224_imagenet`) with spatial/photometric augmentation and `EarlyStopping`.
4. **Evaluate classification and safety performance** across validation, balanced held-out test, local Iligan City test, and leftover imbalanced splits, and provide a live image-upload demo in Colab.

### Passability Class Definitions

| Class | Operational Meaning | Mask Auto-Label Rule (`image_classifier.py`) |
| :--- | :--- | :--- |
| **`clear`** | Dry road; normal delivery speeds | `0%` water pixels |
| **`passable`** | Shallow flooding passable by high-clearance delivery vehicles | `0% < water_percentage <= 30.0%` |
| **`impassable`** | Deep floodwater blocking delivery vehicles | `water_percentage > 30.0%` |

---

## 3. Dataset and Class Distribution

The training dataset combines flooded roadway images (including mask-sorted images from [`flood_dataset/Dataset/`](flood_dataset/Dataset)), clean road imagery, and local Iligan City road photos (`mahayahay_*`, `san_miguel_*`).

### Latest Notebook Dataset Inventory (`N = 610`, Cells 2 & 4)

| Class | Images | Sample Filenames | Median Resolution (W × H) |
| :--- | :---: | :--- | :---: |
| `clear` | 124 | `clean_1.jpg`, `clean_100.jpg`, `clean_101.jpg`, `clean_102.jpg` | `983 × 654` |
| `passable` | 267 | `image_10.jpg`, `image_104.jpg`, `image_107.jpg`, `image_108.jpg` | `512 × 384` |
| `impassable` | 219 | `image_1.jpg`, `image_100.jpg`, `image_101.jpg`, `image_102.jpg` | `512 × 384` |
| **Total** | **610** | — | — |

### Dataset & Repository Notes

- **Local repository subset:** [`flood_dataset/Dataset/`](flood_dataset/Dataset) contains `441` raw images (`images/`) and `441` binary/indexed segmentation masks (`labels/`). [`image_classifier.py`](image_classifier.py) sorts these into `Sorted_Flood_Dataset/` using `PASSABLE_THRESHOLD = 30.0%` (note: `Sorted_Flood_Dataset/`, `data/`, and model checkpoint files are excluded via [`.gitignore`](.gitignore)).
- **Committed [`splits.csv`](splits.csv):** The CSV currently tracked in this repository records an earlier `552`-image dataset snapshot (`train`: `78`/`84`/`232`, `val`: `16`/`15`/`48`, `test`: `17`/`16`/`46` across `clear`/`passable`/`impassable`), prior to adding the newer images reflected in the notebook.
- **Data sources:** Roadway Flooding Image Dataset (Kaggle, `saurabhshahane`), Clean/Littered Road Classification (`Faizal Karim`, `Krishnav Rajbangshi`), and self-collected Iligan City street photos (`mahayahay`, `san_miguel`).

---

## 4. Data Preprocessing

### Group-Aware Splitting and Class Balancing

To keep augmented or multi-crop variants from the same source image (`<group>__<variant>.ext`) in the same split, Cell 6 extracts `group` from each filename stem and applies two stages of `StratifiedGroupKFold` (`SEED = 42`):

1. `StratifiedGroupKFold(n_splits=7)` separates the held-out test split (`81` images).
2. `StratifiedGroupKFold(n_splits=6)` separates validation (`96` images) from training (`433` images).
3. An assertion verifies `0` group overlap across `train`, `val`, and `test` (`587` unique source groups across `610` images).

#### Full Stratified Group Split (`N = 610`, Cell 6)

| Split | `clear` | `passable` | `impassable` | Total |
| :--- | :---: | :---: | :---: | :---: |
| **Train** | 99 | 176 | 158 | 433 |
| **Validation** | 12 | 56 | 28 | 96 |
| **Test** | 13 | 35 | 33 | 81 |
| **Total** | **124** | **267** | **219** | **610** |

#### Class-Balanced Downsampling (`df_bal`, Cell 9)

To prevent majority-class bias during fine-tuning, Cell 9 downsamples each split to the smallest class count in that split (`random_state=42`), placing unselected `passable` and `impassable` images into `leftover`:

| Split | `clear` | `passable` | `impassable` | Total |
| :--- | :---: | :---: | :---: | :---: |
| **Train (balanced)** | 99 | 99 | 99 | 297 |
| **Validation (balanced)** | 12 | 12 | 12 | 36 |
| **Test (balanced)** | 13 | 13 | 13 | 39 |

*(See the Documentation Note in Section 7 regarding the `616`-image split sizes used when Cells 11–19 were executed.)*

### Image Pipeline and Data Augmentation (Cell 8)

- **Decoding & Resize:** `tf.io.decode_image(..., channels=3)` followed by `tf.image.resize(..., (224, 224))`, preserving `[0, 255]` pixel values for `ViTImageClassifierPreprocessor`.
- **Batching:** `BATCH_SIZE = 32` with `tf.data.AUTOTUNE` prefetching (`shuffle(len(frame), seed=42)` on training).
- **Training Augmentation (`keras.Sequential`):**
  - `RandomFlip('horizontal')`
  - `RandomZoom(0.15)`
  - `RandomBrightness(0.2)`
  - `RandomContrast(0.2)`
- **Class weights note:** Inverse-frequency `class_weight` values (`{0: 1.4579, 1: 0.8201, 2: 0.9135}`) are computed in Cell 8 for the imbalanced split, but Cell 11 trains directly on the class-balanced `train_ds` without `class_weight`.

---

## 5. Model Architecture

The classifier uses KerasHub's `ViTImageClassifier` initialized from the ImageNet-pretrained `vit_base_patch16_224_imagenet` preset (Cell 11):

- **Backbone:** `keras_hub.models.Backbone.from_preset('vit_base_patch16_224_imagenet')` (ViT-Base, `16 × 16` patch size, `224 × 224 × 3` input).
- **Preprocessor:** `keras_hub.models.ViTImageClassifierPreprocessor.from_preset('vit_base_patch16_224_imagenet')` (handles input rescaling/normalization expected by the backbone).
- **Classification Head:** `keras_hub.models.ViTImageClassifier(..., num_classes=3)` outputting unnormalized logits (`from_logits=True`).

---

## 6. Training Methodology and Hyperparameters

Training was run in Google Colab on an **NVIDIA T4 GPU** (`keras-hub 0.33.0`, Python `3.13`).

| Hyperparameter | Value |
| :--- | :--- |
| Preset | `vit_base_patch16_224_imagenet` |
| Random seed | `42` |
| Input size | `224 × 224 × 3` |
| Batch size | `32` (`9` batches/epoch in saved run) |
| Epochs | `8` max (`EarlyStopping` active) |
| Optimizer | `keras.optimizers.AdamW` (`learning_rate=3e-5`, `weight_decay=0.05`) |
| Loss function | `SparseCategoricalCrossentropy(from_logits=True)` |
| Early stopping | `monitor='val_loss'`, `patience=2`, `restore_best_weights=True` |
| Saved weights | `vit_base_v3_balanced.weights.h5` |

---

## 7. Evaluation Metrics and Actual Results

> **Documentation note:** In [`flood_vit_classifier.ipynb`](flood_vit_classifier.ipynb), the data-inspection and splitting cells (Cells 2–9) show outputs from the latest `610`-image Drive snapshot (`99`/`12`/`13` balanced per class), whereas the model training and evaluation cells (Cells 11–19) retain saved outputs from the `616`-image `vit_base_v3_balanced` run (`87`/`18`/`19` balanced per class, i.e., `261` train, `54` val, `57` test, `244` leftover). All metrics below come directly from the executed cell outputs in `flood_vit_classifier.ipynb`.

### Training & Validation Progression (8-Epoch Run, Cell 11)

| Epoch | Train Loss | Train Acc | Val Loss | Val Acc | Note |
| :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | 1.1194 | 0.4713 | 0.7477 | 0.5926 | — |
| 2 | 0.4758 | 0.8161 | 0.6399 | 0.7222 | — |
| 3 | 0.2903 | 0.8659 | 0.5654 | 0.7593 | — |
| 4 | 0.2113 | 0.9272 | 0.5323 | 0.7963 | — |
| 5 | 0.1128 | 0.9808 | 0.6059 | 0.7222 | — |
| **6** | **0.0812** | **0.9885** | **0.5229** | **0.7963** | **lowest `val_loss` (restored weights)** |
| 7 | 0.0652 | 0.9885 | 0.5337 | 0.7963 | — |
| 8 | 0.0419 | 1.0000 | 0.5857 | 0.7963 | `EarlyStopping` triggered (`patience=2`) |

### Validation Set Results (`N = 54`, `18` per class, Cell 13)

- **Validation Accuracy:** `0.796` (`79.6%`)
- **Macro F1-Score:** `0.798`
- **Weighted F1-Score:** `0.798`
- **Safety Check (`impassable` errors):**
  - `impassable` called `clear`: **`0.0%`**
  - `impassable` missed (called `clear` or `passable`): `22.2%`

| Class | Precision | Recall | F1-Score | Support |
| :--- | :---: | :---: | :---: | :---: |
| `clear` | 1.000 | 0.944 | 0.971 | 18 |
| `passable` | 0.706 | 0.667 | 0.686 | 18 |
| `impassable` | 0.700 | 0.778 | 0.737 | 18 |

### Held-Out Test Set Results (`N = 57`, `19` per class, Cell 17)

- **Test Accuracy:** `0.772` (`77.2%`)
- **Macro F1-Score:** `0.772`
- **Weighted F1-Score:** `0.772`

| Class | Precision | Recall | F1-Score | Support |
| :--- | :---: | :---: | :---: | :---: |
| `clear` | 1.000 | 1.000 | 1.000 | 19 |
| `passable` | 0.667 | 0.632 | 0.649 | 19 |
| `impassable` | 0.650 | 0.684 | 0.667 | 19 |

#### Test Confusion Matrix (`[clear, passable, impassable]`)

| True \ Predicted | `clear` | `passable` | `impassable` |
| :--- | :---: | :---: | :---: |
| **`clear`** | **19** | 0 | 0 |
| **`passable`** | 0 | **12** | 7 |
| **`impassable`** | 0 | 6 | **13** |

All `13` misclassifications on the held-out test set occur between `passable` and `impassable` (`7` passable → impassable, `6` impassable → passable); `clear` achieves `100%` precision and recall.

### Local Iligan City Test Subset (`N = 5`, Cell 18)

Evaluated on test-set images matching `mahayahay_*` (`2` images) and `san_miguel_*` (`3` images):

- **Accuracy:** `1.00` (`5/5`)
- **Weighted F1-Score:** `1.00` (`clear`: `1.00` F1 on `3` images; `passable`: `1.00` F1 on `2` images; `impassable`: `0` images in this test subset).

### Leftover Imbalanced Subset (`N = 244`, Cell 19)

Evaluated on the `244` non-selected images excluded during balanced downsampling (`149` `passable`, `95` `impassable`, `0` `clear`):

- **Accuracy:** `0.69` (`69%`)
- **Weighted F1-Score:** `0.70` (`passable`: `0.77` P / `0.70` R / `0.73` F1; `impassable`: `0.65` P / `0.67` R / `0.66` F1).

### Live Demo Inference (Cells 21–23)

Reloading `vit_base_v3_balanced.weights.h5` and uploading `mahayahay_18(passable).png` via the Colab `files.upload()` widget renders the image with its top predicted class and per-class softmax probabilities (`clear`, `passable`, `impassable`).

---

## 8. Workflow and Auxiliary Scripts

### Mask-Based Dataset Sorting ([`image_classifier.py`](image_classifier.py))

Automates initial folder labeling from paired roadway images (`flood_dataset/Dataset/images/`) and segmentation masks (`flood_dataset/Dataset/labels/`):

- Matches `image_<id>.jpg` to `label_<id>.png`.
- Computes `water_percentage = (np.sum(mask == 1) / total_pixels) * 100`.
- Copies images into `./Sorted_Flood_Dataset/{clear,passable,impassable}` using `PASSABLE_THRESHOLD = 30.0`.

### Training, Evaluation & Live Demo ([`flood_vit_classifier.ipynb`](flood_vit_classifier.ipynb))

- **Cells 0–9:** Install `keras-hub`, mount Google Drive, inspect class counts/resolutions, run leak-free `StratifiedGroupKFold` splitting, export `splits.csv`, build augmented `tf.data` pipelines, and create class-balanced subsets (`df_bal`).
- **Cells 11–19:** Fine-tune `ViTImageClassifier`, evaluate on validation, inspect the 12 most confident mistakes, and run final evaluations on the balanced test set, Iligan City local subset, and leftover set.
- **Cells 21–23:** Standalone pre-demo loader (`vit_base_v3_balanced.weights.h5`) and interactive `files.upload()` predictor (`predict_image(path)`).

---

## 9. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Model & Training** | Python `3.13` (Colab), TensorFlow / Keras, `keras-hub` (`0.33.0`), `vit_base_patch16_224_imagenet` |
| **Data & Evaluation** | `scikit-learn` (`StratifiedGroupKFold`, `classification_report`, `confusion_matrix`), `pandas`, `numpy`, `Pillow`, `matplotlib` |
| **Local Preprocessing** | Python (`Pipfile` requires `3.13`), `opencv-python`, `numpy`, `pandas` |

---

## 10. Project Directory Structure

```text
G12-Flood-Aware-Dynamic-Delivery-Routing-via-Vision-Transformers/
├── .gitignore                      # Ignores Sorted_Flood_Dataset, data/, *.keras, *.h5, *.pt, *.zip, *.txt
├── Pipfile                         # Local Python 3.13 dependencies (opencv-python, numpy, pandas)
├── Pipfile.lock                    # Locked package versions
├── README.md                       # Project documentation
├── flood_vit_classifier.ipynb      # Colab training, evaluation, and live upload demo notebook
├── image_classifier.py             # Mask-based auto-sorter (0% clear, <=30% passable, >30% impassable)
├── splits.csv                      # Exported train/val/test group assignments (552-image snapshot)
└── flood_dataset/
    └── Dataset/
        ├── images/                 # 441 raw roadway images (image_*.jpg)
        └── labels/                 # 441 paired segmentation masks (label_*.png)
```

---

## 11. Installation and Setup

### Local Environment (Mask Preprocessing)

1. Install dependencies using Pipenv (Python 3.13):

   ```bash
   pipenv install
   ```

2. Run [`image_classifier.py`](image_classifier.py) from the repository root to sort [`flood_dataset/Dataset/`](flood_dataset/Dataset) into `./Sorted_Flood_Dataset/`:

   ```bash
   pipenv run python image_classifier.py
   ```

### Colab Environment (Model Training & Demo)

- Open [`flood_vit_classifier.ipynb`](flood_vit_classifier.ipynb) in Google Colab with a **GPU runtime (T4)**.
- Cell 0 installs/upgrades `keras-hub`, and Cell 1 mounts Google Drive.
- Place sorted class folders (`clear/`, `passable/`, `impassable/`) under `/content/drive/MyDrive/Sorted_Dataset/` and output artifacts under `/content/drive/MyDrive/flood_project/`.

---

## 12. Training and Usage

### Training & Evaluation

Run Cells 0–19 in [`flood_vit_classifier.ipynb`](flood_vit_classifier.ipynb) sequentially to split the dataset, fine-tune `vit_base_patch16_224_imagenet`, save `vit_base_v3_balanced.weights.h5` to Drive, and generate validation, test, and error-analysis reports.

### Running the Live Demo

If weights are already saved at `/content/drive/MyDrive/flood_project/vit_base_v3_balanced.weights.h5`, run **Cell 21** (`Load pre-demo`) followed by **Cell 23** (`Live Demo`) to upload a road image and inspect the predicted passability class and confidence scores.

---

## 13. Limitations and Future Improvements

- **`passable` vs. `impassable` boundary:** The model cleanly separates dry vs. flooded roads (`1.000` test F1 on `clear`), while `passable` (`0.649` test F1) and `impassable` (`0.667` test F1) remain harder to distinguish because RGB appearance alone lacks explicit water-depth cues.
- **Balanced downsampling discards majority-class data:** Downsampling to match `clear` leaves `244` flooded images (`149` `passable`, `95` `impassable`) unused during training; training on the full imbalanced set with tuned `class_weight` or focal loss could utilize all labeled examples.
- **Small local Iligan City test sample:** Only `5` local street images (`3` `clear`, `2` `passable`, `0` `impassable`) were present in the balanced test split; additional local `impassable` samples are needed to validate local generalization across all three classes.
- **Mask ROI unused in `image_classifier.py`:** `image_classifier.py` computes a lower-frame road region (`roi_mask` from `0.4 * height`), but currently measures `water_pixels` over the full `mask`; restricting coverage calculations to the road ROI and syncing [`splits.csv`](splits.csv) with the latest dataset will improve consistency.
- **Downstream Stage 2 integration:** Connect predicted passability probabilities (`clear` / `passable` / `impassable`) to dynamic edge-weight penalties in the delivery routing engine.

---

## 14. References

1. Dosovitskiy, A., et al. (2021). *An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale*. ICLR 2021.
2. KerasHub. *`vit_base_patch16_224_imagenet` (`ViTImageClassifier`)* documentation.
3. Shahane, S. *Roadway Flooding Image Dataset*. Kaggle.
4. Karim, F., & Rajbangshi, K. *Clean/Littered Road Classification Dataset*.
