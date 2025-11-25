import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import RealTimeCalculator from '../components/RealTimeCalculator';
import CSVUpload from '../components/CSVUpload';
import ChartsSection from '../components/ChartsSection';
import AlertBanner from '../components/AlertBanner';
import Recommendations from '../components/Recommendations';
import SimulatedInsights from '../components/SimulatedInsights';
import MLPredictor from '../components/MLPredictor';
import MLAnomalyAlert from '../components/MLAnomalyAlert';
import MLRecommendations from '../components/MLRecommendations';
import api from '../utils/api';
import { getUser, removeAuthToken } from '../utils/auth';
import toast from 'react-hot-toast';

const Dashboard = ({ setIsAuthenticated }) => {
  const [user, setUser] = useState(null);
  const [emissionRecords, setEmissionRecords] = useState([]);
  const [totalMonthlyEmission, setTotalMonthlyEmission] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('calculator');

  useEffect(() => {
    fetchUserData();
    fetchEmissionData();
  }, []);

  const fetchUserData = async () => {
    try {
      const cachedUser = getUser();
      if (cachedUser) {
        setUser(cachedUser);
      } else {
        const response = await api.get('/auth/me');
        setUser(response.data.user);
      }
    } catch (error) {
      console.error('Error fetching user:', error);
    }
  };

  const fetchEmissionData = async () => {
    try {
      console.log('Fetching emission data...');
      const [recordsResponse, totalResponse] = await Promise.all([
        api.get('/emissions'),
        api.get('/emissions/total/monthly')
      ]);
      console.log('Fetched records:', recordsResponse.data.length);
      setEmissionRecords(recordsResponse.data);
      setTotalMonthlyEmission(totalResponse.data.totalEmission || 0);
    } catch (error) {
      console.error('Error fetching emissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    removeAuthToken();
    setIsAuthenticated(false);
    toast.success('Logged out successfully');
  };

  const updateThreshold = async (newThreshold) => {
    try {
      const response = await api.put('/auth/threshold', { monthlyThreshold: newThreshold });
      setUser(response.data.user);
      toast.success('Threshold updated successfully');
    } catch (error) {
      toast.error('Failed to update threshold');
    }
  };

  const handleUserUpdate = (updatedUser) => {
    setUser(updatedUser);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-eco-green-50">
        <div className="text-eco-green-600 text-xl">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-eco-green-50 flex">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        user={user}
        onLogout={handleLogout}
        onUpdateThreshold={updateThreshold}
        onUserUpdate={handleUserUpdate}
      />
      
      <div className="flex-1 ml-64 p-8">
        <AlertBanner 
          totalEmission={totalMonthlyEmission}
          threshold={user?.monthlyThreshold || 500}
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {activeTab === 'calculator' && (
            <RealTimeCalculator 
              userEmissionFactor={user?.emissionFactor}
              onEmissionCalculated={(emission) => {
                // Update total if needed
                fetchEmissionData();
              }}
            />
          )}

          {activeTab === 'upload' && (
            <CSVUpload 
              userEmissionFactor={user?.emissionFactor}
              onUploadSuccess={async () => {
                // Wait a bit for database to finish processing
                await new Promise(resolve => setTimeout(resolve, 500));
                // Refresh all data
                await fetchEmissionData();
                // If on analytics tab, switch to it to see the data
                if (activeTab !== 'analytics') {
                  toast.success('CSV uploaded! Switch to Analytics tab to view charts.');
                } else {
                  toast.success('CSV data uploaded and processed successfully!');
                }
              }}
            />
          )}

          {activeTab === 'analytics' && (
            <ChartsSection 
              emissionRecords={emissionRecords}
              totalEmission={totalMonthlyEmission}
            />
          )}

          {activeTab === 'recommendations' && (
            <Recommendations 
              totalEmission={totalMonthlyEmission}
              threshold={user?.monthlyThreshold || 500}
              emissionRecords={emissionRecords}
            />
          )}

          {activeTab === 'simulated' && (
            <SimulatedInsights />
          )}

          {activeTab === 'ml-features' && (
            <div className="space-y-6">
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-eco-green-700 mb-2">
                  🤖 Machine Learning Features
                </h1>
                <p className="text-gray-600">
                  AI-powered tools to predict, detect, and optimize your carbon footprint
                </p>
              </div>
              
              <MLPredictor />
              
              <MLAnomalyAlert />
              
              <MLRecommendations 
                emissionRecords={emissionRecords}
                totalEmission={totalMonthlyEmission}
              />
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;

