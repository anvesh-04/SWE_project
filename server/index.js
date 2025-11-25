import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import emissionRoutes from './routes/emissions.js';
import mlRoutes from './routes/ml_routes.js';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Increase body size limit for CSV uploads
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/emissions', emissionRoutes);
app.use('/api/ml', mlRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// MongoDB Connection
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/carbon-footprint';

// Start server even if MongoDB connection fails initially
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Attempting to connect to MongoDB...`);
  
  connectToMongoDB();
});

function connectToMongoDB() {
  mongoose
    .connect(MONGODB_URI)
    .then(() => {
      console.log('✅ Connected to MongoDB successfully');
    })
    .catch((error) => {
      console.error('❌ MongoDB connection error:', error.message);
      console.error('\n📋 To fix this issue:');
      console.error('   1. Install MongoDB locally: https://www.mongodb.com/try/download/community');
      console.error('   2. OR use MongoDB Atlas (free): https://www.mongodb.com/cloud/atlas');
      console.error('   3. Create a .env file in the server folder with:');
      console.error('      MONGODB_URI=your_connection_string');
      console.error('\n⚠️  Server is running but database features will not work until MongoDB is connected.');
      console.error('   Retrying connection in 5 seconds...\n');
      
      // Retry connection after 5 seconds
      setTimeout(connectToMongoDB, 5000);
    });
}

// Handle MongoDB connection events
mongoose.connection.on('disconnected', () => {
  console.log('⚠️  MongoDB disconnected. Attempting to reconnect...');
});

mongoose.connection.on('error', (error) => {
  console.error('MongoDB error:', error);
});

