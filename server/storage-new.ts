import { User, IUser } from './models/User';
import { WfhRequest, IWfhRequest } from './models/WfhRequest';
import { Schedule, ISchedule } from './models/Schedule';
import { Recommendation, IRecommendation } from './models/Recommendation';
import bcrypt from 'bcryptjs';

// Interface for storage operations
export interface IStorage {
  // User operations
  getUser(id: string): Promise<IUser | null>;
  getUserByEmail(email: string): Promise<IUser | null>;
  createUser(userData: Partial<IUser>): Promise<IUser>;
  updateUser(id: string, updates: Partial<IUser>): Promise<IUser | null>;
  getTeamMembers(managerId: string): Promise<IUser[]>;
  
  // WFH Request operations
  createWfhRequest(requestData: Partial<IWfhRequest>): Promise<IWfhRequest>;
  getWfhRequests(filters?: any): Promise<IWfhRequest[]>;
  updateWfhRequest(id: string, updates: Partial<IWfhRequest>): Promise<IWfhRequest | null>;
  
  // Schedule operations
  createSchedule(scheduleData: Partial<ISchedule>): Promise<ISchedule>;
  getSchedules(userId: string, startDate?: string, endDate?: string): Promise<ISchedule[]>;
  getTeamSchedules(managerId: string, date?: string): Promise<any[]>;
  
  // Recommendation operations
  createRecommendation(recData: Partial<IRecommendation>): Promise<IRecommendation>;
  getRecommendations(userId: string): Promise<IRecommendation[]>;
  updateRecommendation(id: string, updates: Partial<IRecommendation>): Promise<IRecommendation | null>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<IUser | null> {
    try {
      return await User.findById(id);
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  }

  async getUserByEmail(email: string): Promise<IUser | null> {
    try {
      return await User.findOne({ email: email.toLowerCase() });
    } catch (error) {
      console.error('Error getting user by email:', error);
      return null;
    }
  }

  async createUser(userData: Partial<IUser>): Promise<IUser> {
    try {
      // Hash password if provided
      if (userData.password) {
        userData.password = await bcrypt.hash(userData.password, 4);
      }
      
      const user = new User(userData);
      return await user.save();
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async updateUser(id: string, updates: Partial<IUser>): Promise<IUser | null> {
    try {
      // Hash password if being updated
      if (updates.password) {
        updates.password = await bcrypt.hash(updates.password, 4);
      }
      
      return await User.findByIdAndUpdate(id, updates, { new: true });
    } catch (error) {
      console.error('Error updating user:', error);
      return null;
    }
  }

  async getTeamMembers(managerId: string): Promise<IUser[]> {
    try {
      return await User.find({ managerId });
    } catch (error) {
      console.error('Error getting team members:', error);
      return [];
    }
  }

  // WFH Request operations
  async createWfhRequest(requestData: Partial<IWfhRequest>): Promise<IWfhRequest> {
    try {
      const request = new WfhRequest(requestData);
      return await request.save();
    } catch (error) {
      console.error('Error creating WFH request:', error);
      throw error;
    }
  }

  async getWfhRequests(filters: any = {}): Promise<IWfhRequest[]> {
    try {
      const query: any = {};
      
      if (filters.userId) query.userId = filters.userId;
      if (filters.managerId) query.managerId = filters.managerId;
      if (filters.status) query.status = filters.status;
      
      return await WfhRequest.find(query).sort({ createdAt: -1 });
    } catch (error) {
      console.error('Error getting WFH requests:', error);
      return [];
    }
  }

  async updateWfhRequest(id: string, updates: Partial<IWfhRequest>): Promise<IWfhRequest | null> {
    try {
      return await WfhRequest.findByIdAndUpdate(id, updates, { new: true });
    } catch (error) {
      console.error('Error updating WFH request:', error);
      return null;
    }
  }

  // Schedule operations
  async createSchedule(scheduleData: Partial<ISchedule>): Promise<ISchedule> {
    try {
      const schedule = new Schedule(scheduleData);
      return await schedule.save();
    } catch (error) {
      console.error('Error creating schedule:', error);
      throw error;
    }
  }

  async getSchedules(userId: string, startDate?: string, endDate?: string): Promise<ISchedule[]> {
    try {
      const query: any = { userId };
      
      if (startDate && endDate) {
        query.date = { $gte: startDate, $lte: endDate };
      } else if (startDate) {
        query.date = { $gte: startDate };
      } else if (endDate) {
        query.date = { $lte: endDate };
      }
      
      return await Schedule.find(query).sort({ date: 1 });
    } catch (error) {
      console.error('Error getting schedules:', error);
      return [];
    }
  }

  async getTeamSchedules(managerId: string, date?: string): Promise<any[]> {
    try {
      // Get team members first
      const teamMembers = await this.getTeamMembers(managerId);
      const teamMemberIds = teamMembers.map(member => member._id);
      
      const query: any = { userId: { $in: teamMemberIds } };
      if (date) {
        query.date = date;
      }
      
      const schedules = await Schedule.find(query);
      
      // Populate with user info
      return await Schedule.populate(schedules, { path: 'userId', select: 'name email department' });
    } catch (error) {
      console.error('Error getting team schedules:', error);
      return [];
    }
  }

  // Recommendation operations
  async createRecommendation(recData: Partial<IRecommendation>): Promise<IRecommendation> {
    try {
      const recommendation = new Recommendation(recData);
      return await recommendation.save();
    } catch (error) {
      console.error('Error creating recommendation:', error);
      throw error;
    }
  }

  async getRecommendations(userId: string): Promise<IRecommendation[]> {
    try {
      return await Recommendation.find({ 
        userId, 
        isActive: true,
        validUntil: { $gte: new Date() }
      }).sort({ priority: -1, createdAt: -1 });
    } catch (error) {
      console.error('Error getting recommendations:', error);
      return [];
    }
  }

  async updateRecommendation(id: string, updates: Partial<IRecommendation>): Promise<IRecommendation | null> {
    try {
      return await Recommendation.findByIdAndUpdate(id, updates, { new: true });
    } catch (error) {
      console.error('Error updating recommendation:', error);
      return null;
    }
  }

  // Initialize demo data
  async initializeDemoData(): Promise<void> {
    try {
      // Check if users already exist
      const existingUsers = await User.countDocuments();
      if (existingUsers > 0) {
        console.log('Demo data already exists');
        return;
      }

      console.log('Creating demo users...');
      
      // Create demo users
      const manager = await this.createUser({
        email: 'manager@company.com',
        password: 'password123',
        role: 'manager',
        name: 'Sarah Johnson',
        department: 'Engineering',
        isActive: true
      });

      const hr = await this.createUser({
        email: 'hr@company.com',
        password: 'password123',
        role: 'hr',
        name: 'Michael Rodriguez',
        department: 'Human Resources',
        isActive: true
      });

      const worker = await this.createUser({
        email: 'worker@company.com',
        password: 'password123',
        role: 'worker',
        name: 'Emily Chen',
        department: 'Engineering',
        managerId: manager._id,
        isActive: true
      });

      console.log('Demo users created successfully');
    } catch (error) {
      console.error('Error initializing demo data:', error);
    }
  }
}

export const storage = new DatabaseStorage();