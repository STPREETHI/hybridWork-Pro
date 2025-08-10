import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import bcrypt from 'bcryptjs';
import { storage } from "./storage";
import { authenticateToken, authorizeRoles, AuthRequest } from "./middleware/auth";
import { generateToken } from "./utils/jwt";
import { AIRecommendationService } from "./services/ai-recommendations";
import { WeatherService } from "./services/weather";

export async function registerRoutes(app: Express): Promise<Server> {
  // Seed demo users if not exist
  await (storage as any).seedData();
  const aiService = new AIRecommendationService();
  const weatherService = new WeatherService();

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
        userId: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      });

      // Remove password from response
      const { password: _, ...userWithoutPassword } = user;

      res.json({
        token,
        user: userWithoutPassword,
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post('/api/auth/register', async (req, res) => {
    try {
      const { email, password, name, role, department, managerId } = req.body;

      if (!email || !password || !name || !role) {
        return res.status(400).json({ message: 'Email, password, name, and role are required' });
      }

      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(409).json({ message: 'User already exists' });
      }

      const user = await storage.createUser({
        email,
        password,
        name,
        role,
        department,
        managerId,
      });

      const token = generateToken({
        userId: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      });

      const { password: _, ...userWithoutPassword } = user;

      res.status(201).json({
        token,
        user: userWithoutPassword,
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/auth/me', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.user!.userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Schedule routes
  app.post('/api/schedules', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { date, workLocation, status } = req.body;
      
      const schedule = await storage.createSchedule({
        userId: req.user!.userId,
        date,
        workLocation,
        status,
      });

      res.status(201).json(schedule);
    } catch (error) {
      console.error('Create schedule error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/schedules', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { startDate, endDate } = req.query;
      
      const schedules = await storage.getSchedules(
        req.user!.userId,
        startDate as string,
        endDate as string
      );

      res.json(schedules);
    } catch (error) {
      console.error('Get schedules error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/schedules/team', authenticateToken, authorizeRoles('manager', 'hr'), async (req: AuthRequest, res) => {
    try {
      const { date } = req.query;
      
      const schedules = await storage.getTeamSchedules(req.user!.userId, date as string);
      res.json(schedules);
    } catch (error) {
      console.error('Get team schedules error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // WFH Request routes
  app.post('/api/wfh-requests', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { startDate, endDate, reason, managerId } = req.body;
      
      const request = await storage.createWfhRequest({
        userId: req.user!.userId,
        managerId,
        startDate,
        endDate,
        reason,
      });

      res.status(201).json(request);
    } catch (error) {
      console.error('Create WFH request error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/wfh-requests', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const filters: any = {};
      
      if (req.user!.role === 'worker') {
        filters.userId = req.user!.userId;
      } else if (req.user!.role === 'manager') {
        filters.managerId = req.user!.userId;
      }
      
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
      
      const updatedRequest = await storage.updateWfhRequest(id, {
        status,
        approvedBy: req.user!.userId,
        approvedAt: new Date(),
      });

      if (!updatedRequest) {
        return res.status(404).json({ message: 'Request not found' });
      }

      res.json(updatedRequest);
    } catch (error) {
      console.error('Update WFH request error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // AI Recommendations routes
  app.get('/api/recommendations', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const recommendations = await storage.getActiveRecommendations(req.user!.userId);
      res.json(recommendations);
    } catch (error) {
      console.error('Get recommendations error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post('/api/recommendations/generate', authenticateToken, async (req: AuthRequest, res) => {
    try {
      await aiService.generateAllRecommendations(req.user!.userId);
      const recommendations = await storage.getActiveRecommendations(req.user!.userId);
      res.json(recommendations);
    } catch (error) {
      console.error('Generate recommendations error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Weather routes
  app.get('/api/weather', async (req, res) => {
    try {
      const { city } = req.query;
      const weather = await weatherService.getCurrentWeather(city as string);
      res.json(weather);
    } catch (error) {
      console.error('Get weather error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Analytics routes
  app.get('/api/analytics/user', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { days = 30 } = req.query;
      const analytics = await storage.getUserAnalytics(req.user!.userId, Number(days));
      res.json(analytics);
    } catch (error) {
      console.error('Get user analytics error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/analytics/team', authenticateToken, authorizeRoles('manager', 'hr'), async (req: AuthRequest, res) => {
    try {
      const { days = 30 } = req.query;
      const analytics = await storage.getTeamAnalytics(req.user!.userId, Number(days));
      res.json(analytics);
    } catch (error) {
      console.error('Get team analytics error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Team routes
  app.get('/api/team', authenticateToken, authorizeRoles('manager', 'hr'), async (req: AuthRequest, res) => {
    try {
      const teamMembers = await storage.getTeamMembers(req.user!.userId);
      const membersWithoutPasswords = teamMembers.map(({ password, ...member }) => member);
      res.json(membersWithoutPasswords);
    } catch (error) {
      console.error('Get team members error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Notifications routes
  app.get('/api/notifications', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const notifications = await storage.getNotifications(req.user!.userId);
      res.json(notifications);
    } catch (error) {
      console.error('Get notifications error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.patch('/api/notifications/:id/read', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      await storage.markNotificationRead(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Mark notification read error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  const httpServer = createServer(app);

  // WebSocket setup
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    console.log('WebSocket client connected');

    ws.on('message', (message: string) => {
      try {
        const data = JSON.parse(message);
        
        // Broadcast to all connected clients
        wss.clients.forEach((client) => {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
          }
        });
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });

  return httpServer;
}
