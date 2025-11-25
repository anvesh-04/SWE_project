# Quick Start Guide - MongoDB Atlas Setup

## 🚀 Fastest Way to Get Running (5 minutes)

### Step 1: Create MongoDB Atlas Account
1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Sign up with Google/GitHub (fastest) or email
3. Verify your email if needed

### Step 2: Create a Free Cluster
1. After login, click **"Build a Database"**
2. Choose **"FREE" (M0)** tier
3. Select a cloud provider (AWS recommended)
4. Choose a region closest to you
5. Name your cluster (or use default)
6. Click **"Create"** (takes 3-5 minutes)

### Step 3: Create Database User
1. While cluster is creating, set up security:
2. **Database Access** → **"Add New Database User"**
3. Choose **"Password"** authentication
4. Username: `carbonfootprint` (or any name)
5. Password: Click **"Autogenerate Secure Password"** and **COPY IT** (you'll need it!)
6. Database User Privileges: **"Atlas admin"** (or "Read and write to any database")
7. Click **"Add User"**

### Step 4: Whitelist Your IP
1. Go to **"Network Access"** → **"Add IP Address"**
2. For development: Click **"Allow Access from Anywhere"** (adds `0.0.0.0/0`)
   - ⚠️ Only for development/testing!
3. Click **"Confirm"**

### Step 5: Get Connection String
1. Go back to **"Database"** tab
2. Click **"Connect"** on your cluster
3. Choose **"Connect your application"**
4. Driver: **Node.js**, Version: **5.5 or later**
5. **Copy the connection string** (looks like):
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### Step 6: Create .env File
1. In the `server` folder, create a file named `.env`
2. Replace `<username>` and `<password>` in the connection string with your database user credentials
3. Add `/carbon-footprint` before the `?` in the connection string
4. Your `.env` should look like:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://carbonfootprint:YourPasswordHere@cluster0.xxxxx.mongodb.net/carbon-footprint?retryWrites=true&w=majority
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   NODE_ENV=development
   ```

### Step 7: Restart Server
The server will automatically detect the `.env` file and connect to MongoDB!

**Example connection string format:**
```
mongodb+srv://carbonfootprint:MySecurePassword123@cluster0.abc123.mongodb.net/carbon-footprint?retryWrites=true&w=majority
```

## ✅ Verification

Once connected, you should see in your terminal:
```
✅ Connected to MongoDB successfully
```

## 🆘 Troubleshooting

**"Authentication failed"**
- Double-check username and password in connection string
- Make sure you copied the password correctly (no extra spaces)

**"IP not whitelisted"**
- Go to Network Access and add your current IP or 0.0.0.0/0

**"Connection timeout"**
- Check your internet connection
- Verify the connection string is correct
- Make sure the cluster is fully created (green status)

## 📝 Need Help?

If you're stuck, share:
1. The error message you're seeing
2. Whether you've created the `.env` file
3. Whether your cluster shows as "Running" in Atlas

