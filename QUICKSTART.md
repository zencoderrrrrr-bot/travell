# TravelMapper - Quick Start Guide

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- MongoDB (local or Atlas connection string)
- OpenAI API key (for AI features)

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables (.env file)
MONGODB_URI=mongodb://localhost:27017
DB_NAME=travelmapper
OPENAI_API_KEY=your_openai_key
JWT_SECRET=your_jwt_secret
PORT=5000
```

### Development

```bash
# Start development server with hot reload
npm run dev

# In another terminal, check types
npm run check

# Build for production
npm run build

# Start production server
npm start
```

---

## 📱 Testing the Workflow

### 1. **Quick Login (Phone + Name)**
```bash
curl -X POST http://localhost:5000/api/auth/quick-login \
  -H "Content-Type: application/json" \
  -d '{"name": "Alice", "phone": "1234567890"}'
```

**Response:**
```json
{
  "user": {
    "id": "user-123",
    "name": "Alice",
    "phone": "1234567890",
    "email": "1234567890@travelmapper.temp"
  },
  "message": "Login successful"
}
```

### 2. **Create a Trip**
```bash
curl -X POST http://localhost:5000/api/trips \
  -H "Content-Type: application/json" \
  -d '{
    "name": "European Adventure",
    "destination": "Paris, France",
    "startDate": "2024-07-01T00:00:00Z",
    "endDate": "2024-07-15T00:00:00Z",
    "budget": 5000,
    "creatorId": "user-123",
    "description": "Summer vacation across Europe"
  }'
```

### 3. **Add Locations/Stops**
```bash
curl -X POST http://localhost:5000/api/locations/trip-456 \
  -H "Content-Type: application/json" \
  -d '{
    "tripId": "trip-456",
    "name": "Eiffel Tower",
    "type": "attraction",
    "latitude": 48.8584,
    "longitude": 2.2945,
    "scheduledTime": "2024-07-02T09:00:00Z",
    "notes": "Book tickets in advance"
  }'
```

### 4. **Add Participants**
```bash
curl -X POST http://localhost:5000/api/participants \
  -H "Content-Type: application/json" \
  -d '{
    "tripId": "trip-456",
    "name": "Alice",
    "phone": "1234567890",
    "budgetShare": 1666.67
  }'
```

### 5. **Log Expense**
```bash
curl -X POST http://localhost:5000/api/expenses/trip-456 \
  -H "Content-Type: application/json" \
  -d '{
    "tripId": "trip-456",
    "paidByUserId": "user-123",
    "amount": 150,
    "category": "food",
    "paymentMode": "online",
    "description": "Dinner at restaurant",
    "date": "2024-07-02T19:00:00Z",
    "splitType": "equal"
  }'
```

### 6. **Get Real-Time Balance**
```bash
curl -X GET http://localhost:5000/api/participants/trip-456 \
  -H "Content-Type: application/json"
```

**Response Shows:**
```json
{
  "id": "participant-789",
  "tripId": "trip-456",
  "name": "Alice",
  "budgetShare": 1666.67,
  "totalSpent": 150,
  "balance": 1516.67
}
```

### 7. **Generate AI Itinerary**
```bash
curl -X POST http://localhost:5000/api/ai/recommendations \
  -H "Content-Type: application/json" \
  -d '{
    "tripId": "trip-456",
    "type": "itinerary"
  }'
```

### 8. **Get Agendas**
```bash
curl -X GET http://localhost:5000/api/agendas/trip-456
```

### 9. **Create Shareable Link**
```bash
curl -X POST http://localhost:5000/api/trips/trip-456/invitation-links \
  -H "Content-Type: application/json" \
  -d '{
    "expiresAt": "2024-07-10T00:00:00Z",
    "maxUses": 5
  }'
```

**Response:**
```json
{
  "token": "abc123xyz",
  "url": "http://localhost:5000/join-trip/abc123xyz",
  "expiresAt": "2024-07-10T00:00:00Z",
  "maxUses": 5
}
```

### 10. **Join Trip via Link**
```bash
curl -X POST http://localhost:5000/api/join-trip/abc123xyz \
  -H "Content-Type: application/json" \
  -d '{"userId": "user-456"}'
```

---

## 🎯 User Interface Flow

### Home/Dashboard
1. User logs in with phone + name (quick login)
2. Dashboard shows all trips
3. User can create new trip or join existing trip

### Trip Details Page
1. View trip info (dates, budget, destination)
2. Interactive map with stops
3. Participants list with budget shares
4. Expense tracker
5. AI-generated agenda
6. Share trip button (generates invitation link)

### Trip Planning
1. **Map View**: Click to add stops/attractions
2. **AI Itinerary**: Generate recommended agenda
3. **Budget Setup**: Add participants and splits
4. **Expense Tracking**: Log spending in real-time
5. **Settlements**: View who owes whom

### PDF Export
1. Select export type:
   - Itinerary (locations, times, notes)
   - Expense Report (categories, totals, who paid)
   - Complete Report (everything + AI recommendations)
2. Download PDF to device

---

## 🔐 Authentication Headers

All protected endpoints require:
```
Authorization: Bearer {user_token}
```

*Note: Current implementation uses user ID from request. Add JWT tokens for production.*

---

## 📊 Database Setup

### MongoDB Atlas (Recommended)
1. Create cluster at mongodb.com
2. Get connection string
3. Add to `.env`: `MONGODB_URI=mongodb+srv://...`

### Local MongoDB
```bash
# Install MongoDB
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community

# Connection string
mongodb://localhost:27017
```

---

## 🧪 Testing TypeScript Types

```bash
# Check for type errors
npm run check

# Watch mode (continuous checking)
npm run check -- --watch
```

---

## 🚨 Troubleshooting

### "Cannot find module" errors
```bash
npm install
npm run build
```

### MongoDB connection fails
- Check connection string in `.env`
- Verify MongoDB is running
- Check credentials if using MongoDB Atlas

### OpenAI API errors
- Verify API key in `.env`
- Check account has credits
- Verify API endpoint is not rate-limited

### Port already in use
```bash
# Change port in .env
PORT=5001
```

---

## 📚 API Documentation

### Auth Endpoints
- `POST /api/auth/register` - Standard registration
- `POST /api/auth/login` - Email/password login
- `POST /api/auth/quick-login` - Phone-based login
- `POST /api/auth/request-reset` - Password reset request
- `POST /api/auth/verify-reset` - Verify reset token
- `POST /api/auth/reset-password` - Complete password reset

### Trip Endpoints
- `POST /api/trips` - Create trip
- `GET /api/trips` - List user's trips
- `GET /api/trips/:id` - Get trip details
- `PUT /api/trips/:id` - Update trip
- `DELETE /api/trips/:id` - Delete trip
- `GET /api/trips/:id/members` - Get trip members
- `POST /api/trips/:id/members` - Add member
- `DELETE /api/trips/:id/members/:userId` - Remove member

### Location Endpoints
- `POST /api/locations/:tripId` - Add location
- `GET /api/locations/:tripId` - Get all locations
- `PUT /api/locations/:id` - Update location
- `DELETE /api/locations/:id` - Delete location

### Expense Endpoints
- `POST /api/expenses/:tripId` - Log expense
- `GET /api/expenses/:tripId` - Get expenses
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

### Participant Endpoints
- `POST /api/participants` - Add participant
- `GET /api/participants/:tripId` - Get participants
- `PUT /api/participants/:id` - Update participant
- `DELETE /api/participants/:id` - Remove participant

### Budget Split Endpoints
- `POST /api/budget-splits` - Create split
- `GET /api/budget-splits/:tripId` - Get splits
- `PUT /api/budget-splits/:id` - Update split
- `DELETE /api/budget-splits/:id` - Delete split

### Agenda Endpoints
- `POST /api/agendas` - Create agenda item
- `GET /api/agendas/:tripId` - Get itinerary
- `PUT /api/agendas/:id` - Update agenda
- `DELETE /api/agendas/:id` - Delete agenda

### AI Endpoints
- `POST /api/ai/recommendations` - Generate recommendations
- `GET /api/ai/recommendations/:tripId` - Get recommendations
- `POST /api/chat/send` - Send message to AI
- `GET /api/chat/messages` - Get chat history

### Collaboration Endpoints
- `POST /api/trips/:tripId/invitation-links` - Create share link
- `GET /api/trips/:tripId/invitation-links` - List links
- `POST /api/join-trip/:token` - Join trip via link
- `DELETE /api/invitation-links/:id` - Revoke link

---

## 🎉 That's It!

Your TravelMapper application is ready to use. Start with quick login, create your first trip, add some stops, and generate an AI-powered itinerary!

For more information, see `WORKFLOW_IMPLEMENTATION.md`