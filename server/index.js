const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const routes = require('./routes');
const { authenticateSocket } = require('./middleware/auth');

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO with CORS configuration
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  }
});

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hybridwork-pro';

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'", "ws:", "wss:"]
    }
  }
}));

// CORS middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API routes
app.use('/api', routes);

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Authentication middleware for socket
  socket.use(authenticateSocket);

  // Join user to their role-based room
  socket.on('join-role-room', (data) => {
    if (socket.user) {
      const roleRoom = `role-${socket.user.role}`;
      socket.join(roleRoom);
      console.log(`User ${socket.user.email} joined room: ${roleRoom}`);
    }
  });

  // Join user to their personal room
  socket.on('join-user-room', (data) => {
    if (socket.user) {
      const userRoom = `user-${socket.user._id}`;
      socket.join(userRoom);
      console.log(`User ${socket.user.email} joined personal room: ${userRoom}`);
    }
  });

  // Handle WFH request notifications
  socket.on('wfh-request-submitted', (data) => {
    if (socket.user) {
      // Notify managers and HR
      io.to('role-manager').emit('new-wfh-request', {
        ...data,
        submittedBy: socket.user.name,
        timestamp: new Date()
      });
      
      io.to('role-hr').emit('new-wfh-request', {
        ...data,
        submittedBy: socket.user.name,
        timestamp: new Date()
      });
    }
  });

  // Handle approval notifications
  socket.on('wfh-request-approved', (data) => {
    if (socket.user && (socket.user.role === 'manager' || socket.user.role === 'hr')) {
      // Notify the worker
      io.to(`user-${data.workerId}`).emit('request-approved', {
        ...data,
        approvedBy: socket.user.name,
        timestamp: new Date()
      });
    }
  });

  // Handle denial notifications
  socket.on('wfh-request-denied', (data) => {
    if (socket.user && (socket.user.role === 'manager' || socket.user.role === 'hr')) {
      // Notify the worker
      io.to(`user-${data.workerId}`).emit('request-denied', {
        ...data,
        deniedBy: socket.user.name,
        timestamp: new Date()
      });
    }
  });

  // Handle AI recommendation broadcasts
  socket.on('broadcast-recommendation', (data) => {
    if (socket.user && (socket.user.role === 'manager' || socket.user.role === 'hr')) {
      // Broadcast to all workers
      io.to('role-worker').emit('new-ai-recommendation', {
        ...data,
        timestamp: new Date()
      });
    }
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

// Make io available to routes
app.set('socketio', io);

// Connect to MongoDB
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('Connected to MongoDB');
  
  // Seed demo data if in development
  if (process.env.NODE_ENV === 'development' && process.env.SEED_DEMO_DATA === 'true') {
    const { seedDemoData } = require('./utils/seedData');
    seedDemoData().catch(console.error);
  }
})
.catch((error) => {
  console.error('MongoDB connection error:', error);
  process.exit(1);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  
  if (process.env.NODE_ENV === 'development') {
    res.status(err.status || 500).json({
      message: err.message,
      stack: err.stack
    });
  } else {
    res.status(err.status || 500).json({
      message: 'Something went wrong!'
    });
  }
});

// Handle 404 routes
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    mongoose.connection.close(() => {
      console.log('Server and database connections closed');
      process.exit(0);
    });
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[express] serving on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = { app, server, io };