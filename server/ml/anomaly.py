"""
Anomaly Detection Module
Uses IsolationForest to detect high emission anomalies
"""
import pickle
import os
import numpy as np
import sys  # <--- IMPORTED SYS
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
import pandas as pd

# Global variables
_anomaly_model = None
_scaler = None

def _load_anomaly_model():
    """Load or train the anomaly detection model"""
    global _anomaly_model, _scaler
    
    if _anomaly_model is not None:
        return
    
    try:
        script_dir = os.path.dirname(os.path.abspath(__file__))
        model_path = os.path.join(script_dir, 'models', 'anomaly_detector.pkl')
        scaler_path = os.path.join(script_dir, 'models', 'anomaly_scaler.pkl')
        
        # If model exists, load it
        if os.path.exists(model_path) and os.path.exists(scaler_path):
            with open(model_path, 'rb') as f:
                _anomaly_model = pickle.load(f)
            with open(scaler_path, 'rb') as f:
                _scaler = pickle.load(f)
            # CHANGED: Print to stderr so it doesn't break JSON parsing
            print("Anomaly detection model loaded", file=sys.stderr) 
            return
        
        # Otherwise, train on the dataset
        # CHANGED: Print to stderr
        print("Training anomaly detection model...", file=sys.stderr)
        csv_path = os.path.join(script_dir, '..', 'electricity_bill_dataset.csv')
        
        if not os.path.exists(csv_path):
            raise FileNotFoundError(f"Dataset not found at {csv_path}")
        
        df = pd.read_csv(csv_path)
        
        # Use ElectricityBill and UnitsConsumed for anomaly detection
        df['UnitsConsumed'] = df['ElectricityBill'] / df['TariffRate']
        
        # Prepare features
        X = df[['ElectricityBill', 'UnitsConsumed']].values
        
        # Scale features
        _scaler = StandardScaler()
        X_scaled = _scaler.fit_transform(X)
        
        # Train IsolationForest
        _anomaly_model = IsolationForest(
            contamination=0.1,  # Expect 10% anomalies
            random_state=42,
            n_estimators=100
        )
        _anomaly_model.fit(X_scaled)
        
        # Save model
        models_dir = os.path.join(script_dir, 'models')
        os.makedirs(models_dir, exist_ok=True)
        
        with open(model_path, 'wb') as f:
            pickle.dump(_anomaly_model, f)
        
        with open(scaler_path, 'wb') as f:
            pickle.dump(_scaler, f)
        
        # CHANGED: Print to stderr
        print("Anomaly detection model trained and saved", file=sys.stderr)
        
    except Exception as e:
        # It is okay to raise exceptions, but ensure the catcher prints to stderr
        raise Exception(f"Failed to load/train anomaly model: {str(e)}")

def detect_anomaly(input_dict):
    """
    Detect if the input represents an anomaly (high emission)
    """
    try:
        _load_anomaly_model()
        
        # Extract or calculate features
        electricity_bill = float(input_dict.get('ElectricityBill', 0))
        
        if 'UnitsConsumed' in input_dict:
            units_consumed = float(input_dict['UnitsConsumed'])
        elif 'TariffRate' in input_dict and input_dict['TariffRate'] > 0:
            units_consumed = electricity_bill / float(input_dict['TariffRate'])
        else:
            # Default estimate: assume average rate of 8.5
            units_consumed = electricity_bill / 8.5
        
        if electricity_bill <= 0 or units_consumed <= 0:
            return {
                'status': 'normal',
                'anomaly_score': 1.0,
                'message': 'Invalid input values'
            }
        
        # Prepare feature vector
        X = np.array([[electricity_bill, units_consumed]])
        X_scaled = _scaler.transform(X)
        
        # Predict
        prediction = _anomaly_model.predict(X_scaled)[0]  # -1 = anomaly, 1 = normal
        score = _anomaly_model.score_samples(X_scaled)[0]  # Lower = more anomalous
        
        if prediction == -1:
            status = 'high emission anomaly'
        else:
            status = 'normal'
        
        return {
            'status': status,
            'anomaly_score': float(score),
            'electricity_bill': electricity_bill,
            'units_consumed': units_consumed
        }
        
    except Exception as e:
        raise Exception(f"Anomaly detection error: {str(e)}")

if __name__ == '__main__':
    # Test the function
    test_input = {
        'ElectricityBill': 10000.0,  # High value - likely anomaly
        'TariffRate': 8.5
    }
    
    try:
        result = detect_anomaly(test_input)
        # These prints are fine here because this block only runs 
        # when you manually test the file, not when the server calls the function.
        print(f"Status: {result['status']}")
        print(f"Anomaly Score: {result['anomaly_score']:.4f}")
    except Exception as e:
        print(f"Error: {e}")