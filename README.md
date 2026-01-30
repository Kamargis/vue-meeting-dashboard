# Vue Meeting Dashboard

Legislative meeting tracking dashboard with filtering, search, and analytics.

## Tech Stack

- **Vue 3** - Composition API with `<script setup>`
- **TypeScript** - Strict type safety
- **Vuetify 3** - Material Design component library
- **Pinia** - State management
- **ECharts** - Data visualization
- **Vitest** - Unit testing
- **Playwright** - End-to-end testing

## Features

- Real-time meeting status tracking (upcoming, live, historical)
- Advanced filtering by status, committee, date range, and search
- Interactive data visualization with stacked bar charts
- Responsive data tables with sorting and pagination
- Detailed meeting view modals
- Performance-optimized with Set-based lookups

## Setup

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm test` - Run unit tests
- `npm run test:ui` - Run tests with UI
- `npm run test:e2e` - Run E2E tests
- `npm run test:e2e:ui` - Run E2E tests with UI

## Project Structure

```
src/
├── components/       # Vue components
├── stores/          # Pinia state management
├── types/           # TypeScript type definitions
├── views/           # Route views
├── router/          # Vue Router configuration
├── plugins/         # Vuetify plugin setup
└── data/            # Mock data (JSON)
```
