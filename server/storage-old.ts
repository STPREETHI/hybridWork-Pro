import { 
  type User, 
  type InsertUser, 
  type Schedule, 
  type InsertSchedule,
  type WfhRequest,
  type InsertWfhRequest,
  type AiRecommendation,
  type InsertAiRecommendation,
  type Notification,
  type InsertNotification,
  type Analytics,
  type InsertAnalytics
} from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from 'bcryptjs';

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  getTeamMembers(managerId: string): Promise<User[]>;
  
  // Schedule methods
  createSchedule(schedule: InsertSchedule): Promise<Schedule>;
  getSchedule(userId: string, date: string): Promise<Schedule | undefined>;
  getSchedules(userId: string, startDate: string, endDate: string): Promise<Schedule[]>;
  getTeamSchedules(managerId: string, date: string): Promise<Schedule[]>;
  updateSchedule(id: string, updates: Partial<Schedule>): Promise<Schedule | undefined>;
  
  // WFH Request methods
  createWfhRequest(request: InsertWfhRequest): Promise<WfhRequest>;
  getWfhRequest(id: string): Promise<WfhRequest | undefined>;
  getWfhRequests(filters: { userId?: string; managerId?: string; status?: string }): Promise<WfhRequest[]>;
  updateWfhRequest(id: string, updates: Partial<WfhRequest>): Promise<WfhRequest | undefined>;
  
  // AI Recommendation methods
  createAiRecommendation(recommendation: InsertAiRecommendation): Promise<AiRecommendation>;
  getActiveRecommendations(userId: string): Promise<AiRecommendation[]>;
  deactivateRecommendation(id: string): Promise<void>;
  
  // Notification methods
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotifications(userId: string): Promise<Notification[]>;
  markNotificationRead(id: string): Promise<void>;
  
  // Analytics methods
  createAnalytics(analytics: InsertAnalytics): Promise<Analytics>;
  getUserAnalytics(userId: string, days: number): Promise<Analytics[]>;
  getTeamAnalytics(managerId: string, days: number): Promise<Analytics[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private schedules: Map<string, Schedule> = new Map();
  private wfhRequests: Map<string, WfhRequest> = new Map();
  private aiRecommendations: Map<string, AiRecommendation> = new Map();
  private notifications: Map<string, Notification> = new Map();
  private analytics: Map<string, Analytics> = new Map();

  constructor() {
    this.seedData();
  }

  private async seedData() {
    // Create demo users
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const manager: User = {
      id: 'manager-1',
      email: 'manager@company.com',
      password: hashedPassword,
      role: 'manager',
      name: 'Sarah Johnson',
      department: 'Engineering',
      managerId: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const hr: User = {
      id: 'hr-1',
      email: 'hr@company.com',
      password: hashedPassword,
      role: 'hr',
      name: 'Mike Thompson',
      department: 'Human Resources',
      managerId: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const worker: User = {
      id: 'worker-1',
      email: 'worker@company.com',
      password: hashedPassword,
      role: 'worker',
      name: 'Emily Chen',
      department: 'Engineering',
      managerId: 'manager-1',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.users.set(manager.id, manager);
    this.users.set(hr.id, hr);
    this.users.set(worker.id, worker);
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    
    const user: User = {
      id,
      email: insertUser.email,
      password: hashedPassword,
      role: insertUser.role,
      name: insertUser.name,
      department: insertUser.department || null,
      managerId: insertUser.managerId || null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates, updatedAt: new Date() };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getTeamMembers(managerId: string): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.managerId === managerId);
  }

  // Schedule methods
  async createSchedule(insertSchedule: InsertSchedule): Promise<Schedule> {
    const id = randomUUID();
    const schedule: Schedule = {
      ...insertSchedule,
      id,
      status: insertSchedule.status || 'planned',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.schedules.set(id, schedule);
    return schedule;
  }

  async getSchedule(userId: string, date: string): Promise<Schedule | undefined> {
    return Array.from(this.schedules.values()).find(
      schedule => schedule.userId === userId && schedule.date === date
    );
  }

  async getSchedules(userId: string, startDate: string, endDate: string): Promise<Schedule[]> {
    return Array.from(this.schedules.values()).filter(
      schedule => schedule.userId === userId && 
                 schedule.date >= startDate && 
                 schedule.date <= endDate
    );
  }

  async getTeamSchedules(managerId: string, date: string): Promise<Schedule[]> {
    const teamMembers = await this.getTeamMembers(managerId);
    const teamMemberIds = teamMembers.map(member => member.id);
    
    return Array.from(this.schedules.values()).filter(
      schedule => teamMemberIds.includes(schedule.userId) && schedule.date === date
    );
  }

  async updateSchedule(id: string, updates: Partial<Schedule>): Promise<Schedule | undefined> {
    const schedule = this.schedules.get(id);
    if (!schedule) return undefined;
    
    const updatedSchedule = { ...schedule, ...updates, updatedAt: new Date() };
    this.schedules.set(id, updatedSchedule);
    return updatedSchedule;
  }

  // WFH Request methods
  async createWfhRequest(insertRequest: InsertWfhRequest): Promise<WfhRequest> {
    const id = randomUUID();
    const request: WfhRequest = {
      id,
      userId: insertRequest.userId,
      managerId: insertRequest.managerId || null,
      startDate: insertRequest.startDate,
      endDate: insertRequest.endDate,
      reason: insertRequest.reason || null,
      status: 'pending',
      approvedBy: null,
      approvedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.wfhRequests.set(id, request);
    return request;
  }

  async getWfhRequest(id: string): Promise<WfhRequest | undefined> {
    return this.wfhRequests.get(id);
  }

  async getWfhRequests(filters: { userId?: string; managerId?: string; status?: string }): Promise<WfhRequest[]> {
    return Array.from(this.wfhRequests.values()).filter(request => {
      if (filters.userId && request.userId !== filters.userId) return false;
      if (filters.managerId && request.managerId !== filters.managerId) return false;
      if (filters.status && request.status !== filters.status) return false;
      return true;
    });
  }

  async updateWfhRequest(id: string, updates: Partial<WfhRequest>): Promise<WfhRequest | undefined> {
    const request = this.wfhRequests.get(id);
    if (!request) return undefined;
    
    const updatedRequest = { ...request, ...updates, updatedAt: new Date() };
    this.wfhRequests.set(id, updatedRequest);
    return updatedRequest;
  }

  // AI Recommendation methods
  async createAiRecommendation(insertRecommendation: InsertAiRecommendation): Promise<AiRecommendation> {
    const id = randomUUID();
    const recommendation: AiRecommendation = {
      id,
      userId: insertRecommendation.userId || null,
      type: insertRecommendation.type,
      title: insertRecommendation.title,
      description: insertRecommendation.description,
      recommendation: insertRecommendation.recommendation,
      priority: insertRecommendation.priority || null,
      isActive: true,
      expiresAt: insertRecommendation.expiresAt || null,
      metadata: insertRecommendation.metadata || null,
      createdAt: new Date(),
    };
    
    this.aiRecommendations.set(id, recommendation);
    return recommendation;
  }

  async getActiveRecommendations(userId: string): Promise<AiRecommendation[]> {
    const now = new Date();
    return Array.from(this.aiRecommendations.values()).filter(
      rec => rec.userId === userId && 
             rec.isActive && 
             (!rec.expiresAt || rec.expiresAt > now)
    );
  }

  async deactivateRecommendation(id: string): Promise<void> {
    const recommendation = this.aiRecommendations.get(id);
    if (recommendation) {
      recommendation.isActive = false;
      this.aiRecommendations.set(id, recommendation);
    }
  }

  // Notification methods
  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const id = randomUUID();
    const notification: Notification = {
      id,
      userId: insertNotification.userId,
      type: insertNotification.type,
      title: insertNotification.title,
      message: insertNotification.message,
      isRead: false,
      createdAt: new Date(),
    };
    
    this.notifications.set(id, notification);
    return notification;
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter(notification => notification.userId === userId)
      .sort((a, b) => (b.createdAt || new Date()).getTime() - (a.createdAt || new Date()).getTime());
  }

  async markNotificationRead(id: string): Promise<void> {
    const notification = this.notifications.get(id);
    if (notification) {
      notification.isRead = true;
      this.notifications.set(id, notification);
    }
  }

  // Analytics methods
  async createAnalytics(insertAnalytics: InsertAnalytics): Promise<Analytics> {
    const id = randomUUID();
    const analytics: Analytics = {
      id,
      userId: insertAnalytics.userId || null,
      date: insertAnalytics.date,
      workLocation: insertAnalytics.workLocation,
      productivityScore: insertAnalytics.productivityScore || null,
      hoursWorked: insertAnalytics.hoursWorked || null,
      tasksCompleted: insertAnalytics.tasksCompleted || null,
      metadata: insertAnalytics.metadata || null,
      createdAt: new Date(),
    };
    
    this.analytics.set(id, analytics);
    return analytics;
  }

  async getUserAnalytics(userId: string, days: number): Promise<Analytics[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return Array.from(this.analytics.values())
      .filter(analytics => analytics.userId === userId && 
                          new Date(analytics.date) >= cutoffDate)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async getTeamAnalytics(managerId: string, days: number): Promise<Analytics[]> {
    const teamMembers = await this.getTeamMembers(managerId);
    const teamMemberIds = teamMembers.map(member => member.id);
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return Array.from(this.analytics.values())
      .filter(analytics => teamMemberIds.includes(analytics.userId || '') && 
                          new Date(analytics.date) >= cutoffDate)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }
}

export const storage = new DatabaseStorage();
