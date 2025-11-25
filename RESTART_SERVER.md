# How to Restart the Server

If you see the old error messages, nodemon might not have detected the file changes. Here's how to restart:

## Option 1: Manual Restart in Terminal

1. In the terminal where the server is running, press `Ctrl + C` to stop it
2. Then run again:
   ```powershell
   npm run dev:server
   ```

## Option 2: Force Nodemon Restart

If nodemon is running, type `rs` and press Enter in the terminal to force a restart.

## Option 3: Wait for Auto-Restart

Nodemon should automatically detect the file change and restart. If it doesn't, use Option 1.

## Expected Output After Restart

You should now see:
```
Server is running on port 5000
Attempting to connect to MongoDB...
❌ MongoDB connection error: ...
📋 To fix this issue:
   ...
⚠️  Server is running but database features will not work until MongoDB is connected.
   Retrying connection in 5 seconds...
```

Notice: The server **stays running** and doesn't crash!

