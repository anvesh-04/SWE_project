# Machine Learning Features Setup Guide

This guide will help you set up and use the new ML features in your Carbon Footprint project.

## Prerequisites

1. **Python 3.7+** installed on your system
   - Check with: `python --version` or `python3 --version`
   - **If Python is not installed:** See `PYTHON_INSTALL_GUIDE.md` for Windows installation instructions
   - Download from: https://www.python.org/downloads/

2. **Node.js** (already installed for your project)

## Setup Steps

### 1. Install Python Dependencies

Navigate to the `server/ml` directory and install required packages:

**Windows (PowerShell):**
```powershell
cd server\ml
python -m pip install -r requirements.txt
```

**Linux/Mac:**
```bash
cd server/ml
pip install -r requirements.txt
```

**Note:** On Windows, use `python -m pip` instead of just `pip` for better reliability.

### 2. Train the Carbon Footprint Prediction Model

Before using the prediction feature, you need to train the model:

```bash
cd server/ml
python train_model.py
```

This will:
- Load the dataset from `server/electricity_bill_dataset.csv`
- Train a RandomForestRegressor model
- Save the model to `server/ml/models/cf_predictor.pkl`
- Save encoders to `server/ml/models/encoders.pkl`

**Note:** This may take a few minutes depending on your system. The dataset has ~45,000 records.

### 3. Verify Python is Accessible

Make sure Python is accessible from your command line. The Node.js backend will call Python using the `python` command. If your system uses `python3`, you may need to:

- Create an alias: `alias python=python3` (Linux/Mac)
- Or modify `server/routes/ml_routes.js` to use `python3` instead of `python`

### 4. Start Your Server

Start your Node.js server as usual:

```bash
cd server
npm start
```

Or in development mode:

```bash
npm run dev
```

## Using the ML Features

### Frontend Access

1. Log in to your dashboard
2. Click on the **"🤖 ML Features"** tab in the sidebar
3. You'll see three ML components:
   - **ML Carbon Footprint Predictor** - Predict carbon footprint from consumption data
   - **ML Anomaly Detection** - Detect high emission anomalies
   - **ML Eco-Action Recommendations** - Get personalized recommendations

### API Endpoints

The ML features are available via these endpoints:

#### 1. Predict Carbon Footprint
```
POST /api/ml/predict
Content-Type: application/json
Authorization: Bearer <token>

{
  "Fan": 10,
  "Refrigerator": 22.0,
  "AirConditioner": 2.0,
  "Television": 6.0,
  "Monitor": 1.0,
  "MotorPump": 0,
  "Month": 6,
  "City": "Mumbai",
  "Company": "Tata Power Company Ltd.",
  "MonthlyHours": 400,
  "TariffRate": 8.5,
  "ElectricityBill": 3400.0
}
```

#### 2. Detect Anomaly
```
POST /api/ml/anomaly
Content-Type: application/json
Authorization: Bearer <token>

{
  "ElectricityBill": 5000.0,
  "TariffRate": 8.5
}
```

#### 3. Get Recommendations
```
GET /api/ml/recommend?ElectricityBill=4000&CarbonFootprint=340&City=Mumbai
Authorization: Bearer <token>
```

## Troubleshooting

### Python Not Found Error

If you get "Python not found" errors:

1. **Windows:** Make sure Python is in your PATH. You can check by running `python` in Command Prompt.
2. **Linux/Mac:** Try using `python3` instead. Update `server/routes/ml_routes.js` line 60 to use `python3`.

### Model Not Found Error

If you see "Model not found" errors:

1. Make sure you've run `python train_model.py` successfully
2. Check that `server/ml/models/cf_predictor.pkl` exists
3. The anomaly detection model will be auto-generated on first use

### Import Errors in Python

If you get import errors:

1. Make sure all dependencies are installed: `pip install -r requirements.txt`
2. Check that you're using Python 3.7 or higher
3. Try creating a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

### JSON Parsing Errors

If you encounter JSON parsing errors:

1. Check that your input data is valid JSON
2. Ensure all numeric fields are numbers, not strings
3. Check the server console for detailed error messages

## File Structure

```
server/
├── ml/
│   ├── models/              # Model files (created after training)
│   │   ├── cf_predictor.pkl
│   │   ├── encoders.pkl
│   │   ├── anomaly_detector.pkl
│   │   └── anomaly_scaler.pkl
│   ├── train_model.py       # Training script
│   ├── predictor.py         # Prediction module
│   ├── anomaly.py           # Anomaly detection module
│   ├── recommender.py       # Recommendation module
│   ├── python_bridge.py     # Node.js bridge
│   ├── requirements.txt     # Python dependencies
│   └── README.md            # ML module documentation
├── routes/
│   └── ml_routes.js         # ML API endpoints
└── index.js                 # Server entry (updated to include ML routes)

client/src/components/
├── MLPredictor.jsx          # Prediction UI component
├── MLAnomalyAlert.jsx       # Anomaly detection UI component
└── MLRecommendations.jsx   # Recommendations UI component
```

## Notes

- The anomaly detection model is automatically trained on first use if it doesn't exist
- All models are loaded lazily (on first use) for better performance
- The predictor requires the model to be trained first
- All ML endpoints require authentication (JWT token)

## Support

If you encounter any issues:

1. Check the server console for error messages
2. Verify Python is installed and accessible
3. Ensure all dependencies are installed
4. Check that the model files exist in `server/ml/models/`

