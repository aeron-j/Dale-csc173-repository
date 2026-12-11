# CSC173 Deep Computer Vision Project Progress Report
**Student:** Aeron Jay C. Dale, 2023-0795  
**Date:** December 11, 2026  
**Repository:** [https://github.com/aeron-j/Dale-csc173-repository](https://github.com/aeron-j/Dale-csc173-repository)   


## 📊 Current Status
| Milestone | Status | Notes |
|-----------|--------|-------|
| Dataset Preparation | ✅ Completed | 4,425 images downloaded, labels cleaned |
| Initial Training | ✅ Completed | YOLOv8n trained for 50 epochs |
| Baseline Evaluation | ✅ Completed | Evaluated on the held-out test set (183 images) |
| Model Comparison | ✅ Completed | YOLOv8s trained for 50 epochs with the same settings |
| Hyperparameter Tuning | ✅ Completed | Two experiments (learning rate, augmentation), neither beat the default |
| Input Size Experiment | ✅ Completed | Final model evaluated at 320, 416 and 640 pixels |

## 1. Dataset Progress
- **Total images:** 4,425 (VisText-Mosquito, Breeding Place Detection set, CC BY 4.0)
- **Train/Val/Test split:** 3,871 / 371 / 183, using the split that comes with the dataset. The train set holds about 1,298 original photos, each saved three times with different brightness. Validation and test images are single copies.
- **Classes implemented:** 5 classes: Bottle, Coconut-Exocarp, Drain-Inlet, Tire, Vase
- **Preprocessing applied:** Images are already 640x640. 161 labels that were stored as polygons (150 train, 7 val, 4 test) were converted to bounding boxes in a cleaned copy of the dataset. During training, the Ultralytics default augmentations were used (mosaic, horizontal flip, HSV color shifts, scaling, translation).

Boxes per class in each split:

| Class | Train | Val | Test |
|-------|-------|-----|------|
| Bottle | 1,194 | 100 | 50 |
| Coconut-Exocarp | 1,939 | 171 | 101 |
| Drain-Inlet | 1,164 | 135 | 54 |
| Tire | 1,635 | 119 | 115 |
| Vase | 2,193 | 206 | 104 |


## 2. Training Progress


**Current Metrics:**

| Metric | YOLOv8n (Val) | YOLOv8n (Test) | YOLOv8s (Val) | YOLOv8s (Test) |
|--------|---------------|----------------|---------------|----------------|
| mAP@0.5 | 0.899 | 0.921 | 0.920 | 0.919 |
| mAP@0.5:0.95 | 0.701 | 0.690 | 0.714 | 0.697 |
| Precision | 0.898 | 0.854 | 0.899 | 0.894 |
| Recall | 0.855 | 0.889 | 0.881 | 0.865 |
| Inference time | - | 5.4 ms | - | 9.8 ms |

Per-class AP@0.5 on the test set:

| Class | YOLOv8n | YOLOv8s |
|-------|---------|---------|
| Bottle | 0.870 | 0.871 |
| Coconut-Exocarp | 0.985 | 0.995 |
| Drain-Inlet | 0.970 | 0.983 |
| Tire | 0.888 | 0.866 |
| Vase | 0.893 | 0.878 |

The two models score almost the same on the test set. YOLOv8s is about twice as slow per image and its weights are about 3.5 times larger (22.5 MB vs 6.5 MB), so YOLOv8n is the better choice. Vase was the weakest class on the validation set (AP@0.5 around 0.82 for both models), and coconut shells were the easiest.

**Hyperparameter tuning (YOLOv8n, test set):**

| Run | What changed | mAP@0.5 | mAP@0.5:0.95 | Precision | Recall |
|-----|--------------|---------|--------------|-----------|--------|
| Default (baseline) | Automatic optimizer settings | 0.921 | 0.690 | 0.854 | 0.889 |
| Lower learning rate | AdamW, lr0 = 0.0005 | 0.900 | 0.674 | 0.890 | 0.834 |
| More augmentation | rotation 10 degrees, scale 0.7, mixup 0.1 | 0.914 | 0.661 | 0.887 | 0.863 |

Neither change improved on the default settings. The lower learning rate scored lower on both mAP measures. The extra augmentation was close on mAP@0.5 but lower on mAP@0.5:0.95, which suggests its boxes were less tight. Because the test set is small, a gap of about 0.01 in mAP@0.5 is within noise, so the main takeaway is that the default settings were already close to the best this dataset allows. The default YOLOv8n model is the one kept as the final model.

**Input size experiment (final YOLOv8n model, test set):**

| Input size | mAP@0.5 | mAP@0.5:0.95 | Precision | Recall |
|------------|---------|--------------|-----------|--------|
| 320 | 0.853 | 0.593 | 0.850 | 0.774 |
| 416 | 0.885 | 0.643 | 0.844 | 0.862 |
| 640 | 0.921 | 0.690 | 0.854 | 0.889 |

Accuracy drops as the input image gets smaller. Compared with 640, mAP@0.5 is about 0.036 lower at 416 and about 0.068 lower at 320. The model was trained at 640 and only evaluated at the smaller sizes, so training directly at a smaller size might reduce this gap, but that was not tested.


## 3. Challenges Encountered & Solutions
| Issue | Status | Resolution |
|-------|--------|------------|
| Polygon labels mixed into the box labels (49 files) | ✅ Fixed | Converted every polygon to its bounding box in a cleaned copy of the dataset |
| Colab disconnected during YOLOv8n training (after epoch 38) | ✅ Fixed | Resumed from the last saved checkpoint on Drive and finished the 50 epochs |
| Training set contains 3 copies of each photo | ✅ Mitigated | Used early stopping (patience 15) and judged results on the validation and test sets, which have no copies |
| Small test set (50 bottle and 54 drain inlet boxes) | 📝 Limitation | Per-class differences of a few points are treated as noise |
| Data comes from one country | 📝 Limitation | The test set comes from the same source as the training data, so these scores probably look better than they would on photos taken elsewhere |
| Only five container classes | 📝 Limitation | Other common containers such as buckets, drums and basins are not detected, since the model never saw them in training. Listed as future work |

## 4. Next Steps (Before Final Submission)
- [x] Complete training (50 epochs, both models)
- [x] Hyperparameter tuning (learning rate, augmentations)
- [x] Model size comparison (YOLOv8n vs YOLOv8s)
- [x] Input size experiment (320, 416, 640)
- [ ] Record 5-min demo video
- [ ] Write complete README.md with results
