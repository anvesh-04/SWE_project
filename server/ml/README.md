# ML Features Setup Guide

This directory contains the Machine Learning components for the Carbon Footprint project.

## Setup

1. **Install Python Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

2. **Train the Carbon Footprint Prediction Model**
   ```bash
   python train_model.py
   ```
   This will:
   - Load the dataset from `../electricity_bill_dataset.csv`
   - Train a RandomForestRegressor model
   - Save the model to `models/cf_predictor.pkl`
   - Save encoders to `models/encoders.pkl`

3. **Test the ML Modules** (Optional)
   ```bash
   python predictor.py
   python anomaly.py
   python recommender.py
   ```

## Files

- `train_model.py` - Training script for the carbon footprint prediction model
- `predictor.py` - Carbon footprint prediction module
- `anomaly.py` - Anomaly detection module using IsolationForest
- `recommender.py` - Eco-action recommendation system
- `python_bridge.py` - Bridge script for Node.js to call Python functions

## Model Files

After training, the following files will be created in `models/`:
- `cf_predictor.pkl` - Trained RandomForestRegressor model
- `encoders.pkl` - Label encoders for categorical features
- `anomaly_detector.pkl` - Trained IsolationForest model (auto-generated on first use)
- `anomaly_scaler.pkl` - StandardScaler for anomaly detection (auto-generated on first use)

## API Endpoints

The ML features are exposed via the following endpoints:
- `POST /api/ml/predict` - Predict carbon footprint
- `POST /api/ml/anomaly` - Detect anomalies
- `GET /api/ml/recommend` - Get eco-action recommendations

## Notes

- The anomaly detection model will be automatically trained on first use if not found
- All models are loaded lazily (on first use) for better performance
- The predictor requires the model to be trained first using `train_model.py`

