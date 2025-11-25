# Carbon Footprint Monitoring System

A comprehensive MERN stack web application for tracking energy consumption, calculating carbon emissions in real-time, visualizing household data, and providing smart recommendations to reduce carbon footprint.

## Features

- 🔐 **Authentication**: Secure login/register with JWT
- ⚡ **Real-Time Calculator**: Live carbon emission calculation with IoT simulation
- 📊 **CSV Upload**: Drag-and-drop CSV file upload with automatic parsing
- 📈 **Data Visualization**: Line, Bar, and Pie charts using Recharts
- 🚨 **Alert System**: Threshold-based alerts for carbon emission limits
- 💡 **Smart Recommendations**: AI-powered tips based on usage patterns
- 📄 **PDF Reports**: Generate downloadable PDF reports with insights

## Tech Stack

### Frontend
- React.js (Vite)
- Tailwind CSS
- Recharts (visualization)
- Framer Motion (animations)
- PapaParse (CSV parsing)
- jsPDF (PDF generation)
- React Router (routing)
- Axios (API calls)
- React Hot Toast (notifications)

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT (authentication)
- bcryptjs (password hashing)

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd "SWE Project"
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../client
npm install
```

### 4. MongoDB Setup

**You need MongoDB running before starting the server.** Choose one option:

#### Option A: MongoDB Atlas (Recommended - Free Cloud Database)

1. Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) (free tier)
2. Create a cluster (takes ~5 minutes)
3. Create a database user (Database Access → Add New User)
4. Whitelist your IP (Network Access → Add IP Address → Allow from anywhere for dev)
5. Get connection string (Connect → Connect your application)
6. Copy the connection string

#### Option B: Local MongoDB

- **Windows**: Download and install from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
- **macOS**: `brew install mongodb-community && brew services start mongodb-community`
- **Linux**: Follow [MongoDB Installation Guide](https://www.mongodb.com/docs/manual/installation/)

See `server/SETUP.md` for detailed instructions.

### 5. Environment Setup

Create a `.env` file in the `server` directory:

**For MongoDB Atlas:**
```env
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/carbon-footprint?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

**For Local MongoDB:**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/carbon-footprint
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

> **Note**: Replace `username` and `password` in the Atlas connection string with your database user credentials.

### 6. Start the Application

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Usage

### 1. Register/Login
- Create a new account or login with existing credentials
- Set your monthly carbon threshold during registration

### 2. Real-Time Calculator
- Input energy consumption manually or use the slider
- Click "Start Simulation" for live IoT data simulation
- View real-time carbon emission calculations
- Save emission records to the database

### 3. CSV Upload
- Navigate to "CSV Upload" tab
- Drag and drop a CSV file or click to browse
- CSV format should include:
  - `HouseholdID`
  - `Date`
  - `EnergyConsumption_kWh`
  - `MemberCount` (optional)

### 4. Analytics & Charts
- View emission trends over the previous month (Line Chart)
- Compare emissions between households (Bar Chart)
- See energy source breakdown (Pie Chart)
- Generate PDF reports with insights

### 5. Recommendations
- Get personalized tips based on your usage
- View trend analysis and suggestions
- Access quick tips for reducing carbon footprint

## CSV Format Example

```csv
HouseholdID,Date,EnergyConsumption_kWh,MemberCount
H001,2024-01-15,125.5,3
H002,2024-01-15,98.2,2
H003,2024-01-16,145.8,4
H001,2024-01-16,132.3,3
H002,2024-01-17,105.6,2
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/threshold` - Update monthly threshold

### Emissions
- `GET /api/emissions` - Get all emission records
- `POST /api/emissions` - Create single emission record
- `POST /api/emissions/bulk` - Bulk create records (CSV upload)
- `GET /api/emissions/summary/monthly` - Get monthly summary
- `GET /api/emissions/by-household` - Get emissions by household
- `GET /api/emissions/total/monthly` - Get total monthly emission

## Carbon Emission Formula

```
Carbon Emission (kgCO₂) = Energy Consumption (kWh) × 0.85 kgCO₂/kWh
```

## Project Structure

```
SWE Project/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── utils/         # Utility functions
│   │   └── App.jsx        # Main app component
│   ├── package.json
│   └── vite.config.js
├── server/                # Express backend
│   ├── models/           # MongoDB models
│   ├── routes/           # API routes
│   ├── middleware/       # Auth middleware
│   ├── index.js          # Server entry point
│   └── package.json
└── README.md
```

## Features in Detail

### Real-Time Calculator
- Manual input with slider control
- Live simulation mode (updates every 2 seconds)
- Real-time emission calculation
- Save records to database

### Alert System
- Visual banner when threshold is exceeded
- Toast notifications
- Automatic monitoring

### Smart Recommendations
- Context-aware tips based on:
  - Current emission vs threshold
  - Usage trends (increasing/decreasing)
  - General best practices

### PDF Report Generation
- User information
- Total emissions summary
- High-emission households
- Personalized recommendations

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running locally or Atlas connection string is correct
- Check firewall settings for MongoDB Atlas

### Port Already in Use
- Change PORT in `.env` file (backend)
- Update proxy in `vite.config.js` (frontend)

### CORS Errors
- Ensure backend CORS is configured correctly
- Check API base URL in frontend

## License

This project is open source and available under the MIT License.

## Contributing

Contributions, issues, and feature requests are welcome!

