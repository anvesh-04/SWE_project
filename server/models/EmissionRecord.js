import mongoose from 'mongoose';

const emissionRecordSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  householdID: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  energyConsumption_kWh: {
    type: Number,
    required: true
  },
  carbonEmission_kgCO2: {
    type: Number,
    required: true
  },
  memberCount: {
    type: Number,
    default: 1
  },
  energySource: {
    type: String,
    enum: ['Grid', 'Solar', 'Wind', 'Hybrid'],
    default: 'Grid'
  },
  // Additional metadata from electricity bill format (optional)
  city: {
    type: String,
    default: null
  },
  company: {
    type: String,
    default: null
  },
  month: {
    type: Number,
    default: null
  },
  electricityBill: {
    type: Number,
    default: null
  },
  tariffRate: {
    type: Number,
    default: null
  }
}, {
  timestamps: true
});

// Index for efficient queries
emissionRecordSchema.index({ userId: 1, date: -1 });
emissionRecordSchema.index({ userId: 1, householdID: 1 });

export default mongoose.model('EmissionRecord', emissionRecordSchema);

