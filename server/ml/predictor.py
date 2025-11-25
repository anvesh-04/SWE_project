"""
Carbon Footprint Prediction Module
Provides predict_carbon_footprint function using trained RandomForestRegressor
"""
import pickle
import os
import numpy as np
import sys  # <--- IMPORTED SYS
import pandas as pd
from sklearn.preprocessing import LabelEncoder

# Global variables for model and encoders
_model = None
_encoders = None
_feature_names = None

def _load_model():
    """Load the trained model and encoders"""
    global _model, _encoders, _feature_names
    
    if _model is not None:
        return
    
    try:
        script_dir = os.path.dirname(os.path.abspath(__file__))
        model_path = os.path.join(script_dir, 'models', 'cf_predictor.pkl')
        encoders_path = os.path.join(script_dir, 'models', 'encoders.pkl')
        
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Model not found at {model_path}. Please run train_model.py first.")
        
        with open(model_path, 'rb') as f:
            _model = pickle.load(f)
        
        with open(encoders_path, 'rb') as f:
            encoder_data = pickle.load(f)
            _encoders = encoder_data
            _feature_names = encoder_data['feature_names']
        
        # CHANGED: Print to stderr to avoid breaking JSON parsing
        print("Model loaded successfully", file=sys.stderr)

    except Exception as e:
        raise Exception(f"Failed to load model: {str(e)}")

def predict_carbon_footprint(input_dict):
    """
    Predict carbon footprint based on input features
    """
    try:
        _load_model()
        
        # Extract numeric features
        numeric_features = ['Fan', 'Refrigerator', 'AirConditioner', 'Television', 
                          'Monitor', 'MotorPump', 'Month', 'MonthlyHours', 
                          'TariffRate', 'ElectricityBill']
        
        # Calculate UnitsConsumed if not provided
        if 'UnitsConsumed' not in input_dict:
            if 'ElectricityBill' in input_dict and 'TariffRate' in input_dict:
                units = input_dict['ElectricityBill'] / input_dict['TariffRate']
            else:
                units = 0
        else:
            units = input_dict['UnitsConsumed']
        
        # Build feature array
        feature_values = []
        for feat in numeric_features:
            if feat in input_dict:
                feature_values.append(float(input_dict[feat]))
            else:
                feature_values.append(0.0)
        
        feature_values.append(float(units))
        
        # Encode categorical features
        city = input_dict.get('City', 'Unknown')
        company = input_dict.get('Company', 'Unknown')
        
        try:
            city_encoded = _encoders['city_encoder'].transform([city])[0]
        except (ValueError, KeyError):
            # If city not in training data, use most common
            city_encoded = 0
        
        try:
            company_encoded = _encoders['company_encoder'].transform([company])[0]
        except (ValueError, KeyError):
            # If company not in training data, use most common
            company_encoded = 0
        
        feature_values.extend([city_encoded, company_encoded])
        
        # Make prediction
        X = np.array([feature_values])
        prediction = _model.predict(X)[0]
        
        return float(prediction)
        
    except Exception as e:
        raise Exception(f"Prediction error: {str(e)}")

if __name__ == '__main__':
    # Test the function
    test_input = {
        'Fan': 10,
        'Refrigerator': 22.0,
        'AirConditioner': 2.0,
        'Television': 6.0,
        'Monitor': 1.0,
        'MotorPump': 0,
        'Month': 6,
        'City': 'Mumbai',
        'Company': 'Tata Power Company Ltd.',
        'MonthlyHours': 400,
        'TariffRate': 8.5,
        'ElectricityBill': 3400.0
    }
    
    try:
        result = predict_carbon_footprint(test_input)
        # This print is safe because it's inside the "if __name__ == '__main__':" block,
        # which isn't executed when the file is imported by your server.
        print(f"Predicted Carbon Footprint: {result:.2f} kg CO2")
    except Exception as e:
        print(f"Error: {e}")