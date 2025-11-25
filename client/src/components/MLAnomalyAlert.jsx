import { useState } from 'react';
import { motion } from 'framer-motion';
import api from '../utils/api';
import toast from 'react-hot-toast';

const MLAnomalyAlert = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [formData, setFormData] = useState({
    ElectricityBill: 5000.0,
    TariffRate: 8.5
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: parseFloat(value) || 0
    }));
  };

  const handleDetect = async () => {
    setLoading(true);
    setResult(null);
    
    try {
      const response = await api.post('/ml/anomaly', formData);
      setResult(response.data);
      toast.success('Anomaly detection completed!');
    } catch (error) {
      console.error('Anomaly detection error:', error);
      toast.error(error.response?.data?.error || 'Failed to detect anomaly');
    } finally {
      setLoading(false);
    }
  };

  const isAnomaly = result?.status === 'high emission anomaly';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-lg p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-eco-green-700">
          ⚠️ ML Anomaly Detection
        </h2>
      </div>

      <p className="text-gray-600 mb-6">
        Detect if your electricity consumption patterns indicate high emission anomalies.
      </p>

      <div className="grid grid-cols-2 gap-4 mb-6">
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
      </div>

      <button
        onClick={handleDetect}
        disabled={loading}
        className="w-full bg-eco-green-600 text-white py-3 px-6 rounded-md font-semibold hover:bg-eco-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Detecting...' : 'Detect Anomaly'}
      </button>

      {result && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`mt-6 p-4 rounded-md border-2 ${
            isAnomaly
              ? 'bg-red-50 border-red-300'
              : 'bg-green-50 border-green-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700 mb-1">Status</p>
              <p className={`text-2xl font-bold ${
                isAnomaly ? 'text-red-700' : 'text-green-700'
              }`}>
                {isAnomaly ? '⚠️ High Emission Risk' : '✅ Normal Usage'}
              </p>
              {result.units_consumed && (
                <p className="text-sm text-gray-600 mt-2">
                  Units Consumed: {result.units_consumed.toFixed(2)} kWh
                </p>
              )}
              {result.anomaly_score !== undefined && (
                <p className="text-xs text-gray-500 mt-1">
                  Anomaly Score: {result.anomaly_score.toFixed(4)}
                </p>
              )}
            </div>
            <div className="text-5xl">
              {isAnomaly ? '🚨' : '✅'}
            </div>
          </div>
          
          {isAnomaly && (
            <div className="mt-4 p-3 bg-red-100 rounded-md">
              <p className="text-sm text-red-800">
                <strong>Alert:</strong> Your consumption pattern indicates unusually high emissions. 
                Consider reviewing your energy usage and implementing energy-saving measures.
              </p>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
};

export default MLAnomalyAlert;

