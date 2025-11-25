import express from 'express';
import { exec, spawn } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import { fileURLToPath } from 'url';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Helper function to execute Python script with input
 */
async function runPythonScript(scriptPath, inputData) {
  try {
    const inputJson = JSON.stringify(inputData);
    const command = `python "${scriptPath}" "${inputJson.replace(/"/g, '\\"')}"`;
    
    const { stdout, stderr } = await execAsync(command, {
      cwd: path.dirname(scriptPath),
      maxBuffer: 10 * 1024 * 1024 // 10MB buffer
    });
    
    if (stderr && !stderr.includes('Model loaded')) {
      console.error('Python stderr:', stderr);
    }
    
    // Parse JSON output from Python
    try {
      return JSON.parse(stdout.trim());
    } catch (e) {
      // If not JSON, return the raw output
      return { output: stdout.trim() };
    }
  } catch (error) {
    throw new Error(`Python script execution failed: ${error.message}`);
  }
}

/**
 * Helper function to call Python function directly
 */
async function callPythonFunction(modulePath, functionName, inputData) {
  return new Promise((resolve, reject) => {
    try {
      const scriptPath = path.join(__dirname, '..', 'ml', 'python_bridge.py');
      const moduleName = path.basename(modulePath, '.py');
      
      const inputJson = JSON.stringify({
        module: moduleName,
        function: functionName,
        args: inputData
      });
      
      // Use spawn with stdin for reliable JSON passing
      const pythonProcess = spawn('python', [scriptPath], {
        cwd: path.join(__dirname, '..'),
        stdio: ['pipe', 'pipe', 'pipe']
      });
      
      let stdout = '';
      let stderr = '';
      
      pythonProcess.stdout.on('data', (data) => {
        stdout += data.toString();
      });
      
      pythonProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });
      
      pythonProcess.on('close', (code) => {
        if (stderr && !stderr.includes('Model loaded') && !stderr.includes('Anomaly detection')) {
          console.error('Python stderr:', stderr);
        }
        
        if (code !== 0) {
          reject(new Error(`Python process exited with code ${code}: ${stderr}`));
          return;
        }
        
        try {
          const result = JSON.parse(stdout.trim());
          
          if (result.error) {
            reject(new Error(result.error));
            return;
          }
          
          resolve(result.data);
        } catch (parseError) {
          reject(new Error(`Failed to parse Python output: ${parseError.message}. Output: ${stdout}`));
        }
      });
      
      pythonProcess.on('error', (error) => {
        if (error.code === 'ENOENT') {
          reject(new Error(
            'Python is not installed or not in PATH. ' +
            'Please install Python 3.7+ from https://www.python.org/downloads/ ' +
            'and make sure to check "Add Python to PATH" during installation. ' +
            'See PYTHON_INSTALL_GUIDE.md for detailed instructions.'
          ));
        } else {
          reject(new Error(`Failed to start Python process: ${error.message}`));
        }
      });
      
      // Write input to stdin
      pythonProcess.stdin.write(inputJson);
      pythonProcess.stdin.end();
      
    } catch (error) {
      reject(new Error(`Python function call failed: ${error.message}`));
    }
  });
}

/**
 * POST /ml/predict
 * Predict carbon footprint based on input features
 */
router.post('/predict', authenticateToken, async (req, res) => {
  try {
    const inputData = req.body;
    
    // Validate required fields
    if (!inputData.ElectricityBill && !inputData.UnitsConsumed) {
      return res.status(400).json({ 
        error: 'ElectricityBill or UnitsConsumed is required' 
      });
    }
    
    // Call Python predictor
    const predictorPath = path.join(__dirname, '..', 'ml', 'predictor.py');
    const prediction = await callPythonFunction('predictor', 'predict_carbon_footprint', inputData);
    
    res.json({
      success: true,
      predicted_carbon_footprint_kg_co2: prediction,
      input: inputData
    });
  } catch (error) {
    console.error('Prediction error:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to predict carbon footprint',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

/**
 * POST /ml/anomaly
 * Detect if the input represents an anomaly (high emission)
 */
router.post('/anomaly', authenticateToken, async (req, res) => {
  try {
    const inputData = req.body;
    
    // Validate required fields
    if (!inputData.ElectricityBill && !inputData.UnitsConsumed) {
      return res.status(400).json({ 
        error: 'ElectricityBill or UnitsConsumed is required' 
      });
    }
    
    // Call Python anomaly detector
    const result = await callPythonFunction('anomaly', 'detect_anomaly', inputData);
    
    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    console.error('Anomaly detection error:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to detect anomaly',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

/**
 * GET /ml/recommend
 * Get personalized eco-action recommendations
 */
router.get('/recommend', authenticateToken, async (req, res) => {
  try {
    // Get input from query parameters or body
    const inputData = {
      ...req.query,
      ...req.body
    };
    
    // Convert string numbers to numbers
    if (inputData.ElectricityBill) inputData.ElectricityBill = parseFloat(inputData.ElectricityBill);
    if (inputData.UnitsConsumed) inputData.UnitsConsumed = parseFloat(inputData.UnitsConsumed);
    if (inputData.CarbonFootprint) inputData.CarbonFootprint = parseFloat(inputData.CarbonFootprint);
    if (inputData.AirConditioner) inputData.AirConditioner = parseFloat(inputData.AirConditioner);
    if (inputData.Fan) inputData.Fan = parseInt(inputData.Fan);
    if (inputData.Refrigerator) inputData.Refrigerator = parseFloat(inputData.Refrigerator);
    if (inputData.Television) inputData.Television = parseFloat(inputData.Television);
    
    // Call Python recommender
    const recommendations = await callPythonFunction('recommender', 'get_recommendations', inputData);
    
    res.json({
      success: true,
      recommendations: recommendations,
      count: recommendations.length
    });
  } catch (error) {
    console.error('Recommendation error:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to get recommendations',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

export default router;

