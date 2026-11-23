---
title: CO2 Emissions Analysis
summary: Exploring 7,385 vehicles and predicting their CO2 emissions with three regression models.
kind: project
tech: [Python, pandas, scikit-learn, Matplotlib, Seaborn]
repo: https://github.com/HuyNgyuen/CO2Emissions
order: 5
team: Team of 2
---

## What it does

The project analyses how a vehicle's engine size, cylinders, transmission, fuel type and fuel consumption relate to its CO2 emissions, using a dataset of 7,385 vehicles with 12 features.

## How it's built

- **pandas** for cleaning and exploration, **Matplotlib** and **Seaborn** for charts.
- **scikit-learn** to train and compare Linear Regression, Decision Tree and Random Forest regressors on R², MAE and RMSE.
- The Random Forest predictions are saved to CSV, and a fixed random seed keeps the results reproducible.

Built for the Data Analysis course at Saigon University.
