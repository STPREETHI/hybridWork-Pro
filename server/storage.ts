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
  type InsertAnalytics,
  users,
  schedules,
  wfhRequests,
  aiRecommendations,
  notifications,
  analytics,
} from "@shared/schema";
import { db } from './db';
import { eq, and, gte, lte, desc, asc } from 'drizzle-orm';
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

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    
    const [user] = await db
      .insert(users)
      .values({
        email: insertUser.email,
        password: hashedPassword,
        role: insertUser.role,
        name: insertUser.name,
        department: insertUser.department,
        managerId: insertUser.managerId,
      })
      .returning();
    
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    
    return user;
  }

  async getTeamMembers(managerId: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.managerId, managerId));
  }

  // Schedule methods
  async createSchedule(insertSchedule: InsertSchedule): Promise<Schedule> {
    const [schedule] = await db
      .insert(schedules)
      .values(insertSchedule)
      .returning();
    
    return schedule;
  }

  async getSchedule(userId: string, date: string): Promise<Schedule | undefined> {
    const [schedule] = await db
      .select()
      .from(schedules)
      .where(and(eq(schedules.userId, userId), eq(schedules.date, date)));
    
    return schedule;
  }

  async getSchedules(userId: string, startDate: string, endDate: string): Promise<Schedule[]> {
    return await db
      .select()
      .from(schedules)
      .where(
        and(
          eq(schedules.userId, userId),
          gte(schedules.date, startDate),
          lte(schedules.date, endDate)
        )
      )
      .orderBy(asc(schedules.date));
  }

  async getTeamSchedules(managerId: string, date: string): Promise<Schedule[]> {
    const teamMembers = await this.getTeamMembers(managerId);
    const teamMemberIds = teamMembers.map(member => member.id);
    
    if (teamMemberIds.length === 0) return [];
    
    return await db
      .select()
      .from(schedules)
      .where(eq(schedules.date, date))
      .orderBy(asc(schedules.userId));
  }

  async updateSchedule(id: string, updates: Partial<Schedule>): Promise<Schedule | undefined> {
    const [schedule] = await db
      .update(schedules)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(schedules.id, id))
      .returning();
    
    return schedule;
  }

  // WFH Request methods
  async createWfhRequest(insertRequest: InsertWfhRequest): Promise<WfhRequest> {
    const [request] = await db
      .insert(wfhRequests)
      .values({
        userId: insertRequest.userId,
        managerId: insertRequest.managerId,
        startDate: insertRequest.startDate,
        endDate: insertRequest.endDate,
        reason: insertRequest.reason,
      })
      .returning();
    
    return request;
  }

  async getWfhRequest(id: string): Promise<WfhRequest | undefined> {
    const [request] = await db.select().from(wfhRequests).where(eq(wfhRequests.id, id));
    return request;
  }

  async getWfhRequests(filters: { userId?: string; managerId?: string; status?: string }): Promise<WfhRequest[]> {
    let query = db.select().from(wfhRequests);
    
    const conditions = [];
    if (filters.userId) conditions.push(eq(wfhRequests.userId, filters.userId));
    if (filters.managerId) conditions.push(eq(wfhRequests.managerId, filters.managerId));
    if (filters.status) conditions.push(eq(wfhRequests.status, filters.status));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(wfhRequests.createdAt));
  }

  async updateWfhRequest(id: string, updates: Partial<WfhRequest>): Promise<WfhRequest | undefined> {
    const [request] = await db
      .update(wfhRequests)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(wfhRequests.id, id))
      .returning();
    
    return request;
  }

  // AI Recommendation methods
  async createAiRecommendation(insertRecommendation: InsertAiRecommendation): Promise<AiRecommendation> {
    const [recommendation] = await db
      .insert(aiRecommendations)
      .values({
        userId: insertRecommendation.userId,
        type: insertRecommendation.type,
        title: insertRecommendation.title,
        description: insertRecommendation.description,
        recommendation: insertRecommendation.recommendation,
        priority: insertRecommendation.priority,
        expiresAt: insertRecommendation.expiresAt,
        metadata: insertRecommendation.metadata,
      })
      .returning();
    
    return recommendation;
  }

  async getActiveRecommendations(userId: string): Promise<AiRecommendation[]> {
    const now = new Date();
    return await db
      .select()
      .from(aiRecommendations)
      .where(
        and(
          eq(aiRecommendations.userId, userId),
          eq(aiRecommendations.isActive, true)
        )
      )
      .orderBy(desc(aiRecommendations.createdAt));
  }

  async deactivateRecommendation(id: string): Promise<void> {
    await db
      .update(aiRecommendations)
      .set({ isActive: false })
      .where(eq(aiRecommendations.id, id));
  }

  // Notification methods
  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const [notification] = await db
      .insert(notifications)
      .values(insertNotification)
      .returning();
    
    return notification;
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async markNotificationRead(id: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
  }

  // Analytics methods
  async createAnalytics(insertAnalytics: InsertAnalytics): Promise<Analytics> {
    const [analytic] = await db
      .insert(analytics)
      .values(insertAnalytics)
      .returning();
    
    return analytic;
  }

  async getUserAnalytics(userId: string, days: number): Promise<Analytics[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    const cutoffDateStr = cutoffDate.toISOString().split('T')[0];
    
    return await db
      .select()
      .from(analytics)
      .where(
        and(
          eq(analytics.userId, userId),
          gte(analytics.date, cutoffDateStr)
        )
      )
      .orderBy(desc(analytics.date));
  }

  async getTeamAnalytics(managerId: string, days: number): Promise<Analytics[]> {
    const teamMembers = await this.getTeamMembers(managerId);
    const teamMemberIds = teamMembers.map(member => member.id);
    
    if (teamMemberIds.length === 0) return [];
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    const cutoffDateStr = cutoffDate.toISOString().split('T')[0];
    
    return await db
      .select()
      .from(analytics)
      .where(gte(analytics.date, cutoffDateStr))
      .orderBy(desc(analytics.date));
  }

  // Seed initial data
  async seedData(): Promise<void> {
    // Check if users exist first
    const existingUsers = await db.select().from(users).limit(1);
    if (existingUsers.length > 0) return; // Already seeded
    
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    // Create manager
    const [manager] = await db
      .insert(users)
      .values({
        email: 'manager@company.com',
        password: hashedPassword,
        role: 'manager',
        name: 'John Smith',
        department: 'Engineering',
      })
      .returning();

    // Create HR
    await db
      .insert(users)
      .values({
        email: 'hr@company.com',
        password: hashedPassword,
        role: 'hr',
        name: 'Sarah Johnson',
        department: 'Human Resources',
      });

    // Create worker under manager
    await db
      .insert(users)
      .values({
        email: 'worker@company.com',
        password: hashedPassword,
        role: 'worker',
        name: 'Emily Chen',
        department: 'Engineering',
        managerId: manager.id,
      });
  }
}

export const storage = new DatabaseStorage();