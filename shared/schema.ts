import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, decimal, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  phone: text("phone"),
  preferences: text("preferences"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

// Quick login with name and phone
export const quickLoginSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(10),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type LoginCredentials = z.infer<typeof loginSchema>;
export type QuickLoginCredentials = z.infer<typeof quickLoginSchema>;

// Trips table
export const trips = pgTable("trips", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  creatorId: varchar("creator_id").notNull(),
  destination: text("destination").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  budget: decimal("budget", { precision: 10, scale: 2 }).notNull(),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTripSchema = createInsertSchema(trips).omit({
  id: true,
  createdAt: true,
}).extend({
  budget: z.union([z.string(), z.number()]).pipe(z.coerce.string()),
  startDate: z.union([z.string(), z.date()]).pipe(z.coerce.date()),
  endDate: z.union([z.string(), z.date()]).pipe(z.coerce.date()),
});

export type InsertTrip = z.infer<typeof insertTripSchema>;
export type Trip = typeof trips.$inferSelect;

// Participants table (for budget splitting)
export const participants = pgTable("participants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").notNull(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  budgetShare: decimal("budget_share", { precision: 10, scale: 2 }).notNull(),
  totalSpent: decimal("total_spent", { precision: 10, scale: 2 }).default("0").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertParticipantSchema = createInsertSchema(participants).omit({
  id: true,
  createdAt: true,
  totalSpent: true,
}).extend({
  budgetShare: z.union([z.string(), z.number()]).pipe(z.coerce.string()),
});

export type InsertParticipant = z.infer<typeof insertParticipantSchema>;
export type Participant = typeof participants.$inferSelect;

// Budget Splits table (for detailed split tracking)
export const budgetSplits = pgTable("budget_splits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").notNull(),
  participantId: varchar("participant_id").notNull(),
  allocation: decimal("allocation", { precision: 10, scale: 2 }).notNull(),
  percentage: decimal("percentage", { precision: 5, scale: 2 }).default("0").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertBudgetSplitSchema = createInsertSchema(budgetSplits).omit({
  id: true,
  createdAt: true,
}).extend({
  allocation: z.union([z.string(), z.number()]).pipe(z.coerce.string()),
  percentage: z.union([z.string(), z.number()]).pipe(z.coerce.string()).optional().default("0"),
});

export type InsertBudgetSplit = z.infer<typeof insertBudgetSplitSchema>;
export type BudgetSplit = typeof budgetSplits.$inferSelect;

// Trip Members table
export const tripMembers = pgTable("trip_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").notNull(),
  userId: varchar("user_id").notNull(),
  role: text("role").notNull().default("member"), // creator, member
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

export const insertTripMemberSchema = createInsertSchema(tripMembers).omit({
  id: true,
  joinedAt: true,
});

export type InsertTripMember = z.infer<typeof insertTripMemberSchema>;
export type TripMember = typeof tripMembers.$inferSelect;

// Expenses table
export const expenses = pgTable("expenses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").notNull(),
  paidByUserId: varchar("paid_by_user_id").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  category: text("category").notNull(), // food, transport, accommodation, activities, other
  paymentMode: text("payment_mode").notNull(), // cash, online
  description: text("description").notNull(),
  date: timestamp("date").notNull(),
  splitType: text("split_type").notNull().default("equal"), // equal, proportional
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertExpenseSchema = createInsertSchema(expenses).omit({
  id: true,
  createdAt: true,
}).extend({
  amount: z.union([z.string(), z.number()]).pipe(z.coerce.string()),
  date: z.union([z.string(), z.date()]).pipe(z.coerce.date()),
});

export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type Expense = typeof expenses.$inferSelect;

// Locations table
export const locations = pgTable("locations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").notNull(),
  name: text("name").notNull(),
  type: text("type").notNull(), // restaurant, attraction, accommodation, activity
  latitude: decimal("latitude", { precision: 10, scale: 7 }).notNull(),
  longitude: decimal("longitude", { precision: 10, scale: 7 }).notNull(),
  scheduledTime: timestamp("scheduled_time"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertLocationSchema = createInsertSchema(locations).omit({
  id: true,
  createdAt: true,
}).extend({
  latitude: z.union([z.string(), z.number()]).pipe(z.coerce.string()),
  longitude: z.union([z.string(), z.number()]).pipe(z.coerce.string()),
  scheduledTime: z.union([z.string(), z.date()]).pipe(z.coerce.date()).optional().nullable(),
});

export type InsertLocation = z.infer<typeof insertLocationSchema>;
export type Location = typeof locations.$inferSelect;

// Agenda table (for AI-generated itinerary)
export const agendas = pgTable("agendas", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").notNull(),
  locationId: varchar("location_id").notNull(),
  timeSlot: text("time_slot").notNull(), // morning, afternoon, evening
  recommendedTime: timestamp("recommended_time"),
  description: text("description"),
  order: integer("order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAgendaSchema = createInsertSchema(agendas).omit({
  id: true,
  createdAt: true,
}).extend({
  order: z.number().optional().default(0),
  recommendedTime: z.date().nullable().optional().default(null),
  description: z.string().nullable().optional().default(null),
});

export type InsertAgenda = z.infer<typeof insertAgendaSchema>;
export type Agenda = typeof agendas.$inferSelect;

// AI Recommendations table
export const aiRecommendations = pgTable("ai_recommendations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").notNull(),
  type: text("type").notNull(), // itinerary, budget, activities
  recommendations: text("recommendations").notNull(), // JSON string
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAIRecommendationSchema = createInsertSchema(aiRecommendations).omit({
  id: true,
  createdAt: true,
});

export type InsertAIRecommendation = z.infer<typeof insertAIRecommendationSchema>;
export type AIRecommendation = typeof aiRecommendations.$inferSelect;

// Chat Messages table (for AI assistant)
export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  tripId: varchar("trip_id"),
  role: text("role").notNull(), // user, assistant
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;

// Group Chat Messages table (for trip members)
export const groupChatMessages = pgTable("group_chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").notNull(),
  userId: varchar("user_id").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertGroupChatMessageSchema = createInsertSchema(groupChatMessages).omit({
  id: true,
  createdAt: true,
});

export type InsertGroupChatMessage = z.infer<typeof insertGroupChatMessageSchema>;
export type GroupChatMessage = typeof groupChatMessages.$inferSelect;

// Shareable Invitation Links table
export const shareableLinks = pgTable("shareable_links", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").notNull(),
  createdById: varchar("created_by_id").notNull(),
  token: varchar("token").notNull().unique(),
  expiresAt: timestamp("expires_at"),
  maxUses: integer("max_uses"),
  usedCount: integer("used_count").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertShareableLinkSchema = createInsertSchema(shareableLinks).omit({
  id: true,
  token: true,
  usedCount: true,
  createdAt: true,
});

export type InsertShareableLink = z.infer<typeof insertShareableLinkSchema>;
export type ShareableLink = typeof shareableLinks.$inferSelect;
