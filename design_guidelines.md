# iWeather Design Guidelines

## Design Approach
**Reference-Based Design** inspired by modern weather applications (Apple Weather, Weather.com) with a clean, sky-themed aesthetic. Focus on data visualization clarity while maintaining visual appeal.

## Core Design Elements

### A. Color Palette

**Light Mode:**
- Primary Sky Blue: 210 85% 55%
- Background: 210 25% 98%
- Card Background: 0 0% 100%
- Text Primary: 220 15% 20%
- Text Secondary: 220 10% 50%

**Dark Mode:**
- Primary Sky Blue: 210 75% 65%
- Background: 220 20% 12%
- Card Background: 220 18% 16%
- Text Primary: 210 15% 95%
- Text Secondary: 210 10% 70%

### B. Typography
- **Font Family:** 'Inter' or 'Poppins' from Google Fonts
- **Sizes:** Hero temperature (6xl/7xl), Section headers (2xl/3xl), Body (base/lg), Labels (sm/xs)
- **Weights:** Regular (400) for body, Medium (500) for labels, Semibold (600) for headers, Bold (700) for temperatures

### C. Layout System
- **Spacing Units:** Consistently use Tailwind units of 3, 4, 6, 8, 12, and 16
- **Container:** max-w-7xl with px-4 padding
- **Grid System:** 12-column grid for desktop, stack on mobile
- **Card Spacing:** p-6 for small cards, p-8 for larger sections

### D. Component Library

**Header:**
- Fixed top navigation with backdrop blur (bg-white/80 dark:bg-gray-900/80)
- Logo on left, hamburger menu for mobile
- Search bar (central or right-aligned) with rounded-full styling
- Login button with outline variant
- Height: h-16 to h-20

**Weather Display Card:**
- Large temperature display (text-7xl font-bold)
- Location with map pin icon
- Weather condition text below temperature
- Animated weather icon (200x200px minimum)
- Gradient background option: from-sky-400 to-blue-500

**Forecast Cards:**
- Grid layout: grid-cols-3 to grid-cols-7 for daily forecast
- Each card: rounded-2xl, p-4, with hover:scale-105 transition
- Day label, weather icon (64x64px), high/low temps

**24-Hour Graph:**
- SVG line chart or chart.js implementation
- Smooth curves with gradient fill underneath
- Temperature points labeled at intervals
- Grid background with subtle lines
- Height: h-64 to h-80

**Info Panel Grid:**
- 2x2 or 4-column grid on desktop, 2-column on tablet, stack on mobile
- Each info card: UV Index, Humidity %, Pressure hPa, Wind speed
- Icon + value + label layout
- Subtle border or shadow for card separation

**Login Modal:**
- Centered overlay with backdrop-blur
- Card with rounded-3xl, max-w-md
- Email/password inputs with rounded-lg
- Primary button: full width, bg-sky-500
- Close button: absolute top-right

**Search Functionality:**
- Dropdown results below search input
- Each result: hover:bg-sky-50 dark:hover:bg-gray-800
- City name + country code display
- Smooth slide-down animation

### E. Animations & Interactions
- **Weather Icons:** Subtle floating/bobbing animation (animate-pulse or custom)
- **Card Hover:** scale-105 with duration-200
- **Search Dropdown:** slide-down with opacity transition
- **Modal:** fade-in backdrop with scale-95 to scale-100 on content
- **Temperature Change:** number count-up animation optional
- **Graph:** draw-in animation on load

## Visual Enhancements

**Weather Icons:**
- Use animated SVG icons or Lottie animations
- Sun: rays rotating, cloud: gentle drift, rain: droplets falling
- Size hierarchy: Main icon 200-250px, forecast icons 64-80px

**Backgrounds:**
- Hero gradient matching weather condition (sunny: sky blue to yellow, cloudy: gray gradients, rainy: deep blue to gray)
- Subtle pattern overlay optional (clouds, rain texture at 5% opacity)

**Data Visualization:**
- Color-coded UV index (green/yellow/orange/red based on value)
- Humidity represented with water droplet icon and percentage
- Wind direction arrow rotated to match degrees
- Pressure with barometer visual indicator

## Responsive Breakpoints
- **Mobile (< 768px):** Stack all cards, full-width search, hamburger menu
- **Tablet (768px - 1024px):** 2-column info grid, compact forecast
- **Desktop (> 1024px):** Full multi-column layout, expanded all sections

## Accessibility
- Dark mode toggle prominent in header
- Consistent focus states: ring-2 ring-sky-500
- ARIA labels for weather icons and data
- Keyboard navigation for search results

## Key Screens

1. **Main Dashboard:** Hero weather display + forecast + 24hr graph + info grid
2. **Search Results:** Dropdown overlay with city suggestions
3. **Login Modal:** Centered authentication form (visual only)
4. **Mobile View:** Stacked layout with bottom navigation option

**Images:**
- Weather condition backgrounds (optional): Subtle sky gradients or real sky photos at 20% opacity behind cards
- No large hero image needed - weather data is the hero content