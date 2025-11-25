# Python Installation Guide for Windows

## Quick Install (Recommended)

### Option 1: Microsoft Store (Easiest)
1. Open Microsoft Store
2. Search for "Python 3.11" or "Python 3.12"
3. Click "Install"
4. After installation, restart your terminal/PowerShell

### Option 2: Official Python Website
1. Go to https://www.python.org/downloads/
2. Download the latest Python 3.x installer (Windows installer 64-bit)
3. **IMPORTANT:** During installation, check the box "Add Python to PATH"
4. Click "Install Now"
5. After installation, restart your terminal/PowerShell

## Verify Installation

After installing, open a **new** PowerShell window and run:

```powershell
python --version
```

You should see something like: `Python 3.11.x` or `Python 3.12.x`

## Install ML Dependencies

Once Python is installed, navigate to the ML directory and install dependencies:

```powershell
cd server\ml
python -m pip install -r requirements.txt
```

**Note:** Use `python -m pip` instead of just `pip` - this is more reliable on Windows.

## Alternative: Use Python Launcher

If `python` doesn't work, try:

```powershell
py -m pip install -r requirements.txt
```

## Troubleshooting

### If Python is still not found after installation:
1. Restart your terminal/PowerShell completely
2. Check if Python is in PATH:
   ```powershell
   $env:PATH
   ```
   Look for Python in the output
3. If not in PATH, manually add it:
   - Search "Environment Variables" in Windows
   - Edit "Path" variable
   - Add: `C:\Users\YourUsername\AppData\Local\Programs\Python\Python3x\`
   - Add: `C:\Users\YourUsername\AppData\Local\Programs\Python\Python3x\Scripts\`

### If pip is not found:
Use `python -m pip` instead of just `pip`:
```powershell
python -m pip install -r requirements.txt
```

## After Installation

Once Python and dependencies are installed:

1. Train the model:
   ```powershell
   cd server\ml
   python train_model.py
   ```

2. Start your Node.js server:
   ```powershell
   cd server
   npm start
   ```

3. Access ML Features in the dashboard under the "🤖 ML Features" tab



