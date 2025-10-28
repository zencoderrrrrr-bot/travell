# Design Guidelines: AI-Powered Tourist Management Platform

## Design Approach

**Selected Approach**: Reference-Based Design drawing from Airbnb (travel UX), Notion (productivity layouts), and Splitwise (expense management patterns)

**Key Design Principles**:
- Trust and clarity: Financial data and travel plans require transparent, scannable layouts
- Spatial context: Maps and locations are first-class visual elements, not afterthoughts
- Progressive disclosure: Dense information revealed through expandable sections and tabs
- Delight in utility: Functional components with subtle polish that makes planning feel effortless

## Typography

**Font Families** (Google Fonts):
- Primary: Inter (clean, modern, excellent for UI and data)
- Accent: Playfair Display (elegant serif for hero sections and trip titles)

**Hierarchy**:
- Hero Headlines: Playfair Display, 3xl-6xl, font-bold (48-60px desktop)
- Section Titles: Inter, 2xl-3xl, font-semibold (30-36px)
- Card Titles: Inter, lg-xl, font-semibold (18-20px)
- Body Text: Inter, base-lg, font-normal (16-18px)
- Captions/Labels: Inter, sm, font-medium (14px)
- Financial Data: Inter, base-lg, font-semibold (numbers should stand out)

## Layout System

**Spacing Primitives**: Tailwind units of 2, 4, 6, 8, 12, 16 for consistent rhythm
- Component padding: p-4 to p-8
- Section spacing: py-12 (mobile) to py-20 (desktop)
- Card gaps: gap-4 to gap-6
- Container max-widths: max-w-7xl for main content, max-w-6xl for forms

**Grid Strategy**:
- Trip cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Expense items: single column list with clear dividers
- Dashboard stats: grid-cols-2 lg:grid-cols-4
- Map + itinerary: lg:grid-cols-2 (60/40 split favoring map)

## Core Components

### Navigation
- Fixed top navbar with glass morphism effect (backdrop-blur)
- Logo left, primary actions (Create Trip, Profile) right
- Mobile: Hamburger menu with slide-in drawer
- Secondary navigation: Tabs for Trip Details/Expenses/Itinerary/Members

### Hero Section (Landing Page)
- Large hero image: Aspirational travel photography (sunset beach, mountain vista, or city skyline)
- Overlaid headline: "Plan. Split. Explore." with subtitle
- Primary CTA button with blurred background overlay
- Height: 85vh on desktop, 70vh mobile
- Image treatment: Subtle gradient overlay from bottom for text readability

### Trip Cards
- Rounded corners (rounded-lg to rounded-xl)
- Featured image at top (aspect-ratio-16/9)
- Content section: Trip name (Playfair), dates, destination badges
- Progress indicators: Budget spent vs. remaining (visual bar)
- Member avatars: Overlapping circles (-space-x-2)
- Subtle shadow on hover (transition-shadow)

### Expense Management
- List-based layout with category icons (Heroicons)
- Each expense row: Icon | Category | Amount | Paid by | Split indicator
- Expandable details showing split breakdown
- Summary cards at top: Total Spent, Your Share, Balance (grid-cols-3)
- Category filters as pill buttons with count badges

### Interactive Map Section
- Full-width map container (Leaflet integration)
- Floating location cards when marker selected
- Side panel (collapsible on mobile): Itinerary timeline with drag-to-reorder
- Map controls: Search bar overlay, layer toggles (restaurants, attractions, accommodations)
- Custom map markers with category-based icons

### Chatbot Interface
- Fixed bottom-right floating button (68px circle)
- Opens to modal overlay (mobile) or side panel (desktop, w-96)
- Message bubbles: User (right-aligned), Bot (left-aligned)
- Quick action chips above input for common queries
- Typing indicator with animated dots

### Dashboard Layout
- Top: Welcome banner with current active trips
- Stats row: Cards showing total trips, active expenses, upcoming activities
- Main section: Two-column layout - Recent trips (left 2/3) | Quick actions + AI suggestions (right 1/3)
- Recent activity feed: Timeline-style list of expense updates and trip changes

### Forms (Trip Creation, Expense Entry)
- Clean, single-column form with generous spacing (space-y-6)
- Input groups with labels above, helper text below
- Date pickers with calendar popup
- Member invitation: Tag-style input with + button
- Budget input: Large, prominent number field with currency selector
- Progress indicator for multi-step forms (Create Trip wizard)

### PDF Reports
- Print-optimized layout mentioned but rendering handled separately
- Export button prominent in trip header

### Mobile Optimization
- Bottom navigation bar for main sections (Dashboard, Trips, Map, Profile)
- Swipeable trip cards carousel
- Collapsible expense categories (accordion pattern)
- Sticky action buttons (Add Expense, Invite Members)
- Pull-to-refresh on dashboard and trip lists

## Visual Enhancements

**Cards & Containers**:
- Subtle borders or light shadows (never both)
- Background: Slightly off-white or subtle gradient for depth
- Hover states: Gentle lift effect (translate-y-1, shadow-lg)

**Buttons**:
- Primary CTA: Large (px-8 py-3), bold, with icon support
- Secondary: Outlined with border-2
- Destructive actions: Clearly marked (red accent)
- Icon buttons: Square touch targets (min 44x44px)

**Data Visualization**:
- Expense breakdown: Donut chart for categories
- Budget tracking: Horizontal progress bars with gradient fills
- Split calculations: Visual representation (pie slices, percentage bars)

**Iconography**: Heroicons (outline for navigation, solid for emphasis)
- Trip: MapPinIcon
- Expense: CurrencyDollarIcon
- Food: ShoppingBagIcon
- Transport: TruckIcon
- Accommodation: HomeIcon
- AI suggestions: SparklesIcon
- Chat: ChatBubbleLeftRightIcon

## Animations

Use sparingly - only for:
- Page transitions: Subtle fade-in (200-300ms)
- Card hover: Gentle scale (scale-105) + shadow
- Chatbot open/close: Slide-up animation
- Expense split reveal: Smooth height expansion
- Loading states: Skeleton screens (no spinners)

## Images

**Hero Image**: Full-width aspirational travel scene - options include tropical beach sunset, mountain hiking trail, or European city skyline. Image should convey wanderlust and adventure. Overlay gradient from bottom (opacity-60).

**Trip Cards**: Each trip displays user-uploaded destination photo or default scenic placeholder matching destination type (beach, city, mountain, etc.).

**Empty States**: Friendly illustrations for "No trips yet" and "No expenses added" - simple line art style.

**Map Integration**: OpenStreetMap tiles with custom marker icons for different location types (restaurant, hotel, attraction).