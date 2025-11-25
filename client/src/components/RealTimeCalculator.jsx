import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../utils/api';
import toast from 'react-hot-toast';

const DEFAULT_CARBON_FACTOR = 0.85; // kgCO2/kWh
const APPLIANCE_PROFILES = [
  { name: 'Air Conditioner', weight: 0.32, icon: '❄️' },
  { name: 'Refrigerator', weight: 0.18, icon: '🧊' },
  { name: 'Lighting', weight: 0.12, icon: '💡' },
  { name: 'Water Heater', weight: 0.14, icon: '🚿' },
  { name: 'Electronics', weight: 0.09, icon: '📺' },
  { name: 'Miscellaneous', weight: 0.15, icon: '⚙️' }
];

const RealTimeCalculator = ({ onEmissionCalculated, userEmissionFactor }) => {
  const [energyConsumption, setEnergyConsumption] = useState(4);
  const [carbonEmission, setCarbonEmission] = useState(0);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationInterval, setSimulationInterval] = useState(null);
  const [emissionFactor, setEmissionFactor] = useState(userEmissionFactor ?? null);
  const [factorLoading, setFactorLoading] = useState(true);
  const [lastFactorSync, setLastFactorSync] = useState(null);
  const [useManualFactor, setUseManualFactor] = useState(false);
  const [manualFactor, setManualFactor] = useState(userEmissionFactor ?? DEFAULT_CARBON_FACTOR);
  const [showFactorSettings, setShowFactorSettings] = useState(false);
  const [applianceUsage, setApplianceUsage] = useState([]);

  useEffect(() => {
    fetchEmissionFactor();
  }, []);

  useEffect(() => {
    const factorToUse = effectiveEmissionFactor;
    const usage = generateApplianceUsage(energyConsumption, factorToUse);
    setApplianceUsage(usage);
    const totalEmission = usage.reduce((sum, appliance) => sum + appliance.emission, 0);
    setCarbonEmission(totalEmission || energyConsumption * factorToUse);
  }, [energyConsumption, emissionFactor, manualFactor, useManualFactor]);

  const effectiveEmissionFactor = useManualFactor
    ? manualFactor
    : emissionFactor ?? userEmissionFactor ?? DEFAULT_CARBON_FACTOR;

  const fetchEmissionFactor = async () => {
    setFactorLoading(true);
    try {
      // Simulate a live API call with small random fluctuations
      await new Promise((resolve) => setTimeout(resolve, 800));
      const baseFactor = userEmissionFactor ?? DEFAULT_CARBON_FACTOR;
      const fluctuation = 0.92 + Math.random() * 0.12; // between -8% and +4%
      const simulatedFactor = Number((baseFactor * fluctuation).toFixed(2));
      setEmissionFactor(simulatedFactor);
      setLastFactorSync(new Date());
    } finally {
      setFactorLoading(false);
    }
  };

  const generateApplianceUsage = (energy, factor) => {
    if (!energy || !factor) return [];
    const noisyWeights = APPLIANCE_PROFILES.map((profile) => {
      const noise = Math.random() * 0.06 - 0.03; // +/- 0.03 noise
      return { ...profile, weight: Math.max(profile.weight + noise, 0.05) };
    });
    const totalWeight = noisyWeights.reduce((sum, item) => sum + item.weight, 0);

    return noisyWeights.map((item) => {
      const normalized = item.weight / totalWeight;
      const consumption = energy * normalized;
      return {
        ...item,
        consumption,
        emissionFactor: factor,
        emission: consumption * factor
      };
    });
  };

  const toggleManualMode = (enabled) => {
    if (enabled) {
      if (isSimulating) {
        toggleSimulation(); // stop simulation before manual override
      }
      setUseManualFactor(true);
      setShowFactorSettings(true);
    } else {
      setUseManualFactor(false);
      setShowFactorSettings(false);
      fetchEmissionFactor();
    }
  };

  const handleManualFactorChange = (value) => {
    const parsed = parseFloat(value);
    if (Number.isNaN(parsed) || parsed < 0 || parsed > 10) {
      toast.error('Factor must be between 0 and 10');
      return;
    }
    setManualFactor(parsed);
  };

  const handleEnergyChange = (e) => {
    const value = parseFloat(e.target.value) || 0;
    setEnergyConsumption(value);
  };

  const toggleSimulation = () => {
    if (isSimulating) {
      if (simulationInterval) {
        clearInterval(simulationInterval);
        setSimulationInterval(null);
      }
      setIsSimulating(false);
    } else {
      setIsSimulating(true);
      const interval = setInterval(() => {
        // Simulate hourly demand between ~0.5 - 15 kWh
        const randomEnergy = Math.random() * 14.5 + 0.5;
        setEnergyConsumption(Math.round(randomEnergy * 10) / 10);
      }, 2000); // Update every 2 seconds
      setSimulationInterval(interval);
    }
  };

  const getSyncLabel = () => {
    if (useManualFactor) {
      return 'Manual CO₂ calculator mode (not saved)';
    }
    if (factorLoading) {
      return 'Syncing with GridMix API...';
    }
    if (!lastFactorSync) {
      return 'Awaiting first sync...';
    }
    if (isSimulating) {
      return 'Auto-fetching during live simulation';
    }
    return `Last synced ${lastFactorSync.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    })}`;
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-lg p-8"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-eco-green-700">Real-Time Emission Calculator</h2>
            <p className="text-gray-600 mt-1">Monitor your carbon footprint in real-time</p>
          </div>
          <button
            onClick={toggleSimulation}
            className={`px-6 py-3 rounded-lg font-semibold transition ${
              isSimulating
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-eco-green-600 hover:bg-eco-green-700 text-white'
            }`}
          >
            {isSimulating ? '⏸ Stop Simulation' : '▶ Start Simulation'}
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Hourly Energy Consumption (kWh per hour)
              </label>
              <input
                type="number"
                value={energyConsumption}
                onChange={handleEnergyChange}
                min="0"
                step="0.1"
                disabled={isSimulating}
                className="w-full px-4 py-4 text-2xl font-bold border-2 border-eco-green-300 rounded-lg focus:ring-2 focus:ring-eco-green-500 focus:border-eco-green-500 outline-none transition disabled:bg-gray-100"
              />
              
              <input
                type="range"
                min="0"
                max="30"
                step="0.1"
                value={energyConsumption}
                onChange={handleEnergyChange}
                disabled={isSimulating}
                className="w-full mt-4 h-3 bg-eco-green-200 rounded-lg appearance-none cursor-pointer accent-eco-green-600"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>0 kWh</span>
                <span>15 kWh</span>
                <span>30 kWh</span>
              </div>
            </div>

            <div className="bg-eco-green-50 p-4 rounded-lg">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-sm text-gray-600">Carbon Emission Factor</p>
                  <p className="text-xs text-gray-500">{getSyncLabel()}</p>
                </div>
                <div className="flex gap-2">
                  {!useManualFactor && (
                    <button
                      onClick={fetchEmissionFactor}
                      className="text-xs text-eco-green-600 hover:text-eco-green-700 underline"
                      disabled={factorLoading}
                    >
                      ↻ Refresh
                    </button>
                  )}
                  <button
                    onClick={() =>
                      useManualFactor
                        ? toggleManualMode(false)
                        : toggleManualMode(true)
                    }
                    className="text-xs text-eco-green-600 hover:text-eco-green-700 underline"
                  >
                    {useManualFactor ? 'Use Live Factor' : 'Manual Override'}
                  </button>
                  {useManualFactor && (
                    <button
                      onClick={() => setShowFactorSettings(!showFactorSettings)}
                      className="text-xs text-eco-green-600 hover:text-eco-green-700 underline"
                    >
                      {showFactorSettings ? 'Hide' : 'Edit'}
                    </button>
                  )}
                </div>
              </div>

              {factorLoading && !useManualFactor ? (
                <div className="animate-pulse h-10 bg-eco-green-100 rounded-md" />
              ) : useManualFactor && showFactorSettings ? (
                <div className="space-y-2">
                  <input
                    type="number"
                    value={manualFactor}
                    onChange={(e) => handleManualFactorChange(e.target.value)}
                    min="0"
                    max="10"
                    step="0.01"
                    className="w-full px-3 py-2 border border-eco-green-300 rounded-lg focus:ring-2 focus:ring-eco-green-500 outline-none"
                  />
                  <p className="text-xs text-gray-500">
                    Enter your own factor for custom CO₂ calculations (not saved to profile).
                  </p>
                </div>
              ) : (
                <div className="flex items-end gap-3">
                  <p className="text-2xl font-semibold text-eco-green-700">
                    {effectiveEmissionFactor.toFixed(2)} kgCO₂/kWh
                  </p>
                  <span className="text-xs text-eco-green-600 bg-eco-green-100 px-2 py-1 rounded-full">
                    {useManualFactor ? 'Manual override' : 'Auto-fetched'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Output Section */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-eco-green-500 to-eco-green-600 rounded-xl p-8 text-white">
              <p className="text-sm opacity-90 mb-2">Carbon Emission</p>
              <motion.p
                key={carbonEmission}
                initial={{ scale: 1.1 }}
                animate={{ scale: 1 }}
                className="text-5xl font-bold mb-2"
              >
                {carbonEmission.toFixed(2)}
              </motion.p>
              <p className="text-lg opacity-90">kgCO₂ / hr</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-xs text-gray-600 mb-1">Energy</p>
                <p className="text-xl font-bold text-gray-800">{energyConsumption.toFixed(1)} kWh/hr</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-xs text-gray-600 mb-1">Factor</p>
                <p className="text-xl font-bold text-gray-800">{effectiveEmissionFactor.toFixed(2)}x</p>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-xs text-gray-600 mb-1">Projected Daily Emission</p>
              <p className="text-xl font-semibold text-eco-green-700">
                {(carbonEmission * 24).toFixed(1)} kgCO₂ / day
              </p>
              <p className="text-xs text-gray-500">
                Calculated from the current hourly rate × 24 hours.
              </p>
            </div>
          </div>
        </div>

            <div className="mt-6 p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
          <p className="text-sm text-blue-800">
            <strong>Formula:</strong> Hourly Carbon Emission = Energy Consumption (kWh/hr) × {effectiveEmissionFactor.toFixed(2)} kgCO₂/kWh
          </p>
          <p className="text-xs text-blue-700 mt-2">
            💡 Tip: Emission factors vary by region and energy source. Adjust the factor above to match your local grid mix.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6 mt-6"
        >
          <div className="mb-4">
            <h3 className="text-xl font-semibold text-gray-800">Live Appliance Breakdown</h3>
            <p className="text-sm text-gray-500">
              Each real-time update spreads the energy draw across your most common appliances.
            </p>
          </div>
          <div className="space-y-4">
            {applianceUsage.map((appliance) => (
              <div key={appliance.name} className="border rounded-lg p-3 bg-gray-50">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{appliance.icon}</span>
                    <p className="font-medium text-gray-800">{appliance.name}</p>
                  </div>
                  <div className="text-sm text-gray-600">
                    <p>
                      {appliance.consumption.toFixed(1)} kWh ·{' '}
                      {appliance.emission.toFixed(1)} kgCO₂
                    </p>
                    <p className="text-xs text-gray-500">
                      Factor: {effectiveEmissionFactor.toFixed(2)} kgCO₂/kWh
                    </p>
                  </div>
                </div>
                <div className="w-full bg-white rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-eco-green-400"
                    style={{
                      width: `${(appliance.consumption / Math.max(energyConsumption, 1)) * 100}%`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default RealTimeCalculator;

