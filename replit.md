# TripSplit - AI-Powered Tourist Management Application

## Overview
TripSplit is a comprehensive web application for collaborative trip planning, expense management, and AI-powered travel recommendations. Built with React, Express, and OpenAI GPT-5, it enables tourists to plan trips together, split expenses fairly, and receive personalized travel suggestions.

## Current State
✅ **MVP Complete** - All core features implemented and functional

## Recent Changes (October 27, 2025)
- Implemented complete full-stack application from scratch
- Added authentication system with JWT tokens
- Built interactive dashboard with trip management
- Integrated OpenStreetMap with Leaflet for location planning
- Implemented AI-powered recommendations using OpenAI GPT-5
- Created chatbot assistant for travel queries
- Added PDF export functionality for expense reports
- Configured dark/light theme support
- Implemented responsive mobile-first design

## Tech Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter
- **State Management**: TanStack Query v5
- **UI Components**: Shadcn UI (Radix UI primitives)
- **Styling**: Tailwind CSS with custom design tokens
- **Forms**: React Hook Form with Zod validation
- **Maps**: React-Leaflet with OpenStreetMap
- **Icons**: Lucide React
- **Typography**: Inter (UI) + Playfair Display (headings)

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Authentication**: JWT with bcrypt
- **Database**: In-memory storage (MemStorage)
- **AI Integration**: OpenAI GPT-5 API
- **PDF Generation**: jsPDF with autoTable
- **Validation**: Zod schemas

## Project Architecture

### Data Models
- **Users**: Authentication and profile management
- **Trips**: Travel plans with destinations, dates, and budgets
- **Trip Members**: User-trip relationships with roles (creator/member)
- **Expenses**: Categorized spending with auto-split calculations
- **Locations**: Itinerary points with GPS coordinates
- **AI Recommendations**: Generated itineraries, budget tips, activities
- **Chat Messages**: Conversation history with AI assistant

### API Endpoints

#### Authentication
- `POST /api/auth/register` - Create new user account
- `POST /api/auth/login` - Authenticate user
- `GET /api/profile` - Get current user profile
- `PATCH /api/profile` - Update user profile

#### Trips
- `GET /api/trips` - List user's trips
- `GET /api/trips/:id` - Get trip details
- `POST /api/trips` - Create new trip
- `PATCH /api/trips/:id` - Update trip
- `GET /api/trips/:id/members` - List trip members
- `POST /api/trips/:id/members` - Add member by email
- `POST /api/trips/:id/export-pdf` - Generate PDF report

#### Expenses
- `GET /api/expenses/:tripId` - List trip expenses
- `POST /api/expenses` - Add new expense
- `PATCH /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

#### Locations
- `GET /api/locations/:tripId` - List trip locations
- `POST /api/locations` - Add location to itinerary

#### AI Features
- `GET /api/ai/recommendations/:tripId` - Get stored recommendations
- `POST /api/ai/recommendations` - Generate new recommendations (itinerary/budget/activities)
- `GET /api/chat/messages` - Get chat history
- `POST /api/chat/send` - Send message to AI chatbot

## Key Features

### 1. Trip Planning
- Create trips with destinations, dates, and budgets
- Invite members by email
- Visual trip cards with destination images
- Multi-tab trip detail view

### 2. Expense Management
- Categorized expenses (food, transport, accommodation, activities, other)
- Automatic equal split among members
- Payment mode tracking (cash/online)
- Category-based filtering and summaries
- Real-time budget tracking with progress bars

### 3. Interactive Maps
- OpenStreetMap integration with Leaflet
- Click-to-add location markers
- Categorized locations (restaurant, attraction, accommodation, activity)
- Itinerary timeline view
- Custom markers for different location types

### 4. AI-Powered Features
- **Itinerary Recommendations**: Day-by-day activity suggestions
- **Budget Tips**: Money-saving advice for destinations
- **Activity Suggestions**: Curated experiences with cost estimates
- **Travel Chatbot**: 24/7 assistant for queries

### 5. Collaboration
- Multi-user trip management
- Role-based access (creator/member)
- Real-time expense split calculations
- Per-person share tracking

### 6. Reports & Export
- PDF generation with:
  - Trip summary
  - Expense breakdown by category
  - Member split calculations
  - Payment history
- Downloadable for offline reference

## Design System

### Colors
- Primary: Ocean blue (#2B9FCF) - Trust and travel
- Accent: Soft teal - Maps and locations
- Card: Subtle off-white/dark gray
- Text: Three-level hierarchy (default, secondary, tertiary)

### Typography
- Headings: Playfair Display (serif)
- UI/Body: Inter (sans-serif)
- Hierarchy: 5 levels from hero (48-60px) to captions (14px)

### Spacing
- Consistent rhythm: 2, 4, 6, 8, 12, 16
- Component padding: p-4 to p-8
- Section gaps: py-12 to py-20

### Components
- Cards with subtle shadows or borders (never both)
- Rounded corners: rounded-lg (9px)
- Hover states: Gentle lift with hover-elevate
- Buttons: Built-in elevation on interaction
- Forms: Clean single-column with generous spacing

## User Preferences
- None documented yet

## Next Phase Features (Not in MVP)
- MongoDB/PostgreSQL database integration for persistence
- Real-time chat between trip members
- Push notifications for expenses and updates
- Shareable trip links (view-only access)
- Offline caching for mobile
- Multi-language support in chatbot
- Payment integration (Stripe/PayPal)
- Social media sharing
- Trip templates and cloning

## Development Guidelines

### Running the Application
```bash
npm run dev  # Starts both frontend (Vite) and backend (Express) on port 5000
```

### Environment Variables
- `OPENAI_API_KEY`: Required for AI features
- `SESSION_SECRET`: JWT signing secret

### Code Conventions
- TypeScript strict mode enabled
- Zod for runtime validation
- TanStack Query for all API calls
- Shadcn UI components (no custom styling)
- Responsive mobile-first design
- Dark mode support required

### Testing Strategy
- Manual testing of user journeys
- E2E testing with Playwright for critical paths
- Visual regression testing for UI components

## Known Limitations
- In-memory storage (data lost on restart)
- Single-server deployment (no horizontal scaling yet)
- AI features require OpenAI API key
- PDF export limited to basic formatting
- No real-time collaboration (polling required)

## Security Considerations
- JWT tokens expire after 7 days
- Passwords hashed with bcrypt (10 rounds)
- API key managed via environment variables
- Protected routes require authentication
- Member-only access to trip data

## Performance Notes
- Optimized bundle size with code splitting
- Lazy loading of map components
- Cached API responses with TanStack Query
- Skeleton loading states for better UX
- Debounced search inputs

## Browser Support
- Chrome/Edge (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Accessibility
- ARIA labels on interactive elements
- Keyboard navigation support
- Color contrast meets WCAG AA standards
- Screen reader compatible
- Focus indicators on all controls

## Deployment Notes
- Runs on port 5000
- Frontend served from Express (Vite build)
- Single process application
- Environment variables required for production
- HTTPS recommended for JWT security
