import {
  type User,
  type InsertUser,
  type Trip,
  type InsertTrip,
  type TripMember,
  type InsertTripMember,
  type Expense,
  type InsertExpense,
  type Location,
  type InsertLocation,
  type AIRecommendation,
  type InsertAIRecommendation,
  type ChatMessage,
  type InsertChatMessage,
  type GroupChatMessage,
  type InsertGroupChatMessage,
  type ShareableLink,
  type InsertShareableLink,
  type Participant,
  type InsertParticipant,
  type BudgetSplit,
  type InsertBudgetSplit,
  type Agenda,
  type InsertAgenda,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { MongoStorage } from "./mongoStorage";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined>;

  // Trips
  getTrip(id: string): Promise<Trip | undefined>;
  getTripsByUser(userId: string): Promise<Trip[]>;
  createTrip(trip: InsertTrip): Promise<Trip>;
  updateTrip(id: string, data: Partial<InsertTrip>): Promise<Trip | undefined>;
  deleteTrip(id: string): Promise<boolean>;

  // Trip Members
  getTripMembers(tripId: string): Promise<TripMember[]>;
  getTripMemberWithUser(tripId: string): Promise<(TripMember & { user: User })[]>;
  addTripMember(member: InsertTripMember): Promise<TripMember>;
  removeTripMember(tripId: string, userId: string): Promise<boolean>;

  // Expenses
  getExpense(id: string): Promise<Expense | undefined>;
  getExpensesByTrip(tripId: string): Promise<Expense[]>;
  createExpense(expense: InsertExpense): Promise<Expense>;
  updateExpense(id: string, data: Partial<InsertExpense>): Promise<Expense | undefined>;
  deleteExpense(id: string): Promise<boolean>;

  // Locations
  getLocation(id: string): Promise<Location | undefined>;
  getLocationsByTrip(tripId: string): Promise<Location[]>;
  createLocation(location: InsertLocation): Promise<Location>;
  updateLocation(id: string, data: Partial<InsertLocation>): Promise<Location | undefined>;
  deleteLocation(id: string): Promise<boolean>;

  // AI Recommendations
  getAIRecommendationsByTrip(tripId: string): Promise<AIRecommendation[]>;
  createAIRecommendation(recommendation: InsertAIRecommendation): Promise<AIRecommendation>;

  // Chat Messages (AI Assistant)
  getChatMessagesByUser(userId: string): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  
  // Group Chat Messages (Trip Members)
  getGroupChatMessagesByTrip(tripId: string): Promise<GroupChatMessage[]>;
  getGroupChatMessagesWithUserInfo(tripId: string): Promise<(GroupChatMessage & { user: { name: string, email: string } })[]>;
  createGroupChatMessage(message: InsertGroupChatMessage): Promise<GroupChatMessage>;
  
  // Shareable Invitation Links
  getShareableLink(id: string): Promise<ShareableLink | undefined>;
  getShareableLinkByToken(token: string): Promise<ShareableLink | undefined>;
  getShareableLinksByTrip(tripId: string): Promise<ShareableLink[]>;
  createShareableLink(link: InsertShareableLink): Promise<ShareableLink>;
  incrementShareableLinkUsage(id: string): Promise<ShareableLink | undefined>;
  deleteShareableLink(id: string): Promise<boolean>;

  // Participants (for budget splitting)
  getParticipant(id: string): Promise<Participant | undefined>;
  getParticipantsByTrip(tripId: string): Promise<Participant[]>;
  createParticipant(participant: InsertParticipant): Promise<Participant>;
  updateParticipant(id: string, data: Partial<InsertParticipant>): Promise<Participant | undefined>;
  deleteParticipant(id: string): Promise<boolean>;

  // Budget Splits
  getBudgetSplit(id: string): Promise<BudgetSplit | undefined>;
  getBudgetSplitsByTrip(tripId: string): Promise<BudgetSplit[]>;
  createBudgetSplit(split: InsertBudgetSplit): Promise<BudgetSplit>;
  updateBudgetSplit(id: string, data: Partial<InsertBudgetSplit>): Promise<BudgetSplit | undefined>;
  deleteBudgetSplit(id: string): Promise<boolean>;

  // Agenda (AI-generated itinerary)
  getAgenda(id: string): Promise<Agenda | undefined>;
  getAgendaByTrip(tripId: string): Promise<Agenda[]>;
  createAgenda(agenda: InsertAgenda): Promise<Agenda>;
  updateAgenda(id: string, data: Partial<InsertAgenda>): Promise<Agenda | undefined>;
  deleteAgenda(id: string): Promise<boolean>;

  // Quick login helper
  getUserByPhoneAndName(phone: string, name: string): Promise<User | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private trips: Map<string, Trip>;
  private tripMembers: Map<string, TripMember>;
  private expenses: Map<string, Expense>;
  private locations: Map<string, Location>;
  private aiRecommendations: Map<string, AIRecommendation>;
  private chatMessages: Map<string, ChatMessage>;
  private groupChatMessages: Map<string, GroupChatMessage>;
  private shareableLinks: Map<string, ShareableLink>;

  constructor() {
    this.users = new Map();
    this.trips = new Map();
    this.tripMembers = new Map();
    this.expenses = new Map();
    this.locations = new Map();
    this.aiRecommendations = new Map();
    this.chatMessages = new Map();
    this.groupChatMessages = new Map();
    this.shareableLinks = new Map();
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      createdAt: new Date(),
      phone: insertUser.phone || null,
      preferences: insertUser.preferences || null,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...data };
    this.users.set(id, updated);
    return updated;
  }

  // Trips
  async getTrip(id: string): Promise<Trip | undefined> {
    return this.trips.get(id);
  }

  async getTripsByUser(userId: string): Promise<Trip[]> {
    const memberTrips = Array.from(this.tripMembers.values())
      .filter((member) => member.userId === userId)
      .map((member) => member.tripId);

    return Array.from(this.trips.values())
      .filter((trip) => memberTrips.includes(trip.id))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createTrip(insertTrip: InsertTrip): Promise<Trip> {
    const id = randomUUID();
    const trip: Trip = {
      ...insertTrip,
      id,
      createdAt: new Date(),
      description: insertTrip.description || null,
      imageUrl: insertTrip.imageUrl || null,
    };
    this.trips.set(id, trip);

    // Automatically add creator as a member
    const memberId = randomUUID();
    const member: TripMember = {
      id: memberId,
      tripId: id,
      userId: insertTrip.creatorId,
      role: "creator",
      joinedAt: new Date(),
    };
    this.tripMembers.set(memberId, member);

    return trip;
  }

  async updateTrip(id: string, data: Partial<InsertTrip>): Promise<Trip | undefined> {
    const trip = this.trips.get(id);
    if (!trip) return undefined;
    const updated = { ...trip, ...data };
    this.trips.set(id, updated);
    return updated;
  }

  async deleteTrip(id: string): Promise<boolean> {
    return this.trips.delete(id);
  }

  // Trip Members
  async getTripMembers(tripId: string): Promise<TripMember[]> {
    return Array.from(this.tripMembers.values()).filter((m) => m.tripId === tripId);
  }

  async getTripMemberWithUser(tripId: string): Promise<(TripMember & { user: User })[]> {
    const members = await this.getTripMembers(tripId);
    return members.map((member) => {
      const user = this.users.get(member.userId);
      return { ...member, user: user! };
    }).filter((m) => m.user);
  }

  async addTripMember(insertMember: InsertTripMember): Promise<TripMember> {
    const id = randomUUID();
    const member: TripMember = {
      ...insertMember,
      id,
      joinedAt: new Date(),
      role: insertMember.role || "member",
    };
    this.tripMembers.set(id, member);
    return member;
  }

  async removeTripMember(tripId: string, userId: string): Promise<boolean> {
    const member = Array.from(this.tripMembers.values()).find(
      (m) => m.tripId === tripId && m.userId === userId
    );
    if (member) {
      return this.tripMembers.delete(member.id);
    }
    return false;
  }

  // Expenses
  async getExpense(id: string): Promise<Expense | undefined> {
    return this.expenses.get(id);
  }

  async getExpensesByTrip(tripId: string): Promise<Expense[]> {
    return Array.from(this.expenses.values())
      .filter((e) => e.tripId === tripId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async createExpense(insertExpense: InsertExpense): Promise<Expense> {
    const id = randomUUID();
    const expense: Expense = {
      ...insertExpense,
      id,
      createdAt: new Date(),
      splitType: insertExpense.splitType || "equal",
    };
    this.expenses.set(id, expense);
    return expense;
  }

  async updateExpense(id: string, data: Partial<InsertExpense>): Promise<Expense | undefined> {
    const expense = this.expenses.get(id);
    if (!expense) return undefined;
    const updated = { ...expense, ...data };
    this.expenses.set(id, updated);
    return updated;
  }

  async deleteExpense(id: string): Promise<boolean> {
    return this.expenses.delete(id);
  }

  // Locations
  async getLocation(id: string): Promise<Location | undefined> {
    return this.locations.get(id);
  }

  async getLocationsByTrip(tripId: string): Promise<Location[]> {
    return Array.from(this.locations.values())
      .filter((l) => l.tripId === tripId)
      .sort((a, b) => {
        if (!a.scheduledTime || !b.scheduledTime) return 0;
        return new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime();
      });
  }

  async createLocation(insertLocation: InsertLocation): Promise<Location> {
    const id = randomUUID();
    const location: Location = {
      ...insertLocation,
      id,
      createdAt: new Date(),
      scheduledTime: insertLocation.scheduledTime || null,
      notes: insertLocation.notes || null,
    };
    this.locations.set(id, location);
    return location;
  }

  async updateLocation(id: string, data: Partial<InsertLocation>): Promise<Location | undefined> {
    const location = this.locations.get(id);
    if (!location) return undefined;
    const updated = { ...location, ...data };
    this.locations.set(id, updated);
    return updated;
  }

  async deleteLocation(id: string): Promise<boolean> {
    return this.locations.delete(id);
  }

  // AI Recommendations
  async getAIRecommendationsByTrip(tripId: string): Promise<AIRecommendation[]> {
    return Array.from(this.aiRecommendations.values())
      .filter((r) => r.tripId === tripId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createAIRecommendation(insertRecommendation: InsertAIRecommendation): Promise<AIRecommendation> {
    const id = randomUUID();
    const recommendation: AIRecommendation = {
      ...insertRecommendation,
      id,
      createdAt: new Date(),
    };
    this.aiRecommendations.set(id, recommendation);
    return recommendation;
  }

  // Chat Messages (AI Assistant)
  async getChatMessagesByUser(userId: string): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter((m) => m.userId === userId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = randomUUID();
    const message: ChatMessage = {
      ...insertMessage,
      id,
      createdAt: new Date(),
      tripId: insertMessage.tripId || null,
    };
    this.chatMessages.set(id, message);
    return message;
  }
  
  // Group Chat Messages (Trip Members)
  async getGroupChatMessagesByTrip(tripId: string): Promise<GroupChatMessage[]> {
    return Array.from(this.groupChatMessages.values())
      .filter((m) => m.tripId === tripId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }
  
  async getGroupChatMessagesWithUserInfo(tripId: string): Promise<(GroupChatMessage & { user: { name: string, email: string } })[]> {
    const messages = await this.getGroupChatMessagesByTrip(tripId);
    return messages.map(message => {
      const user = this.users.get(message.userId);
      if (!user) return null;
      
      return {
        ...message,
        user: {
          name: user.name,
          email: user.email
        }
      };
    }).filter(Boolean) as (GroupChatMessage & { user: { name: string, email: string } })[];
  }

  async createGroupChatMessage(insertMessage: InsertGroupChatMessage): Promise<GroupChatMessage> {
    const id = randomUUID();
    const message: GroupChatMessage = {
      ...insertMessage,
      id,
      createdAt: new Date(),
    };
    this.groupChatMessages.set(id, message);
    return message;
  }
  
  // Shareable Invitation Links
  async getShareableLink(id: string): Promise<ShareableLink | undefined> {
    return this.shareableLinks.get(id);
  }

  async getShareableLinkByToken(token: string): Promise<ShareableLink | undefined> {
    return Array.from(this.shareableLinks.values()).find(link => link.token === token);
  }

  async getShareableLinksByTrip(tripId: string): Promise<ShareableLink[]> {
    return Array.from(this.shareableLinks.values())
      .filter(link => link.tripId === tripId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createShareableLink(insertLink: InsertShareableLink): Promise<ShareableLink> {
    const id = randomUUID();
    const token = randomUUID(); // Generate a random token
    
    const link: ShareableLink = {
      ...insertLink,
      id,
      token,
      usedCount: 0,
      createdAt: new Date(),
      expiresAt: insertLink.expiresAt || null,
      maxUses: insertLink.maxUses || null,
    };
    this.shareableLinks.set(id, link);
    return link;
  }

  async incrementShareableLinkUsage(id: string): Promise<ShareableLink | undefined> {
    const link = this.shareableLinks.get(id);
    if (!link) return undefined;
    
    const updated = { ...link, usedCount: (link.usedCount || 0) + 1 };
    this.shareableLinks.set(id, updated);
    return updated;
  }

  async deleteShareableLink(id: string): Promise<boolean> {
    return this.shareableLinks.delete(id);
  }

  // Participants (for budget splitting)
  private participants: Map<string, Participant> = new Map();

  async getParticipant(id: string): Promise<Participant | undefined> {
    return this.participants.get(id);
  }

  async getParticipantsByTrip(tripId: string): Promise<Participant[]> {
    return Array.from(this.participants.values()).filter((p) => p.tripId === tripId);
  }

  async createParticipant(insertParticipant: InsertParticipant): Promise<Participant> {
    const id = randomUUID();
    const participant: Participant = {
      ...insertParticipant,
      id,
      createdAt: new Date(),
      totalSpent: "0",
    };
    this.participants.set(id, participant);
    return participant;
  }

  async updateParticipant(id: string, data: Partial<InsertParticipant>): Promise<Participant | undefined> {
    const participant = this.participants.get(id);
    if (!participant) return undefined;
    const updated = { ...participant, ...data };
    this.participants.set(id, updated);
    return updated;
  }

  async deleteParticipant(id: string): Promise<boolean> {
    return this.participants.delete(id);
  }

  // Budget Splits
  private budgetSplits: Map<string, BudgetSplit> = new Map();

  async getBudgetSplit(id: string): Promise<BudgetSplit | undefined> {
    return this.budgetSplits.get(id);
  }

  async getBudgetSplitsByTrip(tripId: string): Promise<BudgetSplit[]> {
    return Array.from(this.budgetSplits.values()).filter((s) => s.tripId === tripId);
  }

  async createBudgetSplit(insertSplit: InsertBudgetSplit): Promise<BudgetSplit> {
    const id = randomUUID();
    const split: BudgetSplit = {
      ...insertSplit,
      id,
      createdAt: new Date(),
      percentage: insertSplit.percentage || "0",
    } as unknown as BudgetSplit;
    this.budgetSplits.set(id, split);
    return split;
  }

  async updateBudgetSplit(id: string, data: Partial<InsertBudgetSplit>): Promise<BudgetSplit | undefined> {
    const split = this.budgetSplits.get(id);
    if (!split) return undefined;
    const updated = { ...split, ...data };
    this.budgetSplits.set(id, updated);
    return updated;
  }

  async deleteBudgetSplit(id: string): Promise<boolean> {
    return this.budgetSplits.delete(id);
  }

  // Agenda (AI-generated itinerary)
  private agendas: Map<string, Agenda> = new Map();

  async getAgenda(id: string): Promise<Agenda | undefined> {
    return this.agendas.get(id);
  }

  async getAgendaByTrip(tripId: string): Promise<Agenda[]> {
    return Array.from(this.agendas.values())
      .filter((a) => a.tripId === tripId)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  async createAgenda(insertAgenda: InsertAgenda): Promise<Agenda> {
    const id = randomUUID();
    const agenda: Agenda = {
      ...insertAgenda,
      id,
      createdAt: new Date(),
      order: insertAgenda.order ?? 0,
      recommendedTime: insertAgenda.recommendedTime ?? null,
      description: insertAgenda.description ?? null,
    } as unknown as Agenda;
    this.agendas.set(id, agenda);
    return agenda;
  }

  async updateAgenda(id: string, data: Partial<InsertAgenda>): Promise<Agenda | undefined> {
    const agenda = this.agendas.get(id);
    if (!agenda) return undefined;
    const updated = { ...agenda, ...data };
    this.agendas.set(id, updated);
    return updated;
  }

  async deleteAgenda(id: string): Promise<boolean> {
    return this.agendas.delete(id);
  }

  // Quick login helper
  async getUserByPhoneAndName(phone: string, name: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.phone === phone && user.name === name);
  }
}

// Initialize storage based on environment
let storage: IStorage;

if (process.env.MONGODB_URI) {
  console.log("🔄 Initializing MongoDB storage...");
  storage = new MongoStorage(process.env.MONGODB_URI, process.env.MONGODB_DB_NAME || 'travelmapper');
  
  // Connect to MongoDB
  (storage as MongoStorage).connect().catch(error => {
    console.error("❌ Failed to connect to MongoDB:", error);
    console.log("🔄 Falling back to in-memory storage...");
    storage = new MemStorage();
  });
} else {
  console.log("🔄 Using in-memory storage...");
  storage = new MemStorage();
}

export { storage };
