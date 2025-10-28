import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  hashPassword, 
  comparePassword, 
  verifyCredentials,
  authMiddleware, 
  generatePasswordResetToken,
  verifyPasswordResetToken,
  removePasswordResetToken,
  type AuthRequest 
} from "./auth";
import { loginSchema, insertUserSchema, insertTripSchema, insertExpenseSchema, insertLocationSchema, insertTripMemberSchema, insertChatMessageSchema, quickLoginSchema, insertParticipantSchema, insertBudgetSplitSchema, insertAgendaSchema } from "@shared/schema";
import { generateItineraryRecommendations, generateBudgetTips, generateActivitySuggestions, chatbotResponse } from "./openai";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { z } from "zod";

// Define schemas for password reset
const requestResetSchema = z.object({
  email: z.string().email()
});

const resetPasswordSchema = z.object({
  email: z.string().email(),
  token: z.string(),
  newPassword: z.string().min(6)
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication Routes
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ error: "Email already registered" });
      }

      const hashedPassword = await hashPassword(userData.password);
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      const { password, ...userWithoutPassword } = user;

      res.json({ user: userWithoutPassword, message: "Registration successful" });
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const credentials = loginSchema.parse(req.body);
      
      const userId = await verifyCredentials(credentials.email, credentials.password);
      if (!userId) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const { password, ...userWithoutPassword } = user;

      res.json({ user: userWithoutPassword, message: "Login successful" });
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Login failed" });
    }
  });

  // Quick Login with name and phone
  app.post("/api/auth/quick-login", async (req: Request, res: Response) => {
    try {
      const credentials = quickLoginSchema.parse(req.body);
      
      // Find or create user by name and phone
      let user = await storage.getUserByPhoneAndName(credentials.phone, credentials.name);
      
      if (!user) {
        // Create a new temporary user for quick login
        const tempPassword = await require("bcryptjs").hash(credentials.phone, 10);
        user = await storage.createUser({
          name: credentials.name,
          email: `${credentials.phone}@travelmapper.temp`,
          password: tempPassword,
          phone: credentials.phone,
        });
      }

      const { password, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, message: "Login successful" });
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Quick login failed" });
    }
  });
  
  // Password Reset Routes
  app.post("/api/auth/forgot-password", async (req: Request, res: Response) => {
    try {
      const { email } = requestResetSchema.parse(req.body);
      
      // Check if user exists
      const user = await storage.getUserByEmail(email);
      if (!user) {
        // For security reasons, don't reveal if email exists or not
        return res.json({ message: "If your email is registered, you will receive a password reset link" });
      }
      
      // Generate reset token
      const resetToken = generatePasswordResetToken(email);
      
      // In a real application, send an email with the reset link
      // For this example, we'll just return the token in the response
      console.log(`Password reset token for ${email}: ${resetToken}`);
      
      res.json({ 
        message: "If your email is registered, you will receive a password reset link",
        // In production, don't include the token in the response
        // This is just for demonstration purposes
        token: resetToken 
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to process request" });
    }
  });
  
  app.post("/api/auth/reset-password", async (req: Request, res: Response) => {
    try {
      const { email, token, newPassword } = resetPasswordSchema.parse(req.body);
      
      // Verify the token
      const isValid = verifyPasswordResetToken(token, email);
      if (!isValid) {
        return res.status(400).json({ error: "Invalid or expired token" });
      }
      
      // Get the user
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      // Update the password
      const hashedPassword = await hashPassword(newPassword);
      await storage.updateUser(user.id, { password: hashedPassword });
      
      // Remove the used token
      removePasswordResetToken(token);
      
      res.json({ message: "Password has been reset successfully" });
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Failed to reset password" });
    }
  });

  // Profile Routes
  app.get("/api/profile", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/profile", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const updates = req.body;
      delete updates.password; // Don't allow password updates via this route
      
      const user = await storage.updateUser(req.userId!, updates);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Trip Routes
  app.get("/api/trips", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const trips = await storage.getTripsByUser(req.userId!);
      res.json(trips);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/trips/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const trip = await storage.getTrip(req.params.id);
      if (!trip) {
        return res.status(404).json({ error: "Trip not found" });
      }

      // Verify user is a member
      const members = await storage.getTripMembers(trip.id);
      const isMember = members.some((m) => m.userId === req.userId);
      if (!isMember) {
        return res.status(403).json({ error: "Access denied" });
      }

      res.json(trip);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/trips", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const tripData = insertTripSchema.parse(req.body);
      const trip = await storage.createTrip({
        ...tripData,
        creatorId: req.userId!,
      });
      res.json(trip);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/trips/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const trip = await storage.getTrip(req.params.id);
      if (!trip) {
        return res.status(404).json({ error: "Trip not found" });
      }

      if (trip.creatorId !== req.userId) {
        return res.status(403).json({ error: "Only the creator can update the trip" });
      }

      const updated = await storage.updateTrip(req.params.id, req.body);
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Trip Members Routes
  app.get("/api/trips/:id/members", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const members = await storage.getTripMemberWithUser(req.params.id);
      res.json(members);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/trips/:id/members", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const { email, name, phone } = req.body;

      // Case 1: Add member by email (existing registered user)
      if (email) {
        const user = await storage.getUserByEmail(email);
        
        if (!user) {
          return res.status(404).json({ error: "User not found with that email" });
        }

        const existingMembers = await storage.getTripMembers(req.params.id);
        const alreadyMember = existingMembers.some((m) => m.userId === user.id);
        
        if (alreadyMember) {
          return res.status(400).json({ error: "User is already a member" });
        }

        const member = await storage.addTripMember({
          tripId: req.params.id,
          userId: user.id,
          role: "member",
        });

        return res.json({ ...member, type: "user_member" });
      }

      // Case 2: Add member by name only (guest participant for budget tracking)
      if (name) {
        const existingParticipants = await storage.getParticipantsByTrip(req.params.id);
        const alreadyExists = existingParticipants.some(
          (p) => p.name.toLowerCase() === name.toLowerCase()
        );
        
        if (alreadyExists) {
          return res.status(400).json({ error: "A participant with this name already exists" });
        }

        const participant = await storage.createParticipant({
          tripId: req.params.id,
          name,
          phone: phone || "",
          budgetShare: "0",
        });

        return res.json({ ...participant, type: "guest_participant" });
      }

      res.status(400).json({ error: "Either email or name is required" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Expense Routes
  app.get("/api/expenses/:tripId", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const expenses = await storage.getExpensesByTrip(req.params.tripId);
      res.json(expenses);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/expenses", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const expenseData = insertExpenseSchema.parse(req.body);
      const expense = await storage.createExpense(expenseData);
      
      // Note: To properly track participant spending, expenses need to be split among specific participants.
      // This would require either:
      // 1. Adding a splitAmong field to expenses table, or
      // 2. Creating a separate expense_splits junction table
      // For now, participant totalSpent is managed directly through the API.
      
      res.json(expense);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/expenses/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const updated = await storage.updateExpense(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Expense not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/expenses/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const deleted = await storage.deleteExpense(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Expense not found" });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Location Routes
  app.get("/api/locations/:tripId", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const locations = await storage.getLocationsByTrip(req.params.tripId);
      res.json(locations);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/locations", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const locationData = insertLocationSchema.parse(req.body);
      const location = await storage.createLocation(locationData);
      res.json(location);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/locations/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const updated = await storage.updateLocation(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Location not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/locations/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const deleted = await storage.deleteLocation(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Location not found" });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Participant Routes (for budget splitting)
  app.get("/api/participants/:tripId", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const participants = await storage.getParticipantsByTrip(req.params.tripId);
      res.json(participants);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/participants", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const participantData = insertParticipantSchema.parse(req.body);
      const participant = await storage.createParticipant(participantData);
      res.json(participant);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/participants/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const updated = await storage.updateParticipant(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Participant not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/participants/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const deleted = await storage.deleteParticipant(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Participant not found" });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Budget Split Routes
  app.get("/api/budget-splits/:tripId", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const splits = await storage.getBudgetSplitsByTrip(req.params.tripId);
      res.json(splits);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/budget-splits", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const splitData = insertBudgetSplitSchema.parse(req.body);
      const split = await storage.createBudgetSplit(splitData);
      res.json(split);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/budget-splits/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const updated = await storage.updateBudgetSplit(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Budget split not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/budget-splits/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const deleted = await storage.deleteBudgetSplit(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Budget split not found" });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Agenda Routes
  app.get("/api/agendas/:tripId", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const agendas = await storage.getAgendaByTrip(req.params.tripId);
      res.json(agendas);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/agendas", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const agendaData = insertAgendaSchema.parse(req.body);
      const agenda = await storage.createAgenda(agendaData);
      res.json(agenda);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/agendas/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const updated = await storage.updateAgenda(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Agenda not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/agendas/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const deleted = await storage.deleteAgenda(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Agenda not found" });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // AI Recommendations Routes
  app.get("/api/ai/recommendations/:tripId", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const recommendations = await storage.getAIRecommendationsByTrip(req.params.tripId);
      res.json(recommendations);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/ai/recommendations", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const { tripId, type, tripData } = req.body;

      let aiResponse: string | null = "";

      if (type === "itinerary") {
        aiResponse = await generateItineraryRecommendations(tripData);
      } else if (type === "budget") {
        aiResponse = await generateBudgetTips(tripData);
      } else if (type === "activities") {
        aiResponse = await generateActivitySuggestions(tripData);
      }

      if (aiResponse) {
        const recommendation = await storage.createAIRecommendation({
          tripId,
          type,
          recommendations: aiResponse,
        });
        res.json(recommendation);
      } else {
        res.status(400).json({ error: "Invalid recommendation type" });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to generate recommendations" });
    }
  });

  // Chatbot Routes (AI Assistant)
  app.get("/api/chat/messages", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const messages = await storage.getChatMessagesByUser(req.userId!);
      res.json(messages);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/chat/send", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const { content } = req.body;
      
      // Save user message
      const userMessage = await storage.createChatMessage({
        userId: req.userId!,
        role: "user",
        content,
        tripId: null,
      });

      // Get user info for context
      const user = await storage.getUser(req.userId!);
      
      // Generate AI response
      const aiResponseText = await chatbotResponse(content, {
        userName: user?.name,
      });

      // Save AI response
      const aiMessage = await storage.createChatMessage({
        userId: req.userId!,
        role: "assistant",
        content: aiResponseText || "I'm here to help with your travel planning!",
        tripId: null,
      });

      res.json({ userMessage, aiMessage });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to send message" });
    }
  });
  
  // Group Chat Routes (Trip Members)
  app.get("/api/trips/:tripId/chat", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const tripId = req.params.tripId;
      
      // Verify user is a member of the trip
      const members = await storage.getTripMembers(tripId);
      const isMember = members.some(m => m.userId === req.userId);
      
      if (!isMember) {
        return res.status(403).json({ error: "You are not a member of this trip" });
      }
      
      // Get messages with user info
      const messages = await storage.getGroupChatMessagesWithUserInfo(tripId);
      res.json(messages);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to get chat messages" });
    }
  });
  
  app.post("/api/trips/:tripId/chat", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const tripId = req.params.tripId;
      const { content } = req.body;
      
      if (!content || typeof content !== 'string' || content.trim() === '') {
        return res.status(400).json({ error: "Message content is required" });
      }
      
      // Verify user is a member of the trip
      const members = await storage.getTripMembers(tripId);
      const isMember = members.some(m => m.userId === req.userId);
      
      if (!isMember) {
        return res.status(403).json({ error: "You are not a member of this trip" });
      }
      
      // Create the message
      const message = await storage.createGroupChatMessage({
        tripId,
        userId: req.userId!,
        content: content.trim()
      });
      
      // Get user info
      const user = await storage.getUser(req.userId!);
      
      // Return message with user info
      res.json({
        ...message,
        user: {
          name: user?.name || "Unknown User",
          email: user?.email || ""
        }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to send message" });
    }
  });

  // Shareable Invitation Links Routes
  app.post("/api/trips/:tripId/invitation-links", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const tripId = req.params.tripId;
      
      // Verify the trip exists
      const trip = await storage.getTrip(tripId);
      if (!trip) {
        return res.status(404).json({ error: "Trip not found" });
      }
      
      // Verify user is the creator or has permission
      if (trip.creatorId !== req.userId) {
        return res.status(403).json({ error: "Only the trip creator can create invitation links" });
      }
      
      // Get optional parameters
      const { expiresAt, maxUses } = req.body;
      
      // Create the shareable link
      const link = await storage.createShareableLink({
        tripId,
        createdById: req.userId!,
        expiresAt: expiresAt ? new Date(expiresAt) : undefined,
        maxUses: maxUses ? parseInt(maxUses) : undefined
      });
      
      res.json(link);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to create invitation link" });
    }
  });
  
  app.get("/api/trips/:tripId/invitation-links", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const tripId = req.params.tripId;
      
      // Verify the trip exists
      const trip = await storage.getTrip(tripId);
      if (!trip) {
        return res.status(404).json({ error: "Trip not found" });
      }
      
      // Verify user is the creator or has permission
      if (trip.creatorId !== req.userId) {
        return res.status(403).json({ error: "Only the trip creator can view invitation links" });
      }
      
      // Get all links for this trip
      const links = await storage.getShareableLinksByTrip(tripId);
      res.json(links);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to get invitation links" });
    }
  });
  
  app.delete("/api/invitation-links/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const linkId = req.params.id;
      
      // Verify the link exists
      const link = await storage.getShareableLink(linkId);
      if (!link) {
        return res.status(404).json({ error: "Invitation link not found" });
      }
      
      // Verify the trip exists
      const trip = await storage.getTrip(link.tripId);
      if (!trip) {
        return res.status(404).json({ error: "Trip not found" });
      }
      
      // Verify user is the creator or has permission
      if (trip.creatorId !== req.userId) {
        return res.status(403).json({ error: "Only the trip creator can delete invitation links" });
      }
      
      // Delete the link
      const success = await storage.deleteShareableLink(linkId);
      if (success) {
        res.json({ success: true });
      } else {
        res.status(500).json({ error: "Failed to delete invitation link" });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to delete invitation link" });
    }
  });
  
  app.post("/api/join-trip/:token", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const token = req.params.token;
      
      // Find the link by token
      const link = await storage.getShareableLinkByToken(token);
      if (!link) {
        return res.status(404).json({ error: "Invalid invitation link" });
      }
      
      // Check if link is expired
      if (link.expiresAt && new Date(link.expiresAt) < new Date()) {
        return res.status(400).json({ error: "Invitation link has expired" });
      }
      
      // Check if max uses reached
      if (link.maxUses && (link.usedCount || 0) >= link.maxUses) {
        return res.status(400).json({ error: "Invitation link has reached maximum usage" });
      }
      
      // Check if user is already a member
      const members = await storage.getTripMembers(link.tripId);
      const alreadyMember = members.some(m => m.userId === req.userId);
      if (alreadyMember) {
        return res.status(400).json({ error: "You are already a member of this trip" });
      }
      
      // Add user to trip members
      const member = await storage.addTripMember({
        tripId: link.tripId,
        userId: req.userId!,
        role: "member"
      });
      
      // Increment link usage
      await storage.incrementShareableLinkUsage(link.id);
      
      // Get trip details
      const trip = await storage.getTrip(link.tripId);
      
      res.json({ 
        success: true, 
        message: "You have successfully joined the trip",
        trip,
        member
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to join trip" });
    }
  });

  // PDF Export Route
  app.post("/api/trips/:id/export-pdf", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const trip = await storage.getTrip(req.params.id);
      if (!trip) {
        return res.status(404).json({ error: "Trip not found" });
      }

      const expenses = await storage.getExpensesByTrip(req.params.id);
      const members = await storage.getTripMemberWithUser(req.params.id);

      const doc = new jsPDF();

      // Title
      doc.setFontSize(20);
      doc.text(`Trip Report: ${trip.name}`, 20, 20);

      // Trip Info
      doc.setFontSize(12);
      doc.text(`Destination: ${trip.destination}`, 20, 35);
      doc.text(`Budget: $${parseFloat(trip.budget).toFixed(2)}`, 20, 42);

      // Expenses Summary
      const totalExpenses = expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
      const perPerson = members.length > 0 ? totalExpenses / members.length : 0;

      doc.text(`Total Expenses: $${totalExpenses.toFixed(2)}`, 20, 56);
      doc.text(`Per Person: $${perPerson.toFixed(2)}`, 20, 63);

      // Expenses Table
      const expenseData = expenses.map((e) => [
        e.description,
        e.category,
        `$${parseFloat(e.amount).toFixed(2)}`,
        e.paymentMode,
        new Date(e.date).toLocaleDateString(),
      ]);

      autoTable(doc, {
        startY: 75,
        head: [["Description", "Category", "Amount", "Payment", "Date"]],
        body: expenseData,
      });

      // Member Splits
      const finalY = (doc as any).lastAutoTable.finalY || 75;
      doc.text("Member Splits:", 20, finalY + 15);

      const memberData = members.map((m) => [
        m.user.name,
        m.user.email,
        `$${perPerson.toFixed(2)}`,
      ]);

      autoTable(doc, {
        startY: finalY + 20,
        head: [["Name", "Email", "Share"]],
        body: memberData,
      });

      const pdfBase64 = doc.output("datauristring").split(",")[1];
      res.json({ pdfBase64 });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to generate PDF" });
    }
  });

  // PDF Export for Expense and Balance Report
  app.post("/api/trips/:id/export-expenses-pdf", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const trip = await storage.getTrip(req.params.id);
      if (!trip) {
        return res.status(404).json({ error: "Trip not found" });
      }

      const participants = await storage.getParticipantsByTrip(req.params.id);
      const expenses = await storage.getExpensesByTrip(req.params.id);

      const doc = new jsPDF();

      // Title
      doc.setFontSize(20);
      doc.text(`${trip.name} - Expense & Balance Report`, 20, 20);

      // Trip Info
      doc.setFontSize(12);
      doc.text(`Total Budget: $${parseFloat(trip.budget).toFixed(2)}`, 20, 35);
      doc.text(`Trip Period: ${new Date(trip.startDate).toLocaleDateString()} - ${new Date(trip.endDate).toLocaleDateString()}`, 20, 42);

      // Participants and Balances
      doc.setFontSize(14);
      doc.text("Participants & Balances:", 20, 56);

      const participantData = participants.map((p) => {
        const spent = parseFloat(p.totalSpent || "0");
        const balance = parseFloat(p.budgetShare) - spent;
        return [
          p.name,
          p.phone,
          `$${parseFloat(p.budgetShare).toFixed(2)}`,
          `$${spent.toFixed(2)}`,
          `$${balance.toFixed(2)}`,
        ];
      });

      autoTable(doc, {
        startY: 62,
        head: [["Name", "Phone", "Budget Share", "Spent", "Balance"]],
        body: participantData,
      });

      // Expenses Detail
      const finalY = (doc as any).lastAutoTable.finalY || 62;
      doc.setFontSize(14);
      doc.text("Expense Details:", 20, finalY + 15);

      const expenseData = expenses.map((e) => [
        new Date(e.date).toLocaleDateString(),
        e.description,
        e.category,
        e.paymentMode,
        `$${parseFloat(e.amount).toFixed(2)}`,
      ]);

      autoTable(doc, {
        startY: finalY + 20,
        head: [["Date", "Description", "Category", "Payment Mode", "Amount"]],
        body: expenseData,
      });

      const pdfBase64 = doc.output("datauristring").split(",")[1];
      res.json({ pdfBase64 });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to generate expenses PDF" });
    }
  });

  // PDF Export for Trip Plan and Agenda
  app.post("/api/trips/:id/export-itinerary-pdf", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const trip = await storage.getTrip(req.params.id);
      if (!trip) {
        return res.status(404).json({ error: "Trip not found" });
      }

      const locations = await storage.getLocationsByTrip(req.params.id);
      const agendas = await storage.getAgendaByTrip(req.params.id);

      const doc = new jsPDF();

      // Title
      doc.setFontSize(20);
      doc.text(`${trip.name} - Trip Itinerary`, 20, 20);

      // Trip Info
      doc.setFontSize(12);
      doc.text(`Destination: ${trip.destination}`, 20, 35);
      doc.text(`Budget: $${parseFloat(trip.budget).toFixed(2)}`, 20, 42);
      doc.text(`Period: ${new Date(trip.startDate).toLocaleDateString()} - ${new Date(trip.endDate).toLocaleDateString()}`, 20, 49);

      // Stops/Locations
      doc.setFontSize(14);
      doc.text("Planned Stops:", 20, 63);

      const locationData = locations.map((l, index) => [
        (index + 1).toString(),
        l.name,
        l.type,
        l.scheduledTime ? new Date(l.scheduledTime).toLocaleTimeString() : "TBD",
        l.notes || "-",
      ]);

      autoTable(doc, {
        startY: 69,
        head: [["#", "Location", "Type", "Time", "Notes"]],
        body: locationData,
      });

      // AI Generated Agenda
      if (agendas.length > 0) {
        const finalY = (doc as any).lastAutoTable.finalY || 69;
        doc.setFontSize(14);
        doc.text("Suggested Itinerary:", 20, finalY + 15);

        const agendaData = agendas.map((a) => [
          a.timeSlot,
          a.description || "Activity",
          a.recommendedTime ? new Date(a.recommendedTime).toLocaleTimeString() : "-",
        ]);

        autoTable(doc, {
          startY: finalY + 20,
          head: [["Time Slot", "Activity", "Recommended Time"]],
          body: agendaData,
        });
      }

      const pdfBase64 = doc.output("datauristring").split(",")[1];
      res.json({ pdfBase64 });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to generate itinerary PDF" });
    }
  });

  // Export Expenses and Budget Report PDF
  app.post("/api/trips/:id/export-expenses-pdf", authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
      const tripId = req.params.id;
      const trip = await storage.getTrip(tripId);
      if (!trip) {
        return res.status(404).json({ error: "Trip not found" });
      }

      const expenses = await storage.getExpensesByTrip(tripId);
      const participants = await storage.getParticipantsByTrip(tripId);

      // Create PDF
      const doc = new jsPDF();
      doc.setFontSize(20);
      doc.text(`${trip.name} - Expense Report`, 20, 20);

      doc.setFontSize(12);
      doc.text(`Trip Destination: ${trip.destination}`, 20, 30);
      doc.text(`Total Budget: $${parseFloat(String(trip.budget)).toFixed(2)}`, 20, 37);

      // Participants and Balance Section
      if (participants.length > 0) {
        doc.setFontSize(14);
        doc.text("Participant Balances:", 20, 50);

        const balanceData = participants.map(p => {
          const spent = parseFloat(String(p.totalSpent));
          const share = parseFloat(String(p.budgetShare));
          const balance = share - spent;
          return [
            p.name,
            p.phone,
            `$${share.toFixed(2)}`,
            `$${spent.toFixed(2)}`,
            `$${balance.toFixed(2)}`,
          ];
        });

        autoTable(doc, {
          startY: 55,
          head: [["Name", "Phone", "Budget Share", "Spent", "Balance"]],
          body: balanceData,
        });
      }

      // Expenses Section
      if (expenses.length > 0) {
        const finalY = (doc as any).lastAutoTable?.finalY || 100;
        doc.setFontSize(14);
        doc.text("Detailed Expenses:", 20, finalY + 15);

        const expenseData = expenses.map(e => [
          e.description,
          e.category,
          e.paymentMode,
          `$${parseFloat(String(e.amount)).toFixed(2)}`,
          new Date(e.date).toLocaleDateString(),
        ]);

        autoTable(doc, {
          startY: finalY + 20,
          head: [["Description", "Category", "Payment Mode", "Amount", "Date"]],
          body: expenseData,
        });
      }

      const pdfBase64 = doc.output("datauristring").split(",")[1];
      res.json({ pdfBase64 });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to generate expense report" });
    }
  });

  const httpServer = createServer(app as any);
  return httpServer;
}
