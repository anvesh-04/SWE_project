import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getUser } from '../utils/auth';

const Recommendations = ({ totalEmission, threshold, emissionRecords }) => {
  const [recommendations, setRecommendations] = useState([]);
  const [trend, setTrend] = useState('stable');

  useEffect(() => {
    generateRecommendations();
  }, [totalEmission, threshold, emissionRecords]);

  const generateRecommendations = () => {
    const tips = [];
    const user = getUser();

    // Check if emission exceeds threshold
    if (totalEmission > threshold) {
      tips.push({
        type: 'critical',
        icon: '🔴',
        title: 'High Emission Alert',
        message: 'Consider switching to LED bulbs and reducing AC usage. Your current emission exceeds the threshold.',
        priority: 1
      });
    }

    // Calculate trend (compare last week vs previous week)
    if (emissionRecords.length > 7) {
      const now = new Date();
      const lastWeekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const twoWeeksAgoStart = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

      const lastWeekEmission = emissionRecords
        .filter(r => new Date(r.date) >= lastWeekStart)
        .reduce((sum, r) => sum + r.carbonEmission_kgCO2, 0);

      const previousWeekEmission = emissionRecords
        .filter(r => {
          const date = new Date(r.date);
          return date >= twoWeeksAgoStart && date < lastWeekStart;
        })
        .reduce((sum, r) => sum + r.carbonEmission_kgCO2, 0);

      if (previousWeekEmission > 0) {
        const changePercent = ((lastWeekEmission - previousWeekEmission) / previousWeekEmission) * 100;
        
        if (changePercent > 10) {
          setTrend('increasing');
          tips.push({
            type: 'warning',
            icon: '📈',
            title: 'Increasing Trend Detected',
            message: `Your usage is ${changePercent.toFixed(1)}% higher than last week. Check for 'Vampire Power' devices that consume energy even when off.`,
            priority: 2
          });
        } else if (changePercent < -10) {
          setTrend('decreasing');
          tips.push({
            type: 'success',
            icon: '📉',
            title: 'Great Progress!',
            message: `Your usage decreased by ${Math.abs(changePercent).toFixed(1)}% compared to last week. Keep up the good work!`,
            priority: 3
          });
        } else {
          setTrend('stable');
        }
      }
    }

    // General recommendations
    tips.push({
      type: 'info',
      icon: '☀️',
      title: 'Switch to Solar',
      message: 'Switching to solar could save 40% of your emissions. Consider installing solar panels for long-term benefits.',
      priority: 4
    });

    tips.push({
      type: 'info',
      icon: '💡',
      title: 'Energy Efficiency',
      message: 'Replace old appliances with Energy Star certified models. They use 10-50% less energy than standard models.',
      priority: 5
    });

    tips.push({
      type: 'info',
      icon: '🌡️',
      title: 'Smart Thermostat',
      message: 'Install a programmable thermostat to reduce heating and cooling costs by up to 10% annually.',
      priority: 6
    });

    // Sort by priority
    tips.sort((a, b) => a.priority - b.priority);
    setRecommendations(tips);
  };

  const getCardColor = (type) => {
    switch (type) {
      case 'critical':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
      default:
        return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-lg p-8"
      >
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-eco-green-700 mb-2">Smart Recommendations</h2>
          <p className="text-gray-600">Personalized tips to reduce your carbon footprint</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {recommendations.map((rec, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`border-2 rounded-xl p-6 ${getCardColor(rec.type)}`}
            >
              <div className="flex items-start gap-4">
                <div className="text-4xl">{rec.icon}</div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-2">{rec.title}</h3>
                  <p className="text-sm leading-relaxed">{rec.message}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {recommendations.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg">No recommendations available yet.</p>
            <p className="text-sm mt-2">Upload data to get personalized tips!</p>
          </div>
        )}

        <div className="mt-8 p-6 bg-eco-green-50 rounded-lg border border-eco-green-200">
          <h3 className="font-semibold text-eco-green-700 mb-3">💡 Quick Tips</h3>
          <ul className="space-y-2 text-sm text-eco-green-800">
            <li>• Unplug electronics when not in use to eliminate vampire power</li>
            <li>• Use natural lighting during the day to reduce electricity consumption</li>
            <li>• Set your thermostat 2-3 degrees higher in summer and lower in winter</li>
            <li>• Wash clothes in cold water and air dry when possible</li>
            <li>• Replace incandescent bulbs with LED bulbs (use 75% less energy)</li>
          </ul>
        </div>
      </motion.div>
    </div>
  );
};

export default Recommendations;

