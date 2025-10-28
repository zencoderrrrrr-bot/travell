import bcrypt from "bcryptjs";
import type { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { storage } from "./storage";

export interface AuthRequest extends Request {
  userId?: string;
  headers: Request['headers'];
  body: any;
  params: any;
}

// Store reset tokens in database for better persistence
interface ResetToken {
  token: string;
  email: string;
  expires: Date;
}

// In-memory storage for password reset tokens - can be moved to database later
const resetTokens: ResetToken[] = [];

export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

// Basic authentication helper to verify user credentials
export async function verifyCredentials(email: string, password: string): Promise<string | null> {
  try {
    const user = await storage.getUserByEmail(email);
    if (!user) {
      return null;
    }

    const isValid = await comparePassword(password, user.password);
    if (!isValid) {
      return null;
    }

    return user.id;
  } catch (error) {
    console.error("Error verifying credentials:", error);
    return null;
  }
}

export function generatePasswordResetToken(email: string): string {
  // Generate a random token
  const resetToken = crypto.randomBytes(32).toString('hex');
  
  // Store the token with expiration (1 hour)
  const expires = new Date();
  expires.setHours(expires.getHours() + 1);
  
  // Remove any existing tokens for this email
  const existingIndex = resetTokens.findIndex(t => t.email === email);
  if (existingIndex !== -1) {
    resetTokens.splice(existingIndex, 1);
  }
  
  // Add the new token
  resetTokens.push({
    token: resetToken,
    email,
    expires
  });
  
  return resetToken;
}

export function verifyPasswordResetToken(token: string, email: string): boolean {
  // Clean expired tokens
  const now = new Date();
  const validTokens = resetTokens.filter(t => t.expires > now);
  
  // Find the token
  const tokenData = validTokens.find(t => t.token === token && t.email === email);
  
  // If token exists and is valid, return true
  return !!tokenData;
}

export function removePasswordResetToken(token: string): void {
  const index = resetTokens.findIndex(t => t.token === token);
  if (index !== -1) {
    resetTokens.splice(index, 1);
  }
}

export async function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith("Basic ")) {
    return res.status(401).json({ error: "Unauthorized - Basic auth required" });
  }

  // Decode Basic auth credentials
  const credentials = authHeader.substring(6);
  const decoded = Buffer.from(credentials, 'base64').toString('utf-8');
  const [email, password] = decoded.split(':');

  if (!email || !password) {
    return res.status(401).json({ error: "Invalid credentials format" });
  }

  // Verify credentials against database
  const userId = await verifyCredentials(email, password);
  if (!userId) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  req.userId = userId;
  next();
}
