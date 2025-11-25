"""
Training script for Carbon Footprint Prediction Model
Trains a RandomForestRegressor and saves it to /ml/models/cf_predictor.pkl
"""
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
import pickle
import os
import sys

def train_model():
    """Train and save the carbon footprint prediction model"""
    try:
        # Get the dataset path
        script_dir = os.path.dirname(os.path.abspath(__file__))
        csv_path = os.path.join(script_dir, '..', 'electricity_bill_dataset.csv')
        
        if not os.path.exists(csv_path):
            print(f"Error: Dataset not found at {csv_path}")
            sys.exit(1)
        
        print("Loading dataset...")
        df = pd.read_csv(csv_path)
        print(f"Loaded {len(df)} records")
        
        # Calculate CarbonFootprint as target variable
        # Using a standard emission factor: ~0.85 kg CO2 per kWh
        # UnitsConsumed can be approximated from ElectricityBill / TariffRate
        df['UnitsConsumed'] = df['ElectricityBill'] / df['TariffRate']
        df['CarbonFootprint'] = df['UnitsConsumed'] * 0.85  # kg CO2
        
        # Select features
        numeric_features = ['Fan', 'Refrigerator', 'AirConditioner', 'Television', 
                          'Monitor', 'MotorPump', 'Month', 'MonthlyHours', 
                          'TariffRate', 'ElectricityBill', 'UnitsConsumed']
        categorical_features = ['City', 'Company']
        
        # Prepare features
        X_numeric = df[numeric_features].copy()
        X_categorical = df[categorical_features].copy()
        y = df['CarbonFootprint'].values
        
        # Encode categorical variables
        le_city = LabelEncoder()
        le_company = LabelEncoder()
        
        X_city_encoded = le_city.fit_transform(X_categorical['City'])
        X_company_encoded = le_company.fit_transform(X_categorical['Company'])
        
        # Combine all features
        X_combined = np.column_stack([
            X_numeric.values,
            X_city_encoded,
            X_company_encoded
        ])
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X_combined, y, test_size=0.2, random_state=42
        )
        
        # Train model
        print("Training RandomForestRegressor...")
        model = RandomForestRegressor(
            n_estimators=100,
            max_depth=20,
            min_samples_split=5,
            random_state=42,
            n_jobs=-1
        )
        model.fit(X_train, y_train)
        
        # Evaluate
        train_score = model.score(X_train, y_train)
        test_score = model.score(X_test, y_test)
        print(f"Training R²: {train_score:.4f}")
        print(f"Test R²: {test_score:.4f}")
        
        # Save model and encoders
        models_dir = os.path.join(script_dir, 'models')
        os.makedirs(models_dir, exist_ok=True)
        
        model_path = os.path.join(models_dir, 'cf_predictor.pkl')
        encoders_path = os.path.join(models_dir, 'encoders.pkl')
        
        with open(model_path, 'wb') as f:
            pickle.dump(model, f)
        
        with open(encoders_path, 'wb') as f:
            pickle.dump({
                'city_encoder': le_city,
                'company_encoder': le_company,
                'feature_names': numeric_features + ['City_encoded', 'Company_encoded']
            }, f)
        
        print(f"Model saved to {model_path}")
        print(f"Encoders saved to {encoders_path}")
        print("Training completed successfully!")
        
    except Exception as e:
        print(f"Error during training: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == '__main__':
    train_model()

