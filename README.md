# HybridWork Pro - Enterprise Work Planning Platform

A comprehensive MERN stack application designed for enterprise hybrid work planning with AI-powered recommendations, role-based dashboards, and real-time collaboration features.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager
- MongoDB database (local or Atlas cluster)

### 1. Download & Install
```bash
# Extract the downloaded zip file
unzip hybridwork-pro.zip
cd hybridwork-pro

# Install dependencies
npm install
```

### 2. Environment Setup
Create a `.env` file in the root directory:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/hybridwork
# Or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/hybridwork

# JWT Secret (generate a secure random string)
JWT_SECRET=your-super-secret-jwt-key-here

# Application Settings
NODE_ENV=development
PORT=5000
```

### 3. MongoDB Setup Options

#### Option A: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service: `mongod`
3. Use connection string: `mongodb://localhost:27017/hybridwork`

#### Option B: MongoDB Atlas (Cloud)
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get your connection string and update `MONGODB_URI` in `.env`

#### Option C: Use In-Memory Storage (Demo Mode)
The app automatically falls back to in-memory storage with demo data if MongoDB is unavailable.

### 4. Start the Application
```bash
# Development mode (includes hot reload)
npm run dev

# Production mode
npm run build
npm start
```

The application will be available at `http://localhost:5000`

## 👥 Demo Accounts

The application comes with pre-configured demo accounts:

| Role | Email | Password | Access Level |
|------|-------|----------|--------------|
| Manager | manager@company.com | password123 | Team oversight, approvals, analytics |
| HR Professional | hr@company.com | password123 | Employee management, policies, compliance |
| Employee | worker@company.com | password123 | Personal scheduling, request submission |

## 🏗️ Architecture

### Tech Stack
- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express.js
- **Database**: MongoDB + Mongoose ODM
- **Authentication**: JWT tokens with bcrypt
- **Real-time**: WebSocket server
- **UI Components**: shadcn/ui + Radix UI

### Project Structure
```
hybridwork-pro/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Role-based dashboard pages
│   │   ├── hooks/          # Custom React hooks
│   │   ├── lib/            # Utilities and API clients
│   │   └── types/          # TypeScript type definitions
│   └── index.html
├── server/                 # Express backend
│   ├── models/             # Mongoose data models
│   ├── routes.ts           # API route definitions
│   ├── middleware/         # Authentication & authorization
│   ├── services/           # Business logic services
│   └── utils/              # Helper functions
├── shared/                 # Shared types and schemas
└── package.json
```

## 🎯 Features

### Core Functionality
- **Role-Based Access Control**: Three distinct user roles with appropriate permissions
- **WFH Request Workflow**: Complete submission → approval → tracking system
- **Smart Scheduling**: AI-powered work location recommendations
- **Real-time Updates**: Live notifications and collaborative features
- **Analytics Dashboard**: Comprehensive reporting and insights

### AI Recommendations
- Weather-based work location suggestions using Open Meteo API
- Productivity pattern analysis
- Team collaboration optimization
- Commute and traffic considerations

### Security Features
- JWT-based authentication
- Password hashing with bcrypt
- Role-based route protection
- Secure session management

## 🔧 Development

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run type-check   # Run TypeScript checks
npm run lint         # Run ESLint
```

### Database Commands
```bash
# Reset demo data (if using MongoDB)
npm run db:reset

# View database status
npm run db:status
```

### API Endpoints

#### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user info

#### WFH Requests
- `GET /api/wfh-requests` - List requests (filtered by role)
- `POST /api/wfh-requests` - Submit new request
- `PATCH /api/wfh-requests/:id` - Approve/deny request

#### Schedules
- `GET /api/schedules` - Get user schedules
- `POST /api/schedules` - Create new schedule
- `GET /api/team/schedules` - Get team schedules (managers only)

#### AI Recommendations
- `GET /api/recommendations` - Get personalized recommendations

### WebSocket Events
- Real-time notifications for request approvals
- Live team status updates
- Instant messaging for collaboration

## 📱 Usage Guide

### For Employees
1. Log in with worker credentials
2. Submit WFH requests with dates and reasons
3. View your schedule and upcoming work locations
4. Receive AI recommendations for optimal work locations
5. Track request status in real-time

### For Managers
1. Log in with manager credentials
2. Review and approve/deny team WFH requests
3. View team schedules and availability
4. Access team analytics and productivity insights
5. Manage resource allocation and planning

### For HR Professionals
1. Log in with HR credentials
2. Monitor all employee requests and schedules
3. Ensure policy compliance
4. Generate company-wide reports
5. Manage employee data and attendance tracking

## 🌐 Deployment

### Local Production Build
```bash
npm run build
npm start
```

### Docker Deployment
```bash
# Build Docker image
docker build -t hybridwork-pro .

# Run container
docker run -p 5000:5000 --env-file .env hybridwork-pro
```

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=your-production-mongodb-connection
JWT_SECRET=your-secure-jwt-secret
PORT=5000
```

## 🔍 Troubleshooting

### Common Issues

#### MongoDB Connection Failed
- Verify MongoDB is running (local) or connection string is correct (Atlas)
- Check firewall settings and network connectivity
- The app will automatically fall back to in-memory storage with demo data

#### Login Issues
- Ensure you're using the correct demo credentials
- Check browser console for any error messages
- Verify JWT_SECRET is set in environment variables

#### Port Already in Use
```bash
# Kill process using port 5000
lsof -ti:5000 | xargs kill -9

# Or use a different port
PORT=3000 npm run dev
```

### Logs and Debugging
- Server logs are displayed in the terminal
- Browser console shows client-side errors
- Network tab in DevTools shows API request/response details

## 📄 License

This project is licensed under the MIT License. See LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For technical support or questions:
- Check the troubleshooting section above
- Review server logs for error messages
- Ensure all environment variables are properly configured

---

**Built with the MERN stack for modern enterprise hybrid work management.**