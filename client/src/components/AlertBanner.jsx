import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const AlertBanner = ({ totalEmission, threshold }) => {
  const [showAlert, setShowAlert] = useState(false);
  const [hasNotified, setHasNotified] = useState(false);

  useEffect(() => {
    if (totalEmission > threshold && !hasNotified) {
      setShowAlert(true);
      toast.error('Warning: Carbon Emission Limit Exceeded!', {
        duration: 5000,
        icon: '⚠️'
      });
      setHasNotified(true);
    } else if (totalEmission <= threshold) {
      setShowAlert(false);
      setHasNotified(false);
    }
  }, [totalEmission, threshold, hasNotified]);

  if (!showAlert) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -50 }}
        className="bg-red-500 text-white rounded-lg shadow-lg p-4 mb-6 flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="text-3xl">⚠️</div>
          <div>
            <h3 className="font-bold text-lg">Carbon Emission Limit Exceeded!</h3>
            <p className="text-sm opacity-90">
              Your monthly emission ({totalEmission.toFixed(2)} kgCO₂) exceeds the threshold ({threshold} kgCO₂)
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowAlert(false)}
          className="text-white hover:text-red-100 transition"
        >
          ✕
        </button>
      </motion.div>
    </AnimatePresence>
  );
};

export default AlertBanner;

