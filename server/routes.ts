import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import bcrypt from 'bcryptjs';
import { storage } from "./storage";
import { authenticateToken, authorizeRoles, AuthRequest } from "./middleware/auth";
import { generateToken } from "./utils/jwt";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password, role } = req.body;

      if (!email || !password || !role) {
        return res.status(400).json({ message: 'Email, password, and role are required' });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      if (user.role !== role) {
        return res.status(401).json({ message: 'Role mismatch' });
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = generateToken({
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
        name: user.name,
      });

      res.json({
        token,
        user: {
          id: user._id,
          email: user.email,
          role: user.role,
          name: user.name,
          department: user.department,
        },
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // User info route  
  app.get('/api/auth/me', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.user!.userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({
        id: user._id,
        email: user.email,
        role: user.role,
        name: user.name,
        department: user.department,
      });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // WFH Request routes
  app.post('/api/wfh-requests', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { startDate, endDate, reason } = req.body;
      const userId = req.user!.userId;

      if (!startDate || !endDate) {
        return res.status(400).json({ message: 'Start date and end date are required' });
      }

      // Get user to find their manager
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const request = await storage.createWfhRequest({
        userId,
        managerId: user.managerId || '',
        startDate,
        endDate,
        reason,
        status: 'pending',
      });

      res.status(201).json(request);
    } catch (error) {
      console.error('Create WFH request error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/wfh-requests', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const userId = req.user!.userId;
      const userRole = req.user!.role;
      
      let filters: any = {};
      
      if (userRole === 'worker') {
        filters.userId = userId;
      } else if (userRole === 'manager') {
        filters.managerId = userId;
      }
      // HR can see all requests (no filters)

      const requests = await storage.getWfhRequests(filters);
      res.json(requests);
    } catch (error) {
      console.error('Get WFH requests error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.patch('/api/wfh-requests/:id', authenticateToken, authorizeRoles('manager', 'hr'), async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const approverId = req.user!.userId;

      if (!['approved', 'denied'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
      }

      const updates: any = {
        status,
        approvedBy: approverId,
        approvedAt: new Date(),
      };

      const updatedRequest = await storage.updateWfhRequest(id, updates);
      if (!updatedRequest) {
        return res.status(404).json({ message: 'Request not found' });
      }

      res.json(updatedRequest);
    } catch (error) {
      console.error('Update WFH request error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Schedule routes
  app.post('/api/schedules', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { date, location, notes } = req.body;
      const userId = req.user!.userId;

      if (!date || !location) {
        return res.status(400).json({ message: 'Date and location are required' });
      }

      const schedule = await storage.createSchedule({
        userId,
        date,
        location,
        notes,
        status: 'scheduled',
      });

      res.status(201).json(schedule);
    } catch (error) {
      console.error('Create schedule error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/schedules', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const userId = req.user!.userId;
      const { startDate, endDate } = req.query;

      const schedules = await storage.getSchedules(
        userId,
        startDate as string,
        endDate as string
      );

      res.json(schedules);
    } catch (error) {
      console.error('Get schedules error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Team routes (for managers)
  app.get('/api/team/schedules', authenticateToken, authorizeRoles('manager'), async (req: AuthRequest, res) => {
    try {
      const managerId = req.user!.userId;
      const { date } = req.query;

      const teamSchedules = await storage.getTeamSchedules(managerId, date as string);
      res.json(teamSchedules);
    } catch (error) {
      console.error('Get team schedules error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // AI Recommendations routes
  app.get('/api/recommendations', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const userId = req.user!.userId;
      const recommendations = await storage.getRecommendations(userId);
      res.json(recommendations);
    } catch (error) {
      console.error('Get recommendations error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // WebSocket setup
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    console.log('WebSocket client connected');

    ws.on('message', (message: string) => {
      try {
        const data = JSON.parse(message);
        console.log('Received WebSocket message:', data);
        
        // Echo back for now
        ws.send(JSON.stringify({ 
          type: 'response', 
          data: 'Message received' 
        }));
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });

    // Send welcome message
    ws.send(JSON.stringify({ 
      type: 'welcome', 
      message: 'Connected to HybridWork Pro WebSocket' 
    }));
  });

  return httpServer;
}