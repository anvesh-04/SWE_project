import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getUser } from '../utils/auth';
import toast from 'react-hot-toast';

const ChartsSection = ({ emissionRecords, totalEmission }) => {
  const [monthlyData, setMonthlyData] = useState([]);
  const [householdData, setHouseholdData] = useState([]);

  useEffect(() => {
    processData();
  }, [emissionRecords]);

  const processData = () => {
    // Process monthly data - show all available data
    // Sort all records by date
    const monthlyRecords = emissionRecords
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    // Group by date
    const monthlyGrouped = monthlyRecords.reduce((acc, record) => {
      const date = new Date(record.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (!acc[date]) {
        acc[date] = { date, emission: 0, energy: 0 };
      }
      acc[date].emission += record.carbonEmission_kgCO2;
      acc[date].energy += record.energyConsumption_kWh;
      return acc;
    }, {});

    setMonthlyData(Object.values(monthlyGrouped));

    // Process household comparison
    const householdGrouped = emissionRecords.reduce((acc, record) => {
      const id = record.householdID;
      if (!acc[id]) {
        acc[id] = { householdID: id, totalEmission: 0, count: 0 };
      }
      acc[id].totalEmission += record.carbonEmission_kgCO2;
      acc[id].count += 1;
      return acc;
    }, {});

    const householdArray = Object.values(householdGrouped)
      .sort((a, b) => b.totalEmission - a.totalEmission)
      .slice(0, 10); // Top 10 households

    setHouseholdData(householdArray);

  };

  const generatePDF = () => {
    const user = getUser();
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(20);
    doc.text('Carbon Footprint Report', 14, 22);
    
    // User info
    doc.setFontSize(12);
    doc.text(`Generated for: ${user?.name || 'User'}`, 14, 32);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 38);
    
    // Summary
    doc.setFontSize(14);
    doc.text('Summary', 14, 48);
    doc.setFontSize(10);
    doc.text(`Total Monthly Carbon Emission: ${totalEmission.toFixed(2)} kgCO₂`, 14, 56);
    doc.text(`Total Records: ${emissionRecords.length}`, 14, 62);
    
    // High emission households
    if (householdData.length > 0) {
      doc.setFontSize(14);
      doc.text('High Emission Households', 14, 74);
      
      const householdTableData = householdData.slice(0, 5).map(h => [
        h.householdID,
        h.totalEmission.toFixed(2) + ' kgCO₂',
        h.count.toString()
      ]);
      
      autoTable(doc, {
        startY: 80,
        head: [['Household ID', 'Total Emission', 'Records']],
        body: householdTableData,
        theme: 'striped',
        headStyles: { fillColor: [34, 197, 94] }
      });
    }
    
    // Recommendations section
    let finalY = doc.lastAutoTable.finalY || 100;
    doc.setFontSize(14);
    doc.text('Recommendations', 14, finalY + 10);
    doc.setFontSize(10);
    
    const recommendations = [
      'Consider switching to LED bulbs and reducing AC usage.',
      'Check for vampire power devices and unplug when not in use.',
      'Switching to solar could save 40% of your emissions.',
      'Monitor your usage patterns and identify peak consumption times.'
    ];
    
    recommendations.forEach((rec, idx) => {
      doc.text(`${idx + 1}. ${rec}`, 14, finalY + 18 + (idx * 6));
    });
    
    doc.save(`carbon-footprint-report-${new Date().toISOString().split('T')[0]}.pdf`);
    toast.success('PDF report generated successfully!');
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
            <h2 className="text-3xl font-bold text-eco-green-700">Analytics & Visualizations</h2>
            <p className="text-gray-600 mt-1">Comprehensive insights into your carbon footprint</p>
          </div>
          <button
            onClick={generatePDF}
            className="px-6 py-3 bg-eco-green-600 hover:bg-eco-green-700 text-white rounded-lg font-semibold transition flex items-center gap-2"
          >
            📄 Generate PDF Report
          </button>
        </div>

        <div className="space-y-8">
          {/* Line Chart - Monthly Trends */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Carbon Emission Trends Over Time</h3>
            {monthlyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis label={{ value: 'kgCO₂', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="emission" 
                    stroke="#22c55e" 
                    strokeWidth={3}
                    name="Carbon Emission (kgCO₂)"
                    dot={{ fill: '#22c55e', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-300 flex items-center justify-center text-gray-500">
                {emissionRecords.length > 0 
                  ? `No data in the selected time range. Total records: ${emissionRecords.length}` 
                  : 'No data available. Upload CSV data to see trends.'}
              </div>
            )}
          </div>

          {/* Bar Chart - Household Comparison */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Household Emission Comparison</h3>
            {householdData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={householdData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="householdID" />
                  <YAxis label={{ value: 'kgCO₂', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="totalEmission" fill="#22c55e" name="Total Emission (kgCO₂)" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-300 flex items-center justify-center text-gray-500">
                No household data available. Upload CSV data to see comparisons.
              </div>
            )}
          </div>

        </div>
      </motion.div>
    </div>
  );
};

export default ChartsSection;

