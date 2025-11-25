import { useState } from 'react';
import { motion } from 'framer-motion';
import api from '../utils/api';
import toast from 'react-hot-toast';

const MLPredictor = () => {
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [formData, setFormData] = useState({
    Fan: 10,
    Refrigerator: 22.0,
    AirConditioner: 2.0,
    Television: 6.0,
    Monitor: 1.0,
    MotorPump: 0,
    Month: new Date().getMonth() + 1,
    City: 'Mumbai',
    Company: 'Tata Power Company Ltd.',
    MonthlyHours: 400,
    TariffRate: 8.5,
    ElectricityBill: 3400.0
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'Fan' || name === 'MotorPump' || name === 'Month' || name === 'MonthlyHours' 
        ? parseInt(value) || 0 
        : parseFloat(value) || 0
    }));
  };

  const handlePredict = async () => {
    setLoading(true);
    setPrediction(null);
    
    try {
      const response = await api.post('/ml/predict', formData);
      setPrediction(response.data.predicted_carbon_footprint_kg_co2);
      toast.success('Prediction generated successfully!');
    } catch (error) {
      console.error('Prediction error:', error);
      toast.error(error.response?.data?.error || 'Failed to predict carbon footprint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-lg p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-eco-green-700">
          🤖 ML Carbon Footprint Predictor
        </h2>
      </div>

      <p className="text-gray-600 mb-6">
        Enter your consumption data to get an AI-powered prediction of your carbon footprint.
      </p>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Fan Count
          </label>
          <input
            type="number"
            name="Fan"
            value={formData.Fan}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-eco-green-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Refrigerator (kW)
          </label>
          <input
            type="number"
            step="0.1"
            name="Refrigerator"
            value={formData.Refrigerator}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-eco-green-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Air Conditioner (kW)
          </label>
          <input
            type="number"
            step="0.1"
            name="AirConditioner"
            value={formData.AirConditioner}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-eco-green-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Television (kW)
          </label>
          <input
            type="number"
            step="0.1"
            name="Television"
            value={formData.Television}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-eco-green-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Monitor (kW)
          </label>
          <input
            type="number"
            step="0.1"
            name="Monitor"
            value={formData.Monitor}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-eco-green-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Motor Pump
          </label>
          <input
            type="number"
            name="MotorPump"
            value={formData.MotorPump}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-eco-green-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Month
          </label>
          <input
            type="number"
            min="1"
            max="12"
            name="Month"
            value={formData.Month}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-eco-green-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Monthly Hours
          </label>
          <input
            type="number"
            name="MonthlyHours"
            value={formData.MonthlyHours}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-eco-green-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tariff Rate (₹/kWh)
          </label>
          <input
            type="number"
            step="0.1"
            name="TariffRate"
            value={formData.TariffRate}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-eco-green-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Electricity Bill (₹)
          </label>
          <input
            type="number"
            step="0.1"
            name="ElectricityBill"
            value={formData.ElectricityBill}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-eco-green-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            City
          </label>
          <input
            type="text"
            name="City"
            value={formData.City}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-eco-green-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Company
          </label>
          <input
            type="text"
            name="Company"
            value={formData.Company}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-eco-green-500"
          />
        </div>
      </div>

      <button
        onClick={handlePredict}
        disabled={loading}
        className="w-full bg-eco-green-600 text-white py-3 px-6 rounded-md font-semibold hover:bg-eco-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Predicting...' : 'Predict Carbon Footprint'}
      </button>

      {prediction !== null && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-6 p-4 bg-eco-green-50 border border-eco-green-200 rounded-md"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Predicted Carbon Footprint</p>
              <p className="text-3xl font-bold text-eco-green-700 mt-1">
                {prediction.toFixed(2)} kg CO₂
              </p>
            </div>
            <div className="text-4xl">🌍</div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default MLPredictor;

