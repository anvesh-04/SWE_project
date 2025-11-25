import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';

const generateDailyData = (days = 30) => {
  const data = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const baseUsage = 50 + Math.random() * 100;
    const weekendBoost = [0, 6].includes(date.getDay()) ? 1.15 : 1;
    const weatherNoise = 0.9 + Math.random() * 0.2;
    const energy = +(baseUsage * weekendBoost * weatherNoise).toFixed(1);
    const emission = +(energy * (0.7 + Math.random() * 0.4)).toFixed(1);
    data.push({
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      energy,
      emission,
    });
  }
  return data;
};

const aggregateMonthly = (dailyData) => {
  const grouped = dailyData.reduce((acc, item) => {
    const [month] = item.date.split(' ');
    if (!acc[month]) {
      acc[month] = { month, emission: 0, energy: 0 };
    }
    acc[month].emission += item.emission;
    acc[month].energy += item.energy;
    return acc;
  }, {});
  return Object.values(grouped).map((entry) => ({
    ...entry,
    emission: +entry.emission.toFixed(1),
    energy: +entry.energy.toFixed(1),
  }));
};

const SimulatedInsights = () => {
  const [dailyData, setDailyData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [threshold, setThreshold] = useState(600);
  const [highlightedMonths, setHighlightedMonths] = useState([]);

  const regenerateData = () => {
    const daily = generateDailyData();
    setDailyData(daily);
    setMonthlyData(aggregateMonthly(daily));
  };

  useEffect(() => {
    regenerateData();
  }, []);

  useEffect(() => {
    const riskyMonths = monthlyData
      .filter((month) => month.emission > threshold)
      .map((month) => month.month);
    setHighlightedMonths(riskyMonths);
  }, [monthlyData, threshold]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-lg p-8"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold text-eco-green-700">Simulated Insights</h2>
          <p className="text-gray-600 mt-1">
            Generate synthetic household data to play with thresholds without impacting real uploads.
          </p>
        </div>
        <div className="flex flex-col gap-2 md:items-end">
          <button
            onClick={regenerateData}
            className="px-6 py-3 bg-eco-green-600 hover:bg-eco-green-700 text-white rounded-lg font-semibold transition"
          >
            🔄 Regenerate Sample Data
          </button>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>Threshold:</span>
            <input
              type="number"
              min="200"
              max="1500"
              step="10"
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value) || 0)}
              className="w-24 px-2 py-1 border border-gray-300 rounded-md focus:ring-2 focus:ring-eco-green-500 outline-none"
            />
            <span>kgCO₂ / month</span>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <div className="bg-eco-green-50 border border-eco-green-200 rounded-lg p-4">
          <p className="text-sm text-gray-600">Average Daily Emission</p>
          <p className="text-3xl font-bold text-eco-green-700">
            {dailyData.length ? (dailyData.reduce((sum, d) => sum + d.emission, 0) / dailyData.length).toFixed(1) : '0'} kgCO₂
          </p>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <p className="text-sm text-gray-600">Months Above Threshold</p>
          <p className="text-3xl font-bold text-orange-600">{highlightedMonths.length}</p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-gray-600">Peak Daily Usage</p>
          <p className="text-3xl font-bold text-blue-600">
            {dailyData.length ? Math.max(...dailyData.map((d) => d.energy)).toFixed(1) : '0'} kWh
          </p>
        </div>
      </div>

      <div className="space-y-8">
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Daily Emission Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis label={{ value: 'kgCO₂', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="emission"
                stroke="#22c55e"
                strokeWidth={3}
                name="Emission (kgCO₂)"
              />
              <Line
                type="monotone"
                dataKey="energy"
                stroke="#3b82f6"
                strokeWidth={2}
                name="Energy (kWh)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Monthly Emission vs Threshold</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis label={{ value: 'kgCO₂', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="emission" fill="#22c55e" name="Monthly Emission (kgCO₂)">
                {monthlyData.map((entry, index) => (
                  <Cell
                    key={`cell-${entry.month}`}
                    fill={entry.emission > threshold ? '#ef4444' : '#22c55e'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          {highlightedMonths.length > 0 && (
            <p className="text-sm text-red-600 mt-3">
              ⚠️ Months exceeding threshold: {highlightedMonths.join(', ')}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default SimulatedInsights;

