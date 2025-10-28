import { MongoClient, Db, Collection, ObjectId } from "mongodb";
import type { IStorage } from "./storage";
import crypto from "crypto";
import type {
  User,
  InsertUser,
  Trip,
  InsertTrip,
  TripMember,
  InsertTripMember,
  Expense,
  InsertExpense,
  Location,
  InsertLocation,
  AIRecommendation,
  InsertAIRecommendation,
  ChatMessage,
  InsertChatMessage,
  GroupChatMessage,
  InsertGroupChatMessage,
  ShareableLink,
  InsertShareableLink,
  Participant,
  InsertParticipant,
  BudgetSplit,
  InsertBudgetSplit,
  Agenda,
  InsertAgenda,
} from "@shared/schema";

export class MongoStorage implements IStorage {
  private client: MongoClient;
  private db: Db;
  private users: Collection;
  private trips: Collection;
  private tripMembers: Collection;
  private expenses: Collection;
  private locations: Collection;
  private aiRecommendations: Collection;
  private chatMessages: Collection;
  private groupChatMessages: Collection;
  private shareableLinks: Collection;
  private participants: Collection;
  private budgetSplits: Collection;
  private agendas: Collection;

  constructor(connectionString: string, databaseName: string) {
    this.client = new MongoClient(connectionString);
    this.db = this.client.db(databaseName);
    
    // Initialize collections
    this.users = this.db.collection("users");
    this.trips = this.db.collection("trips");
    this.tripMembers = this.db.collection("tripMembers");
    this.expenses = this.db.collection("expenses");
    this.locations = this.db.collection("locations");
    this.aiRecommendations = this.db.collection("aiRecommendations");
    this.chatMessages = this.db.collection("chatMessages");
    this.groupChatMessages = this.db.collection("groupChatMessages");
    this.shareableLinks = this.db.collection("shareableLinks");
    this.participants = this.db.collection("participants");
    this.budgetSplits = this.db.collection("budgetSplits");
    this.agendas = this.db.collection("agendas");
  }

  async connect(): Promise<void> {
    await this.client.connect();
    console.log("✅ Connected to MongoDB successfully!");
  }

  async disconnect(): Promise<void> {
    await this.client.close();
  }

  private generateId(): string {
    return new ObjectId().toHexString();
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    try {
      const user = await this.users.findOne({ id });
      return (user as unknown as User) || undefined;
    } catch (error) {
      console.error("Error getting user:", error);
      return undefined;
    }
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    try {
      const user = await this.users.findOne({ email });
      return (user as unknown as User) || undefined;
    } catch (error) {
      console.error("Error getting user by email:", error);
      return undefined;
    }
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    try {
      const id = this.generateId();
      const user: User = {
        ...insertUser,
        id,
        createdAt: new Date(),
        phone: insertUser.phone || null,
        preferences: insertUser.preferences || null,
      };
      
      await this.users.insertOne(user);
      return user;
    } catch (error) {
      console.error("Error creating user:", error);
      throw error;
    }
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined> {
    try {
      const result = await this.users.findOneAndUpdate(
        { id },
        { $set: data },
        { returnDocument: "after" }
      );
      return (result as unknown as User) || undefined;
    } catch (error) {
      console.error("Error updating user:", error);
      return undefined;
    }
  }

  // Trips
  async getTrip(id: string): Promise<Trip | undefined> {
    try {
      const trip = await this.trips.findOne({ id });
      return (trip as unknown as Trip) || undefined;
    } catch (error) {
      console.error("Error getting trip:", error);
      return undefined;
    }
  }

  async getTripsByUser(userId: string): Promise<Trip[]> {
    try {
      const memberTrips = await this.tripMembers.find({ userId }).toArray();
      const tripIds = memberTrips.map(member => member.tripId);

      const trips = await this.trips
        .find({ id: { $in: tripIds } })
        .sort({ createdAt: -1 })
        .toArray();

      return trips as unknown as Trip[];
    } catch (error) {
      console.error("Error getting trips by user:", error);
      return [];
    }
  }

  async createTrip(insertTrip: InsertTrip): Promise<Trip> {
    try {
      const id = this.generateId();
      const trip: Trip = {
        ...insertTrip,
        id,
        createdAt: new Date(),
        description: insertTrip.description || null,
        imageUrl: insertTrip.imageUrl || null,
      };

      await this.trips.insertOne(trip);

      // Automatically add creator as a member
      const memberId = this.generateId();
      const member: TripMember = {
        id: memberId,
        tripId: id,
        userId: insertTrip.creatorId,
        role: "creator",
        joinedAt: new Date(),
      };
      await this.tripMembers.insertOne(member);

      return trip;
    } catch (error) {
      console.error("Error creating trip:", error);
      throw error;
    }
  }

  async updateTrip(id: string, data: Partial<InsertTrip>): Promise<Trip | undefined> {
    try {
      const result = await this.trips.findOneAndUpdate(
        { id },
        { $set: data },
        { returnDocument: "after" }
      );
      return (result as unknown as Trip) || undefined;
    } catch (error) {
      console.error("Error updating trip:", error);
      return undefined;
    }
  }

  async deleteTrip(id: string): Promise<boolean> {
    try {
      const result = await this.trips.deleteOne({ id });
      return result.deletedCount > 0;
    } catch (error) {
      console.error("Error deleting trip:", error);
      return false;
    }
  }

  // Trip Members
  async getTripMembers(tripId: string): Promise<TripMember[]> {
    try {
      const members = await this.tripMembers.find({ tripId }).toArray();
      return members as unknown as TripMember[];
    } catch (error) {
      console.error("Error getting trip members:", error);
      return [];
    }
  }

  async getTripMemberWithUser(tripId: string): Promise<(TripMember & { user: User })[]> {
    try {
      const members = await this.tripMembers.find({ tripId }).toArray();
      const result = [];

      for (const member of members) {
        const user = await this.users.findOne({ id: member.userId });
        if (user) {
          result.push({ ...member, user } as unknown as TripMember & { user: User });
        }
      }

      return result as unknown as (TripMember & { user: User })[];
    } catch (error) {
      console.error("Error getting trip members with user:", error);
      return [];
    }
  }

  async addTripMember(insertMember: InsertTripMember): Promise<TripMember> {
    try {
      const id = this.generateId();
      const member: TripMember = {
        ...insertMember,
        id,
        joinedAt: new Date(),
        role: insertMember.role || "member",
      };

      await this.tripMembers.insertOne(member);
      return member;
    } catch (error) {
      console.error("Error adding trip member:", error);
      throw error;
    }
  }

  async removeTripMember(tripId: string, userId: string): Promise<boolean> {
    try {
      const result = await this.tripMembers.deleteOne({ tripId, userId });
      return result.deletedCount > 0;
    } catch (error) {
      console.error("Error removing trip member:", error);
      return false;
    }
  }

  // Expenses
  async getExpense(id: string): Promise<Expense | undefined> {
    try {
      const expense = await this.expenses.findOne({ id });
      return (expense as unknown as Expense) || undefined;
    } catch (error) {
      console.error("Error getting expense:", error);
      return undefined;
    }
  }

  async getExpensesByTrip(tripId: string): Promise<Expense[]> {
    try {
      const expenses = await this.expenses
        .find({ tripId })
        .sort({ date: -1 })
        .toArray();
      return expenses as unknown as Expense[];
    } catch (error) {
      console.error("Error getting expenses by trip:", error);
      return [];
    }
  }

  async createExpense(insertExpense: InsertExpense): Promise<Expense> {
    try {
      const id = this.generateId();
      const expense: Expense = {
        ...insertExpense,
        id,
        createdAt: new Date(),
        splitType: insertExpense.splitType || "equal",
      };

      await this.expenses.insertOne(expense);
      return expense;
    } catch (error) {
      console.error("Error creating expense:", error);
      throw error;
    }
  }

  async updateExpense(id: string, data: Partial<InsertExpense>): Promise<Expense | undefined> {
    try {
      const result = await this.expenses.findOneAndUpdate(
        { id },
        { $set: data },
        { returnDocument: "after" }
      );
      return (result as unknown as Expense) || undefined;
    } catch (error) {
      console.error("Error updating expense:", error);
      return undefined;
    }
  }

  async deleteExpense(id: string): Promise<boolean> {
    try {
      const result = await this.expenses.deleteOne({ id });
      return result.deletedCount > 0;
    } catch (error) {
      console.error("Error deleting expense:", error);
      return false;
    }
  }

  // Locations
  async getLocation(id: string): Promise<Location | undefined> {
    try {
      const location = await this.locations.findOne({ id });
      return (location as unknown as Location) || undefined;
    } catch (error) {
      console.error("Error getting location:", error);
      return undefined;
    }
  }

  async getLocationsByTrip(tripId: string): Promise<Location[]> {
    try {
      const locations = await this.locations
        .find({ tripId })
        .sort({ scheduledTime: 1 })
        .toArray();
      return locations as unknown as Location[];
    } catch (error) {
      console.error("Error getting locations by trip:", error);
      return [];
    }
  }

  async createLocation(insertLocation: InsertLocation): Promise<Location> {
    try {
      const id = this.generateId();
      const location: Location = {
        ...insertLocation,
        id,
        createdAt: new Date(),
        scheduledTime: insertLocation.scheduledTime || null,
        notes: insertLocation.notes || null,
      };

      await this.locations.insertOne(location);
      return location;
    } catch (error) {
      console.error("Error creating location:", error);
      throw error;
    }
  }

  async updateLocation(id: string, data: Partial<InsertLocation>): Promise<Location | undefined> {
    try {
      const result = await this.locations.findOneAndUpdate(
        { id },
        { $set: data },
        { returnDocument: "after" }
      );
      return (result as unknown as Location) || undefined;
    } catch (error) {
      console.error("Error updating location:", error);
      return undefined;
    }
  }

  async deleteLocation(id: string): Promise<boolean> {
    try {
      const result = await this.locations.deleteOne({ id });
      return result.deletedCount > 0;
    } catch (error) {
      console.error("Error deleting location:", error);
      return false;
    }
  }

  // AI Recommendations
  async getAIRecommendationsByTrip(tripId: string): Promise<AIRecommendation[]> {
    try {
      const recommendations = await this.aiRecommendations
        .find({ tripId })
        .sort({ createdAt: -1 })
        .toArray();
      return recommendations as unknown as AIRecommendation[];
    } catch (error) {
      console.error("Error getting AI recommendations:", error);
      return [];
    }
  }

  async createAIRecommendation(insertRecommendation: InsertAIRecommendation): Promise<AIRecommendation> {
    try {
      const id = this.generateId();
      const recommendation: AIRecommendation = {
        ...insertRecommendation,
        id,
        createdAt: new Date(),
      };

      await this.aiRecommendations.insertOne(recommendation);
      return recommendation;
    } catch (error) {
      console.error("Error creating AI recommendation:", error);
      throw error;
    }
  }

  // Chat Messages (AI Assistant)
  async getChatMessagesByUser(userId: string): Promise<ChatMessage[]> {
    try {
      const messages = await this.chatMessages
        .find({ userId })
        .sort({ createdAt: 1 })
        .toArray();
      return messages as unknown as ChatMessage[];
    } catch (error) {
      console.error("Error getting chat messages:", error);
      return [];
    }
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    try {
      const id = this.generateId();
      const message: ChatMessage = {
        ...insertMessage,
        id,
        createdAt: new Date(),
        tripId: insertMessage.tripId || null,
      };

      await this.chatMessages.insertOne(message);
      return message;
    } catch (error) {
      console.error("Error creating chat message:", error);
      throw error;
    }
  }
  
  // Group Chat Messages (Trip Members)
  async getGroupChatMessagesByTrip(tripId: string): Promise<GroupChatMessage[]> {
    try {
      const messages = await this.groupChatMessages
        .find({ tripId })
        .sort({ createdAt: 1 })
        .toArray();
      return messages as unknown as GroupChatMessage[];
    } catch (error) {
      console.error("Error getting group chat messages:", error);
      return [];
    }
  }
  
  async getGroupChatMessagesWithUserInfo(tripId: string): Promise<(GroupChatMessage & { user: { name: string, email: string } })[]> {
    try {
      const messages = await this.groupChatMessages
        .find({ tripId })
        .sort({ createdAt: 1 })
        .toArray();
        
      const result = [];
      
      for (const message of messages) {
        const user = await this.users.findOne({ id: message.userId });
        if (user) {
          result.push({
            ...message,
            user: {
              name: user.name,
              email: user.email
            }
          } as unknown as GroupChatMessage & { user: { name: string, email: string } });
        }
      }
      
      return result as unknown as (GroupChatMessage & { user: { name: string, email: string } })[];
    } catch (error) {
      console.error("Error getting group chat messages with user info:", error);
      return [];
    }
  }

  async createGroupChatMessage(insertMessage: InsertGroupChatMessage): Promise<GroupChatMessage> {
    try {
      const id = this.generateId();
      const message: GroupChatMessage = {
        ...insertMessage,
        id,
        createdAt: new Date(),
      };

      await this.groupChatMessages.insertOne(message);
      return message;
    } catch (error) {
      console.error("Error creating group chat message:", error);
      throw error;
    }
  }

  // Shareable Invitation Links
  async getShareableLink(id: string): Promise<ShareableLink | undefined> {
    try {
      const link = await this.shareableLinks.findOne({ id });
      return (link as unknown as ShareableLink) || undefined;
    } catch (error) {
      console.error("Error getting shareable link:", error);
      return undefined;
    }
  }

  async getShareableLinkByToken(token: string): Promise<ShareableLink | undefined> {
    try {
      const link = await this.shareableLinks.findOne({ token });
      return (link as unknown as ShareableLink) || undefined;
    } catch (error) {
      console.error("Error getting shareable link by token:", error);
      return undefined;
    }
  }

  async getShareableLinksByTrip(tripId: string): Promise<ShareableLink[]> {
    try {
      const links = await this.shareableLinks
        .find({ tripId })
        .sort({ createdAt: -1 })
        .toArray();
      return links as unknown as ShareableLink[];
    } catch (error) {
      console.error("Error getting shareable links by trip:", error);
      return [];
    }
  }

  async createShareableLink(insertLink: InsertShareableLink): Promise<ShareableLink> {
    try {
      const id = this.generateId();
      // Generate a random token
      const token = crypto.randomBytes(16).toString('hex');
      
      const link: ShareableLink = {
        ...insertLink,
        id,
        token,
        usedCount: 0,
        createdAt: new Date(),
        maxUses: insertLink.maxUses || null,
        expiresAt: insertLink.expiresAt || null,
      };

      await this.shareableLinks.insertOne(link);
      return link;
    } catch (error) {
      console.error("Error creating shareable link:", error);
      throw error;
    }
  }

  async incrementShareableLinkUsage(id: string): Promise<ShareableLink | undefined> {
    try {
      const result = await this.shareableLinks.findOneAndUpdate(
        { id },
        { $inc: { usedCount: 1 } },
        { returnDocument: 'after' }
      );
      
      return (result as unknown as ShareableLink) || undefined;
    } catch (error) {
      console.error("Error incrementing shareable link usage:", error);
      return undefined;
    }
  }

  async deleteShareableLink(id: string): Promise<boolean> {
    try {
      const result = await this.shareableLinks.deleteOne({ id });
      return result.deletedCount > 0;
    } catch (error) {
      console.error("Error deleting shareable link:", error);
      return false;
    }
  }

  // Participants (for budget splitting)
  async getParticipant(id: string): Promise<Participant | undefined> {
    try {
      const participant = await this.participants.findOne({ id });
      return (participant as unknown as Participant) || undefined;
    } catch (error) {
      console.error("Error getting participant:", error);
      return undefined;
    }
  }

  async getParticipantsByTrip(tripId: string): Promise<Participant[]> {
    try {
      const participants = await this.participants
        .find({ tripId })
        .sort({ createdAt: 1 })
        .toArray();
      return participants as unknown as Participant[];
    } catch (error) {
      console.error("Error getting participants by trip:", error);
      return [];
    }
  }

  async createParticipant(insertParticipant: InsertParticipant): Promise<Participant> {
    try {
      const id = this.generateId();
      const participant: Participant = {
        ...insertParticipant,
        id,
        createdAt: new Date(),
        totalSpent: "0", // Initialize totalSpent to 0
      } as unknown as Participant;

      await this.participants.insertOne(participant);
      return participant;
    } catch (error) {
      console.error("Error creating participant:", error);
      throw error;
    }
  }

  async updateParticipant(id: string, data: Partial<InsertParticipant>): Promise<Participant | undefined> {
    try {
      const result = await this.participants.findOneAndUpdate(
        { id },
        { $set: data },
        { returnDocument: "after" }
      );
      return (result as unknown as Participant) || undefined;
    } catch (error) {
      console.error("Error updating participant:", error);
      return undefined;
    }
  }

  async deleteParticipant(id: string): Promise<boolean> {
    try {
      const result = await this.participants.deleteOne({ id });
      return result.deletedCount > 0;
    } catch (error) {
      console.error("Error deleting participant:", error);
      return false;
    }
  }

  // Budget Splits
  async getBudgetSplit(id: string): Promise<BudgetSplit | undefined> {
    try {
      const split = await this.budgetSplits.findOne({ id });
      return (split as unknown as BudgetSplit) || undefined;
    } catch (error) {
      console.error("Error getting budget split:", error);
      return undefined;
    }
  }

  async getBudgetSplitsByTrip(tripId: string): Promise<BudgetSplit[]> {
    try {
      const splits = await this.budgetSplits
        .find({ tripId })
        .sort({ createdAt: 1 })
        .toArray();
      return splits as unknown as BudgetSplit[];
    } catch (error) {
      console.error("Error getting budget splits by trip:", error);
      return [];
    }
  }

  async createBudgetSplit(insertBudgetSplit: InsertBudgetSplit): Promise<BudgetSplit> {
    try {
      const id = this.generateId();
      const split: BudgetSplit = {
        ...insertBudgetSplit,
        id,
        createdAt: new Date(),
        percentage: insertBudgetSplit.percentage || "0",
      } as unknown as BudgetSplit;

      await this.budgetSplits.insertOne(split);
      return split;
    } catch (error) {
      console.error("Error creating budget split:", error);
      throw error;
    }
  }

  async updateBudgetSplit(id: string, data: Partial<InsertBudgetSplit>): Promise<BudgetSplit | undefined> {
    try {
      const result = await this.budgetSplits.findOneAndUpdate(
        { id },
        { $set: data },
        { returnDocument: "after" }
      );
      return (result as unknown as BudgetSplit) || undefined;
    } catch (error) {
      console.error("Error updating budget split:", error);
      return undefined;
    }
  }

  async deleteBudgetSplit(id: string): Promise<boolean> {
    try {
      const result = await this.budgetSplits.deleteOne({ id });
      return result.deletedCount > 0;
    } catch (error) {
      console.error("Error deleting budget split:", error);
      return false;
    }
  }

  // Agenda (AI-generated itinerary)
  async getAgenda(id: string): Promise<Agenda | undefined> {
    try {
      const agenda = await this.agendas.findOne({ id });
      return (agenda as unknown as Agenda) || undefined;
    } catch (error) {
      console.error("Error getting agenda:", error);
      return undefined;
    }
  }

  async getAgendaByTrip(tripId: string): Promise<Agenda[]> {
    try {
      const agendas = await this.agendas
        .find({ tripId })
        .sort({ createdAt: -1 })
        .toArray();
      return agendas as unknown as Agenda[];
    } catch (error) {
      console.error("Error getting agendas by trip:", error);
      return [];
    }
  }

  async createAgenda(insertAgenda: InsertAgenda): Promise<Agenda> {
    try {
      const id = this.generateId();
      const agenda: Agenda = {
        ...insertAgenda,
        id,
        createdAt: new Date(),
        order: insertAgenda.order ?? 0,
        recommendedTime: insertAgenda.recommendedTime ?? null,
        description: insertAgenda.description ?? null,
      } as unknown as Agenda;

      await this.agendas.insertOne(agenda);
      return agenda;
    } catch (error) {
      console.error("Error creating agenda:", error);
      throw error;
    }
  }

  async updateAgenda(id: string, data: Partial<InsertAgenda>): Promise<Agenda | undefined> {
    try {
      const result = await this.agendas.findOneAndUpdate(
        { id },
        { $set: data },
        { returnDocument: "after" }
      );
      return (result as unknown as Agenda) || undefined;
    } catch (error) {
      console.error("Error updating agenda:", error);
      return undefined;
    }
  }

  async deleteAgenda(id: string): Promise<boolean> {
    try {
      const result = await this.agendas.deleteOne({ id });
      return result.deletedCount > 0;
    } catch (error) {
      console.error("Error deleting agenda:", error);
      return false;
    }
  }

  // Helper method for quick login
  async getUserByPhoneAndName(phone: string, name: string): Promise<User | undefined> {
    try {
      const user = await this.users.findOne({ phone, name });
      return (user as unknown as User) || undefined;
    } catch (error) {
      console.error("Error getting user by phone and name:", error);
      return undefined;
    }
  }
}