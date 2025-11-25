import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import Papa from 'papaparse';
import api from '../utils/api';
import toast from 'react-hot-toast';

const CSVUpload = ({ onUploadSuccess, userEmissionFactor }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadedData, setUploadedData] = useState(null);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && (file.type === 'text/csv' || file.name.endsWith('.csv'))) {
      processFile(file);
    } else {
      toast.error('Please upload a CSV file');
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file) => {
    setIsProcessing(true);
    console.log('Processing file:', file.name, 'Size:', file.size);
    
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
      complete: async (results) => {
        try {
          console.log('CSV parsed. Rows:', results.data.length, 'Errors:', results.errors.length);
          
          if (results.errors.length > 0) {
            console.warn('CSV parsing errors:', results.errors);
            // Don't fail on minor errors, just warn
          }

          if (results.data.length === 0) {
            toast.error('CSV file is empty or has no valid data.');
            setIsProcessing(false);
            return;
          }

          console.log('First row sample:', results.data[0]);

          // Detect CSV format by checking first row
          const firstRow = results.data[0];
          console.log('First row keys:', Object.keys(firstRow));
          
          const hasElectricityBill = firstRow.ElectricityBill || firstRow.electricityBill || firstRow['ElectricityBill'];
          const hasStandardFormat = (firstRow.HouseholdID || firstRow.householdID) && 
                                   (firstRow.Date || firstRow.date) && 
                                   (firstRow.EnergyConsumption_kWh || firstRow.energyConsumption_kWh);
          
          console.log('Format detection - hasElectricityBill:', hasElectricityBill, 'hasStandardFormat:', hasStandardFormat);

          let records = [];

          if (hasElectricityBill) {
            // Electricity Bill Dataset Format
            // Columns: Fan, Refrigerator, AirConditioner, Television, Monitor, MotorPump, Month, City, Company, MonthlyHours, TariffRate, ElectricityBill
            console.log('Processing electricity bill format...');
            records = results.data
              .filter((row, idx) => {
                const hasBill = row.ElectricityBill || row.electricityBill || row['ElectricityBill'];
                const hasTariff = row.TariffRate || row.tariffRate || row['TariffRate'];
                const hasCity = row.City || row.city || row['City'];
                const hasMonth = row.Month || row.month || row['Month'];
                
                if (!hasBill || !hasTariff || !hasCity || !hasMonth) {
                  if (idx < 5) {
                    console.warn(`Row ${idx} missing required fields:`, { hasBill, hasTariff, hasCity, hasMonth });
                  }
                  return false;
                }
                return true;
              })
              .map((row, index) => {
                const electricityBill = parseFloat(row.ElectricityBill || row.electricityBill || row['ElectricityBill'] || 0);
                const tariffRate = parseFloat(row.TariffRate || row.tariffRate || row['TariffRate'] || 1);
                const month = parseInt(row.Month || row.month || row['Month'] || 1);
                const city = (row.City || row.city || row['City'] || 'Unknown').trim();
                const company = (row.Company || row.company || row['Company'] || '').trim();
                
                // Calculate energy consumption: Energy (kWh) = ElectricityBill / TariffRate
                const energyConsumption = tariffRate > 0 ? electricityBill / tariffRate : 0;
                
                // Create HouseholdID from City and Company
                const householdID = company ? `${city}-${company}`.replace(/[^a-zA-Z0-9-]/g, '-') : city;
                
                // Convert month to date (use 2024 as default year for the dataset)
                // You can change this to current year if your data is from current year
                const year = 2024; // Change to new Date().getFullYear() if data is current year
                const date = new Date(year, month - 1, 15).toISOString().split('T')[0];
                
                // Calculate member count from appliances (rough estimate: sum of appliances / 10)
                const fan = parseFloat(row.Fan || row['Fan'] || 0);
                const refrigerator = parseFloat(row.Refrigerator || row['Refrigerator'] || 0);
                const airConditioner = parseFloat(row.AirConditioner || row['AirConditioner'] || 0);
                const television = parseFloat(row.Television || row['Television'] || 0);
                const monitor = parseFloat(row.Monitor || row['Monitor'] || 0);
                const motorPump = parseFloat(row.MotorPump || row['MotorPump'] || 0);
                const totalAppliances = fan + refrigerator + airConditioner + television + monitor + motorPump;
                const estimatedMembers = Math.max(1, Math.round(totalAppliances / 10));

                return {
                  HouseholdID: householdID,
                  Date: date,
                  EnergyConsumption_kWh: energyConsumption.toFixed(2),
                  MemberCount: estimatedMembers,
                  // Store additional metadata
                  City: city,
                  Company: company,
                  Month: month,
                  ElectricityBill: electricityBill,
                  TariffRate: tariffRate
                };
              });
          } else if (hasStandardFormat) {
            // Standard Format: HouseholdID, Date, EnergyConsumption_kWh, MemberCount
            records = results.data
              .filter(row => {
                const hasHouseholdID = row.HouseholdID || row.householdID || row.HouseholdId;
                const hasDate = row.Date || row.date;
                const hasEnergy = row.EnergyConsumption_kWh || row.energyConsumption_kWh || row.EnergyConsumption;
                return hasHouseholdID && hasDate && hasEnergy;
              })
              .map(row => ({
                HouseholdID: row.HouseholdID || row.householdID || row.HouseholdId,
                Date: row.Date || row.date,
                EnergyConsumption_kWh: row.EnergyConsumption_kWh || row.energyConsumption_kWh || row.EnergyConsumption,
                MemberCount: row.MemberCount || row.memberCount || row.Member_Count || 1
              }));
          } else {
            toast.error('Unsupported CSV format. Please check the file structure.');
            setIsProcessing(false);
            return;
          }

          if (records.length === 0) {
            toast.error('No valid records found in CSV. Please check the format.');
            console.error('No records processed. First row was:', firstRow);
            setIsProcessing(false);
            return;
          }

          console.log(`Processed ${records.length} records. Sample:`, records[0]);

          setUploadedData({
            filename: file.name,
            recordCount: records.length,
            preview: records.slice(0, 5),
            format: hasElectricityBill ? 'electricity-bill' : 'standard'
          });

          // For large files, chunk the upload (smaller chunks to avoid 413 errors)
          // With metadata, each record can be ~500-1000 bytes, so 50 records = ~25-50KB per chunk
          const CHUNK_SIZE = 50; // Small chunks to avoid "Payload Too Large" errors
          const chunks = [];
          for (let i = 0; i < records.length; i += CHUNK_SIZE) {
            chunks.push(records.slice(i, i + CHUNK_SIZE));
          }

          console.log(`Uploading ${chunks.length} chunks of up to ${CHUNK_SIZE} records each...`);

          // Upload chunks sequentially to avoid overwhelming the server
          let totalProcessed = 0;
          setUploadProgress({ current: 0, total: chunks.length });
          
          for (let i = 0; i < chunks.length; i++) {
            try {
              console.log(`Uploading chunk ${i + 1}/${chunks.length}...`);
              setUploadProgress({ current: i + 1, total: chunks.length });
              
              await api.post('/emissions/bulk', { 
                records: chunks[i],
                emissionFactor: userEmissionFactor || 0.85
              });
              
              totalProcessed += chunks[i].length;
              console.log(`Chunk ${i + 1} uploaded. Total: ${totalProcessed}/${records.length}`);
            } catch (chunkError) {
              console.error(`Error uploading chunk ${i + 1}:`, chunkError);
              setUploadProgress({ current: 0, total: 0 });
              throw chunkError; // Re-throw to be caught by outer catch
            }
          }
          
          setUploadProgress({ current: 0, total: 0 });
          
          toast.success(`Successfully processed ${totalProcessed} records!`);
          if (onUploadSuccess) {
            onUploadSuccess();
          }
        } catch (error) {
          console.error('CSV processing error:', error);
          const errorMessage = error.response?.data?.error || error.message || 'Failed to process CSV file';
          toast.error(errorMessage);
          console.error('Full error:', error);
        } finally {
          setIsProcessing(false);
        }
      },
      error: (error) => {
        console.error('PapaParse error:', error);
        toast.error('Error parsing CSV file: ' + error.message);
        setIsProcessing(false);
      }
    });
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-lg p-8"
      >
        <h2 className="text-3xl font-bold text-eco-green-700 mb-2">Household Data Upload</h2>
        <p className="text-gray-600 mb-6">Upload CSV file with household energy consumption data</p>

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-eco-green-500 bg-eco-green-50'
              : 'border-gray-300 hover:border-eco-green-400 hover:bg-gray-50'
          } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileSelect}
            className="hidden"
            disabled={isProcessing}
          />

          {isProcessing ? (
            <div className="space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-eco-green-600 mx-auto"></div>
              <p className="text-gray-600">Processing CSV file...</p>
              {uploadProgress.total > 0 && (
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div 
                    className="bg-eco-green-600 h-2.5 rounded-full transition-all duration-300"
                    style={{ width: `${(uploadProgress.current / uploadProgress.total) * 100}%` }}
                  ></div>
                  <p className="text-xs text-gray-600 mt-2">
                    Uploading chunk {uploadProgress.current} of {uploadProgress.total}...
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-6xl">📊</div>
              <div>
                <p className="text-lg font-semibold text-gray-700">
                  {isDragging ? 'Drop your CSV file here' : 'Drag & drop CSV file here'}
                </p>
                <p className="text-gray-500 mt-2">or click to browse</p>
              </div>
              <p className="text-sm text-gray-400">
                Supports: Standard format (HouseholdID, Date, EnergyConsumption_kWh) or Electricity Bill format
              </p>
            </div>
          )}
        </div>

        {uploadedData && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 bg-eco-green-50 border border-eco-green-200 rounded-lg p-6"
          >
            <h3 className="font-semibold text-eco-green-700 mb-3">
              ✅ Successfully uploaded: {uploadedData.filename}
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Processed <strong>{uploadedData.recordCount}</strong> records
            </p>
            
            <div className="bg-white rounded-lg p-4 overflow-x-auto">
              <p className="text-xs font-semibold text-gray-600 mb-2">
                Preview (first 5 records) - Format: {uploadedData.format === 'electricity-bill' ? 'Electricity Bill Dataset' : 'Standard'}
              </p>
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">HouseholdID</th>
                    <th className="text-left p-2">Date</th>
                    <th className="text-right p-2">Energy (kWh)</th>
                    <th className="text-right p-2">Members</th>
                    {uploadedData.format === 'electricity-bill' && (
                      <>
                        <th className="text-left p-2">City</th>
                        <th className="text-right p-2">Bill (₹)</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {uploadedData.preview.map((row, idx) => (
                    <tr key={idx} className="border-b">
                      <td className="p-2">{row.HouseholdID}</td>
                      <td className="p-2">{row.Date}</td>
                      <td className="p-2 text-right">{parseFloat(row.EnergyConsumption_kWh).toFixed(2)}</td>
                      <td className="p-2 text-right">{row.MemberCount}</td>
                      {uploadedData.format === 'electricity-bill' && (
                        <>
                          <td className="p-2">{row.City || '-'}</td>
                          <td className="p-2 text-right">{row.ElectricityBill ? parseFloat(row.ElectricityBill).toFixed(2) : '-'}</td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        <div className="mt-6 space-y-4">
          <div className="p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
            <p className="text-sm text-blue-800 font-semibold mb-2">Supported CSV Formats:</p>
            
            <div className="mb-3">
              <p className="text-xs text-blue-700 font-semibold mb-1">1. Standard Format:</p>
              <div className="text-xs text-blue-700 font-mono bg-white p-2 rounded">
                HouseholdID,Date,EnergyConsumption_kWh,MemberCount<br/>
                H001,2024-01-15,125.5,3<br/>
                H002,2024-01-15,98.2,2
              </div>
            </div>

            <div>
              <p className="text-xs text-blue-700 font-semibold mb-1">2. Electricity Bill Dataset Format:</p>
              <div className="text-xs text-blue-700 font-mono bg-white p-2 rounded">
                Fan,Refrigerator,AirConditioner,Television,Monitor,MotorPump,Month,City,Company,MonthlyHours,TariffRate,ElectricityBill<br/>
                16,23.0,2.0,6.0,1.0,0,10,Hyderabad,Tata Power Company Ltd.,384,8.4,3225.6<br/>
                <span className="text-blue-600 italic">Note: Energy consumption is calculated as ElectricityBill / TariffRate</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default CSVUpload;

