// Test setup file
import { jest } from '@jest/globals';

// Mock environment variables
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://localhost:27017/travelmapper_test';

// Global test timeout
jest.setTimeout(30000);

// Mock console methods if needed
beforeAll(() => {
  // Setup test database or other global test configuration
});

afterAll(() => {
  // Cleanup after all tests
});