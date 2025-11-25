import express from 'express';
import mongoose from 'mongoose';
import EmissionRecord from '../models/EmissionRecord.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all emission records for a user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const records = await EmissionRecord.find({ userId: req.user.userId })
      .sort({ date: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a single emission record
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { householdID, date, energyConsumption_kWh, memberCount, energySource, emissionFactor } = req.body;
    
    // Use provided emission factor, or get from user settings, or use default
    const User = (await import('../models/User.js')).default;
    const user = await User.findById(req.user.userId);
    const CARBON_FACTOR = emissionFactor || user?.emissionFactor || process.env.DEFAULT_EMISSION_FACTOR || 0.85;
    const carbonEmission_kgCO2 = energyConsumption_kWh * CARBON_FACTOR;

    const record = new EmissionRecord({
      userId: req.user.userId,
      householdID,
      date: new Date(date),
      energyConsumption_kWh,
      carbonEmission_kgCO2,
      memberCount: memberCount || 1,
      energySource: energySource || 'Grid'
    });

    await record.save();
    res.status(201).json(record);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Bulk create emission records (for CSV upload)
router.post('/bulk', authenticateToken, async (req, res) => {
  try {
    const { records, emissionFactor } = req.body;
    
    if (!records || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ error: 'No records provided or records is not an array' });
    }

    console.log(`Processing ${records.length} records for user ${req.user.userId}`);
    
    // Use provided emission factor, or get from user settings, or use default
    const User = (await import('../models/User.js')).default;
    const user = await User.findById(req.user.userId);
    const CARBON_FACTOR = emissionFactor || user?.emissionFactor || process.env.DEFAULT_EMISSION_FACTOR || 0.85;

    const emissionRecords = records.map((record, index) => {
      try {
        const householdID = record.HouseholdID || record.householdID;
        const dateStr = record.Date || record.date;
        const energyStr = record.EnergyConsumption_kWh || record.energyConsumption_kWh;
        
        if (!householdID || !dateStr || !energyStr) {
          console.warn(`Record ${index} missing required fields:`, { householdID, dateStr, energyStr });
          return null;
        }

        const energyConsumption = parseFloat(energyStr);
        if (isNaN(energyConsumption) || energyConsumption < 0) {
          console.warn(`Record ${index} has invalid energy consumption:`, energyStr);
          return null;
        }

        return {
          userId: req.user.userId,
          householdID: householdID,
          date: new Date(dateStr),
          energyConsumption_kWh: energyConsumption,
          carbonEmission_kgCO2: energyConsumption * CARBON_FACTOR,
          memberCount: parseInt(record.MemberCount || record.memberCount || 1),
          energySource: record.EnergySource || record.energySource || 'Grid',
          // Store additional metadata if present (from electricity bill format)
          ...(record.City && { city: record.City }),
          ...(record.Company && { company: record.Company }),
          ...(record.Month && { month: parseInt(record.Month) }),
          ...(record.ElectricityBill && { electricityBill: parseFloat(record.ElectricityBill) }),
          ...(record.TariffRate && { tariffRate: parseFloat(record.TariffRate) })
        };
      } catch (recordError) {
        console.error(`Error processing record ${index}:`, recordError, record);
        return null;
      }
    }).filter(record => record !== null); // Remove null records

    if (emissionRecords.length === 0) {
      return res.status(400).json({ error: 'No valid records to save after processing' });
    }

    console.log(`Saving ${emissionRecords.length} valid records...`);
    const savedRecords = await EmissionRecord.insertMany(emissionRecords, { ordered: false });
    console.log(`Successfully saved ${savedRecords.length} records`);
    
    res.status(201).json({ 
      message: 'Records saved successfully', 
      count: savedRecords.length,
      totalProcessed: records.length,
      validRecords: emissionRecords.length
    });
  } catch (error) {
    console.error('Bulk upload error:', error);
    res.status(500).json({ 
      error: error.message,
      details: error.stack
    });
  }
});

// Get emissions summary for previous month
router.get('/summary/monthly', authenticateToken, async (req, res) => {
  try {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDayOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const records = await EmissionRecord.find({
      userId: req.user.userId,
      date: {
        $gte: new Date(now.getFullYear(), now.getMonth() - 1, 1),
        $lt: firstDayOfMonth
      }
    }).sort({ date: 1 });

    res.json(records);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get emissions by household
router.get('/by-household', authenticateToken, async (req, res) => {
  try {
    const records = await EmissionRecord.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(req.user.userId) } },
      {
        $group: {
          _id: '$householdID',
          totalEmission: { $sum: '$carbonEmission_kgCO2' },
          totalEnergy: { $sum: '$energyConsumption_kWh' },
          count: { $sum: 1 }
        }
      },
      { $sort: { totalEmission: -1 } }
    ]);

    res.json(records);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get total monthly emission
router.get('/total/monthly', authenticateToken, async (req, res) => {
  try {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const result = await EmissionRecord.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(req.user.userId),
          date: { $gte: firstDayOfMonth }
        }
      },
      {
        $group: {
          _id: null,
          totalEmission: { $sum: '$carbonEmission_kgCO2' },
          totalEnergy: { $sum: '$energyConsumption_kWh' }
        }
      }
    ]);

    res.json(result[0] || { totalEmission: 0, totalEnergy: 0 });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

