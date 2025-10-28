import { describe, test, expect, jest, beforeEach } from '@jest/globals';
import { hashPassword, comparePassword, verifyCredentials, authMiddleware } from '../server/auth';
import type { Request, Response, NextFunction } from 'express';
import type { AuthRequest } from '../server/auth';

// Mock the storage module
jest.mock('../server/storage', () => ({
  storage: {
    getUserByEmail: jest.fn(),
    getUser: jest.fn(),
  },
}));

import { storage } from '../server/storage';
const mockStorage = storage as jest.Mocked<typeof storage>;

describe('Authentication System', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Password Hashing', () => {
    test('should hash password correctly', async () => {
      const password = 'testpassword123';
      const hashedPassword = await hashPassword(password);
      
      expect(hashedPassword).toBeDefined();
      expect(hashedPassword).not.toBe(password);
      expect(hashedPassword.length).toBeGreaterThan(0);
    });

    test('should compare password correctly with valid password', async () => {
      const password = 'testpassword123';
      const hashedPassword = await hashPassword(password);
      
      const isValid = await comparePassword(password, hashedPassword);
      expect(isValid).toBe(true);
    });

    test('should compare password correctly with invalid password', async () => {
      const password = 'testpassword123';
      const wrongPassword = 'wrongpassword';
      const hashedPassword = await hashPassword(password);
      
      const isValid = await comparePassword(wrongPassword, hashedPassword);
      expect(isValid).toBe(false);
    });
  });

  describe('Credential Verification', () => {
    test('should verify valid credentials', async () => {
      const email = 'test@example.com';
      const password = 'testpassword123';
      const hashedPassword = await hashPassword(password);
      const userId = 'user123';

      mockStorage.getUserByEmail.mockResolvedValue({
        id: userId,
        email,
        password: hashedPassword,
        name: 'Test User',
        phone: '',
        preferences: '',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await verifyCredentials(email, password);
      expect(result).toBe(userId);
      expect(mockStorage.getUserByEmail).toHaveBeenCalledWith(email);
    });

    test('should return null for invalid email', async () => {
      const email = 'nonexistent@example.com';
      const password = 'testpassword123';

      mockStorage.getUserByEmail.mockResolvedValue(null);

      const result = await verifyCredentials(email, password);
      expect(result).toBe(null);
      expect(mockStorage.getUserByEmail).toHaveBeenCalledWith(email);
    });

    test('should return null for invalid password', async () => {
      const email = 'test@example.com';
      const password = 'testpassword123';
      const wrongPassword = 'wrongpassword';
      const hashedPassword = await hashPassword(password);
      const userId = 'user123';

      mockStorage.getUserByEmail.mockResolvedValue({
        id: userId,
        email,
        password: hashedPassword,
        name: 'Test User',
        phone: '',
        preferences: '',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await verifyCredentials(email, wrongPassword);
      expect(result).toBe(null);
      expect(mockStorage.getUserByEmail).toHaveBeenCalledWith(email);
    });

    test('should handle database errors gracefully', async () => {
      const email = 'test@example.com';
      const password = 'testpassword123';

      mockStorage.getUserByEmail.mockRejectedValue(new Error('Database error'));

      const result = await verifyCredentials(email, password);
      expect(result).toBe(null);
    });
  });

  describe('Auth Middleware', () => {
    let mockRequest: Partial<AuthRequest>;
    let mockResponse: Partial<Response>;
    let mockNext: NextFunction;

    beforeEach(() => {
      mockRequest = {
        headers: {},
      };
      mockResponse = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
      };
      mockNext = jest.fn() as NextFunction;
    });

    test('should authenticate with valid Basic auth', async () => {
      const email = 'test@example.com';
      const password = 'testpassword123';
      const hashedPassword = await hashPassword(password);
      const userId = 'user123';
      
      // Create Basic auth header
      const credentials = Buffer.from(`${email}:${password}`).toString('base64');
      mockRequest.headers = {
        authorization: `Basic ${credentials}`,
      };

      mockStorage.getUserByEmail.mockResolvedValue({
        id: userId,
        email,
        password: hashedPassword,
        name: 'Test User',
        phone: '',
        preferences: '',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await authMiddleware(mockRequest as AuthRequest, mockResponse as Response, mockNext);

      expect(mockRequest.userId).toBe(userId);
      expect(mockNext).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
      expect(mockResponse.json).not.toHaveBeenCalled();
    });

    test('should reject request without authorization header', async () => {
      mockRequest.headers = {};

      await authMiddleware(mockRequest as AuthRequest, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: "Unauthorized - Basic auth required" });
      expect(mockNext).not.toHaveBeenCalled();
    });

    test('should reject request with invalid authorization format', async () => {
      mockRequest.headers = {
        authorization: 'Bearer token123', // Wrong format
      };

      await authMiddleware(mockRequest as AuthRequest, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: "Unauthorized - Basic auth required" });
      expect(mockNext).not.toHaveBeenCalled();
    });

    test('should reject request with malformed credentials', async () => {
      const invalidCredentials = Buffer.from('invalidemail').toString('base64');
      mockRequest.headers = {
        authorization: `Basic ${invalidCredentials}`,
      };

      await authMiddleware(mockRequest as AuthRequest, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: "Invalid credentials format" });
      expect(mockNext).not.toHaveBeenCalled();
    });

    test('should reject request with invalid credentials', async () => {
      const email = 'test@example.com';
      const password = 'wrongpassword';
      const credentials = Buffer.from(`${email}:${password}`).toString('base64');
      
      mockRequest.headers = {
        authorization: `Basic ${credentials}`,
      };

      mockStorage.getUserByEmail.mockResolvedValue(null);

      await authMiddleware(mockRequest as AuthRequest, mockResponse as Response, mockNext);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: "Invalid credentials" });
      expect(mockNext).not.toHaveBeenCalled();
    });
  });
});