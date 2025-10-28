# TravelMapper - Quick Reference Card

## 🚀 Quick Commands

```bash
# Setup
npm install
npm run check                 # Type check
npm run build                # Production build
npm run dev                  # Development server
npm start                    # Production server
```

## 📋 Key Files

| File | Purpose |
|------|---------|
| `shared/schema.ts` | Database schemas & types |
| `server/routes.ts` | API endpoints (800+ lines) |
| `server/mongoStorage.ts` | MongoDB implementation |
| `client/src/App.tsx` | Main React component |
| `.env` | Environment configuration |

## 🔗 Important Endpoints

### Auth
```
POST /api/auth/quick-login        # Phone + name login
POST /api/auth/register           # Email registration
POST /api/auth/login              # Email + password
```

### Trips
```
POST /api/trips                   # Create trip
GET /api/trips                    # List user's trips
GET /api/trips/:id                # Trip details
GET /api/trips/:id/members        # Trip members
DELETE /api/trips/:id             # Delete trip
```

### Locations
```
POST /api/locations/:tripId       # Add stop
GET /api/locations/:tripId        # List stops
DELETE /api/locations/:id         # Remove stop
```

### Expenses
```
POST /api/expenses/:tripId        # Log expense
GET /api/expenses/:tripId         # List expenses
DELETE /api/expenses/:id          # Delete expense
```

### Participants & Budget
```
POST /api/participants            # Add participant
GET /api/participants/:tripId     # List participants
POST /api/budget-splits           # Create split
GET /api/budget-splits/:tripId    # List splits
```

### AI & Chat
```
POST /api/ai/recommendations      # Generate itinerary
POST /api/chat/send               # Send AI message
GET /api/chat/messages            # Chat history
```

### Sharing
```
POST /api/trips/:id/invitation-links    # Create share link
POST /api/join-trip/:token              # Join via link
```

## 🗄️ Database Collections

| Collection | Stores | Key Fields |
|-----------|--------|-----------|
| users | User accounts | id, email, name, phone |
| trips | Trip records | id, name, budget, dates |
| locations | Stops/attractions | tripId, name, coords |
| expenses | Spending | tripId, amount, category |
| participants | Budget holders | tripId, name, share |
| budgetSplits | Budget allocation | tripId, percentage |
| agendas | Itinerary | tripId, order, time |
| chatMessages | AI messages | userId, content |
| shareableLinks | Trip invites | token, tripId |

## 🔐 Environment Variables

```bash
MONGODB_URI=mongodb://localhost:27017
DB_NAME=travelmapper
OPENAI_API_KEY=sk-...
JWT_SECRET=your_secret
PORT=5000
```

## 📊 Type Fixes Applied

| Problem | Solution |
|---------|----------|
| Optional fields undefined | Added `.extend()` with Zod defaults |
| createBudgetSplit type error | Used `\|\|` to ensure default values |
| createAgenda type error | Used `??` nullish coalescing |
| scheduledTime Date/String | Convert Date to ISO string |
| notes null value | Use `??` to convert to empty string |

## 🎯 User Workflow

```
1. LOGIN
   └─ Phone/Name (quick) or Email/Password

2. CREATE TRIP
   └─ Name, destination, dates, budget

3. ADD STOPS
   └─ Click map, add locations with times

4. ADD PARTICIPANTS
   └─ Names and phone numbers

5. GENERATE AI ITINERARY
   └─ AI creates agenda based on stops/times

6. LOG EXPENSES
   └─ Amount, category, who paid

7. TRACK BALANCES
   └─ Real-time: share - spent = balance

8. SHARE TRIP
   └─ Generate link, send to others

9. EXPORT PDF
   └─ Itinerary, expenses, balances
```

## 🧮 Balance Calculation

```
Real-time Balance Formula:
  Balance = budgetShare - totalSpent

Example:
  Share: $1000
  Spent: $450
  Balance: $550

Who Owes Whom (Settlement):
  1. Calculate net per person
  2. Match debtors with creditors
  3. Minimize transactions
```

## ⚡ Performance Tips

- Database queries use indexes on `tripId`, `userId`, `createdAt`
- AI generation takes 5-15 seconds
- Expense list updates in real-time
- Chat messages stream from OpenAI
- PDF export may take 1-2 seconds for large trips

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Build fails | `npm install && npm run build` |
| Type errors | `npm run check` to see specific errors |
| MongoDB connection fails | Check `.env` URI, verify MongoDB running |
| OpenAI errors | Check API key, verify account has credits |
| Port in use | Change `PORT` in `.env` |

## 📱 Testing Quick Login

```bash
curl -X POST http://localhost:5000/api/auth/quick-login \
  -H "Content-Type: application/json" \
  -d '{"name": "John", "phone": "1234567890"}'
```

Response:
```json
{
  "user": {
    "id": "...",
    "name": "John",
    "email": "1234567890@travelmapper.temp"
  },
  "message": "Login successful"
}
```

## 📚 Documentation Files

- `FIX_SUMMARY.md` - TypeScript errors fixed
- `WORKFLOW_IMPLEMENTATION.md` - Complete API workflow
- `ARCHITECTURE.md` - System design & data flow
- `QUICKSTART.md` - Getting started guide
- `QUICK_REFERENCE.md` - This file

## 🎉 Status

✅ **All TypeScript errors resolved**  
✅ **Build successful**  
✅ **Type checking passed**  
✅ **Ready for deployment**  

---

## 💡 Key Technologies

- **React 18.3.1** - Frontend framework
- **Express 4.21.2** - Backend framework
- **MongoDB 6.20.0** - Database
- **TypeScript 5.6.3** - Type safety
- **Vite 5.4.20** - Build tool
- **OpenAI API** - AI features
- **jsPDF** - PDF generation
- **Leaflet** - Interactive maps

## 🚀 Next Steps

1. Install: `npm install`
2. Configure: Create `.env` file
3. Develop: `npm run dev`
4. Build: `npm run build`
5. Deploy: `npm start`

---

**For detailed information, see the comprehensive documentation in `WORKFLOW_IMPLEMENTATION.md` and `ARCHITECTURE.md`**