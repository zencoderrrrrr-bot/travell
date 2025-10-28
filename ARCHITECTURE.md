# TravelMapper - System Architecture

## 🏗️ Overview

TravelMapper is a full-stack, AI-powered travel planning application with real-time expense tracking and collaborative features.

```
┌─────────────────────────────────────────────────────────────┐
│                        User Browser                           │
├─────────────────────────────────────────────────────────────┤
│  React Frontend (TypeScript)                                  │
│  ├─ Login/Quick Login                                        │
│  ├─ Trip Dashboard                                           │
│  ├─ Interactive Map (Leaflet)                               │
│  ├─ Expense Tracker                                          │
│  ├─ Budget Manager                                           │
│  ├─ AI Chat Interface                                        │
│  └─ PDF Export                                               │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP/HTTPS
                         │
┌────────────────────────▼────────────────────────────────────┐
│                    Express.js API Server                      │
├─────────────────────────────────────────────────────────────┤
│  ├─ /api/auth/*              (Authentication)               │
│  ├─ /api/trips/*             (Trip Management)              │
│  ├─ /api/locations/*         (Stops/Attractions)            │
│  ├─ /api/expenses/*          (Expense Tracking)             │
│  ├─ /api/participants/*      (Budget Splitting)             │
│  ├─ /api/agendas/*           (AI Itineraries)               │
│  ├─ /api/chat/*              (AI Chatbot)                   │
│  ├─ /api/ai/recommendations  (AI Analysis)                  │
│  └─ /api/export/*            (PDF Generation)               │
└────────────────────────┬────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
        ▼                ▼                ▼
   ┌────────────┐  ┌──────────┐  ┌──────────────┐
   │  MongoDB   │  │ OpenAI   │  │  jsPDF       │
   │  Database  │  │  API     │  │  Library     │
   └────────────┘  └──────────┘  └──────────────┘
```

---

## 📁 Project Structure

```
TravelMapper/
├── client/                          # Frontend (React + TypeScript)
│   ├── public/                      # Static assets
│   ├── src/
│   │   ├── components/              # React components
│   │   │   ├── ChatBot.tsx          # AI assistant chat
│   │   │   ├── StopsManager.tsx     # Map & location management
│   │   │   ├── ExpenseTracker.tsx   # Expense logging
│   │   │   ├── BudgetManager.tsx    # Budget splitting
│   │   │   └── ...
│   │   ├── pages/                   # Page components
│   │   │   ├── LoginPage.tsx        # Authentication
│   │   │   ├── DashboardPage.tsx    # Trip list
│   │   │   ├── TripPage.tsx         # Trip details
│   │   │   └── ...
│   │   ├── hooks/                   # Custom React hooks
│   │   ├── contexts/                # React contexts (auth, theme)
│   │   ├── lib/                     # Utility functions
│   │   ├── App.tsx                  # Main app component
│   │   ├── main.tsx                 # Entry point
│   │   └── index.css                # Global styles
│   ├── index.html                   # HTML template
│   └── vite.config.ts               # Vite configuration
│
├── server/                          # Backend (Express + TypeScript)
│   ├── index.ts                     # Server entry point
│   ├── routes.ts                    # API endpoint definitions
│   ├── auth.ts                      # Authentication logic
│   ├── mongoStorage.ts              # MongoDB implementation
│   ├── storage.ts                   # In-memory storage (for testing)
│   ├── openai.ts                    # OpenAI integration
│   └── vite.ts                      # Vite dev server config
│
├── shared/                          # Shared code
│   └── schema.ts                    # Database schemas & types
│
├── tests/                           # Test files
│   ├── auth.test.ts
│   ├── auth-routes.test.ts
│   └── setup.ts
│
├── dist/                            # Build output
│   ├── public/                      # Frontend build
│   └── index.js                     # Server build
│
├── package.json                     # Dependencies & scripts
├── tsconfig.json                    # TypeScript config
├── vite.config.ts                   # Vite config
├── tailwind.config.ts               # Tailwind CSS config
└── .env                             # Environment variables
```

---

## 🔄 Data Flow Architecture

### Authentication Flow
```
User Input (Phone/Name or Email/Password)
         ↓
  Validation (Zod Schema)
         ↓
  Hash/Verify Password
         ↓
  Check in MongoDB
         ↓
  Create/Update User
         ↓
  Return User Object (without password)
```

### Trip Creation Flow
```
User Creates Trip (React Form)
         ↓
  Validates with insertTripSchema
         ↓
  Sends POST /api/trips
         ↓
  Server:
    ├─ Generate unique trip ID
    ├─ Create trip record
    ├─ Auto-add creator as trip member
    └─ Return trip object
         ↓
  Frontend updates dashboard
```

### Expense Tracking Flow
```
User Logs Expense (form)
         ↓
  Validates with insertExpenseSchema
         ↓
  Sends POST /api/expenses/:tripId
         ↓
  Server:
    ├─ Create expense record
    ├─ Store category & payment method
    └─ Return expense object
         ↓
  Frontend:
    ├─ Update expense list
    ├─ Fetch all participants
    ├─ Calculate real-time balances
    │  └─ Balance = budgetShare - totalSpent
    └─ Update UI with new balances
```

### AI Itinerary Generation
```
User Requests AI Itinerary
         ↓
  Sends POST /api/ai/recommendations
         ↓
  Server:
    ├─ Fetch trip details (dates, budget, location)
    ├─ Fetch all locations/stops
    ├─ Call OpenAI API with context
    ├─ Parse response into agenda items
    ├─ Store in agendas collection
    └─ Return recommendations
         ↓
  Frontend displays itinerary
```

### Trip Sharing Flow
```
User Clicks "Share Trip"
         ↓
  Sends POST /api/trips/:id/invitation-links
         ↓
  Server:
    ├─ Generate unique token
    ├─ Store link with metadata
    │  ├─ Trip ID
    │  ├─ Expiration date (optional)
    │  ├─ Max uses (optional)
    │  └─ Used count (init = 0)
    └─ Return shareable URL
         ↓
  User shares URL: http://app.com/join-trip/TOKEN
         ↓
  Other User Clicks Link
         ↓
  Server:
    ├─ Validate token exists
    ├─ Check expiration date
    ├─ Check usage count vs max
    ├─ Add user to trip as "member"
    ├─ Increment used count
    ├─ Auto-expire if maxUses reached
    └─ Redirect to trip
```

---

## 🗄️ Database Schema

### Core Collections

#### Users
```javascript
{
  _id: ObjectId,
  id: string,                    // Unique identifier
  name: string,                  // User's name
  email: string,                 // Unique email
  password: string,              // Hashed password
  phone: string,                 // Optional phone
  preferences: {                 // Optional preferences
    theme: 'light' | 'dark',
    currency: string,
    notifications: boolean
  },
  createdAt: Date
}
```

#### Trips
```javascript
{
  id: string,
  name: string,                  // Trip name
  destination: string,           // Main destination
  creatorId: string,             // Creator's user ID
  startDate: Date,
  endDate: Date,
  budget: Decimal,               // Total trip budget
  description: string,           // Optional description
  imageUrl: string,              // Optional image
  createdAt: Date
}
```

#### Locations (Stops/Attractions)
```javascript
{
  id: string,
  tripId: string,
  name: string,
  type: 'restaurant' | 'attraction' | 'accommodation' | 'activity',
  latitude: Decimal,             // For mapping
  longitude: Decimal,            // For mapping
  scheduledTime: Date,           // Optional time slot
  notes: string,                 // Optional notes
  createdAt: Date
}
```

#### Expenses
```javascript
{
  id: string,
  tripId: string,
  paidByUserId: string,          // Who paid
  amount: Decimal,               // Amount spent
  category: string,              // food, transport, accommodation, etc.
  paymentMode: 'cash' | 'online',
  description: string,           // What was purchased
  date: Date,                    // When expense occurred
  splitType: 'equal' | 'proportional',
  createdAt: Date
}
```

#### Participants (Budget Holders)
```javascript
{
  id: string,
  tripId: string,
  name: string,
  phone: string,
  budgetShare: Decimal,          // Individual budget
  totalSpent: Decimal,           // Amount spent so far
  createdAt: Date
}
```

#### BudgetSplits
```javascript
{
  id: string,
  tripId: string,
  participantId: string,
  allocation: Decimal,           // Allocated amount
  percentage: Decimal,           // Percentage of total
  createdAt: Date
}
```

#### Agendas (AI-Generated)
```javascript
{
  id: string,
  tripId: string,
  locationId: string,            // Links to location
  timeSlot: 'morning' | 'afternoon' | 'evening',
  recommendedTime: Date,         // AI suggested time
  description: string,           // What to do
  order: integer,                // Sequence in itinerary
  createdAt: Date
}
```

#### ChatMessages (AI Assistant)
```javascript
{
  id: string,
  userId: string,
  tripId: string,                // Optional, null for general chat
  role: 'user' | 'assistant',
  content: string,
  createdAt: Date
}
```

#### ShareableLinks (Trip Invitations)
```javascript
{
  id: string,
  tripId: string,
  createdById: string,           // Who created the link
  token: string,                 // Unique shareable token
  expiresAt: Date,               // Optional expiration
  maxUses: integer,              // Optional usage limit
  usedCount: integer,            // Current usage count
  createdAt: Date
}
```

---

## 🔐 Authentication Architecture

### Quick Login (Phone + Name)
```typescript
// User provides: name, phone
// Process:
//   1. Search users by phone + name
//   2. If found: return user
//   3. If not found: create temporary user
//      - Email: {phone}@travelmapper.temp
//      - Password: bcrypt({phone})
//      - Return new user

// Advantage: Zero friction entry
// Use case: Quick trip creation without full registration
```

### Standard Login (Email + Password)
```typescript
// User provides: email, password
// Process:
//   1. Find user by email
//   2. Compare provided password with stored hash
//   3. Return user if match
//   4. Reject if mismatch

// Advantage: Standard security
// Use case: Full registration with account management
```

### JWT Integration (Future Enhancement)
```typescript
// Current: User ID passed in requests
// Recommended for production:
//   1. Create JWT token on login
//   2. Client stores token in localStorage
//   3. Client sends token in Authorization header
//   4. Server verifies token on protected endpoints
//   5. Token expires after set duration
```

---

## 🤖 AI Integration

### OpenAI API Calls

#### 1. Itinerary Generation
```typescript
// Input: Trip details, locations, dates
// Prompt: "Based on these locations and trip dates, create an itinerary"
// Output: Structured agenda with times and descriptions
// Storage: Save to agendas collection
```

#### 2. Budget Tips
```typescript
// Input: Trip budget, expenses so far, participants
// Prompt: "Provide budget optimization tips for this trip"
// Output: AI recommendations for cost savings
```

#### 3. Activity Suggestions
```typescript
// Input: Destination, trip type, budget
// Prompt: "Suggest activities for this destination"
// Output: Curated activity list with descriptions
```

#### 4. Chatbot Responses
```typescript
// Input: User message + chat history + trip context
// Prompt: "You are a helpful travel assistant. Answer: {user message}"
// Output: Assistant response
// Storage: Store both user message and response
```

---

## 📊 Real-Time Calculations

### Balance Calculation
```typescript
For each participant:
  Balance = budgetShare - totalSpent
  
Example:
  Alice's Share: $1000
  Alice's Expenses: $450 (hotel $300, food $150)
  Alice's Balance: $1000 - $450 = $550

Frontend updates on:
  - New expense added
  - Expense updated
  - Expense deleted
```

### Settlement Calculation
```typescript
// After trip ends, calculate settlements
// Who owes whom, and how much

Algorithm:
  1. Calculate net balance per person
  2. Group into debtors and creditors
  3. Match debtors with creditors
  4. Minimize number of transactions

Example:
  Alice:   +$100 (overpaid)
  Bob:     -$50  (underpaid)
  Carol:   -$50  (underpaid)
  
  Settlement:
    Bob pays Alice $50
    Carol pays Alice $50
```

---

## 🔄 Request/Response Cycle

### Typical Flow
```
1. Client (React)
   └─ Form submission with data
      └─ Validate with Zod schema
         └─ HTTP POST to API

2. Server (Express)
   └─ Receive request
      └─ Validate with Zod schema
         └─ Check authentication
            └─ Process request
               └─ Interact with MongoDB
                  └─ Generate response

3. Client (React)
   └─ Receive JSON response
      └─ Update state
         └─ Re-render components
            └─ User sees changes
```

### Error Handling
```
Try/Catch blocks at:
  ├─ Component level (React forms)
  ├─ Route handler level (Express)
  ├─ Database operation level (MongoDB)
  └─ Third-party API level (OpenAI)

Error Response Format:
  {
    error: string,           // Error message
    statusCode: number,      // HTTP status
    timestamp: Date,         // When error occurred
  }
```

---

## 🚀 Performance Considerations

### Frontend Optimization
- React Query for data caching
- Lazy loading of components
- Code splitting with Vite
- Image optimization
- CSS minification with Tailwind

### Backend Optimization
- Database indexing on frequently queried fields
  - tripId, userId, createdAt
- Pagination for large datasets
- Connection pooling for MongoDB
- Request validation before DB queries

### API Response Times
```
Typical Latencies:
  - Quick Login: < 100ms
  - Trip Create: < 200ms
  - Expense Log: < 150ms
  - List Expenses: < 500ms
  - AI Generation: 5-15 seconds (depends on OpenAI)
```

---

## 🔧 Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Frontend Runtime** | Node.js | 18+ |
| **Frontend Framework** | React | 18.3.1 |
| **Frontend Language** | TypeScript | 5.6.3 |
| **Frontend Build** | Vite | 5.4.20 |
| **Frontend UI** | Radix UI | Latest |
| **Frontend Styling** | Tailwind CSS | Latest |
| **Frontend Maps** | Leaflet | Latest |
| **Backend Runtime** | Node.js | 18+ |
| **Backend Framework** | Express | 4.21.2 |
| **Backend Language** | TypeScript | 5.6.3 |
| **Database** | MongoDB | 6.20.0 |
| **ORM** | Drizzle | Latest |
| **Validation** | Zod | Latest |
| **Authentication** | JWT (recommended) | - |
| **Password Hashing** | bcryptjs | Latest |
| **AI Integration** | OpenAI API | gpt-3.5-turbo |
| **PDF Generation** | jsPDF + autoTable | Latest |
| **HTTP Client** | Fetch API | Native |
| **State Management** | React Query | Latest |
| **Form Management** | React Hook Form | Latest |

---

## 📈 Scalability

### Current Architecture
- Single Express server
- MongoDB for persistence
- In-memory cache (optional)

### Scaling Path
```
Phase 1: Optimize Current
  └─ Add database indexes
  └─ Implement caching
  └─ Optimize queries

Phase 2: Horizontal Scaling
  └─ Load balancer (nginx)
  └─ Multiple server instances
  └─ Redis for session management

Phase 3: Microservices
  └─ Separate auth service
  └─ Separate AI service
  └─ Separate reporting service
  └─ Message queue (RabbitMQ/Kafka)
```

---

## ✅ Health Check Endpoints

```bash
# Server status
GET /health

# Database connectivity
GET /health/db

# OpenAI API connectivity
GET /health/ai
```

---

## 📝 Logging & Monitoring

### Client-side
- Console logs in development
- Error tracking (optional: Sentry)
- Performance metrics (Web Vitals)

### Server-side
- Console.error for failures
- Request logging middleware
- Database operation logging
- AI API call logging

---

This architecture provides:
- ✅ Type safety with TypeScript
- ✅ Real-time data synchronization
- ✅ AI-powered features
- ✅ Scalable foundation
- ✅ Security best practices
- ✅ User-friendly interface