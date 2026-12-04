# CSC173 Deep Computer Vision Project Proposal
**Student:** Aeron Jay C. Dale, 2023-0795  
**Date:** December 4, 2026

## 1. Project Title 
Mosquito Breeding Site Detector

## 2. Problem Statement
Dengue is spread by Aedes mosquitoes, which lay their eggs in small containers of standing water such as old tires, bottles, coconut shells, and flower vases. Dengue is a recurring problem in the Philippines, and one of the main ways to reduce it is to find and clear these containers around homes and neighborhoods. This is largely done by manual inspection and clean-up drives, so it depends on people knowing what to look for. This project trains an object detection model that finds common mosquito breeding containers in ordinary photos, which could later support household self-checks and community clean-up efforts.

## 3. Objectives
- Develop and train a deep computer vision model achieving target performance metrics (target: mAP@0.5 of at least 0.80 on the test set)
- Implement complete training pipeline including data preprocessing, model training, validation, and evaluation.
- Report per-class results and analyze where the model fails, such as small, partly hidden, or cluttered containers.

## 4. Dataset Plan
- Source: VisText-Mosquito dataset (Mendeley Data), about 1,828 annotated images of mosquito breeding sites. We will check its license before using it.
- Classes: coconut exocarp, vase, tire, drain inlet, bottle
- Acquisition: Download the dataset from Mendeley Data, convert the annotations to YOLO format if needed, and split into train/validation/test (70/15/15) unless the dataset already provides a split.

## 5. Technical Approach
- Architecture sketch: dataset download -> annotation conversion -> preprocessing and augmentation -> YOLOv8n fine-tuning (starting from COCO pretrained weights) -> evaluation on the test set -> simple demo where an uploaded photo returns boxes
- Model: YOLOv8n
- Framework: PyTorch (Ultralytics)
- Hardware: Google Colab (free tier GPU)

## 6. Expected Challenges & Mitigations
- Challenge: Small dataset
- Solution: Augmentation (flip, rotation, brightness changes) and transfer learning from pretrained weights
- Challenge: Some classes may have far fewer images than others
- Solution: Check per-class counts early, then use class weights or extra augmentation on the rarer classes
- Challenge: The dataset was collected in another country, so containers and surroundings may look different in the Philippines
- Solution: State this as a limitation, report per-class results, and test on a few extra images from other public sources if time allows
- Challenge: Finding a container in a photo does not show whether it actually holds water or larvae
- Solution: Limit the scope to container detection and list water-presence detection as future work
