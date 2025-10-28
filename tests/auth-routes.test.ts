import { describe, test, expect, jest, beforeEach, afterEach } from '@jest/globals';
import request from 'supertest';
import express from 'express';
import { registerRoutes } from '../server/routes';

// Mock dependencies
jest.mock('../server/storage', () => ({
  storage: {
    getUserByEmail: jest.fn(),
    getUser: jest.fn(),
    createUser: jest.fn(),
    updateUser: jest.fn(),
  },
}));

jest.mock('../server/openai', () => ({
  generateItineraryRecommendations: jest.fn(),
  generateBudgetTips: jest.fn(),
  generateActivitySuggestions: jest.fn(),
  chatbotResponse: jest.fn(),
}));

import { storage } from '../server/storage';
const mockStorage = storage as jest.Mocked<typeof storage>;

describe('Authentication Routes', () => {
  let app: express.Express;
  let server: any;

  beforeEach(async () => {
    jest.clearAllMocks();
    app = express();
    app.use(express.json());
    server = await registerRoutes(app);
  });

  afterEach((done) => {
    if (server) {
      server.close(done);
    } else {
      done();
    }
  });

  describe('POST /api/auth/register', () => {
    test('should register new user successfully', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        phone: '1234567890',
        preferences: 'Adventure travel',
      };

      const createdUser = {
        id: 'user123',
        ...userData,
        password: 'hashedpassword',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockStorage.getUserByEmail.mockResolvedValue(null); // No existing user
      mockStorage.createUser.mockResolvedValue(createdUser);

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('message', 'Registration successful');
      expect(response.body.user).not.toHaveProperty('password'); // Password should be excluded
      expect(response.body.user.email).toBe(userData.email);
      expect(response.body.user.name).toBe(userData.name);
    });

    test('should reject registration with existing email', async () => {
      const userData = {
        name: 'John Doe',
        email: 'existing@example.com',
        password: 'password123',
        phone: '1234567890',
        preferences: 'Adventure travel',
      };

      const existingUser = {
        id: 'existing123',
        ...userData,
        password: 'hashedpassword',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockStorage.getUserByEmail.mockResolvedValue(existingUser);

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error', 'Email already registered');
    });

    test('should reject registration with invalid data', async () => {
      const invalidUserData = {
        name: '',  // Invalid: empty name
        email: 'invalid-email',  // Invalid email format
        password: '123',  // Too short
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(invalidUserData);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/auth/login', () => {
    test('should login with valid credentials', async () => {
      const loginData = {
        email: 'john@example.com',
        password: 'password123',
      };

      const user = {
        id: 'user123',
        name: 'John Doe',
        email: loginData.email,
        password: '$2a$10$hashedpassword', // Mock bcrypt hash
        phone: '1234567890',
        preferences: 'Adventure travel',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockStorage.getUserByEmail.mockResolvedValue(user);
      mockStorage.getUser.mockResolvedValue(user);

      // Mock bcrypt comparison - we need to mock the actual hashing for this test to work
      const bcrypt = await import('bcryptjs');
      const hashedPassword = await bcrypt.hash('password123', 10);
      mockStorage.getUserByEmail.mockResolvedValue({
        ...user,
        password: hashedPassword,
      });

      const response = await request(app)
        .post('/api/auth/login')
        .send(loginData);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('message', 'Login successful');
      expect(response.body.user).not.toHaveProperty('password');
      expect(response.body.user.email).toBe(loginData.email);
    });

    test('should reject login with invalid email', async () => {
      const loginData = {
        email: 'nonexistent@example.com',
        password: 'password123',
      };

      mockStorage.getUserByEmail.mockResolvedValue(null);

      const response = await request(app)
        .post('/api/auth/login')
        .send(loginData);

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error', 'Invalid credentials');
    });

    test('should reject login with wrong password', async () => {
      const loginData = {
        email: 'john@example.com',
        password: 'wrongpassword',
      };

      const user = {
        id: 'user123',
        name: 'John Doe',
        email: loginData.email,
        password: '$2a$10$correcthashedpassword',
        phone: '1234567890',
        preferences: 'Adventure travel',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockStorage.getUserByEmail.mockResolvedValue(user);

      const response = await request(app)
        .post('/api/auth/login')
        .send(loginData);

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error', 'Invalid credentials');
    });

    test('should reject login with invalid data format', async () => {
      const invalidLoginData = {
        email: 'invalid-email',  // Invalid email format
        password: '',  // Empty password
      };

      const response = await request(app)
        .post('/api/auth/login')
        .send(invalidLoginData);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/profile', () => {
    test('should get profile with valid Basic auth', async () => {
      const email = 'john@example.com';
      const password = 'password123';
      const hashedPassword = await import('bcryptjs').then(bcrypt => 
        bcrypt.hash(password, 10)
      );
      
      const user = {
        id: 'user123',
        name: 'John Doe',
        email,
        password: hashedPassword,
        phone: '1234567890',
        preferences: 'Adventure travel',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const credentials = Buffer.from(`${email}:${password}`).toString('base64');
      
      mockStorage.getUserByEmail.mockResolvedValue(user);
      mockStorage.getUser.mockResolvedValue(user);

      const response = await request(app)
        .get('/api/profile')
        .set('Authorization', `Basic ${credentials}`);

      expect(response.status).toBe(200);
      expect(response.body).not.toHaveProperty('password');
      expect(response.body.email).toBe(email);
    });

    test('should reject profile request without auth', async () => {
      const response = await request(app)
        .get('/api/profile');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error', 'Unauthorized - Basic auth required');
    });

    test('should reject profile request with invalid credentials', async () => {
      const email = 'john@example.com';
      const password = 'wrongpassword';
      const credentials = Buffer.from(`${email}:${password}`).toString('base64');
      
      mockStorage.getUserByEmail.mockResolvedValue(null);

      const response = await request(app)
        .get('/api/profile')
        .set('Authorization', `Basic ${credentials}`);

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error', 'Invalid credentials');
    });
  });
});