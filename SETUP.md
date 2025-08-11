# Local Setup Guide - HybridWork Pro

This guide walks you through setting up the HybridWork Pro application locally after downloading the zip file.

## Step-by-Step Setup

### 1. Prerequisites Check
Before starting, make sure you have:
- **Node.js 18 or higher** - Download from [nodejs.org](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- **Git** (optional, for version control)

Check your versions:
```bash
node --version    # Should be 18.0.0 or higher
npm --version     # Should be 8.0.0 or higher
```

### 2. Extract and Navigate
```bash
# Extract the downloaded zip file
unzip hybridwork-pro.zip

# Navigate to the project directory
cd hybridwork-pro

# Verify the project structure
ls -la
```

You should see:
- `client/` - React frontend
- `server/` - Express backend  
- `package.json` - Dependencies
- `README.md` - This file

### 3. Install Dependencies
```bash
# Install all project dependencies
npm install

# This will install both frontend and backend dependencies
# Wait for the installation to complete (may take 2-3 minutes)
```

### 4. Environment Configuration

Create a `.env` file in the root directory:
```bash
# Create environment file
touch .env

# Edit with your preferred editor
nano .env
```

Add these settings to `.env`:
```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/hybridwork

# Security
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Application Settings  
NODE_ENV=development
PORT=5000
```

**Important**: Change `JWT_SECRET` to a random secure string in production!

### 5. Database Setup (Choose One Option)

#### Option A: Use Demo Mode (Easiest)
No additional setup needed! The app will automatically use in-memory storage with demo data if MongoDB isn't available.

#### Option B: Local MongoDB
```bash
# Install MongoDB locally (macOS with Homebrew)
brew install mongodb-community

# Start MongoDB service
brew services start mongodb-community

# Or start manually
mongod --config /usr/local/etc/mongod.conf
```

For other operating systems, follow [MongoDB installation guide](https://docs.mongodb.com/manual/installation/).

#### Option C: MongoDB Atlas (Cloud)
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account
3. Create a new cluster (free tier available)
4. Get connection string and update `MONGODB_URI` in `.env`

Example Atlas connection string:
```env
MONGODB_URI=mongodb+srv://username:password@cluster0.mongodb.net/hybridwork
```

### 6. Start the Application
```bash
# Start in development mode (recommended)
npm run dev

# The application will start on http://localhost:5000
# Frontend: Served at http://localhost:5000
# API: Available at http://localhost:5000/api/*
```

You should see output like:
```
> hybridwork-pro@1.0.0 dev
> NODE_ENV=development tsx server/index.ts

MongoDB not connected, creating in-memory demo data
Creating in-memory demo data...
In-memory demo data created successfully
3:45:30 PM [express] serving on port 5000
```

### 7. Access the Application

Open your browser and go to: **http://localhost:5000**

You'll see the login page with role selection.

### 8. Test with Demo Accounts

Use these pre-configured accounts:

| Role | Email | Password |
|------|-------|----------|
| Manager | manager@company.com | password123 |
| HR Professional | hr@company.com | password123 |  
| Employee | worker@company.com | password123 |

### 9. Verify Everything Works

After logging in, you should be able to:
- ✅ See role-specific dashboard
- ✅ Navigate between different sections
- ✅ Submit WFH requests (as Employee)
- ✅ Approve requests (as Manager/HR)
- ✅ View schedules and analytics

## Common Setup Issues

### Issue: "Port 5000 already in use"
```bash
# Find what's using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>

# Or use a different port
PORT=3000 npm run dev
```

### Issue: "Cannot find module" errors
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Issue: MongoDB connection problems
The app will automatically fall back to in-memory storage with demo data. Check:
- MongoDB service is running (if using local)
- Connection string is correct (if using Atlas)
- Network connectivity

### Issue: "Permission denied" on macOS/Linux
```bash
# Fix permissions
sudo chown -R $(whoami) node_modules
chmod +x node_modules/.bin/*
```

## Development Workflow

### Making Changes
```bash
# The dev server automatically reloads on file changes
# Edit files in client/src/ for frontend changes
# Edit files in server/ for backend changes
```

### Building for Production
```bash
# Create production build
npm run build

# Start production server
npm start
```

### Checking Logs
- Server logs appear in your terminal
- Browser console shows frontend errors (F12 → Console)
- Network tab shows API requests (F12 → Network)

## Project Structure Overview

```
hybridwork-pro/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── pages/          # Dashboard pages
│   │   ├── hooks/          # React hooks
│   │   └── lib/            # Utilities
├── server/                 # Express backend
│   ├── models/             # Database models
│   ├── routes.ts           # API endpoints
│   ├── middleware/         # Auth middleware
│   └── services/           # Business logic
├── .env                    # Environment variables
├── package.json            # Dependencies
└── README.md              # Documentation
```

## Next Steps

1. **Explore the application** with different user roles
2. **Customize the styling** in `client/src/index.css`
3. **Add new features** by modifying components and API routes
4. **Connect real MongoDB** for persistent data storage
5. **Deploy to production** when ready

## Getting Help

If you encounter issues:
1. Check the console for error messages
2. Verify all dependencies are installed
3. Ensure environment variables are set correctly
4. Try restarting the development server
5. Check MongoDB connection status

The application is designed to work in fallback mode even without MongoDB, so you can start developing immediately!