const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');

const User = require('./models/User');
const Schedule = require('./models/Schedule');
const WFHRequest = require('./models/WFHRequest');
const AIRecommendation = require('./models/AIRecommendation');
const Notification = require('./models/Notification');

const { authenticate, authorize } = require('./middleware/auth');
const { generateToken } = require('./utils/jwt');
const { getWeatherRecommendation } = require('./services/weather');
const { generateAIRecommendation } = require('./services/ai-recommendations');

const router = express.Router();

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 auth requests per windowMs
  message: { error: 'Too many authentication attempts, try again later' }
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { error: 'Too many requests, try again later' }
});

// Apply rate limiting to all routes
router.use(apiLimiter);

// Validation middleware
const validateRegistration = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('name').isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('role').isIn(['worker', 'manager', 'hr']).withMessage('Invalid role')
];

const validateLogin = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required')
];

// Authentication Routes
router.post('/auth/register', authLimiter, validateRegistration, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, name, role, department } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = new User({
      email,
      password: hashedPassword,
      name,
      role,
      department: department || 'General',
      isActive: true,
      preferences: {
        emailNotifications: true,
        pushNotifications: true,
        theme: 'light'
      }
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id, user.role);

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: userResponse
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/auth/login', authLimiter, validateLogin, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({ error: 'Account is deactivated' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id, user.role);

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.json({
      message: 'Login successful',
      token,
      user: userResponse
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// User Routes
router.get('/users/profile', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/users/profile', authenticate, async (req, res) => {
  try {
    const { name, department, preferences } = req.body;
    
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (name) user.name = name;
    if (department) user.department = department;
    if (preferences) user.preferences = { ...user.preferences, ...preferences };

    await user.save();

    const userResponse = user.toObject();
    delete userResponse.password;

    res.json({
      message: 'Profile updated successfully',
      user: userResponse
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Schedule Routes
router.get('/schedules', authenticate, async (req, res) => {
  try {
    let query = {};
    
    // Role-based access control
    if (req.user.role === 'worker') {
      query.userId = req.user.id;
    } else if (req.user.role === 'manager') {
      // Managers can see their team's schedules
      const teamMembers = await User.find({ 
        department: req.user.department,
        role: 'worker'
      }).select('_id');
      const teamIds = teamMembers.map(member => member._id);
      query.userId = { $in: [...teamIds, req.user.id] };
    }
    // HR can see all schedules (no additional filtering)

    const schedules = await Schedule.find(query)
      .populate('userId', 'name email department')
      .sort({ date: -1 });

    res.json(schedules);
  } catch (error) {
    console.error('Schedules fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/schedules', authenticate, async (req, res) => {
  try {
    const { date, location, notes } = req.body;

    if (!date || !location) {
      return res.status(400).json({ error: 'Date and location are required' });
    }

    // Check if schedule already exists for this date
    const existingSchedule = await Schedule.findOne({
      userId: req.user.id,
      date: new Date(date)
    });

    if (existingSchedule) {
      return res.status(400).json({ error: 'Schedule already exists for this date' });
    }

    const schedule = new Schedule({
      userId: req.user.id,
      date: new Date(date),
      location,
      notes: notes || '',
      status: 'confirmed'
    });

    await schedule.save();
    await schedule.populate('userId', 'name email department');

    res.status(201).json({
      message: 'Schedule created successfully',
      schedule
    });
  } catch (error) {
    console.error('Schedule creation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/schedules/:id', authenticate, async (req, res) => {
  try {
    const { location, notes } = req.body;
    
    const schedule = await Schedule.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    // Check permissions
    if (req.user.role === 'worker' && schedule.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (location) schedule.location = location;
    if (notes !== undefined) schedule.notes = notes;
    schedule.updatedAt = new Date();

    await schedule.save();
    await schedule.populate('userId', 'name email department');

    res.json({
      message: 'Schedule updated successfully',
      schedule
    });
  } catch (error) {
    console.error('Schedule update error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// WFH Request Routes
router.get('/wfh-requests', authenticate, async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'worker') {
      query.userId = req.user.id;
    } else if (req.user.role === 'manager') {
      const teamMembers = await User.find({ 
        department: req.user.department,
        role: 'worker'
      }).select('_id');
      const teamIds = teamMembers.map(member => member._id);
      query.userId = { $in: teamIds };
    }
    // HR can see all requests

    const requests = await WFHRequest.find(query)
      .populate('userId', 'name email department')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    console.error('WFH requests fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/wfh-requests', authenticate, async (req, res) => {
  try {
    const { startDate, endDate, reason } = req.body;

    if (!startDate || !endDate || !reason) {
      return res.status(400).json({ error: 'Start date, end date, and reason are required' });
    }

    const request = new WFHRequest({
      userId: req.user.id,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      reason,
      status: 'pending'
    });

    await request.save();
    await request.populate('userId', 'name email department');

    // Emit socket event for real-time notification
    const io = req.app.get('socketio');
    io.to('role-manager').emit('new-wfh-request', {
      request,
      submittedBy: req.user.name,
      timestamp: new Date()
    });
    io.to('role-hr').emit('new-wfh-request', {
      request,
      submittedBy: req.user.name,
      timestamp: new Date()
    });

    res.status(201).json({
      message: 'WFH request submitted successfully',
      request
    });
  } catch (error) {
    console.error('WFH request creation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/wfh-requests/:id', authenticate, authorize(['manager', 'hr']), async (req, res) => {
  try {
    const { status, comments } = req.body;

    if (!status || !['approved', 'denied'].includes(status)) {
      return res.status(400).json({ error: 'Valid status (approved/denied) is required' });
    }

    const request = await WFHRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ error: 'WFH request not found' });
    }

    request.status = status;
    request.approvedBy = req.user.id;
    request.approvedAt = new Date();
    if (comments) request.comments = comments;

    await request.save();
    await request.populate(['userId', 'approvedBy']);

    // Emit socket event for real-time notification
    const io = req.app.get('socketio');
    const eventName = status === 'approved' ? 'request-approved' : 'request-denied';
    io.to(`user-${request.userId._id}`).emit(eventName, {
      request,
      approvedBy: req.user.name,
      timestamp: new Date()
    });

    res.json({
      message: `WFH request ${status} successfully`,
      request
    });
  } catch (error) {
    console.error('WFH request update error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// AI Recommendations Routes
router.get('/ai-recommendations', authenticate, async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'worker') {
      query.userId = req.user.id;
    } else if (req.user.role === 'manager') {
      const teamMembers = await User.find({ 
        department: req.user.department,
        role: 'worker'
      }).select('_id');
      const teamIds = teamMembers.map(member => member._id);
      query.userId = { $in: teamIds };
    }
    // HR can see all recommendations

    const recommendations = await AIRecommendation.find(query)
      .populate('userId', 'name email department')
      .sort({ createdAt: -1 });

    res.json(recommendations);
  } catch (error) {
    console.error('AI recommendations fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/ai-recommendations/generate', authenticate, async (req, res) => {
  try {
    const { date, location } = req.body;

    if (!date) {
      return res.status(400).json({ error: 'Date is required' });
    }

    // Generate AI recommendation
    const recommendation = await generateAIRecommendation(req.user.id, date, location);

    res.json({
      message: 'AI recommendation generated successfully',
      recommendation
    });
  } catch (error) {
    console.error('AI recommendation generation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Analytics Routes (for managers and HR)
router.get('/analytics/overview', authenticate, authorize(['manager', 'hr']), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    }

    let userFilter = {};
    if (req.user.role === 'manager') {
      const teamMembers = await User.find({ 
        department: req.user.department,
        role: 'worker'
      }).select('_id');
      const teamIds = teamMembers.map(member => member._id);
      userFilter.userId = { $in: teamIds };
    }

    const [
      totalUsers,
      totalWFHRequests,
      approvedRequests,
      pendingRequests,
      totalSchedules,
      officeSchedules,
      homeSchedules
    ] = await Promise.all([
      User.countDocuments(req.user.role === 'manager' ? { department: req.user.department, role: 'worker' } : {}),
      WFHRequest.countDocuments({ ...userFilter, ...dateFilter }),
      WFHRequest.countDocuments({ ...userFilter, ...dateFilter, status: 'approved' }),
      WFHRequest.countDocuments({ ...userFilter, ...dateFilter, status: 'pending' }),
      Schedule.countDocuments({ ...userFilter, ...dateFilter }),
      Schedule.countDocuments({ ...userFilter, ...dateFilter, location: 'office' }),
      Schedule.countDocuments({ ...userFilter, ...dateFilter, location: 'home' })
    ]);

    res.json({
      totalUsers,
      wfhRequests: {
        total: totalWFHRequests,
        approved: approvedRequests,
        pending: pendingRequests,
        denied: totalWFHRequests - approvedRequests - pendingRequests
      },
      schedules: {
        total: totalSchedules,
        office: officeSchedules,
        home: homeSchedules,
        hybrid: totalSchedules - officeSchedules - homeSchedules
      }
    });
  } catch (error) {
    console.error('Analytics fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Team management routes (for managers and HR)
router.get('/team/members', authenticate, authorize(['manager', 'hr']), async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'manager') {
      query = { 
        department: req.user.department,
        role: 'worker'
      };
    }

    const members = await User.find(query)
      .select('-password')
      .sort({ name: 1 });

    res.json(members);
  } catch (error) {
    console.error('Team members fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Notification Routes
router.get('/notifications', authenticate, async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(notifications);
  } catch (error) {
    console.error('Notifications fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/notifications/:id/read', authenticate, async (req, res) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    notification.isRead = true;
    notification.readAt = new Date();
    await notification.save();

    res.json({
      message: 'Notification marked as read',
      notification
    });
  } catch (error) {
    console.error('Notification update error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Weather route
router.get('/weather/:location', authenticate, async (req, res) => {
  try {
    const { location } = req.params;
    const weatherData = await getWeatherRecommendation(location);
    res.json(weatherData);
  } catch (error) {
    console.error('Weather fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch weather data' });
  }
});

module.exports = router;