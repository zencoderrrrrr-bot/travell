---
description: Repository Information Overview
alwaysApply: true
---

# TravelMapper Information

## Summary
TravelMapper is a full-stack web application for travel planning and management. It allows users to create trips, track expenses, manage locations, and get AI-powered recommendations for itineraries, budgets, and activities. The application includes features like user authentication, collaborative trip planning, expense tracking, location mapping, shareable invitation links, and an AI chatbot assistant.

## Structure
- **client/**: React frontend application with TypeScript
- **server/**: Express.js backend API with TypeScript
- **shared/**: Shared TypeScript types and schemas used by both client and server
- **attached_assets/**: Static assets and documentation files

## Language & Runtime
**Language**: TypeScript/JavaScript
**Version**: TypeScript 5.6.3
**Build System**: Vite 5.4.20
**Package Manager**: npm

## Dependencies
**Main Dependencies**:
- **Frontend**: React 18.3.1, React Query, Radix UI components, Tailwind CSS, Leaflet (maps)
- **Backend**: Express 4.21.2, MongoDB 6.20.0, JWT authentication, OpenAI 6.7.0
- **Database**: MongoDB with optional PostgreSQL support via Drizzle ORM
- **Shared**: Zod for schema validation, Drizzle ORM for database operations

**Development Dependencies**:
- TypeScript 5.6.3, Vite 5.4.20, ESBuild, TSX, Tailwind CSS

## Build & Installation
```bash
# Install dependencies
npm install

# Development mode
npm run dev

# Production build
npm run build

# Start production server
npm start

# Type checking
npm run check
```

## Docker
No Docker configuration found in the repository.

## Testing
No dedicated testing framework or test files found in the repository.

## Main Components

### Backend (server/)
- **index.ts**: Main Express server entry point
- **routes.ts**: API route definitions for trips, expenses, locations, and AI features
- **auth.ts**: Authentication middleware and JWT handling
- **mongoStorage.ts**: MongoDB data storage implementation
- **openai.ts**: OpenAI integration for AI recommendations and chatbot

### Frontend (client/src/)
- **App.tsx**: Main React component with routing
- **components/**: UI components including ChatBot, Navbar, etc.
- **contexts/**: React contexts for auth, theme, etc.
- **pages/**: Page components for different routes
- **hooks/**: Custom React hooks

### Data Model
- Users with authentication
- Trips with start/end dates and budget
- Trip members for collaboration
- Expenses with categories and payment tracking
- Locations with coordinates for mapping
- AI recommendations for trip planning
- Chat messages for AI assistant interactions
- Shareable invitation links with optional expiration and usage limits

### API Endpoints
**Key Endpoints**:
- Authentication: `/api/auth/register`, `/api/auth/login`
- Trips: `/api/trips`, `/api/trips/:id`
- Trip Sharing: `/api/trips/:tripId/invitation-links`, `/api/join-trip/:token`
- Expenses: `/api/expenses/:tripId`
- Locations: `/api/locations/:tripId`
- AI Features: `/api/ai/recommendations`, `/api/chat/send`