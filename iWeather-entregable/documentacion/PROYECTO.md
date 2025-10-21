# iWeather - Weather Application

## Overview

iWeather is a modern, bilingual weather application built with React and TypeScript. The application provides users with current weather conditions, hourly forecasts, multi-day forecasts, and historical weather data for various cities worldwide. It features a clean, sky-themed design inspired by popular weather applications like Apple Weather, with support for both light and dark themes.

**Key Features:**
- Real-time weather data from OpenWeather API with intelligent fallback
- Historical weather data simulation (deterministic per city/date)
- Complete internationalization (Spanish/English)
- Unit system switching (Metric/Imperial)
- Favorites management with localStorage persistence
- Clean, responsive UI with accessibility in mind
- Settings panel accessible even during data loading

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (October 2025)

### Historical Weather Data Implementation
- **Backend**: Added `/api/weather/historical` endpoint with deterministic data generation
- **Frontend**: Integrated historical data selector in SettingsSheet with date picker
- **UX**: Banner notification when viewing historical data with one-click return to current
- **Algorithm**: Full city name hashing ensures unique data per city/date combination

### Complete Internationalization System
- **Translations**: Centralized all UI text in `translations.ts` (Spanish/English)
- **No Manual Conditionals**: Eliminated all inline language checks (`language === "es" ? ... : ...`)
- **Components Updated**: All components now use translation keys exclusively
- **Coverage**: 100% UI text coverage including buttons, labels, placeholders, and error messages

### Loading State Improvements
- **Modal Availability**: SettingsSheet and LoginModal now render during loading states
- **Geolocation**: Removed automatic location request on first visit to prevent blocking
- **User Control**: Geolocation only triggered by explicit user action (button click)

### Bug Fixes
- Fixed HourlyForecast temperature label clipping
- Resolved missing Button import in Home.tsx
- Corrected historical data seed algorithm for unique city data

## System Architecture

### Frontend Architecture

**Framework & Build System:**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- Single-page application (SPA) architecture with component-based design

**UI Component Library:**
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom theme configuration
- Support for light/dark mode theming via CSS variables
- Custom design system following the guidelines in `design_guidelines.md`

**State Management:**
- TanStack React Query (v5) for asynchronous state management
- Local React state (useState) for UI interactions
- No global state management library - relies on React Query cache and local state

**Data Layer:**
- Static weather data stored in `client/src/data/weatherData.ts`
- Zod schemas in `shared/schema.ts` for runtime type validation
- TypeScript types derived from Zod schemas for compile-time safety
- Data structure includes: current weather, hourly forecasts, daily forecasts, and city information

**Key Design Patterns:**
- Compound component pattern for UI components (e.g., Card, Dialog)
- Controlled components for form inputs
- Custom hooks for reusable logic (e.g., `use-toast`, `use-mobile`)
- Path aliases for clean imports (`@/`, `@shared/`)

### Backend Architecture

**Server Framework:**
- Express.js server configured for development and production
- Vite middleware integration in development mode
- Static file serving in production

**API Layer:**
- Minimal backend - no actual API endpoints implemented
- `server/routes.ts` contains placeholder for future API routes
- `server/storage.ts` provides an empty storage interface (unused in current implementation)

**Session Management:**
- Configured with express-mysql-session for MySQL session store (not actively used)
- Express session middleware ready for authentication features

### Database Architecture

**ORM & Schema:**
- Drizzle ORM configured for MySQL
- Schema defined in `shared/schema.ts` (currently only contains Zod validation schemas)
- No active database usage - application is frontend-only at present
- MySQL configured in `drizzle.config.ts` for future use

**Migration Strategy:**
- Drizzle Kit configured for schema migrations
- Migration files would be stored in `./migrations` directory
- `db:push` script available for pushing schema changes

### Theme System

**Color Palette:**
- CSS custom properties defined in `client/src/index.css`
- Separate color definitions for light and dark modes
- HSL color format for easy manipulation and consistency
- Primary sky blue theme (210 85% 55% light / 210 75% 65% dark)

**Typography:**
- Inter and Poppins fonts from Google Fonts
- Responsive text sizes using Tailwind's scale
- Font weights: 400 (regular), 500 (medium), 600 (semibold), 700 (bold)

### Component Organization

**UI Components (`client/src/components/ui/`):**
- Atomic design principles with reusable primitives
- All components built with Radix UI for accessibility
- Consistent styling through Tailwind utility classes
- TypeScript props for type safety

**Feature Components (`client/src/components/`):**
- WeatherHero: Main current weather display with gradient background
- HourlyForecast: 24-hour temperature chart with SVG visualization
- DailyForecast: Multi-day forecast cards
- WeatherInfo: Detailed metrics (UV, humidity, pressure, wind)
- Header: Navigation with city search and theme toggle
- LoginModal: Authentication UI (non-functional demonstration)

### Routing

**Client-Side Routing:**
- Wouter for minimal routing overhead
- Two routes defined:
  - `/` - Home page with weather display
  - `*` - 404 Not Found page
- No server-side routing for API endpoints currently

## External Dependencies

### Third-Party UI Libraries

**Radix UI Primitives:**
- Complete set of unstyled, accessible UI components
- Used as foundation for shadcn/ui components
- Includes: Dialog, Dropdown, Popover, Toast, Tooltip, and 20+ other primitives

**shadcn/ui:**
- Pre-styled component library built on Radix UI
- Components configured in `components.json`
- New York style variant selected
- Tailwind CSS integration with custom theming

### Styling Dependencies

**Tailwind CSS:**
- Utility-first CSS framework
- Custom configuration in `tailwind.config.ts`
- Custom color system using CSS variables
- Dark mode support via class strategy

**Additional Styling:**
- class-variance-authority: Type-safe variant styles
- clsx & tailwind-merge: Conditional class composition

### Form & Validation

**React Hook Form:**
- Form state management
- @hookform/resolvers for schema validation integration

**Zod:**
- Runtime type validation
- Schema definitions shared between client and server
- drizzle-zod for ORM integration

### Data Fetching

**TanStack React Query:**
- Asynchronous state management
- Caching and background refetching
- Query client configuration in `client/src/lib/queryClient.ts`

### Development Tools

**Replit-Specific:**
- @replit/vite-plugin-runtime-error-modal: Error overlay
- @replit/vite-plugin-cartographer: Development navigation
- @replit/vite-plugin-dev-banner: Development mode indicator

**Build Tools:**
- esbuild: Server-side bundling for production
- tsx: TypeScript execution in development
- PostCSS: CSS processing with Autoprefixer

### Fonts & Icons

**Google Fonts:**
- Inter: Primary UI font
- Poppins: Alternative display font

**Lucide React:**
- Icon library used throughout the application
- Icons for weather conditions, UI elements, and navigation

### Future Database Integration

**MySQL (Configured but Not Used):**
- MySQL ready for integration
- Drizzle ORM configured for when database features are needed
- Connection pooling via mysql2
- Session storage setup with express-mysql-session

### Potential Use Cases for Database

When backend functionality is needed, the database could store:
- User accounts and authentication
- Saved favorite cities
- Custom weather alerts
- User preferences and settings
- Historical weather data