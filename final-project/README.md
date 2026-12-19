# Mosquito Breeding Site Detector
**CSC173 Intelligent Systems Final Project**  
*Mindanao State University - Iligan Institute of Technology*  
**Student:** Aeron Jay C. Dale, 2023-0795  
**Semester:** AY 2026-2027 Sem 1  
[![Python](https://img.shields.io/badge/Python-3.8+-blue)](https://python.org) [![PyTorch](https://img.shields.io/badge/PyTorch-2.0-orange)](https://pytorch.org)

## Abstract
Dengue is spread by Aedes mosquitoes, which breed in small containers of standing water, and finding those containers is mostly done by hand. This project trains an object detector that finds five common container types in photos: bottles, coconut shells, drain inlets, tires and vases. YOLOv8n, pretrained on COCO, was fine-tuned on the VisText-Mosquito dataset, which has 4,425 images split into 3,871 for training, 371 for validation and 183 for testing. The training split holds about 1,298 original photos, each saved three times with different brightness. On the held-out test set the model reached 0.921 mAP@0.5, 0.690 mAP@0.5:0.95, 0.854 precision and 0.889 recall, at about 5.4 ms per image on a Colab T4 GPU. A larger YOLOv8s model and two tuning experiments (a lower learning rate and heavier augmentation) did not beat these results, and accuracy dropped when the input size was reduced from 640 to 416 or 320 pixels. As an extra, the trained model was exported to ONNX and wrapped in a browser app that runs offline on a phone. The data comes from one country and covers only five container types, so the results show that the approach works on this dataset, not that it is ready for field use in the Philippines.

## Table of Contents
- [Introduction](#introduction)
- [Related Work](#related-work)
- [Methodology](#methodology)
- [Experiments & Results](#experiments--results)
- [Full Project Presentation](#full-project-presentation)
- [Discussion](#discussion)
- [Ethical Considerations](#ethical-considerations)
- [Conclusion](#conclusion)
- [Installation](#installation)
- [References](#references)

## Introduction
### Problem Statement
Dengue is spread by Aedes mosquitoes, which lay their eggs in small containers of standing water such as old tires, bottles, coconut shells and flower vases. It is a recurring public health problem in the Philippines, and one of the main ways to reduce it is to find and clear these containers around homes and neighborhoods. This is largely done by manual inspection and clean-up drives, so it depends on people knowing what to look for. This project trains an object detector that finds common breeding containers in ordinary photos, as a step toward tools that could support household self-checks and community clean-up efforts.

### Objectives
- Train a YOLOv8n detector for five container types, with a target of at least 0.80 mAP@0.5 on the test set (reached: 0.921).
- Build the full pipeline: label cleaning, training, validation and testing.
- Report per-class results and look at where the model fails.
- Compare two model sizes, two tuning settings and three input sizes.
- Extra: export the model to ONNX and run it offline in a phone browser.

![Sample detections](images/test_predictions.png)  
*Predictions on random test images. Boxes show the class and the confidence score.*

## Related Work
- **YOLO detectors.** Redmon et al. [3] introduced single-pass, real-time object detection. YOLOv8 [1] is the Ultralytics version used here. It has an anchor-free detection head, and pretrained weights trained on COCO [2] are available, which makes fine-tuning on a small dataset practical.
- **Same task.** The VisText-Mosquito paper [4] released the dataset used in this project. By its authors' account, a YOLOv9s model reached about 0.93 mAP@0.5 on it. Other public datasets cover related views, for example drone images of Aedes breeding habitats [5].
- **Gap.** The public data was collected in other countries and covers a few container types. This project does not add new data. It tests how far a small model goes on the public set (model size, tuning and input size), states the limits plainly, and adds an offline phone app for trying the model on real photos.

## Methodology
### Dataset
- **Source:** VisText-Mosquito, "Breeding Place Detection" set, from Mendeley Data (CC BY 4.0) [4].
- **Size and split:** 4,425 images, using the split that comes with the dataset: 3,871 train, 371 validation and 183 test. That works out to roughly 70/20/10 of the unique photos, because each training photo appears three times (brightness copies). Validation and test images are single copies.
- **Classes (5):** Bottle, Coconut-Exocarp, Drain-Inlet, Tire, Vase.
- **Preprocessing:** Images are already 640x640. 161 labels were stored as polygons instead of boxes (150 train, 7 validation, 4 test), so they were converted to bounding boxes in a cleaned copy of the dataset. During training, the Ultralytics default augmentations were used (mosaic, horizontal flip, HSV color shifts, scaling and translation).

| Class | Train boxes | Val boxes | Test boxes |
|-------|-------------|-----------|------------|
| Bottle | 1,194 | 100 | 50 |
| Coconut-Exocarp | 1,939 | 171 | 101 |
| Drain-Inlet | 1,164 | 135 | 54 |
| Tire | 1,635 | 119 | 115 |
| Vase | 2,193 | 206 | 104 |

![Dataset sample](images/dataset_sample.png)

### Architecture
![Model Diagram](images/architecture.png)
- **Model:** YOLOv8n (3.1 million parameters, 8.6 GFLOPs at 640 px, about 6.5 MB), initialized from COCO-pretrained weights.
- **Backbone:** CSPDarknet-style network with C2f blocks and an SPPF layer.
- **Neck and head:** PAN-FPN feature fusion, then a decoupled, anchor-free head at three scales.

| Parameter | Value |
|-----------|-------|
| Batch size | 16 |
| Image size | 640 |
| Epochs | 50 (early stopping, patience 15) |
| Optimizer | Chosen automatically by Ultralytics (AdamW, learning rate about 0.0011) |
| Seed | 0 |
| Hardware | Google Colab, Tesla T4 GPU |

### Training Code Snippet
Polygon labels were converted to boxes before training:

```python
def poly_to_box(vals):
    xs, ys = vals[0::2], vals[1::2]
    x1, x2 = max(min(xs), 0), min(max(xs), 1)
    y1, y2 = max(min(ys), 0), min(max(ys), 1)
    return [(x1 + x2) / 2, (y1 + y2) / 2, x2 - x1, y2 - y1]
```

Training:

```python
from ultralytics import YOLO

model = YOLO('yolov8n.pt')
model.train(data='bpd_clean/data.yaml', epochs=50, imgsz=640, batch=16,
            patience=15, seed=0, workers=2, name='yolov8n_run1')
```

The Colab session disconnected after epoch 38, so training was resumed from the last saved checkpoint on Google Drive and finished all 50 epochs.

## Experiments & Results
### Metrics
The validation set was used to pick the best checkpoint. The test set was used only for the final numbers.

| Model | Split | mAP@0.5 | mAP@0.5:0.95 | Precision | Recall | Inference Time (ms) |
|-------|-------|---------|--------------|-----------|--------|---------------------|
| **YOLOv8n (final)** | Val | 0.899 | 0.701 | 0.898 | 0.855 | - |
| **YOLOv8n (final)** | **Test** | **0.921** | **0.690** | **0.854** | **0.889** | **5.4** |
| YOLOv8s | Val | 0.920 | 0.714 | 0.899 | 0.881 | - |
| YOLOv8s | Test | 0.919 | 0.697 | 0.894 | 0.865 | 9.8 |

Inference times were measured on a Colab T4 GPU. YOLOv8s scores about the same on the test set but is nearly twice as slow and 3.5 times larger (22.5 MB vs 6.5 MB), so YOLOv8n was kept.

**Per-class AP@0.5 on the test set:**

| Class | YOLOv8n | YOLOv8s |
|-------|---------|---------|
| Bottle | 0.870 | 0.871 |
| Coconut-Exocarp | 0.985 | 0.995 |
| Drain-Inlet | 0.970 | 0.983 |
| Tire | 0.888 | 0.866 |
| Vase | 0.893 | 0.878 |

### Hyperparameter tuning
Each experiment changed one thing, starting from the same YOLOv8n setup (test set):

| Run | What changed | mAP@0.5 | mAP@0.5:0.95 | Precision | Recall |
|-----|--------------|---------|--------------|-----------|--------|
| Default (final) | Automatic optimizer settings | 0.921 | 0.690 | 0.854 | 0.889 |
| Lower learning rate | AdamW, lr0 = 0.0005 | 0.900 | 0.674 | 0.890 | 0.834 |
| More augmentation | rotation 10 degrees, scale 0.7, mixup 0.1 | 0.914 | 0.661 | 0.887 | 0.863 |

Neither change helped. The lower learning rate scored lower on both mAP measures. The extra augmentation was close on mAP@0.5 but lower on mAP@0.5:0.95, which suggests looser boxes. With a test set this small, a gap of about 0.01 in mAP@0.5 is within noise, so the safe conclusion is that the default settings were already close to the best this dataset allows. Only one run was done per setting.

### Input size
The final model was evaluated at smaller input sizes (test set):

| Input size | mAP@0.5 | mAP@0.5:0.95 | Precision | Recall |
|------------|---------|--------------|-----------|--------|
| 320 | 0.853 | 0.593 | 0.850 | 0.774 |
| 416 | 0.885 | 0.643 | 0.844 | 0.862 |
| 640 | 0.921 | 0.690 | 0.854 | 0.889 |

Accuracy drops as the image gets smaller: mAP@0.5 is about 0.036 lower at 416 and about 0.068 lower at 320. The model was trained at 640 and only evaluated at the smaller sizes, so training directly at a smaller size might narrow the gap, but that was not tested.

### Training curves
![Training Curves](images/results_yolov8n.png)

Training and validation losses fall steadily. Validation mAP@0.5 levels off around epoch 20, while mAP@0.5:0.95 is still creeping up at epoch 50, so a longer run might tighten the boxes a little. Training loss ends well below validation loss (box loss about 0.55 vs 0.84), but the validation losses flatten instead of rising and mAP does not fall, so overfitting looks mild. Early stopping never triggered.

### Confusion matrix (validation set)
![Confusion Matrix](images/confusion_matrix.png)

The matrix shows that the model almost never confuses one container class with another: every off-diagonal cell between real classes is 1 or 2. Its errors are missed objects and extra boxes. Recall per class on the validation set is 99% for coconut shells (169 of 171), 97% for drain inlets (131 of 135), 94% for bottles (94 of 100), 91% for tires (108 of 119) and 88% for vases (182 of 206). The large "background" column counts extra boxes. It is much bigger than the precision in the table would suggest, which indicates the matrix was drawn at a very low confidence threshold, so it should not be compared with the precision values above.

### Demo
- Sample predictions are shown in the Introduction.
- Video: [[Mosquito Breeding Site Detector - Application Demo](https://youtu.be/ndll4b2Hxrg?si=ibJFF_2MtwAYZfUU)]

**Extra: offline browser app.** The trained model was exported to ONNX at 320, 416 and 640 px, and wrapped in a React web app that runs the model on the device with ONNX Runtime Web. It supports live camera scanning and photo analysis, and keeps working offline after the first visit. The code is in the [`mosquito-breeding-site-detector/`](mosquito-breeding-site-detector/) folder, and a live copy is at https://aeron-j.github.io/mosquito-breeding-site-detector/. On the author's phone, using the CPU only, the Fast (320) setting ran at about 3 frames per second and Balanced (416) at about 2 per second. A GPU mode gave wrong results on that phone and was removed.

## Full Project Presentation
[![Mosquito Breeding Site Detector - Full Project Presentation](https://img.youtube.com/vi/OtRVn6dgMkE/hqdefault.jpg)](https://youtu.be/OtRVn6dgMkE)

Watch the full project presentation on YouTube: [Mosquito Breeding Site Detector - Full Project Presentation](https://youtu.be/OtRVn6dgMkE)

## Discussion
- **Strengths:** The model is small (6.5 MB) and fast (5.4 ms per image on a T4). It trained to a stable result in 50 epochs, almost never mixes up classes, and finds coconut shells and drain inlets very reliably.
- **Limitations:**
  - **One country.** All photos come from Bangladesh, and the test set comes from the same source as the training data, so these scores probably look better than they would on photos from the Philippines.
  - **Five classes only.** Other common containers such as buckets, drums, basins and plant saucers are not detected. In an informal check, a photo of a ceramic basin of water was not detected.
  - **Small test set.** There are only 50 bottle and 54 drain-inlet boxes, so differences between classes of a few points are noise.
  - **Repeated training photos.** Each training photo appears three times, so the model sees fewer distinct scenes than the image count suggests.
  - **Containers, not water.** The model finds objects that can hold water. It cannot tell whether they hold water or larvae.
  - **Weakest classes.** Vase and tire had the lowest recall on the validation set.
- **Insights:** A bigger model (YOLOv8s) did not help. Neither did a lower learning rate or heavier augmentation, which suggests that the limit here is the data, not the model or the settings. Reducing the input size costs accuracy, with the biggest drop at 320 px.

## Ethical Considerations
- **Bias:** The data comes from one country and covers five container types, so the model can miss local containers and may behave differently in other places. A result of "nothing detected" does not mean an area is safe.
- **Privacy:** The photos were taken outdoors and may show people or private property in the background. The model only detects containers and does not identify people, and I did not check every training image for faces. Anyone using such a tool should ask permission before photographing private property.
- **Misuse:** The main risk is false reassurance, since someone might skip an inspection because the tool found nothing. It should support manual checks, not replace them. It could also be misused for monitoring households, which it was not designed for.
- **Data credit:** The dataset is released under CC BY 4.0 and is credited in the references.

## Conclusion
A YOLOv8n model fine-tuned on VisText-Mosquito detects five mosquito breeding container types with 0.921 mAP@0.5 on the test set, and it stays small and fast enough to run in a phone browser. A larger model, two tuning experiments and smaller input sizes did not improve on the default setup, so the main limits are the data and the narrow class list. Future directions:
- Collect Philippine photos to use as a test set and as extra training data, to measure how well the model transfers.
- Add more container classes (buckets, drums, basins, plant saucers) and detect whether the water is present, for example by using the dataset's separate water-surface segmentation set.
- Train directly at a smaller input size and measure speed on more phones.

## Installation
1. Clone the repo: `git clone https://github.com/aeron-j/Dale-csc173-repository.git` and open the `final-project` folder.
2. Install the dependencies: `pip install -r requirements.txt`
3. Weights: the trained YOLOv8n model is in `models/best.pt`.
4. To repeat the training, open `mosquito_breeding_site_detector_train.ipynb` in Google Colab with a GPU, upload `Breeding_Place_Detection.zip` from the dataset page to Google Drive, and run the cells in order. The notebook also exports the ONNX models used by the web app.
5. To run the web app, see the README inside `mosquito-breeding-site-detector/`. In short: copy the exported `best_320.onnx`, `best_416.onnx` and `best_640.onnx` into its `public/models/` folder, then run `npm install` and `npm run dev`.

**requirements.txt:**
```
ultralytics
opencv-python
matplotlib
onnx
onnxslim
onnxruntime
```

## References
[1] Jocher, G., et al. "Ultralytics YOLOv8," Ultralytics, 2023. https://github.com/ultralytics/ultralytics  
[2] Lin, T.-Y., et al. "Microsoft COCO: Common Objects in Context," ECCV, 2014.  
[3] Redmon, J., Divvala, S., Girshick, R., and Farhadi, A. "You Only Look Once: Unified, Real-Time Object Detection," CVPR, 2016.  
[4] "VisText-Mosquito: A Multimodal Dataset and Benchmark for AI-Based Mosquito Breeding Site Detection and Reasoning," arXiv:2506.14629. Dataset: https://data.mendeley.com/datasets/rtsfh7jh7p (CC BY 4.0)  
[5] "Drone Imagery Dataset of Aedes Mosquito Breeding Habitats," Mendeley Data. https://data.mendeley.com/datasets/vr3kkt9mvn  

## GitHub Pages
Live web app: [https://aeron-j.github.io/mosquito-breeding-site-detector/](https://aeron-j.github.io/mosquito-breeding-site-detector/)
