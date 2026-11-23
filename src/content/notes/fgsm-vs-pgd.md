---
title: FGSM vs PGD, explained with pictures
description: Two gradient attacks on image classifiers, side by side, and why one breaks models so much harder.
pubDate: 2026-12-01
tags: [machine-learning, research]
lang: en
draft: true
---

Draft. Outline:

- What an adversarial example is
- FGSM: one step along the gradient sign
- PGD: many small steps, projected back into the budget
- What this meant for MobileNetV2 in our paper
