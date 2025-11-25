import { motion } from 'framer-motion';
import { useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const Sidebar = ({ activeTab, setActiveTab, user, onLogout, onUpdateThreshold, onUserUpdate }) => {
  const [showThresholdModal, setShowThresholdModal] = useState(false);
  const [showEmissionFactorModal, setShowEmissionFactorModal] = useState(false);
  const [newThreshold, setNewThreshold] = useState(user?.monthlyThreshold || 500);
  const [newEmissionFactor, setNewEmissionFactor] = useState(user?.emissionFactor || 0.85);

  const handleUpdateThreshold = () => {
    if (newThreshold <= 0) {
      toast.error('Threshold must be greater than 0');
      return;
    }
    onUpdateThreshold(newThreshold);
    setShowThresholdModal(false);
  };

  const handleUpdateEmissionFactor = async () => {
    if (newEmissionFactor < 0 || newEmissionFactor > 10) {
      toast.error('Emission factor must be between 0 and 10');
      return;
    }
    try {
      const response = await api.put('/auth/emission-factor', { emissionFactor: newEmissionFactor });
      if (onUserUpdate) {
        onUserUpdate(response.data.user);
      }
      toast.success('Emission factor updated!');
      setShowEmissionFactorModal(false);
    } catch (error) {
      toast.error('Failed to update emission factor');
    }
  };

  const menuItems = [
    { id: 'calculator', label: 'Real-Time Calculator', icon: '⚡' },
    { id: 'upload', label: 'CSV Upload', icon: '📊' },
    { id: 'analytics', label: 'Analytics & Charts', icon: '📈' },
    { id: 'simulated', label: 'Simulated Insights', icon: '🧪' },
    { id: 'recommendations', label: 'Recommendations', icon: '💡' },
    { id: 'ml-features', label: 'ML Features', icon: '🤖' },
  ];

  return (
    <>
      <div className="fixed left-0 top-0 h-full w-64 bg-eco-green-800 text-white shadow-xl">
        <div className="p-6 border-b border-eco-green-700">
          <h1 className="text-2xl font-bold">🌱 Carbon Monitor</h1>
          <p className="text-eco-green-200 text-sm mt-1">Track Your Impact</p>
        </div>

        <nav className="p-4 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full text-left px-4 py-3 rounded-lg transition-all ${
                activeTab === item.id
                  ? 'bg-eco-green-700 text-white shadow-md'
                  : 'text-eco-green-100 hover:bg-eco-green-700/50'
              }`}
            >
              <span className="mr-2">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-eco-green-700">
          <div className="mb-4 p-3 bg-eco-green-700/50 rounded-lg">
            <p className="text-sm text-eco-green-200">Welcome,</p>
            <p className="font-semibold">{user?.name || 'User'}</p>
          </div>
          
          <button
            onClick={() => setShowThresholdModal(true)}
            className="w-full mb-2 px-4 py-2 bg-eco-green-600 hover:bg-eco-green-500 rounded-lg text-sm transition"
          >
            ⚙️ Set Threshold
          </button>
          
          <button
            onClick={() => setShowEmissionFactorModal(true)}
            className="w-full mb-2 px-4 py-2 bg-eco-green-600 hover:bg-eco-green-500 rounded-lg text-sm transition"
          >
            📊 Emission Factor
          </button>
          
          <button
            onClick={onLogout}
            className="w-full px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-sm transition"
          >
            🚪 Logout
          </button>
        </div>
      </div>

      {showThresholdModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl p-6 w-full max-w-md mx-4"
          >
            <h2 className="text-xl font-bold text-gray-800 mb-4">Set Monthly Threshold</h2>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Monthly Carbon Threshold (kgCO₂)
              </label>
              <input
                type="number"
                value={newThreshold}
                onChange={(e) => setNewThreshold(parseFloat(e.target.value))}
                min="0"
                step="10"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-eco-green-500 outline-none"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleUpdateThreshold}
                className="flex-1 bg-eco-green-600 text-white py-2 rounded-lg hover:bg-eco-green-700 transition"
              >
                Update
              </button>
              <button
                onClick={() => setShowThresholdModal(false)}
                className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300 transition"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {showEmissionFactorModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl p-6 w-full max-w-md mx-4"
          >
            <h2 className="text-xl font-bold text-gray-800 mb-4">Set Emission Factor</h2>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Carbon Emission Factor (kgCO₂/kWh)
              </label>
              <input
                type="number"
                value={newEmissionFactor}
                onChange={(e) => setNewEmissionFactor(parseFloat(e.target.value) || 0)}
                min="0"
                max="10"
                step="0.01"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-eco-green-500 outline-none"
              />
              <p className="text-xs text-gray-500 mt-2">
                Default: 0.85 kgCO₂/kWh. Varies by region and energy source.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleUpdateEmissionFactor}
                className="flex-1 bg-eco-green-600 text-white py-2 rounded-lg hover:bg-eco-green-700 transition"
              >
                Update
              </button>
              <button
                onClick={() => setShowEmissionFactorModal(false)}
                className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300 transition"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
};

export default Sidebar;

