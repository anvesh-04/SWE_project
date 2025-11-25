import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../utils/api';
import toast from 'react-hot-toast';

const MLRecommendations = ({ emissionRecords, totalEmission }) => {
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [formData, setFormData] = useState({
    ElectricityBill: 0,
    CarbonFootprint: 0,
    AirConditioner: 0,
    Fan: 0,
    Refrigerator: 0,
    Television: 0,
    City: 'Mumbai'
  });

  useEffect(() => {
    // Auto-populate from emission records if available
    if (emissionRecords && emissionRecords.length > 0) {
      const latest = emissionRecords[0];
      setFormData(prev => ({
        ...prev,
        ElectricityBill: latest.electricityBill || prev.ElectricityBill,
        CarbonFootprint: latest.carbonEmission_kgCO2 || totalEmission || prev.CarbonFootprint,
        City: latest.city || prev.City
      }));
    } else if (totalEmission) {
      setFormData(prev => ({
        ...prev,
        CarbonFootprint: totalEmission
      }));
    }
  }, [emissionRecords, totalEmission]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'Fan' 
        ? parseInt(value) || 0 
        : parseFloat(value) || 0
    }));
  };

  const handleGetRecommendations = async () => {
    setLoading(true);
    setRecommendations([]);
    
    try {
      const params = new URLSearchParams();
      Object.keys(formData).forEach(key => {
        if (formData[key]) {
          params.append(key, formData[key]);
        }
      });
      
      const response = await api.get(`/ml/recommend?${params.toString()}`);
      setRecommendations(response.data.recommendations || []);
      toast.success('Recommendations generated successfully!');
    } catch (error) {
      console.error('Recommendation error:', error);
      toast.error(error.response?.data?.error || 'Failed to get recommendations');
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'hard':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
          💡 ML Eco-Action Recommendations
        </h2>
      </div>

      <p className="text-gray-600 mb-6">
        Get AI-powered personalized recommendations to reduce your carbon footprint.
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
            Carbon Footprint (kg CO₂)
          </label>
          <input
            type="number"
            step="0.1"
            name="CarbonFootprint"
            value={formData.CarbonFootprint}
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

        <div className="col-span-2">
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
      </div>

      <button
        onClick={handleGetRecommendations}
        disabled={loading}
        className="w-full bg-eco-green-600 text-white py-3 px-6 rounded-md font-semibold hover:bg-eco-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Generating Recommendations...' : 'Get Recommendations'}
      </button>

      {recommendations.length > 0 && (
        <div className="mt-6 space-y-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">
            Top {recommendations.length} Recommendations
          </h3>
          {recommendations.map((rec, index) => (
            <motion.div
              key={rec.rank}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="p-4 bg-eco-green-50 border border-eco-green-200 rounded-md hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl font-bold text-eco-green-700">
                      #{rec.rank}
                    </span>
                    <h4 className="text-lg font-semibold text-gray-800">
                      {rec.title}
                    </h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(rec.difficulty)}`}>
                      {rec.difficulty}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-2">{rec.description}</p>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-eco-green-700 font-semibold">
                      💚 Save {rec.estimated_savings_kg_co2} kg CO₂/month
                    </span>
                    <span className="text-gray-500 capitalize">
                      {rec.category.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default MLRecommendations;

